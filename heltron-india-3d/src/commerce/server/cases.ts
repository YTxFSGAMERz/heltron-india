import { randomUUID } from "node:crypto";
import { z } from "zod";
import { amount, email, intake, key, note, phone, revision, text, type Intake } from "../contracts";
import { teams, caseTitles, steps, type CaseRow, type Uploaded } from "../cases";
import { ensure } from "../model";
import { B2B_PRODUCTS } from "@/data/products";
import { JOB_OPENINGS } from "@/data/jobs";
import { getProducts, type Entry } from "./catalogue";
import { type Change, audit, doc, issue, read, task, finishTask } from "./records";
import { digest } from "./firebase";
import { requireRole, notFound, type Actor } from "./session";
import { uploadWindow } from "./files";
const companies = B2B_PRODUCTS.flatMap((p) => p.models.map((m) => m.sku));
type CaseDetails = Intake & {
  snapshot?: { sku: string; version: number; warranty: string }[];
};
export function legacyIntake(body: unknown, partner: boolean) {
  if (partner) {
    const input = z
      .object({
        businessName: text(150),
        contactPerson: text(100),
        phone,
        email: email.or(z.literal("")).optional(),
        city: text(90).optional(),
        state: text(90).optional(),
        message: text(1000).optional(),
      })
      .parse(body);
    return intake.parse({
      kind: "partner",
      name: input.contactPerson,
      company: input.businessName,
      phone: input.phone,
      email: input.email,
      city: input.city,
      region: input.state,
      message: input.message,
      consent: true,
    });
  }
  const d = z
    .object({
      customerName: text(100),
      phone,
      email: email.or(z.literal("")).optional(),
      type: z
        .enum(["WARRANTY_REGISTRATION", "SERVICE_TICKET", "COMPLAINT"])
        .default("WARRANTY_REGISTRATION"),
      serialNumber: text(90).optional(),
      model: text(100).optional(),
      pincode: text(6).optional(),
      issueDescription: text(1800).optional(),
      description: text(1800).optional(),
      purchaseDate: z.iso.date().optional(),
    })
    .parse(body);
  return intake.parse({
    kind: d.type === "WARRANTY_REGISTRATION" ? "warranty" : "service",
    name: d.customerName,
    phone: d.phone,
    email: d.email,
    serials: d.serialNumber ? [d.serialNumber] : [],
    pin: d.pincode,
    date: d.purchaseDate,
    message:
      [d.model, d.description || d.issueDescription].filter(Boolean).join(" · ") ||
      "Contact customer for details",
    consent: true,
  });
}
export async function submitCase(c: Change, value: unknown, legacy = false) {
  const b = intake.parse(value),
    k = b.kind,
    role = teams[k];
  if (k === "application") {
    ensure(b.job && b.email && b.files.length === 1, "Choose a position, email and résumé.", 422);
    if (b.job !== "general") {
      const active = await read<Entry>(c.tx, "content", b.job);
      ensure(
        active ? active.type === "job" && active.published : JOB_OPENINGS.some((x) => x.id === b.job),
        "That role is closed. Select a different role or send a general application.",
      );
    }
  }
  if (k === "partner") ensure(b.company, "Enter your business name.", 422);
  if (["contact", "service", "ownership", "press", "privacy", "quotation", "survey", "fleet"].includes(k))
    ensure(b.message, "Add details for the Heltron team.", 422);
  if (["recycling", "survey"].includes(k)) ensure(b.pin, "Enter a collection or survey PIN.", 422);
  if (["press", "visit"].includes(k))
    ensure(
      b.date && b.date >= new Date(c.now + 19800000).toISOString().slice(0, 10),
      "Choose today or a future date.",
      422,
    );
  if (k === "claim") {
    ensure(c.actor.uid && b.reference, "Sign in and choose a verified unit.", 403);
    const w = await read<{ customerId: string; status: string }>(
      c.tx,
      "warranty_registrations",
      key.parse(b.reference),
    );
    ensure(w?.customerId === c.actor.uid && w.status === "verified", "Select a verified warranty.", 403);
  }
  if (k === "warranty") {
    ensure(
      b.serials.length && new Set(b.serials.map((x) => x.toUpperCase())).size === b.serials.length,
      "Enter distinct serial numbers.",
      422,
    );
    if (!legacy)
      ensure(
        b.date &&
          b.date <= new Date(c.now + 19800000).toISOString().slice(0, 10) &&
          b.models.length === 1 &&
          (b.reference || b.files.length),
        "Add the model, purchase date, serials and a purchase reference or proof.",
        422,
      );
  }
  if (k === "quotation" || k === "fleet") ensure(b.models.length, "Choose the required equipment.", 422);
  const retail = b.models.filter((id) => !companies.includes(id));
  const products = retail.length ? await getProducts(retail, c.tx) : [];
  ensure(
    retail.every((id) => products.some((p) => p.id === id && (k === "warranty" || p.published))),
    "A selected item needs review.",
    422,
  );
  if (b.files.length) {
    ensure(!!c.actor.browser && new Set(b.files).size === b.files.length, "Check the selected files.", 422);
    const files = await c.tx.getAll(...b.files.map((id) => doc("files", id)));
    for (const snap of files) {
      const f = snap.data() as Uploaded | undefined;
      ensure(
        f &&
          f.owner === c.actor.browser &&
          f.purpose === (k === "claim" ? "service" : k) &&
          f.reservation === c.op &&
          !f.attached &&
          ["quarantined", "clean"].includes(f.state) &&
          f.createdAt > c.now - uploadWindow,
        "A file is missing, rejected or expired. Upload it again.",
        422,
      );
    }
  }
  const id = randomUUID(),
    ref = issue(c, "case", id, k === "partner" ? "B2B" : k === "application" ? "JOB" : "HC");
  const row: CaseRow = {
    id,
    ref,
    kind: k,
    role,
    status: "received",
    createdAt: c.now,
    updatedAt: c.now,
    responded: 0,
    version: 1,
    customerId: role === "service" ? c.actor.uid || "" : "",
    next: "Awaiting staff review",
    visit: "",
    quote: 0,
    outcome: "",
    certificate: "",
  };
  c.tx.create(doc("cases", id), row);
  c.tx.create(doc("caseDetails", id), {
    ...b,
    snapshot: products.map((p) => ({ sku: p.sku, version: p.version, warranty: p.warranty })),
    notice: "contact-v1",
    at: c.now,
  });
  for (const f of b.files) c.tx.update(doc("files", f), { attached: id });
  if (k === "partner")
    c.tx.create(doc("partner_inquiries", id), { leadId: ref, status: "NEW_LEAD", id, createdAt: c.now });
  if (["warranty", "service", "claim"].includes(k))
    c.tx.create(doc("support_tickets", id), { referenceId: ref, status: "OPEN", id, createdAt: c.now });
  task(c, id, ref, k, role, caseTitles[k], 0, "case");
  audit(c, "intake", id, ref, k);
  return { id, ref };
}
export async function caseDetail(a: Actor, id: string) {
  const row = (await doc("cases", id).get()).data() as CaseRow | undefined;
  if (!row) notFound();
  requireRole(a, row.role);
  const details = (await doc("caseDetails", id).get()).data() as Intake;
  const history = (
    await doc("cases", id).collection("events").orderBy("at", "desc").limit(40).get()
  ).docs.map((d) => d.data());
  const files = await Promise.all(
    details.files.map(async (id) => ({
      id,
      state: (await doc("files", id).get()).get("state") || "missing",
    })),
  );
  return { row, details, history, files };
}
export async function caseEvent(c: Change, id: string, body: unknown) {
  const d = z
    .strictObject({
      version: revision,
      status: text(40),
      reason: note,
      next: text(250),
      visit: z.string().max(160).default(""),
      quote: amount.default(0),
      certificate: z.string().max(100).default(""),
    })
    .parse(body);
  const row = await read<CaseRow>(c.tx, "cases", id);
  if (!row) notFound();
  const staff = requireRole(c.actor, row.role);
  ensure(
    row.version === d.version && steps(row.kind, row.status).includes(d.status),
    "This request has changed. Check the next step.",
  );
  const b = await read<CaseDetails>(c.tx, "caseDetails", id);
  if (!b) notFound();
  if (d.status === "scheduled") ensure(d.visit, "Record the appointment.", 422);
  if (d.certificate)
    ensure(row.kind === "recycling" && d.status === "collected", "Verify collection first.");
  if (d.quote) ensure(["fleet", "quotation", "survey"].includes(row.kind), "Select a quotation first.");
  const close = await finishTask(c.tx, id + "_" + row.kind);
  const units =
    row.kind === "warranty" && b.serials.length
      ? await c.tx.getAll(...b.serials.map((_, i) => doc("warranty_registrations", id + "_" + i)))
      : [];
  const resolved = ["resolved", "verified", "declined"].includes(d.status);
  if (row.kind === "warranty" && d.status === "verified") {
    ensure(
      (b.reference || b.files.length) && b.date && b.models.length,
      "A purchase record and model are required.",
    );
    if (b.files.length) {
      const files = await c.tx.getAll(...b.files.map((f) => doc("files", f)));
      ensure(
        files.every((f) => f.get("state") === "clean"),
        "Wait for the evidence scan.",
      );
    }
    const keys = await c.tx.getAll(
      ...b.serials.map((serial) => doc("registeredSerials", digest(serial.toUpperCase()))),
    );
    ensure(
      keys.every((r) => !r.exists || r.get("case") === id),
      "A serial is already registered. Review ownership first.",
    );
    keys.forEach((s) => c.tx.set(s.ref, { case: id, at: c.now }));
  }
  if (row.kind === "warranty") {
    const product = b.snapshot?.[0];
    units.forEach((unit, i) => {
      if (unit.exists) c.tx.update(unit.ref, { status: d.status, updatedAt: c.now });
      else if (d.status === "verified")
        c.tx.create(unit.ref, {
          id: unit.id,
          case: id,
          ref: row.ref,
          serial: b.serials[i],
          sku: product?.sku || "",
          purchase: b.date,
          proof: b.reference,
          warranty: product?.warranty || "Under review",
          customerId: row.customerId,
          status: d.status,
          updatedAt: c.now,
        });
    });
  }
  const change = {
    status: d.status,
    version: row.version + 1,
    updatedAt: c.now,
    responded: row.responded || c.now,
    next: d.next,
    visit: d.visit || row.visit,
    quote: d.quote || row.quote,
    certificate: d.certificate || row.certificate,
    outcome: resolved ? d.next : "",
  };
  c.tx.update(doc("cases", id), change);
  c.tx.create(doc("cases", id).collection("events").doc(), { ...d, at: c.now, by: staff.id });
  if (resolved) close();
  else task(c, id, row.ref, row.kind, row.role, d.next, 0, "case");
  audit(c, "case", id, row.ref, d.status);
  return { id, ref: row.ref, version: change.version };
}
export async function subscribe(c: Change, body: unknown, withdraw = false) {
  const d = z.strictObject({ email, consent: z.literal(true) }).parse(body);
  const id = digest(d.email.toLowerCase()),
    ref = doc("subscriptions", id);
  const old = await c.tx.get(ref);
  if (!withdraw || old.exists) {
    c.tx.set(ref, {
      email: d.email.toLowerCase(),
      subscribed: !withdraw,
      updatedAt: c.now,
      consent: "newsletter-v1",
    });
    c.tx.create(doc("consents", c.op), {
      subscription: id,
      scope: "newsletter",
      at: c.now,
      action: withdraw ? "withdraw" : "subscribe",
    });
  }
  return { received: true };
}
