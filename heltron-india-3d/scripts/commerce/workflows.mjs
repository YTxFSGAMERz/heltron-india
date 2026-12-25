/** End-to-end emulator checks. No secrets, live identities or network destinations. */
import assert from "node:assert/strict";
import { getFirestore } from "firebase-admin/firestore";
import { Client, target, demoOnly, seed } from "./emulator.mjs";
await target();
await seed();
const db = getFirestore(demoOnly());
const id = () => crypto.randomUUID();
const checkId = id().slice(0, 8);
const mobile = "90000" + String(Date.now()).slice(-5);
const init = () => new Client().init();
const [user, other, visitor, owner, sales, inventory, dispatch, finance, service] = await Promise.all([
  init().then((c) => c.customer(mobile)),
  init().then((c) => c.customer("80000" + mobile.slice(5))),
  init(),
  ...["owner", "sales", "inventory", "dispatch", "finance", "service"].map((r) =>
    init().then((c) => c.staff(r)),
  ),
]);
const list = (await visitor.request("/products")).products;
const product = (sku) => list.find((p) => p.sku === sku);
const cell = product("HTB-150TT"),
  unit = product("HI-3500HC"),
  pack = product("HSP-3KW-OG");
const lines = [{ id: cell.id, quantity: 1 }];
const post = (actor, path, body, expected) => actor.request(path, { body, expected });
const get = async (oid) => (await sales.request("/admin/orders/" + oid)).order;
async function change(who, oid, action, d = {}, expected) {
  const o = await get(oid);
  return post(who, "/admin/orders/" + oid + "/" + action, { version: o.version, ...d }, expected);
}
const stock = (location, p) =>
  db
    .doc("inventory/" + location + "__" + p.id)
    .get()
    .then((r) => r.data());
const contacts = {
  name: "Demo contact",
  phone: mobile,
  pin: "560078",
  address: "Example apartment",
  city: "Test town",
  channel: "phone",
};
const offer = (patch = {}) => ({
  credit: 0,
  delivery: 0,
  installation: 0,
  adjustment: 0,
  scope: "No extras",
  reason: "Terms reviewed",
  cod: false,
  location: "main",
  expires: Date.now() + 86400000,
  ...patch,
});
async function request(client = user, basket = {}) {
  const { id: oid, ref } = await post(client, "/drafts", { items: lines, ...basket }, 201);
  await change(sales, oid, "contact", contacts);
  return { oid, ref };
}
async function confirm(oid, patch = {}) {
  await change(sales, oid, "offers", offer(patch));
  const { offer: t } = await get(oid);
  await change(sales, oid, "confirm", { offer: t.version, verified: true });
  return t;
}
const record = (oid, who = user) => who.request("/orders/" + oid);
const acct = (actor, type) => actor.request("/me/" + type);
const guest = async (oid, revoke = false) => change(sales, oid, "guest-links", { revoke });
const exchange = (actor, r, expected) =>
  post(actor, "/guest/exchange", { token: r.path.split("#")[1] }, expected);

console.log("Testing guest grants, callbacks, roles, stale versions, ownership and staff revocation.");
const editable = await post(visitor, "/drafts", { items: lines });
const endpoint = "/drafts/" + editable.id;
const revision = { items: [{ id: cell.id, quantity: 2 }], version: 1 };
await user.request(endpoint, { method: "PATCH", body: revision, expected: 404 });
await visitor.request(endpoint, { method: "PATCH", body: revision });
await visitor.request(endpoint, { method: "PATCH", body: revision, expected: 409 });
const amended = await visitor.request(endpoint);
assert.equal(amended.order.estimate.total, 2 * cell.sellingPrice * 100);
await post(visitor, endpoint + "/handoff", { version: 2, channel: "whatsapp" });
await visitor.request(endpoint, { method: "PATCH", body: { version: 3, items: lines }, expected: 409 });
assert.equal((await visitor.request(endpoint)).order.state, "draft");
const draft = await post(visitor, "/drafts", { items: lines });
await post(visitor, "/drafts/" + draft.id + "/callbacks", { phone: mobile, consent: true });
await change(sales, draft.id, "guest-links", { revoke: false }, 409);
await post(user, "/drafts/" + draft.id + "/callbacks", { phone: mobile, consent: true }, 404);
await change(sales, draft.id, "contact", contacts);
assert(
  !(await acct(user, "orders")).rows.some((o) => o.id === draft.id),
  "Matching mobile numbers must not auto-link records.",
);
await other.request("/orders/" + draft.id, { expected: 404 });
const invalid = await guest(draft.id),
  valid = await guest(draft.id);
