import { test } from "node:test";
import assert from "node:assert/strict";
import { basket, contact, decision, intake, terms } from "../../src/commerce/contracts";
import {
  emptyBasket,
  calculate,
  reviewedCatalogue,
  permitted,
  roles,
  requirements,
  actionFor,
  paymentAllowed,
  money,
  CommerceError,
  type PublicOrder,
  type SaleProduct,
  type Basket,
  type Staff,
} from "../../src/commerce/model";
import { recent } from "../../src/commerce/server/session";
import { sizeHome, evening } from "../../src/components/finder/sizing";
import { readEnergy } from "../../src/components/finder/energyState";
import { sizeLoad } from "../../src/lib/power";
import { B2B_PRODUCTS } from "../../src/data/products";
import { steps, teams } from "../../src/commerce/cases";
import { guides } from "../../src/commerce/reading";
import { policies } from "../../src/commerce/policies";
import { existsSync } from "node:fs";
const find = (sku: string) => reviewedCatalogue.find((x) => x.sku === sku)!;
const line = (p: SaleProduct, n = 1) => ({ id: p.id, quantity: n });
const battery = find("HTB-150TT"),
  solar = find("HSB-150C10"),
  ev = find("HER-120TR"),
  kit = find("HSP-3KW-OG");
const price = (p: SaleProduct, n = 1, changes: Partial<Basket> = {}) =>
  calculate({ ...emptyBasket, items: [line(p, n)], ...changes }, reviewedCatalogue);

