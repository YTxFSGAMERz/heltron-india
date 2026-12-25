import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { getFirestore } from "firebase-admin/firestore";
import { Client, base, target, seed, demoOnly } from "./emulator.mjs";
await target();
await seed();
const db = getFirestore(demoOnly()),
  id = () => crypto.randomUUID();
const mobile = "90000" + String(Date.now()).slice(-5);
const [customer, outsider, staff, sales, care, recruiter] = await Promise.all([
  new Client().init().then((c) => c.customer(mobile)),
  new Client().init(),
  ...["owner", "sales", "service", "recruitment"].map((r) => new Client().init().then((c) => c.staff(r))),
]);
const post = (c, url, body, expected) => c.request(url, { body, expected });
const entry = {
  name: "Demo applicant",
  phone: mobile,
  consent: true,
  message: "Local test only",
  pin: "560078",
  city: "Test town",
  email: "qa-" + id().slice(0, 8) + "@example.com",
};
const product = (await customer.request("/products")).products.find((x) => x.sku === "HTB-150TT");
const fleet = (await customer.request("/products")).products.find((x) => x.sku === "HER-120TR");
const enterprise = JSON.parse(await readFile("src/config/catalog.json", "utf8")).enterprise.flatMap((p) =>
  p.models.map((x) => x.sku),
);
const file = async (purpose, bytes, media, reservation) => {
  const start = await post(customer, "/files", {
    type: media,
    purpose,
    size: bytes.length,
    reservation,
  });
  const endpoint = "/files/" + start.id;
  const send = (c, body, expected) =>
    c.request(endpoint, {
      method: "PUT",
      body,
      expected,
      headers: { "content-type": "application/octet-stream" },
    });
  await send(outsider, bytes, 404);
  await send(customer, bytes.subarray(0, bytes.length - 1), 422);
  await send(customer, Buffer.alloc(bytes.length), 422);
  assert.equal((await send(customer, bytes)).state, "quarantined");
  assert.equal((await send(customer, bytes)).state, "quarantined");
  return start.id;
};
const details = (actor, id) => actor.request("/admin/cases/" + id);
const event = async (actor, id, status, patch = {}, expected) => {
  const { row } = await details(actor, id);
  return post(
    actor,
    "/admin/cases/" + id + "/events",
    { version: row.version, status, reason: "Staff assessment", next: "Customer next step", ...patch },
    expected,
  );
};
async function send(kind, patch, role, expected = 200, requestKey = id()) {
  const data = { ...entry, kind, ...patch };
  const key = requestKey,
    endpoint = kind === "application" ? "/applications" : "/enquiries";
  const first = await customer.request(endpoint, { body: data, expected, key });
  if (expected !== 200) return;
  const second = await customer.request(endpoint, { body: data, key });
  assert.equal(first.id, second.id);
  const result = await details(staff, first.id);
  assert.equal(result.row.role, role);
  assert.equal(result.row.status, "received");
  assert.equal(result.row.ref, first.ref);
  assert.equal((await db.doc("tasks/" + first.id + "_" + kind).get()).get("open"), true);
  assert.equal((await db.doc("references/" + first.ref).get()).get("id"), first.id);
  const rows = await staff.request("/admin/cases?role=" + role + "&q=" + first.ref);
  assert.equal(rows.rows.length, 1);
  await customer.request("/admin/cases/" + first.id, { expected: 401 });
  return first;
}

console.log("Testing all public enquiry types, correct queues and duplicate submissions.");
const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
for (const k of ["contact", "privacy"]) await send(k, {}, "enquiries");
for (const k of ["ownership", "return", "cancellation"]) await send(k, { reference: "QA-test" }, "service");
for (const k of ["visit", "press"]) await send(k, { date: today }, "enquiries");
await send("visit", { date: "2001-01-01" }, "enquiries", 422);
await send("callback", {}, "sales");
await send("survey", { message: "3000 INR/month, 8 INR per kWh, estimate 4 kW" }, "sales");
await send("fleet", { models: [fleet.id], quantity: 12 }, "sales");
const quote = await send("quotation", { models: enterprise }, "sales");
assert.deepEqual((await details(sales, quote.id)).details.models, enterprise);
await send("partner", { company: "Local business" }, "partners");
const pickup = await send("recycling", { quantity: 2 }, "enquiries");
assert.equal((await details(staff, pickup.id)).details.quantity, 2);
await event(staff, pickup.id, "acknowledged", { certificate: "early" }, 409);
await event(staff, pickup.id, "acknowledged");
await event(staff, pickup.id, "scheduled", { visit: "Demo appointment" });
await event(staff, pickup.id, "collected", { certificate: "Receipt-" + id().slice(0, 8) });
await event(staff, pickup.id, "resolved");
await post(customer, "/enquiries", { ...entry, kind: "contact", consent: false }, 422);
await post(customer, "/subscriptions", { email: entry.email, consent: true });
await post(customer, "/subscriptions", { email: entry.email.toUpperCase(), consent: true });
const subs = await db.collection("subscriptions").where("email", "==", entry.email).get();
assert.equal(subs.size, 1);
await post(customer, "/subscriptions/withdraw", { email: entry.email, consent: true });
assert.equal((await subs.docs[0].ref.get()).get("subscribed"), false);
await outsider.request("/subscriptions", { expected: 404 });

