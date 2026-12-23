import assert from "node:assert/strict";
import {
  changeSupply,
  initialEnergy,
  isLiveFixture,
  isPowered,
  readEnergy,
  followCircuit,
  circuitId,
} from "../src/components/finder/energyState";
import {
  cutawayExtra,
  optical,
  opticalAt,
  sectionDepth,
  sectionProgress,
  storyPosition,
  studioStops,
} from "../src/components/finder/journey";
import { atCheckpoint, checkpoints, checkpointIndex, pixelAt, wheelPace } from "../src/components/finder/checkpoints";
import { automaticQuality } from "../src/components/finder/graphicsQuality";
import { compositionAt } from "../src/components/finder/journey";
import { displayScale, resolutionMeter } from "../src/components/finder/stage/resolution";
import { downlights } from "../src/components/finder/fixtures";
import { sizeHome } from "../src/components/finder/sizing";
import { prepareOrder } from "../src/lib/orderRequest";
import { PRODUCTS } from "../src/data/products";

import { emptyRoom, evening } from "../src/components/finder/sizing";

// A hard flick should coast to one stop. Sustained fine movement after
// the same first notch must still be able to cross another checkpoint.
const pace = wheelPace();
assert.equal(pace(80, false), false);
// Only the four impulses at the head of the flick keep the initial pace.
// They arrive within the minimum hold. The tail must never renew it.
for (let i = 1; i <= 30; i++) assert.equal(pace(Math.round(80 * 0.91 ** i), true), i <= 4);
assert.equal(pace(40, false), false);
for (let i = 0; i < 7; i++) assert.equal(pace(8, true), false);
assert.equal(pace(8, true), true);
assert.equal(pace(8, true), true);