test("all records have distinct models, existing media and positive prices", () => {
  assert.equal(reviewedCatalogue.length, 9);
  const all = [
    ...reviewedCatalogue.map((p) => p.sku),
    ...B2B_PRODUCTS.flatMap((p) => p.models.map((m) => m.sku)),
  ];
  assert.equal(all.length, 20);
  assert.equal(new Set(all).size, 20);
  assert(!all.some((x) => /pulse|2027|lfp|lifepo4|smf|nps/i.test(x)));
  for (const p of reviewedCatalogue) {
    assert(existsSync("public" + p.image));
    assert.equal(price(p).total, p.sellingPrice * 100);
    assert(p.sellingPrice > 0 && p.mrp >= p.sellingPrice);
  }
});
test("rules are per product and use, additive and independent of an exchange", () => {
  assert.deepEqual(price(solar).required, []);
  assert.deepEqual(price(kit).required, ["survey"]);
  assert.deepEqual(price(ev).required, []);
  assert.deepEqual(price(ev, 1, { purpose: "fleet" }).required, ["quotation"]);
  assert.deepEqual(price(battery, 10).required, []);
  assert.deepEqual(price(battery, 11).required, ["quotation"]);
  const next = { ...battery, useRules: { fleet: ["survey" as const] }, version: 4 };
  assert.deepEqual(requirements(next, { ...emptyBasket, purpose: "fleet", exchange: true }, 1), [
    "survey",
    "inspection",
    "quotation",
  ]);
  assert.equal(actionFor(["survey", "quotation"]), "Request a quote");
  assert.equal(price(solar, 1, { items: [line(kit), line(solar), line(ev)] }).lines[1].check.length, 0);
  const many = { ...emptyBasket, items: [line(kit, 6), line(solar, 7), line(ev, 8)] };
  assert(calculate(many, reviewedCatalogue).lines.every((l) => l.check.includes("quotation")));
});
test("estimates are paise with bounded credits, irrespective of quantity", () => {
  assert.equal(money(1049900), "₹10,499");
  assert.equal(price(battery, 1, { exchange: true }).total, 999900);
  const result = price(battery, 3, { exchange: true, coupon: "POWER500" });
  assert.equal(result.credit, 200000);
  assert.equal(result.discount, 50000);
  assert.equal(result.total, 3349700);
  assert.throws(() => price(kit, 1, { exchange: true }));
  assert.throws(() => price(battery, 2, { coupon: "INVALID" }));
});
test("ignore no stale or unavailable line, reject client prices and invalid quantities", () => {
  for (const value of [0, 1.5, -3, Infinity, 1000]) assert.throws(() => price(battery, value));
  assert.throws(() => price(battery, 1, { items: [line(battery), line(battery)] }));
  assert.throws(() =>
    calculate({ ...emptyBasket, items: [line(battery)] }, [{ ...battery, published: false }]),
  );
  assert.throws(() =>
    calculate({ ...emptyBasket, items: [line(battery)] }, [{ ...battery, inStock: false }]),
  );
  assert(!basket.safeParse({ items: [{ ...line(battery), unit: 1 }] }).success);
  assert(!basket.safeParse({ items: [line(battery)], paid: true }).success);
  assert(!terms.safeParse({ confirmed: true }).success);
  assert(!decision.safeParse({ action: "accept", version: 1, total: 2.5 }).success);
});
test("Indian mobile and PIN, explicit consent and strict form fields", () => {
  const d = {
    name: "A",
    phone: "+91 90000 00000",
    pin: "560078",
    address: "Test",
    city: "City",
    channel: "phone",
    version: 1,
  };
  assert.equal(contact.parse(d).phone, "9000000000");
  for (const pin of ["000000", "56007", "1e2000", "5600789"])
    assert(!contact.safeParse({ ...d, pin }).success);
  const b = { kind: "contact", name: "Example", phone: d.phone, message: "Test", consent: true };
  assert(intake.safeParse(b).success);
  assert(!intake.safeParse({ ...b, consent: false }).success);
  assert(!intake.safeParse({ ...b, customerId: "someone-else" }).success);
});
test("old home room formats, fit checks, 48 V set and overload", () => {
  for (const version of [1, 2]) {
    const state = readEnergy(
      JSON.stringify({
        version,
        quantities: evening,
        hours: 2,
        buyer: "replacement",
        inverter: "smart1100",
      }),
    );
    assert.equal(state.hours, 2);
    const result = sizeHome(state.quantities, state.hours, "replacement", "smart1100", state.fan);
    assert.equal(result.count, 1);
    assert.equal(result.unknown, false);
    assert.equal(result.inverter?.voltage, 12);
  }
  const set = sizeLoad(1100, 2, "heavy3500");
  assert.equal(set.count, 4);
  assert.equal(set.product!.voltage * set.count, set.inverter?.voltage);
  assert.equal(sizeLoad(0, 4).kind, "empty");
  assert.equal(sizeLoad(2801, 1).kind, "overload");
  assert(sizeHome(evening, 1, "replacement", "other").unknown);
});
test("confirmation, revision, cancellation, disputes, expiry and returns gate payment", () => {
  const now = 1800000000000;
  const o = {
    offer: { expires: now + 10000, version: 2 },
    confirmed: 2,
    approved: 2,
    state: "confirmed",
    paid: 0,
    decision: "accepted",
    returnState: "",
    fulfilment: "waiting",
  } as PublicOrder;
  assert(paymentAllowed(o, now));
  for (const patch of [
    { confirmed: null },
    { confirmed: 1 },
    { approved: 1 },
    { state: "offered" },
    { state: "cancelled" },
    { decision: "questioned" },
    { returnState: "requested" },
    { returnState: "collecting" },
    { cancellation: "requested" },
    { fulfilment: "returned" },
  ] as Partial<PublicOrder>[])
    assert(!paymentAllowed({ ...o, ...patch }, now));
  assert(!paymentAllowed(o, now + 10000));
  assert(paymentAllowed({ ...o, decision: "unchanged", approved: null }, now));
});
test("staff permissions, service handoffs and reopen paths", () => {
  for (const role of roles) {
    const s: Staff = { id: "u", name: "Test", roles: [role], version: 1, active: true };
    assert(permitted(s, role));
    assert(!permitted({ ...s, active: false }, role));
    if (role !== "owner") for (const other of roles) if (other !== role) assert(!permitted(s, other));
  }
  assert.equal(teams.application, "recruitment");
  assert.equal(teams.warranty, "service");
  assert.equal(teams.fleet, "sales");
  assert(!steps("warranty", "received").includes("verified"));
  assert(steps("warranty", "acknowledged").includes("verified"));
  assert(steps("service", "visit missed").includes("scheduled"));
  assert(steps("claim", "resolved").includes("reopened"));
  assert(!steps("contact", "in progress").includes("repaired"));
});
test("sensitive staff actions require recent authentication", () => {
  assert.doesNotThrow(() => recent({ browser: "test", authTime: Date.now() / 1000 }));
  assert.throws(
    () => recent({ browser: "test", authTime: (Date.now() - 16 * 60000) / 1000 }),
    (error) => {
      assert(error instanceof CommerceError);
      assert.equal(error.status, 401);
      assert.equal(error.code, "reauth");
      return true;
    },
  );
});
test("five articles, four policy defaults and hidden article tombstones", () => {
  const items = guides([]);
  assert.equal(items.length, 5);
  assert.equal(policies.length, 4);
  assert.equal(guides([{ ...items[0], published: false }]).length, 4);
  assert.equal(guides([{ ...items[0], title: "Edited" }])[0].title, "Edited");
  for (const e of items) assert(existsSync("public" + e.image));
});
