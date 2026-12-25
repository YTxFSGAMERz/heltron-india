import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { CommerceError, ensure } from "../model";
import { key, revision } from "../contracts";
import { app, db, local, privateHeaders } from "./firebase";
import {
  checkOrigin,
  context,
  actor,
  reply,
  setCookie,
  signIn,
  signOut,
  throttle,
  notFound,
  requireRole,
  type Actor,
} from "./session";
import { credentials, deliveryChannels, developmentPhone } from "./customerAuth";
import { opKey, change, doc, type Change } from "./records";
import {
  editDraft,
  markHandoff,
  phoneOrder,
  split,
  saveDraft,
  legacyOrder,
  callback,
  recordContact,
  recordCheck,
  prepareOffer,
  confirm,
  decide,
  issueGuest,
  exchangeGuest,
  detail,
} from "./orders";
import { verifyPayment, refund, reconcile } from "./finance";
import { adjust, hold, fulfil, reviewReturn, requestHelp } from "./warehouse";
import { legacyIntake, submitCase, caseEvent, subscribe } from "./cases";
import { savePublication, publish } from "./catalogue";
import { adminRead, account, setStaff, setTask, linkCustomer } from "./operations";
import { begin, upload, download, maxUpload } from "./files";

export async function bodyBytes(req: Request, max = 65536) {
  const length = Number(req.headers.get("content-length") || 0);
  ensure(length <= max, "The upload is too large.", 413, "size");
  const reader = req.body?.getReader();
  ensure(reader, "Enter the requested information.", 400, "body");
  const chunks: Buffer[] = [];
  let n = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) {
        await reader.cancel();
        throw new CommerceError("The upload is too large.", 413, "size");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, n);
}
async function json(req: NextRequest) {
  ensure(
    req.headers.get("content-type")?.split(";")[0].trim() === "application/json",
    "Use JSON for this request.",
    415,
  );
  const bytes = await bodyBytes(req);
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    throw new CommerceError("The submitted data could not be read.", 400, "body");
  }
}
function bad(e: unknown, trace: string) {
  const invalid = e instanceof z.ZodError;
  const known = e instanceof CommerceError;
  const status = known ? e.status : invalid ? 422 : 503;
  const first = invalid ? e.issues[0] : null;
  const message = known
    ? e.message
    : invalid
      ? "Check " + (first?.path.join(".") || "the form") + " and try again."
      : "Could not save or load your information. Please retry or call Heltron.";
  if (!known && !invalid)
    console.error("heltron_service_failure", {
      trace,
      category: e instanceof Error ? e.name : "unknown",
      code: typeof e === "object" && e && "code" in e ? String(e.code).slice(0, 32) : "unavailable",
    });
  return NextResponse.json(
    {
      success: false,
      error: message,
      code: known ? e.code : invalid ? "input" : "unavailable",
      field: first?.path.join("."),
      trace,
    },
    { status, headers: privateHeaders },
  );
}
type Write = (c: Change) => Promise<object>;
function action(a: Actor, parts: string[], data: unknown): Write {
  const [area, id, op] = parts;
  if (parts.length === 1) {
    switch (area) {
      case "drafts":
        return (c) => saveDraft(c, data);
      case "enquiries":
      case "applications": {
        const type = (data as { kind?: string })?.kind;
        ensure(
          area === "applications" ? type === "application" : type !== "application",
          "Choose the correct form.",
          422,
        );
        return (c) => submitCase(c, data);
      }
      case "partner":
      case "support":
        return (c) => submitCase(c, legacyIntake(data, area === "partner"), true);
      case "subscriptions":
        return (c) => subscribe(c, data);
      case "files":
        return (c) => begin(c, data);
    }
  }
  if (area === "subscriptions" && id === "withdraw") return (c) => subscribe(c, data, true);
  if (area === "drafts" && op === "handoff" && parts.length === 3)
    return (c) => markHandoff(c, id, data);
  if (area === "drafts" && op === "callbacks") return (c) => callback(c, id, data);
  if (area === "orders" && op === "decisions") return (c) => decide(c, id, data);
  if (area === "orders" && op === "requests") return (c) => requestHelp(c, id, data);
  if (area !== "admin") notFound();
  requireRole(a);
  const [, section, record, command] = parts;
  if (section === "phone-orders") return (c) => phoneOrder(c, data);
  if (section === "tasks" && ["claim", "update"].includes(command))
    return (c) => setTask(c, record, data);
  if (section === "cases" && command === "events") return (c) => caseEvent(c, record, data);
  if (section === "orders" && parts.length === 4) {
    switch (command) {
      case "split":
        return (c) => split(c, record, data);
      case "contact":
        return (c) => recordContact(c, record, data);
      case "checks":
        return (c) => recordCheck(c, record, data);
      case "offers":
        return (c) => prepareOffer(c, record, data);
      case "confirm":
        return (c) => confirm(c, record, data);
      case "whatsapp-decision":
        return (c) => decide(c, record, data, true);
      case "reserve":
      case "release":
      case "extend":
        return (c) => hold(c, record, command, data);
      case "payment":
        return (c) => verifyPayment(c, record, data);
      case "refund":
        return (c) => refund(c, record, data);
      case "reconcile":
        return (c) => reconcile(c, record, data);
      case "fulfilment":
        return (c) => fulfil(c, record, data);
      case "returns":
        return (c) => reviewReturn(c, record, data);
    }
  }
  if (section === "customer-links" && command === "review") return (c) => linkCustomer(c, record, data);
  if (section === "staff" && command === "permissions") return (c) => setStaff(c, record, data);
  if (section === "inventory" && record === "adjust") return (c) => adjust(c, data);
  if (section === "catalogue" || section === "content")
    return (c) => savePublication(c, section === "catalogue" ? "products" : "content", data);
  if (section === "publications" && ["catalogue", "content"].includes(record))
    return (c) => publish(c, record === "catalogue" ? "products" : "content", data);
  notFound();
}
export async function route(req: NextRequest): Promise<Response> {
  const trace = randomUUID();
  try {
    const parts = req.nextUrl.pathname
      .split("/")
      .filter(Boolean)
      .slice(1)
      .map((v) => key.parse(v));
    const [area, id, cmd, last] = parts,
      method = req.method;
    if (method === "GET" && area === "context") return context(req);
    if (method === "GET" && area === "credentials")
      return reply(developmentPhone(req) ? { phone: true } : deliveryChannels(req));
    if (method === "GET" && area === "orders" && !id)
      throw new CommerceError("Authenticated order lookup is required.", 403, "access");
    const legacy = parts.length === 1 && ["partner", "support", "orders"].includes(area);
    if (method !== "GET") checkOrigin(req, legacy);
    if (process.env.NEXT_PUBLIC_HELTRON_READ_ONLY === "true")
      throw new CommerceError("Sign-in and submissions are disabled in this preview.", 503, "preview");
    if (
      !local() &&
      process.env.HELTRON_STAFF_ENABLED !== "true" &&
      (area === "admin" || (area === "session" && id === "staff"))
    )
      notFound();
    if (process.env.HELTRON_FIREBASE_WIF === "true") db();
    else app();
    if (
      !local() &&
      process.env.NEXT_PUBLIC_HELTRON_FILES_DISABLED === "true" &&
      ["applications", "files"].includes(area)
    )
      throw new CommerceError("File intake is unavailable. Contact Heltron.", 503);
    if (process.env.HELTRON_WRITES_PAUSED === "true" && method !== "GET" && area !== "session")
      throw new CommerceError(
        "Updates are paused for maintenance. Keep this tab open and retry, or call Heltron.",
        503,
        "maintenance",
      );
    if (method === "GET") {
      if (area === "health" && local()) {
        await db().collection("staff").limit(1).get();
        return reply({ target: app().options.projectId, emulator: true });
      }
      if (area === "session") {
        const a = await actor(req, id === "staff" ? "staff" : "customer");
        return reply({ id: a.uid, staff: a.staff });
      }
      if (area === "admin") {
        const a = await actor(req, "staff");
        if (id === "files" && cmd) return await download(a, cmd);
        return reply(await adminRead(a, parts.slice(1), req.nextUrl.searchParams));
      }
      if (area === "me")
        return reply(await account(await actor(req, "customer"), id, req.nextUrl.searchParams));
      if (["drafts", "orders"].includes(area) && id) {
        await throttle(req, "lookup", 90);
        return reply(await detail(await actor(req), id));
      }
      notFound();
    }
    if (area === "session" && method === "DELETE") return await signOut(req);
    if (area === "files" && method === "PUT") {
      await throttle(req, "file", 12);
      return reply(await upload(await actor(req), id, await bodyBytes(req, maxUpload)));
    }
    ensure(
      method === "POST" || (method === "PATCH" && area === "drafts" && parts.length === 2),
      "Choose a supported action.",
      405,
    );
    const body = await json(req);
    if (area === "credentials" && method === "POST" && parts.length === 1)
      return await credentials(req, body);
    if (area === "session") {
      if (
        !local() &&
        (process.env.HELTRON_FIREBASE_WIF === "true" ||
          ((body as { scope?: string })?.scope === "staff" &&
            process.env.HELTRON_STAFF_ENABLED !== "true"))
      )
        notFound();
      await throttle(req, "login", 12);
      return await signIn(body);
    }
    if (area === "guest" && id === "exchange") {
      await throttle(req, "guest", 15);
      const result = await exchangeGuest(body);
      const response = reply({ id: result.id });
      setCookie(response, "guest", result.session, 86400);
      return response;
    }
    const a = legacy ? { browser: "" } : await actor(req, area === "admin" ? "staff" : undefined);
    if (!a.staff) await throttle(req, "intake", area === "files" ? 10 : 30);
    const requestKey =
      legacy && !req.headers.has("idempotency-key") && !(body as { requestId?: string })?.requestId
        ? trace
        : opKey(req, body);
    if (method === "PATCH")
      return reply(await change(a, parts.join("/"), requestKey, body, (c) => editDraft(c, id, body)));
    if (area === "orders" && !id) {
      const result = await change(a, "legacy-order", requestKey, body, (c) => legacyOrder(c, body));
      const receipt = (await doc("orderContacts", result.id).get()).get("receipt");
      ensure(receipt, "Review the existing order with Heltron.", 409);
      return reply({ orderId: result.id, order: receipt, receipt, ref: result.ref }, 201);
    }
    if (area === "admin" && id === "orders" && last === "guest-links") {
      const { version, revoke } = z.strictObject({ version: revision, revoke: z.boolean() }).parse(body);
      return reply(await issueGuest(a, cmd, revoke, version));
    }
    const write = action(a, parts, body);
    const result = await change(a, parts.join("/"), requestKey, body, write);
    if (legacy && "id" in result && "ref" in result)
      return reply({
        ...result,
        firestoreId: result.id,
        ...(area === "partner" ? { leadId: result.ref } : { referenceId: result.ref }),
        status: "received",
      });
    return reply(result, area === "drafts" && !id ? 201 : 200);
  } catch (e) {
    return bad(e, trace);
  }
}
