import { randomUUID } from "node:crypto";
import { z } from "zod";
import { amount, key, note, revision, text } from "../contracts";
import { ensure, paymentAllowed } from "../model";
import { recent, requireRole } from "./session";
import { doc, read, task, finishTask, type Change } from "./records";
import { loadOrder, update, batches } from "./orders";
import { digest } from "./firebase";
const positive = amount.refine((n) => n > 0, "Enter an amount above zero.");
const evidence = text(100).regex(/^[a-zA-Z0-9 ._/-]+$/);
export type Payment = {
  id: string;
  order: string;
  ref: string;
  amount: number;
  at: number;
  method: "cash" | "transfer";
  evidence: string;
  by: string;
  refunded: number;
  pending: number;
  offer: number;
};
export type Refund = {
  id: string;
  order: string;
  ref: string;
  receipt: string;
  amount: number;
  at: number;
  reason: string;
  by: string;
  state: "approved" | "sent" | "failed";
  evidence: string;
  resolvedAt: number;
};
export async function verifyPayment(c: Change, id: string, body: unknown) {
  const staff = requireRole(c.actor, "finance");
  recent(c.actor);
  const d = z
    .strictObject({
      amount: positive,
      version: revision,
      offer: revision,
      method: z.enum(["cash", "transfer"]),
      evidence,
      verified: z.literal(true),
    })
    .parse(body);
  const o = await loadOrder(c, id, d.version),
    t = o.offer;
  ensure(
    t &&
      t.version === d.offer &&
      paymentAllowed(o, c.now) &&
      o.state === "confirmed" &&
      !o.refundPending &&
      o.fulfilment !== "returned",
    "The current offer requires confirmation, approval or balance review.",
  );
  const receiptId = digest(d.method + ":" + d.evidence.toLowerCase().replace(/\s/g, ""));
  const before = await read<Payment>(c.tx, "payments", receiptId);
  ensure(!before, "This receipt has already been recorded.");
  if (d.method === "cash")
    ensure(t.cod && d.amount === o.cash && o.cash > 0, "Match the recorded collection exactly.");
  else ensure(!o.cash, "Reconcile the collected cash first.");
  if (o.fulfilment === "waiting" || o.fulfilment === "scheduled") await batches(c, o, o.location);
  const paid = o.paid + d.amount;
  ensure(paid <= t.total, "The amount exceeds the balance. Resolve the discrepancy before verification.");
  const done = await finishTask(c.tx, id + "_cash");
  const follow = await finishTask(c.tx, id + "_followup");
  const receipt: Payment = {
    id: receiptId,
    order: id,
    ref: o.ref,
    offer: t.version,
    amount: d.amount,
    method: d.method,
    evidence: d.evidence,
    by: staff.id,
    at: c.now,
    refunded: 0,
    pending: 0,
  };
  c.tx.create(doc("payments", receiptId), receipt);
  if (d.method === "cash") done();
  const complete = paid === t.total;
  const delivered = o.fulfilment === "installed" || (o.fulfilment === "delivered" && !o.installation);
  if (complete) {
    follow();
    if (["waiting", "scheduled"].includes(o.fulfilment))
      task(c, id, o.ref, "delivery", "dispatch", "Schedule delivery");
  }
  return update(
    c,
    o,
    { paid, cash: 0, state: complete && delivered ? "closed" : "confirmed" },
    "payment",
    "Receipt " + receiptId,
    complete ? "Payment verified" : "Partial payment verified",
  );
}
export async function refund(c: Change, id: string, body: unknown) {
  const staff = requireRole(c.actor, "finance");
  recent(c.actor);
  const d = z.strictObject({ receipt: key, amount: positive, version: revision, reason: note }).parse(body);
  const o = await loadOrder(c, id, d.version);
  const p = await read<Payment>(c.tx, "payments", d.receipt);
  ensure(
    p?.order === id &&
      d.amount <= p.amount - p.refunded - p.pending &&
      d.amount <= o.paid - o.refunded - o.refundPending,
    "Check the remaining refundable amount.",
  );
  const row: Refund = {
    id: randomUUID(),
    order: id,
    ref: o.ref,
    receipt: p.id,
    amount: d.amount,
    state: "approved",
    reason: d.reason,
    at: c.now,
    by: staff.id,
    evidence: "",
    resolvedAt: 0,
  };
  c.tx.create(doc("refunds", row.id), row);
  c.tx.update(doc("payments", p.id), { pending: p.pending + d.amount });
  task(c, id, o.ref, "refund", "finance", "Verify external refund");
  return update(
    c,
    o,
    { refundPending: o.refundPending + d.amount },
    "refund",
    d.reason,
    "Refund approved · transfer pending",
  );
}
export async function reconcile(c: Change, id: string, body: unknown) {
  const s = requireRole(c.actor, "finance");
  recent(c.actor);
  const d = z
    .strictObject({ version: revision, refund: key, result: z.enum(["sent", "failed"]), evidence })
    .parse(body);
  const o = await loadOrder(c, id, d.version),
    r = await read<Refund>(c.tx, "refunds", d.refund);
  ensure(r?.order === id && r.state === "approved", "Check the original refund.");
  const p = await read<Payment>(c.tx, "payments", r.receipt);
  ensure(
    p && p.order === id && p.pending >= r.amount && o.refundPending >= r.amount,
    "Reconcile the original receipt.",
  );
  const done = await finishTask(c.tx, id + "_refund");
  const sent = d.result === "sent" ? r.amount : 0;
  if (sent) {
    const ref = doc("refundReferences", digest(d.evidence.trim().toLowerCase()));
    ensure(!(await c.tx.get(ref)).exists, "This transfer was already recorded.");
    c.tx.create(ref, { id: r.id });
    if (r.amount === o.refundPending) done();
  } else task(c, id, o.ref, "refund", "finance", "Investigate failed refund");
  c.tx.update(doc("refunds", r.id), {
    state: d.result,
    evidence: d.evidence,
    resolvedAt: c.now,
    reviewer: s.id,
  });
  c.tx.update(doc("payments", p.id), { pending: p.pending - r.amount, refunded: p.refunded + sent });
  return update(
    c,
    o,
    { refunded: o.refunded + sent, refundPending: o.refundPending - r.amount },
    "reconcile",
    d.result,
    sent ? "Refund sent" : "Refund under review",
  );
}