console.log("Testing private files, interrupted uploads and reviewed dealer warranties.");
const invalidFileKey = id();
await post(
  customer,
  "/files",
  { purpose: "application", type: "image/png", size: 1, reservation: invalidFileKey },
  422,
);
await post(
  customer,
  "/files",
  { purpose: "warranty", type: "image/gif", size: 10, reservation: invalidFileKey },
  422,
);
await post(
  customer,
  "/files",
  {
    purpose: "warranty",
    type: "image/png",
    size: 3 * 1024 * 1024 + 1,
    reservation: invalidFileKey,
  },
  422,
);
const bulkSerials = Array.from({ length: 25 }, (_, i) => "BULK-" + i + "-" + id());
const bulk = await send(
  "warranty",
  { models: [product.id], serials: bulkSerials, reference: "Dealer invoice", date: today },
  "service",
);
assert.deepEqual((await details(care, bulk.id)).details.serials, bulkSerials);
assert.equal(
  (await db.collection("warranty_registrations").where("case", "==", bulk.id).get()).size,
  0,
);
const warrantyKey = id();
const proof = await file(
  "warranty",
  await readFile("public/finder/heltron-wordmark.png"),
  "image/png",
  warrantyKey,
);
const registration = { models: [product.id], serials: [id(), id()], files: [proof], date: today };
const w = await send("warranty", registration, "service", 200, warrantyKey);
const pendingUnits = () => db.collection("warranty_registrations").where("case", "==", w.id).get();
assert.equal((await pendingUnits()).size, 0);
await send("warranty", registration, "service", 422);
await send("warranty", { ...registration, serials: ["dup", "DUP"] }, "service", 422);
await event(care, w.id, "acknowledged");
assert.equal((await pendingUnits()).size, 0);
await event(care, w.id, "verified", {}, 409);
assert.equal((await pendingUnits()).size, 0);
await care.request("/admin/files/" + proof, { expected: 423 });
await sales.request("/admin/files/" + proof, { expected: 403 });
await outsider.request("/admin/files/" + proof, { expected: 401 });
// Trusted scanner fixture for this local PNG. Production scan is a separate release gate.
await db.doc("files/" + proof).update({ state: "clean", scannedAt: Date.now() });
await event(care, w.id, "verified");
assert.equal((await pendingUnits()).size, 2);
const units = (await customer.request("/me/warranties")).rows.filter((x) => x.ref === w.ref);
assert.equal(units.length, 2);
assert(units.every((x) => x.status === "verified" && x.warranty === product.warranty));
const claim = await send("claim", { reference: units[0].id }, "service");
await post(outsider, "/enquiries", { ...entry, kind: "claim", reference: units[0].id }, 403);
await event(care, claim.id, "acknowledged");
await event(care, claim.id, "scheduled", { visit: "Tomorrow" });
await event(care, claim.id, "visit missed");
await event(care, claim.id, "scheduled", { visit: "New appointment" });
for (const state of ["in progress", "repaired", "follow-up", "resolved", "reopened"])
  await event(care, claim.id, state);
assert.equal((await details(care, claim.id)).row.status, "reopened");
const service = await send("service", { reference: w.ref }, "service");
const record = await details(care, service.id);
assert.equal(record.row.responded, 0);
await event(care, service.id, "acknowledged");
assert((await details(care, service.id)).row.responded > 0);
const visible = (await customer.request("/me/service")).rows;
assert(visible.some((x) => x.ref === w.ref));
assert(!visible.some((x) => [quote.ref, pickup.ref].includes(x.ref)));
assert(!JSON.stringify(visible).includes(mobile));
console.log("Testing private hiring workflow and permissions.");
const applicationKey = id();
const cv = await file(
  "application",
  Buffer.from("%PDF-1.4\n%Local test fixture\n%%EOF\n"),
  "application/pdf",
  applicationKey,
);
await send("application", { job: "general", files: [cv] }, "recruitment", 422);
await send("application", { job: "no-such-position", files: [cv] }, "recruitment", 409, applicationKey);
const apply = await send("application", { job: "general", files: [cv] }, "recruitment", 200, applicationKey);
assert.equal((await details(recruiter, apply.id)).details.files[0], cv);
await sales.request("/admin/cases/" + apply.id, { expected: 403 });
await care.request("/admin/files/" + cv, { expected: 403 });
await recruiter.request("/admin/files/" + cv, { expected: 423 });
await customer.request("/me/applications", { expected: 404 });
const response = await fetch(base + "/api/admin/files/" + proof, {
  headers: { cookie: [...care.cookies].map(([k, v]) => k + "=" + v).join("; ") },
});
assert.equal(response.status, 200);
assert.match(response.headers.get("cache-control"), /no-store/);
assert.deepEqual(
  Buffer.from(await response.arrayBuffer()),
  await readFile("public/finder/heltron-wordmark.png"),
);
console.log(
  "All intake channels, isolated evidence, linked warranty, claims, consent and recruiter access passed.",
);
