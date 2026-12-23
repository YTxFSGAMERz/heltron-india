import assert from "node:assert/strict";
import { getFirestore } from "firebase-admin/firestore";
import { Client, target, demoOnly, seed } from "../../scripts/commerce/emulator.mjs";
await target();
await seed();
const db = getFirestore(demoOnly()),
  guest = await new Client().init(),
  second = await new Client().init();
const list = await guest.request("/products");
assert.equal(list.products.length, 9);
const product = list.products.find((p) => p.sku === "HTB-150TT");
const known = await guest.request("/pincode?pin=562130"),
  unknown = await guest.request("/pincode?pin=999999");
assert.equal(known.city, "Nelamangala");
assert(unknown.manualReview && !unknown.codAvailable && !unknown.freeInstallation);
await guest.request("/pincode?pin=abcdef", { expected: 400 });
await guest.request("/orders", { expected: 403 });
const one = [{ id: product.id, quantity: 1 }];
const old = {
  requestId: crypto.randomUUID(),
  items: one,
  paymentMethod: "cod",
  slot: "morning",
  customer: { fullName: "Demo", phone: "9000000000" },
  shippingAddress: { line1: "Example", pincode: "562130" },
};
const cod = await guest.request("/orders", { body: old, key: old.requestId, expected: 201 });
assert.equal(cod.receipt.payment.amount, 11999);
assert.equal((await guest.request("/orders", { body: old, key: old.requestId })).orderId, cod.orderId);
await guest.request("/orders", { body: { ...old, paymentMethod: "online" }, expected: 400 });
const partner = await guest.request("/partner", {
  body: { contactPerson: "Example", phone: "9000000000", businessName: "Example dealer" },
});
assert.equal(
  (await db.doc("partner_inquiries/" + partner.firestoreId).get()).get("leadId"),
  partner.leadId,
);
const warranty = await guest.request("/support", {
  body: {
    customerName: "Demo",
    phone: "9000000000",
    type: "WARRANTY_REGISTRATION",
    serialNumber: "DEMO-TEST-1",
  },
});
assert.equal(
  (await db.doc("support_tickets/" + warranty.firestoreId).get()).get("referenceId"),
  warranty.referenceId,
);
await guest.request("/support", { body: { customerName: "Example" }, expected: 422 });
const key = crypto.randomUUID(),
  body = { items: one, exchange: true, pin: "999999" };
const draft = await guest.request("/drafts", { key, body, expected: 201 });
assert.equal(draft.estimate.total, 999900);
assert.equal((await guest.request("/drafts", { key, body })).ref, draft.ref);
await guest.request("/drafts", { key, body: { ...body, exchange: false }, expected: 409 });
await second.request("/orders/" + draft.id, { expected: 404 });
await guest.request("/drafts", { body: { ...body, total: 0 }, expected: 422 });
await guest.request("/drafts", { body, headers: { "x-heltron-csrf": "wrong" }, expected: 403 });
await guest.request("/drafts/" + draft.id + "/callbacks", { body: { phone: "9000000000", consent: true } });
const staff = await (await new Client().init()).staff();
let tasks = await staff.request("/admin/tasks");
while (!tasks.rows.some((row) => row.ref === draft.ref) && tasks.after) {
  tasks = await staff.request("/admin/tasks?after=" + encodeURIComponent(tasks.after));
}
assert(tasks.rows.some((row) => row.ref === draft.ref));
const order = "/admin/orders/" + draft.id;
const staffAction = async (op, fields) => {
  const { order: o } = await staff.request(order);
  return staff.request(order + "/" + op, { body: { version: o.version, ...fields } });
};
await staffAction("contact", {
  name: "Example",
  phone: "9000000000",
  pin: "999999",
  address: "Test address",
  city: "Test city",
  channel: "phone",
});
await staffAction("reserve", { until: Date.now() + 3600000, location: "main", reason: "Customer review" });
const terms = {
  credit: 150000,
  delivery: 0,
  installation: 0,
  adjustment: 0,
  scope: "Delivery confirmed",
  reason: "Inspected exchange",
  cod: false,
  expires: Date.now() + 86400000,
  location: "main",
};
await staff.request(order + "/offers", { body: { ...terms, version: 4 }, expected: 409 });
await staffAction("checks", { kind: "inspection", note: "Inspected" });
await staffAction("offers", terms);
await staffAction("confirm", { offer: 1, verified: true });
const ready = (await guest.request("/orders/" + draft.id)).order;
assert.equal(ready.offer.total, 1049900);
assert.equal(ready.approved, null);
const payment = {
  offer: 1,
  amount: 1049900,
  method: "transfer",
  verified: true,
  evidence: crypto.randomUUID(),
};
await staff.request(order + "/payment", { body: { ...payment, version: ready.version }, expected: 409 });
const accept = { version: 1, total: 1049900, action: "accept" };
await Promise.all([
  guest.request("/orders/" + draft.id + "/decisions", { body: accept }),
  staff.request(order + "/whatsapp-decision", { body: { ...accept, note: "Example accepted reply" } }),
]);
assert.equal((await db.collection("orders/" + draft.id + "/decisions").get()).size, 1);
await staffAction("payment", payment);
await staffAction("fulfilment", {
  action: "dispatch",
  note: "Example courier",
  serials: [crypto.randomUUID()],
});
await staffAction("fulfilment", { action: "deliver", note: "Delivered" });
const end = (await guest.request("/orders/" + draft.id)).order;
assert.equal(end.state, "closed");
assert.equal(end.paid, 1049900);
assert.equal(end.fulfilment, "delivered");
assert(!("browser" in end) && !("customerId" in end) && !("memo" in end));
assert.equal((await db.collection("payments").where("order", "==", draft.id).get()).size, 1);
assert.equal((await db.collection("stockMovements").where("order", "==", draft.id).get()).size, 2);
console.log(
  "Five API routes, private drafts, callbacks, staff review, inspection, reservation, concurrent approvals, money and delivery passed.",
  draft.ref,
);
