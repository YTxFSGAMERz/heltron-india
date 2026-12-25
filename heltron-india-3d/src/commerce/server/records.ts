import { FieldValue, type Transaction } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { db, digest, publicRef } from "./firebase";
import type { Actor } from "./session";
import { ensure, type Role, type Task } from "../model";

export type Change = { tx: Transaction; actor: Actor; now: number; op: string };
export const doc = (collection: string, id: string) => db().collection(collection).doc(id);
export async function read<T>(tx: Transaction, c: string, id: string) {
  return (await tx.get(doc(c, id))).data() as T | undefined;
}
export function audit(c: Change, type: string, id: string, ref: string, detail: string, visible = "") {
  const event = {
    id,
    type,
    ref,
    detail,
    visible,
    time: c.now,
    by: c.actor.staff?.id || c.actor.uid || (c.actor.guest ? "guest" : "visitor"),
    operation: c.op,
  };
  c.tx.create(doc("auditLog", randomUUID()), event);
  if (visible) c.tx.create(doc("orders", id).collection("events").doc(), { text: visible, time: c.now });
}
export function issue(c: Change, type: string, id: string, prefix = "H") {
  const ref = publicRef(prefix);
  c.tx.create(doc("references", ref), { type, id, ref });
  return ref;
}
export function task(
  c: Change,
  source: string,
  ref: string,
  kind: string,
  role: Role,
  next: string,
  due = 0,
  target: Task["target"] = "order",
) {
  const id = source + "_" + kind;
  // Keep the assignment on an update within a queue. A handoff to inventory is a new assignment.
  const assign =
    kind === "return" && role === "inventory"
      ? { owner: "", ownerName: "" }
      : kind === "hold" && c.actor.staff && role === "inventory" && next === "Review reserved stock"
        ? { owner: c.actor.staff.id, ownerName: c.actor.staff.name }
        : {};
  const row = {
    id,
    ref,
    source,
    target,
    role,
    kind,
    next,
    due,
    open: true,
    createdAt: c.now,
    updatedAt: c.now,
    ...assign,
    version: FieldValue.increment(1),
  };
  c.tx.set(doc("tasks", id), row, { merge: true });
}
export async function finishTask(tx: Transaction, id: string) {
  const previous = await read<Task>(tx, "tasks", id);
  return () => {
    if (previous?.open)
      tx.update(doc("tasks", id), { open: false, updatedAt: Date.now(), version: previous.version + 1 });
  };
}
export const operationKeyPattern = /^[\w-]{8,128}$/;
export function opKey(request: Request, input?: unknown) {
  const key =
    request.headers.get("idempotency-key") || String((input as { requestId?: string })?.requestId ?? "");
  ensure(operationKeyPattern.test(key), "A valid request key is required. Please retry.", 400, "request_key");
  return key;
}
export function operationId(actor: Actor, action: string, key: string) {
  const scope = actor.staff?.id || actor.browser || actor.uid || "legacy";
  return digest(JSON.stringify([scope, action, key]));
}
export async function change<T extends object>(
  actor: Actor,
  action: string,
  key: string,
  input: unknown,
  write: (c: Change) => Promise<T>,
): Promise<T> {
  const op = operationId(actor, action, key);
  const fingerprint = digest(JSON.stringify(input));
  const receipt = doc("requestKeys", op);
  return db().runTransaction(async (tx) => {
    const prior = await tx.get(receipt);
    if (actor.staff) {
      const staff = await tx.get(doc("staff", actor.staff.id));
      ensure(
        staff.get("active") && staff.get("version") === actor.staff.version,
        "Staff access changed. Sign in again.",
        403,
      );
    }
    if (prior.exists) {
      ensure(
        prior.get("fingerprint") === fingerprint,
        "This request was already used for different information.",
        409,
        "different_request",
      );
      return prior.get("result") as T;
    }
    const now = Date.now();
    const result = await write({ tx, actor, now, op });
    tx.create(receipt, { fingerprint, result, at: now, expiresAt: new Date(now + 86400000 * 7) });
    return result;
  });
}