const priv = await init();
await exchange(priv, invalid, 404);
await exchange(priv, valid);
await exchange(await init(), valid, 404);
const guestView = await record(draft.id, priv);
assert.equal(guestView.order.ref, draft.ref);
for (const key of [
  "customerId",
  "browser",
  "hold",
  "memo",
  "address",
  "phone",
  "email",
  "reason",
  "contact",
  "checks",
  "evidence",
])
  assert(!Object.hasOwn(guestView.order, key), key + " leaked");
await visitor.request("/orders/" + draft.id, { expected: 404 });
await guest(draft.id, true);
await priv.request("/orders/" + draft.id, { expected: 404 });
const stale = await guest(draft.id);
const grants = await db.collection("guestGrants").where("id", "==", draft.id).get();
for (const s of grants.docs) await s.ref.update({ until: Date.now() - 1 });
await exchange(priv, stale, 404);
const link = {
  type: "order",
  customer: user.uid,
  verified: true,
  reason: "Verified ID in person",
  version: (await get(draft.id)).version,
};
await post(service, "/admin/customer-links/" + draft.id + "/review", link, 403);
await post(sales, "/admin/customer-links/" + draft.id + "/review", link);
assert((await acct(user, "orders")).rows.some((o) => o.id === draft.id));
await post(sales, "/admin/customer-links/" + draft.id + "/review", {
  ...link,
  customer: "",
  version: link.version + 1,
});
await user.request("/orders/" + draft.id, { expected: 404 });
await sales.request("/admin/staff", { expected: 403 });
await service.request("/admin/catalogue", { expected: 403 });
await inventory.request("/admin/payments", { expected: 403 });
await user.request("/admin/me", { expected: 401 });
const permissions = (await owner.request("/admin/staff")).rows.find((x) => x.id === "demo-service");
const grant = {
  name: permissions.name,
  roles: permissions.roles,
  version: permissions.version,
  reason: "Emulator revocation test",
  active: false,
};
await post(owner, "/admin/staff/demo-service/permissions", grant);
try {
  await service.request("/admin/me", { expected: 403 });
} finally {
  await post(owner, "/admin/staff/demo-service/permissions", {
    ...grant,
    active: true,
    version: grant.version + 1,
  });
}
assert.equal((await service.request("/admin/me")).staff.id, "demo-service");
await visitor.request("/drafts", {
  body: { items: lines },
  headers: { origin: "https://invalid.example" },
  expected: 403,
});

console.log("Testing atomic reservation of the last four-battery set and task assignment races.");
const location = "qa-" + checkId,
  items = [
    { id: cell.id, quantity: 4 },
    { id: unit.id, quantity: 1 },
  ];
for (const item of items)
  await post(inventory, "/admin/inventory/adjust", {
    location,
    version: 0,
    product: item.id,
    quantity: item.quantity,
    reason: "Only set in location",
  });
const orders = await Promise.all([request(user, { items }), request(user, { items })]);
const taskId = orders[0].oid + "_review";
const task = await db.doc("tasks/" + taskId).get();
const claims = await Promise.all(
  [owner, sales].map((a) =>
    a.request("/admin/tasks/" + taskId + "/claim", {
      skip: true,
      body: { version: task.get("version"), action: "claim" },
    }),
  ),
);
assert.deepEqual(claims.map((r) => r.http).sort(), [200, 409]);
const until = Date.now() + 86400000;
const holds = await Promise.all(
  orders.map(({ oid }, i) =>
    (i ? owner : inventory).request("/admin/orders/" + oid + "/reserve", {
      skip: true,
      body: { version: 2, location, until, reason: "Complete set" },
    }),
  ),
);
assert.deepEqual(holds.map((r) => r.http).sort(), [200, 409]);
const winner = orders[holds.findIndex((r) => r.success)].oid,
  loser = orders[holds.findIndex((r) => !r.success)].oid;
assert.equal((await stock(location, cell)).reserved, 4);
assert.equal((await stock(location, unit)).reserved, 1);
assert.equal((await get(loser)).hold, null);
await post(
  inventory,
  "/admin/inventory/adjust",
  { location, version: 2, product: unit.id, quantity: -1, reason: "Reject reduction" },
  409,
);
await db.doc("orders/" + winner).update({ "hold.until": Date.now() - 2000 });
await db.doc("reservations/" + winner).update({ until: Date.now() - 2000 });
await db.doc("tasks/" + winner + "_hold").update({ due: Date.now() - 2000 });
const daily = await inventory.request("/admin/tasks");
assert(daily.rows.some((r) => r.source === winner && r.open && r.due < Date.now()));
assert.equal((await stock(location, cell)).reserved, 4);
await change(inventory, winner, "extend", { until: until + 10000, reason: "Renew" });
await post(user, "/orders/" + winner + "/requests", {
  version: (await get(winner)).version,
  action: "cancellation",
  reason: "Tests complete",
});
await change(service, winner, "returns", { action: "cancel", reason: "Customer request" });
assert.equal((await stock(location, cell)).reserved, 4);
await change(inventory, winner, "release", { reason: "Cancellation approved" });
await change(inventory, winner, "release", { reason: "No double release" }, 409);
assert.equal((await stock(location, cell)).reserved, 0);
assert.equal((await stock(location, unit)).reserved, 0);
await change(inventory, loser, "reserve", { until, location, reason: "Set is free again" });
await change(inventory, loser, "release", { reason: "End review" });