for (const run of [8800, 14400, 25361, 40000]) {
  const pixels = checkpoints.map((p) => pixelAt(p, run));
  assert.equal(pixels.length, 16);
  assert.equal(pixels.at(-1), run + cutawayExtra);
  for (const [i, y] of pixels.entries()) {
    assert.ok(atCheckpoint(storyPosition(y, run)));
    for (const delta of [-1, 0, 1]) {
      assert.equal(checkpointIndex(y + delta, 1, pixels), Math.min(i + 1, pixels.length - 1));
      assert.equal(checkpointIndex(y + delta, -1, pixels), Math.max(i - 1, 0));
    }
    if (i > 0) {
      const between = (y + pixels[i - 1]) / 2;
      assert.equal(checkpointIndex(between, 1, pixels), i);
      assert.equal(checkpointIndex(between, -1, pixels), i - 1);
    }
  }
}
import { estimateProduct, formatRuntime, runtime, sizeLoad } from "../src/lib/power";
import { calculateLoadSizing } from "../src/lib/calculator";
import { whatsappLink } from "../src/config/brand.config";
import { B2B_PRODUCTS } from "../src/data/products";
assert.equal(PRODUCTS.length, 9);
assert.equal(B2B_PRODUCTS.flatMap((p) => p.models).length, 11);
assert.equal(changeSupply({ ...initialEnergy, quantities: emptyRoom }, "test").supply, "mains");
assert.equal(isPowered(initialEnergy.supply), true);
assert.equal(isPowered("battery"), true);
assert.equal(isPowered("blackout"), false);
assert.equal(isPowered("off"), false);
// A manual off command belongs to the current visit, even on a saved plan.
assert.equal(readEnergy(JSON.stringify({ version: 2, supply: "off" })).supply, "mains");
const start = sizeHome(evening, 4, "first", "unknown");
assert.equal(start.watts, 208);
assert.equal(start.product?.sku, "HTB-150TT");
assert.equal(formatRuntime(start.hours), "4 h 43 min");
assert.equal(start.hours, calculateLoadSizing(evening).hours);
assert.equal(start.hours, estimateProduct(PRODUCTS[0], 208).hours);
assert.equal(sizeHome(evening, 4, "first", "unknown", "bldc").watts, 163);
assert.equal(sizeHome({ ...evening, laptop: 1 }, 4, "first", "unknown").watts, 273);
const largeUnknown = sizeHome(evening, 10, "replacement", "unknown");
assert.equal(largeUnknown.unknown, true);
assert.equal(largeUnknown.count, 4);
assert.match(largeUnknown.message, /Example setup assuming HI-3500HC/);
assert.match(largeUnknown.message, /photo of my inverter label/);
assert.equal(sizeHome(evening, 10, "replacement", "smart1100").kind, "capacity");
assert.match(sizeHome(evening, 10, "replacement", "smart1100").message, /My inverter is the HI-1100SW/);
const marked = sizeHome(
  { ...evening, "smart-tv": 3, "led-bulb-9w": 3, laptop: 1 },
  4,
  "replacement",
  "unknown",
  "bldc",
);
assert.equal(marked.watts, 437);
assert.match(marked.message, /1 × BLDC fan, 3 × LED lights, 3 × television, 1 × Wi-Fi router, 1 × laptop/);
assert.match(marked.message, /437 W for 4 hours/);
assert.match(marked.message, /Example setup assuming HI-3500HC and 4 × 100 Ah HTB-100TT/);
const emptyPlan = { ...initialEnergy, quantities: emptyRoom };
const laptopOn = followCircuit(emptyPlan, "laptop");
assert.equal(isLiveFixture(emptyPlan, "laptop"), false);
assert.equal(isLiveFixture(laptopOn, "laptop"), true);
assert.equal(isLiveFixture(laptopOn, "door"), false);
assert.equal(isLiveFixture(laptopOn, null), false);
assert.equal(laptopOn.quantities.laptop, 1);
assert.equal(followCircuit(laptopOn, "laptop").quantities.laptop, 1);
assert.equal(emptyPlan.quantities.laptop, 0);
for (const { id } of downlights) {
  const lit = followCircuit(initialEnergy, "led-bulb-9w", id);
  assert.equal(lit.quantities["led-bulb-9w"], 2);
  assert.equal(circuitId(readEnergy(JSON.stringify({ ...lit, version: 2 }))), id);
  assert.equal(circuitId(followCircuit(lit, "led-bulb-9w", null)), "led-bulb-9w");
  const onlyCeiling = followCircuit(emptyPlan, "led-bulb-9w", id);
  assert.equal(onlyCeiling.quantities["led-bulb-9w"], 1);
  assert.equal(isLiveFixture(onlyCeiling, id), true);
  assert.equal(isLiveFixture(onlyCeiling, "led-bulb-9w"), false);
  const floor = followCircuit(onlyCeiling, "led-bulb-9w", null);
  assert.equal(isLiveFixture(floor, id), false);
  assert.equal(isLiveFixture(floor, "led-bulb-9w"), true);
  assert.equal(isLiveFixture(initialEnergy, id), true);
  assert.equal(isLiveFixture(initialEnergy, "led-bulb-9w"), true);
}
assert.equal(
  readEnergy(JSON.stringify({ ...initialEnergy, version: 2, ceilingLed: "ceiling-led-99" })).ceilingLed,
  null,
);
for (const mode of optical) assert.equal(opticalAt(studioStops[mode]), mode);
// The new travel belongs to the scan alone. Every scene can still resolve
// its original reading point from a physical document position, either way.
for (const run of [9000, 14400, 14770, 18450, 22000, 26000]) {
  const offset = (p: number) => p * run + sectionProgress(p) * cutawayExtra;
  assert.equal(storyPosition(-100, run), 0);
  assert.equal(storyPosition(run + cutawayExtra + 100, run), 1);
  for (let i = 0; i <= 1000; i++) {
    const p = i / 1000;
    assert.ok(Math.abs(storyPosition(offset(p), run) - p) < 1e-12);
    if (p <= 0.487) assert.equal(offset(p), p * run);
    if (p >= 0.519) assert.equal(offset(p), p * run + cutawayExtra);
  }
  for (const mode of optical) {
    assert.equal(opticalAt(storyPosition(Math.round(offset(studioStops[mode])), run)), mode);
  }
  const center = offset(studioStops.Cutaway);
  for (const direction of [-1, 1]) {
    const change = sectionDepth(storyPosition(center + direction * 120, run)) - 0.5;
    assert.ok(direction * change > 0 && direction * change < 0.06);
    assert.equal(opticalAt(storyPosition(center + direction * 600, run)), "Cutaway");
  }
}
assert.ok(sectionDepth(0.489) < sectionDepth(0.503) && sectionDepth(0.503) < sectionDepth(0.518));
assert.equal(sizeLoad(0, 4).kind, "empty");
assert.equal(sizeLoad(300, 4).product?.sku, "HTB-200TT");
assert.equal(sizeLoad(330, 4).product?.sku, "HTB-220JT");
assert.equal(sizeLoad(365, 4, "smart1100").kind, "capacity");
assert.equal(sizeLoad(881, 1, "smart1100").kind, "overload");
assert.equal(sizeLoad(881, 1).count, 4);
assert.equal(sizeLoad(2801, 1).kind, "overload");
assert.equal(sizeLoad(365, 0).kind, "empty");
assert.equal(runtime(0, 150, 12, 20).dc, 0);
assert.equal(runtime(12 * 0.82 * 7.5, 150, 12, 20).hours, 16);
assert.equal(runtime(12 * 0.82 * 15, 150, 12, 10).hours, 8);
assert.equal(runtime(12.8 * 0.9 * 10, 100, 12.8, 10, "lifepo4").hours, 9);
assert.match(new URL(whatsappLink(start.message)).searchParams.get("text")!, /208 W for 4 hours/);
assert.equal(start.message.includes("HTB-150TT"), true);
assert.deepEqual(readEnergy(JSON.stringify({ version: 1, quantities: emptyRoom })).quantities, evening);
assert.deepEqual(readEnergy(JSON.stringify({ version: 2, quantities: emptyRoom })).quantities, emptyRoom);
assert.equal(readEnergy(JSON.stringify({ version: 2, supply: "blackout" })).supply, "battery");
const home = { ...initialEnergy, quantities: { ...emptyRoom, "ceiling-fan": 1, "led-bulb-9w": 1 } };
const outage = changeSupply(home, "test");
assert.equal(outage.supply, "blackout");
assert.equal(changeSupply(outage, "test").supply, "blackout");
const backup = changeSupply(outage, "restore");
assert.equal(backup.supply, "battery");
assert.deepEqual(backup.quantities, home.quantities);
assert.equal(changeSupply(backup, "test").supply, "battery");
assert.equal(changeSupply(backup, "replay").supply, "blackout");
assert.deepEqual(readEnergy(JSON.stringify({ version: 1, ...backup })), backup);
assert.deepEqual(readEnergy("{bad"), initialEnergy);
assert.deepEqual(readEnergy(JSON.stringify({ version: 2, ...backup })), backup);
const unsafe = readEnergy(
  JSON.stringify({
    version: 1,
    supply: "free-energy",
    hours: 999,
    quantities: { "ceiling-fan": -5, "smart-tv": 1.5, "wifi-router": 999999 },
  }),
);
assert.equal(unsafe.supply, "mains");
assert.equal(unsafe.hours, 10);
assert.equal(unsafe.quantities["ceiling-fan"], 0);
assert.equal(unsafe.quantities["smart-tv"], 0);
assert.ok(unsafe.quantities["wifi-router"] < 999999);
const sizing = sizeHome(home.quantities, 4, "replacement", "unknown");
assert.equal(sizing.watts, 84);
assert.equal(sizing.unknown, true);
assert.match(sizing.message, /Example setup assuming/);
assert.match(sizing.message, /photo of my inverter label/);
assert.doesNotMatch(sizing.message, /NPS/);