console.log("Testing mixed requests, split consent and stock checks.");
const mixed = (
  await request(user, {
    items: [...lines, { id: pack.id, quantity: 1 }],
    coupon: "POWER500",
    exchange: true,
  })
).oid;
await change(sales, mixed, "offers", offer(), 409);
const split = { items: [pack.id], reason: "Customer agreed to standalone survey", consent: true };
await change(sales, mixed, "split", { ...split, consent: false }, 422);
const moved = await change(sales, mixed, "split", split);
await change(sales, mixed, "split", split, 409);
assert.equal((await get(moved.id)).parent, mixed);
assert.equal((await get(mixed)).estimate.credit, 200000);
assert.equal((await get(moved.id)).estimate.credit, 0);
assert.equal((await get(moved.id)).estimate.discount, 0);
assert.equal((await get(mixed)).estimate.discount, 50000);
await change(sales, moved.id, "offers", offer(), 409);
await change(sales, moved.id, "checks", { kind: "survey", note: "Reviewed at site" });
assert((await confirm(moved.id)).needsApproval);

console.log("Testing phone orders, changed totals, disputes, expiry and stale approvals.");
const phoneOrder = await post(sales, "/admin/phone-orders", {
  name: "Caller",
  phone: mobile,
  basket: { items: lines },
  consent: true,
});
const oid = phoneOrder.id;
assert.equal((await get(oid)).customerId, "");
await change(sales, oid, "contact", contacts);
const quote = await confirm(oid, { delivery: 15000 });
const accept = { action: "accept", total: quote.total, version: quote.version };
const supportTrack = await change(service, oid, "guest-links", { revoke: false }),
  supportGuest = await init();
await exchange(supportGuest, supportTrack);
assert.equal((await record(oid, supportGuest)).order.ref, phoneOrder.ref);
await post(supportGuest, "/orders/" + oid + "/decisions", accept, 404);
await post(
  supportGuest,
  "/orders/" + oid + "/requests",
  {
    version: (await get(oid)).version,
    action: "cancellation",
    reason: "Read-only support grant",
  },
  404,
);
const track = await guest(oid);
await exchange(priv, track);
await post(priv, "/orders/" + oid + "/decisions", { ...accept, total: 1 }, 409);
await post(priv, "/orders/" + oid + "/decisions", accept);
await change(sales, oid, "whatsapp-decision", { ...accept, action: "question", note: "Conflicting reply" });
assert.equal((await get(oid)).decision, "questioned");
const transfer = {
  amount: quote.total,
  method: "transfer",
  offer: quote.version,
  evidence: id(),
  verified: true,
};
await change(finance, oid, "payment", transfer, 409);
await post(priv, "/orders/" + oid + "/decisions", accept, 409);
const second = await confirm(oid, { delivery: 10000 });
await post(priv, "/orders/" + oid + "/decisions", accept, 409);
await db.doc("orders/" + oid).update({ "offer.expires": Date.now() - 5000 });
await post(
  priv,
  "/orders/" + oid + "/decisions",
  { ...accept, total: second.total, version: second.version },
  409,
);
await change(finance, oid, "payment", { ...transfer, offer: second.version, amount: second.total }, 409);

const separated = await request(user),
  ownerTrack = await change(owner, separated.oid, "guest-links", { revoke: false }),
  ownerGuest = await init();
await exchange(ownerGuest, ownerTrack);
await post(ownerGuest, "/orders/" + separated.oid + "/requests", {
  version: (await get(separated.oid)).version,
  action: "cancellation",
  reason: "Separation of duties check",
});
await change(owner, separated.oid, "returns", { action: "cancel", reason: "Self approval" }, 403);
await change(service, separated.oid, "returns", { action: "cancel", reason: "Independent review" });
assert.equal((await get(separated.oid)).state, "cancelled");

console.log("Testing COD dispatch, failure, rescheduling, collection and return with partial refund.");
const cod = (await request(user, { cod: true, installation: true })).oid;
const latest = await confirm(cod, { cod: true, installation: 25000 });
const shipment = { action: "dispatch", serials: [id()], note: "Local consignment" };
await change(dispatch, cod, "fulfilment", shipment, 409);
await post(user, "/orders/" + cod + "/decisions", {
  action: "accept",
  version: latest.version,
  total: latest.total,
});
const delivery = (action, data = {}, expected) =>
  change(dispatch, cod, "fulfilment", { action, note: "Test " + action, ...data }, expected);