const request = {
  items: [{ id: PRODUCTS[0].id, quantity: 2, unitPrice: 1 }],
  customer: { fullName: "Test customer", phone: "9876543210", email: "" },
  shippingAddress: { line1: "Test address", pincode: "562130", city: "Bengaluru", state: "Karnataka" },
  slot: "morning",
  paymentMethod: "cod",
  payment: { amount: 1, status: "PAID_VERIFIED" },
  couponDiscount: 99999,
  total: -100,
};
const order = prepareOrder(request);
assert.equal(order.payment.amount, PRODUCTS[0].sellingPrice * 2);
assert.equal(order.payment.status, "PENDING_CASH_ON_DELIVERY");
assert.equal(order.status, "PENDING_REVIEW");
for (const items of [
  [],
  [{ id: "fake", quantity: 1 }],
  [{ id: PRODUCTS[0].id, quantity: -1 }],
  [{ id: PRODUCTS[0].id, quantity: 1.1 }],
  [
    { id: PRODUCTS[0].id, quantity: 9 },
    { id: PRODUCTS[0].id, quantity: 9 },
  ],
])
  assert.throws(() => prepareOrder({ ...request, items }));
assert.throws(() => prepareOrder({ ...request, paymentMethod: "card" }));
assert.throws(() => prepareOrder({ ...request, couponCode: "TAMPERED" }));
assert.throws(() => prepareOrder({ ...request, customer: { ...request.customer, phone: "123" } }));
assert.throws(() => prepareOrder({ ...request, customer: { ...request.customer, email: "bad-email" } }));
assert.throws(() =>
  prepareOrder({ ...request, shippingAddress: { ...request.shippingAddress, pincode: "999999" } }),
);
assert.equal(
  prepareOrder({ ...request, customer: { ...request.customer, phone: "+91 98765 43210" } }).customer.phone,
  "9876543210",
);
assert.equal(
  prepareOrder({ ...request, exchangeScrap: true }).orderSummary.scrapVerification,
  "PENDING_PHYSICAL_INSPECTION",
);
assert.throws(() =>
  prepareOrder({
    ...request,
    items: [
      { id: PRODUCTS[0].id, quantity: 8 },
      { id: PRODUCTS[1].id, quantity: 8 },
      { id: PRODUCTS[2].id, quantity: 5 },
    ],
  }),
);
const meter = resolutionMeter();
assert.equal(automaticQuality({}), "auto");
assert.equal(automaticQuality({ deviceMemory: 2, hardwareConcurrency: 8 }), "efficient");
assert.equal(automaticQuality({ hardwareConcurrency: 2 }), "efficient");
assert.equal(automaticQuality({ connection: { saveData: true } }), "efficient");
assert.equal(automaticQuality({ deviceMemory: 6, hardwareConcurrency: 8 }), "auto");
assert.equal(compositionAt(0.119).landing, 0.108);
assert.equal(compositionAt(0.121).landing, 0.132);
assert.equal(compositionAt(0.415).landing, 0.398);
assert.equal(compositionAt(0.424).landing, 0.442);
for (const t of [0.81, 0.74 + (0.14 * 2.5) / 3, 0.889]) {
  assert.ok(compositionAt(t - 0.001).landing < t - 0.004);
  assert.ok(compositionAt(t + 0.001).landing > t + 0.004);
}
for (const p of [
  0, 0.175, 0.28, 0.3, 0.35, 0.393, 0.446, 0.473, 0.487, 0.503, 0.519, 0.534, 0.56, 0.621, 0.693, 0.74, 0.82,
  0.879, 0.94, 1,
])
  assert.equal(compositionAt(p).landing, p);