const start = (await stock("main", cell)).onHand;
await delivery("schedule");
await delivery("dispatch", shipment);
await delivery("dispatch", shipment, 409);
assert.equal((await stock("main", cell)).onHand, start - 1);
await delivery("failed");
await delivery("retry");
await delivery("deliver");
await delivery("install");
assert.equal((await get(cod)).state, "confirmed");
const cash = {
  amount: latest.total,
  offer: latest.version,
  method: "cash",
  evidence: id(),
  verified: true,
};
await change(finance, cod, "payment", cash, 409);
await delivery("cash", { cash: latest.total });
await change(finance, cod, "payment", cash);
await change(finance, cod, "payment", cash, 409);
assert.equal((await get(cod)).state, "closed");
await post(user, "/orders/" + cod + "/requests", {
  version: (await get(cod)).version,
  action: "return",
  reason: "Return test",
});
await change(service, cod, "returns", { action: "collect", reason: "Scheduled pickup" });
await change(inventory, cod, "returns", { action: "restock", reason: "No inspection yet" }, 409);
await change(service, cod, "returns", { action: "receive", reason: "Received" });
await change(inventory, cod, "returns", { action: "restock", reason: "Inspection passed" });
await change(inventory, cod, "returns", { action: "restock", reason: "No second restock" }, 409);
assert.equal((await stock("main", cell)).onHand, start);
const ledger = async () => await finance.request("/admin/orders/" + cod);
const receipt = (await ledger()).ledger[0];
const refund = { receipt: receipt.id, amount: 20000, reason: "Partial correction" };
await change(finance, cod, "refund", { ...refund, amount: latest.total + 1 }, 409);
for (const result of ["failed", "sent"]) {
  await change(finance, cod, "refund", refund);
  const entry = (await ledger()).refunds.find((r) => r.state === "approved");
  const resolve = { refund: entry.id, result, evidence: id() };
  await change(finance, cod, "reconcile", resolve);
  await change(finance, cod, "reconcile", resolve, 409);
  assert.equal((await ledger()).order.refunded, result === "sent" ? 20000 : 0);
}
const report = (await finance.request("/admin/reports?export=true")).report;
assert.equal(report.net, report.received - report.repaid);
assert(report.repaid >= 20000);
assert.equal((await ledger()).order.refundPending, 0);
console.log("Testing expiry of an approved order with a delivery schedule and reserved inventory.");
const renewal = (await request(user)).oid;
const initialTerms = await confirm(renewal, { delivery: 12000, cod: true });
const decideRenewal = (t, expected) =>
  post(
    user,
    "/orders/" + renewal + "/decisions",
    { action: "accept", total: t.total, version: t.version },
    expected,
  );
await decideRenewal(initialTerms);
await change(inventory, renewal, "reserve", {
  until: Date.now() + 86400000,
  location: "main",
  reason: "Keep reserved",
});
const scheduled = { action: "schedule", note: "Initial delivery window" };
const clear = { action: "unschedule", note: "Customer requested updated terms" };
await change(dispatch, renewal, "fulfilment", scheduled);
await change(dispatch, renewal, "fulfilment", clear, 409);
const held = (await stock("main", cell)).reserved;
assert.ok(held > 0);
await db.doc("orders/" + renewal).update({ "offer.expires": Date.now() - 1000 });
await change(dispatch, renewal, "fulfilment", { ...shipment, serials: [id()] }, 409);
await change(
  finance,
  renewal,
  "payment",
  { ...transfer, evidence: id(), offer: initialTerms.version, amount: initialTerms.total },
  409,
);
await change(sales, renewal, "fulfilment", clear, 403);
await change(dispatch, renewal, "fulfilment", clear);
await change(dispatch, renewal, "fulfilment", clear, 409);
const cleared = await get(renewal);
assert.equal(cleared.fulfilment, "waiting");
assert.equal(cleared.scheduled, "");
assert.ok(cleared.hold);
assert.equal((await stock("main", cell)).reserved, held);
for (const name of ["delivery", "followup", "review"]) {
  const item = await db.doc("tasks/" + renewal + "_" + name).get();
  assert.equal(item.get("open"), name === "review");
}
const newTerms = await confirm(renewal, { delivery: 12000, cod: true });
assert.equal(newTerms.total, initialTerms.total);
assert.ok(newTerms.needsApproval && newTerms.version > initialTerms.version);
await decideRenewal(initialTerms, 409);
await change(dispatch, renewal, "fulfilment", scheduled, 409);
await decideRenewal(newTerms);
await change(dispatch, renewal, "fulfilment", scheduled);
await change(inventory, renewal, "release", { reason: "End of test" });
assert.equal((await stock("main", cell)).reserved, held - 1);
console.log("Order, inventory and finance workflows passed.");