assert.equal(displayScale(3, "auto", false), 1.75);
assert.equal(displayScale(2, "efficient", false), 1.1);
assert.equal(displayScale(1, "auto", false), 1);
function draw(frames: number, elapsed: number, work = 0) {
  for (let i = 0; i < frames; i++) meter.sample(elapsed, i % 3 === 0 ? work : 0, 1.75);
}
draw(120, 1000 / 60);
assert.equal(meter.limited, false, "Normal 60 Hz presentation stays sharp");
draw(48, 1000 / 30, 4);
assert.equal(meter.limited, false, "A 30 Hz compositor can still have a fast GPU");
draw(1, 98, 98);
draw(23, 16.67, 6);
assert.equal(meter.limited, false, "An isolated upload does not reduce resolution");
draw(24, 33.33, 18);
assert.equal(displayScale(2, "auto", meter.limited), 1.25);
draw(72, 16.67, 12);
assert.equal(meter.limited, true, "Retain the lower scale when extra pixels would exceed budget");
draw(72, 16.67, 4);
assert.equal(meter.limited, false, "Recover automatically with sustained headroom");
draw(24, 32);
assert.equal(meter.limited, true, "Adapt on browsers without GPU queries");
draw(72, 16.67);
assert.equal(meter.limited, false);

console.log(
  "Saved choices, inverter output, outage transitions, unknown-inverter sizing and server pricing checks passed.",
);
