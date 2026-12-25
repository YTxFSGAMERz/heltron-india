import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { key, note, revision, text, amount } from "../contracts";
import { canClearExpiredSchedule, ensure, paymentAllowed, type Stock } from "../model";
import { requireRole, canManage, guestIssuer, notFound } from "./session";
import { getProducts, stockKey } from "./catalogue";
import { audit, doc, read, task, finishTask, type Change } from "./records";
import { batches, loadOrder, update } from "./orders";

export function move(
  c: Change,
  s: Stock,
  order: string,
  reason: string,
  delta: number,
  reserved: number,
  quarantine = 0,
) {
  const next = {
    ...s,
    onHand: s.onHand + delta,
    reserved: s.reserved + reserved,
    quarantine: s.quarantine + quarantine,
    version: s.version + 1,
  };
  ensure(
    [next.onHand, next.reserved, next.quarantine].every((n) => Number.isSafeInteger(n) && n >= 0) &&
      next.onHand >= next.reserved,
    "Adjustment would consume reserved stock.",
  );
  c.tx.set(doc("inventory", s.id), next);
  c.tx.create(doc("stockMovements", c.op + "_" + s.id), {
    order,
    stock: s.id,
    sku: s.sku,
    location: s.location,
    at: c.now,
    by: c.actor.staff!.id,
    reason,
    delta,
    reserved,
    quarantine,
    version: next.version,
  });
  return next;
}
export async function adjust(c: Change, input: unknown) {
  requireRole(c.actor, "inventory");
  const d = z
    .strictObject({
      location: key,
      product: key,
      quantity: z
        .int()
        .min(-1000000)
        .max(1000000)
        .refine((n) => n !== 0),
      version: z.int().min(0),
      reason: note,
    })
    .parse(input);
  const [p] = await getProducts([d.product], c.tx);
  ensure(p, "Unknown SKU.", 422);
  const id = stockKey(d.location, p.id);
  const stock = (await read<Stock>(c.tx, "inventory", id)) ?? {
    id,
    sku: p.sku,
    location: d.location,
    version: 0,
    onHand: 0,
    reserved: 0,
    quarantine: 0,
  };
  ensure(stock.version === d.version, "Stock has changed. Refresh before adjusting.");
  const result = move(c, stock, "", d.reason, d.quantity, 0);
  audit(c, "adjust", id, p.sku, d.reason);
  return { stock: result };
}
export async function hold(
  c: Change,
  id: string,
  action: "reserve" | "extend" | "release",
  input: unknown,
) {
  const staff = requireRole(c.actor, "inventory");
  const d = z
    .strictObject({ version: revision, until: z.int().optional(), location: key.optional(), reason: note })
    .parse(input);
  const o = await loadOrder(c, id, d.version);
  ensure(["waiting", "scheduled"].includes(o.fulfilment), "This order has already shipped.");
  const where = o.hold?.location || d.location || o.location;
  ensure(d.location === undefined || d.location === where, "Review the original reservation location.");
  if (action !== "release") {
    ensure(
      !["draft", "cancelled", "declined", "closed"].includes(o.state) && o.cancellation !== "requested",
      "This order cannot be reserved.",
    );
    ensure(d.until && d.until > c.now, "Set a future review time.");
    ensure(!o.offer || where === o.location, "The offer uses a different stock location.");
  }
  if (action === "extend") {
    ensure(o.hold && d.until && d.until > o.hold.until, "Choose a later review time.");
    const updated = { ...o.hold, until: d.until, reason: d.reason };
    c.tx.update(doc("reservations", id), updated);
    const reminder = doc("tasks", id + "_hold");
    const patch = { due: d.until, open: true, updatedAt: c.now, version: FieldValue.increment(1) };
    c.tx.update(reminder, patch);
    return update(c, o, { hold: updated }, "extend", d.reason);
  }
  if (action === "reserve") {
    ensure(!o.hold, "This order is already reserved.");
    const stock = await batches(c, o, where);
    const h = {
      until: d.until!,
      location: where,
      owner: staff.id,
      reason: d.reason,
      created: c.now,
      items: o.basket.items,
    };
    for (const { s, l } of stock) move(c, s, id, d.reason, 0, l.quantity);
    c.tx.set(doc("reservations", id), { ...h, id, ref: o.ref, state: "held" });
    task(c, id, o.ref, "hold", "inventory", "Review reserved stock", h.until);
    return update(c, o, { hold: h, location: where }, "reserve", d.reason, "Stock reserved by Heltron");
  }
  ensure(o.hold, "No active reservation.");
  const release = await finishTask(c.tx, id + "_hold");
  const rows = await c.tx.getAll(...o.hold.items.map((i) => doc("inventory", stockKey(where, i.id))));
  rows.forEach((r, i) => {
    const s = r.data() as Stock;
    ensure(s, "Check this stock location.");
    move(c, s, id, d.reason, 0, -o.hold!.items[i].quantity);
  });
  release();
  c.tx.update(doc("reservations", id), { state: "released", released: c.now, reason: d.reason });
  return update(c, o, { hold: null }, "release", d.reason, "Stock reservation released");
}

const delivery = z.strictObject({
  version: revision,
  action: z.enum(["schedule", "unschedule", "dispatch", "failed", "retry", "deliver", "install", "cash"]),
  note,
  serials: z.array(text(80)).max(250).default([]),
  cash: amount.default(0),
});
export async function fulfil(c: Change, id: string, input: unknown) {
  requireRole(c.actor, "dispatch");
  const d = delivery.parse(input),
    o = await loadOrder(c, id, d.version),
    t = o.offer;
  if (d.action === "unschedule") {
    ensure(
      canClearExpiredSchedule(o, c.now) && !d.cash && !d.serials.length,
      "Only an expired unpaid delivery schedule can be cleared.",
    );
    const closeDelivery = await finishTask(c.tx, id + "_delivery");
    const closeFollowup = await finishTask(c.tx, id + "_followup");
    closeDelivery();
    closeFollowup();
    task(c, id, o.ref, "review", "sales", "Review price and stock after offer expiry");
    return update(
      c,
      o,
      { fulfilment: "waiting", scheduled: "" },
      "unschedule",
      d.note,
      "Delivery schedule cleared after offer expiry. A new offer is required.",
    );
  }
  ensure(
    t && paymentAllowed(o, c.now) && o.state === "confirmed",
    "Verify the confirmed, accepted offer first.",
  );
  const action = d.action;
  if (action === "schedule") {
    ensure(["waiting", "scheduled"].includes(o.fulfilment), "Already dispatched.");
    task(c, id, o.ref, "delivery", "dispatch", "Prepare for dispatch");
    return update(
      c,
      o,
      { fulfilment: "scheduled", scheduled: d.note },
      "schedule",
      d.note,
      "Delivery scheduled",
    );
  }
  if (action === "dispatch") {
    ensure(
      ["waiting", "scheduled"].includes(o.fulfilment) && (!o.hold || o.hold.location === o.location),
      "Cannot dispatch twice or from a different location.",
    );
    ensure(
      t.cod || o.paid - o.refunded === t.total,
      "Verify the full payment or approve cash on delivery.",
    );
    ensure(o.refundPending === 0, "Resolve pending refunds before dispatch.");
    const units = o.estimate.lines.reduce((n, l) => n + l.quantity, 0);
    const serials = d.serials.map((s) => s.trim().toUpperCase());
    ensure(
      serials.length === units && new Set(serials).size === units,
      "Enter one distinct serial number per unit.",
      422,
    );
    const stock = await batches(c, o, o.location);
    const finish = await finishTask(c.tx, id + "_hold"),
      sales = await finishTask(c.tx, id + "_followup");
    const hist = await c.tx.getAll(...serials.map((s) => doc("shippedSerials", encodeURIComponent(s))));
    ensure(
      hist.every((d) => !d.exists),
      "A serial number was already dispatched.",
    );
    for (const h of hist) c.tx.create(h.ref, { order: id, at: c.now });
    for (const { s, l, held } of stock) move(c, s, id, "Dispatch", -l.quantity, -held);
    if (o.hold) c.tx.update(doc("reservations", id), { state: "consumed", dispatched: c.now });
    finish();
    sales();
    c.tx.create(doc("fulfilments", id), {
      order: id,
      ref: o.ref,
      lines: t.lines,
      serials,
      location: o.location,
      tracking: d.note,
      at: c.now,
    });
    task(c, id, o.ref, "delivery", "dispatch", "Confirm handover");
    return update(
      c,
      o,
      { hold: null, tracking: d.note, serials, fulfilment: "dispatched" },
      "dispatch",
      d.note,
      "Order dispatched",
    );
  }
  if (action === "failed" || action === "retry") {
    ensure(o.fulfilment === (action === "failed" ? "dispatched" : "failed"), "Delivery status changed.");
    task(
      c,
      id,
      o.ref,
      "delivery",
      "dispatch",
      action === "failed" ? "Rearrange failed delivery" : "Confirm handover",
    );
    return update(
      c,
      o,
      { fulfilment: action === "failed" ? "failed" : "dispatched", scheduled: d.note },
      action,
      d.note,
      action === "failed" ? "Delivery needs rescheduling" : "Delivery rescheduled",
    );
  }
  if (action === "cash") {
    ensure(
      t.cod &&
        !o.cash &&
        ["dispatched", "delivered", "installed"].includes(o.fulfilment) &&
        d.cash > 0 &&
        d.cash <= t.total - o.paid,
      "Check the COD balance and delivery status.",
    );
    task(c, id, o.ref, "cash", "finance", "Reconcile collected cash");
    return update(c, o, { cash: d.cash }, "cash", d.note, "Cash collected · verification pending");
  }
  const installing = action === "install";
  ensure(
    installing ? o.installation && o.fulfilment === "delivered" : o.fulfilment === "dispatched",
    "Verify the current delivery step.",
  );
  const complete = installing || !o.installation;
  const finish = await finishTask(c.tx, id + "_delivery");
  if (complete) finish();
  else task(c, id, o.ref, "delivery", "dispatch", "Confirm installation");
  return update(
    c,
    o,
    {
      fulfilment: installing ? "installed" : "delivered",
      state: complete && o.paid === t.total ? "closed" : "confirmed",
    },
    action,
    d.note,
    installing ? "Installation complete" : "Delivery confirmed",
  );
}

export async function requestHelp(c: Change, id: string, input: unknown) {
  const d = z
    .strictObject({
      action: z.enum(["cancellation", "return", "service"]),
      reason: note,
      version: revision,
    })
    .parse(input);
  const o = await loadOrder(c, id);
  if (!canManage(c.actor, o)) notFound();
  ensure(
    o.version === d.version && !["cancelled", "declined", "draft"].includes(o.state),
    "Check your latest order status first.",
  );
  const after = ["dispatched", "delivered", "failed", "installed"].includes(o.fulfilment);
  if (d.action === "cancellation")
    ensure(!after && !o.cancellation, "Contact Heltron about this delivery.");
  if (d.action === "return") ensure(after && !o.returnState, "Contact Heltron about this return.");
  const row = doc("orders", id).collection("requests").doc();
  const issuer = guestIssuer(c.actor, o);
  c.tx.create(row, { ...d, policy: o.offer?.policy || "terms-base", guestIssuer: issuer, at: c.now });
  task(c, id, o.ref, d.action, "service", "Review " + d.action + " request");
  return update(
    c,
    o,
    {
      memo: d.reason,
      ...(d.action === "return"
        ? { returnState: "requested", returnIssuer: issuer }
        : d.action === "cancellation"
          ? { cancellation: "requested", cancellationIssuer: issuer }
          : {}),
    },
    "help",
    d.reason,
    "Request received for " + d.action,
  );
}
export async function reviewReturn(c: Change, id: string, input: unknown) {
  const d = z
    .strictObject({
      version: revision,
      action: z.enum(["cancel", "refuse", "collect", "receive", "restock", "quarantine", "decline"]),
      reason: note,
    })
    .parse(input);
  const o = await loadOrder(c, id, d.version);
  const a = d.action;
  if (a === "decline") {
    requireRole(c.actor, "sales");
    ensure(
      ["draft", "received", "review", "offered"].includes(o.state) && !o.hold && !o.paid,
      "Review the request and release stock first.",
    );
    const done = await finishTask(c.tx, id + "_review");
    const call = await finishTask(c.tx, id + "_callback");
    done();
    call();
    return update(
      c,
      o,
      { state: "declined" },
      "decline",
      d.reason,
      "Heltron declined the request · " + d.reason,
    );
  }
  if (a === "cancel" || (a === "refuse" && o.cancellation === "requested")) {
    const reviewer = requireRole(c.actor, "service");
    ensure(
      !o.cancellationIssuer || o.cancellationIssuer !== reviewer.id,
      "A different service colleague must review this cancellation.",
      403,
      "access",
    );
    ensure(
      o.cancellation === "requested" && ["waiting", "scheduled"].includes(o.fulfilment),
      "Check the cancellation request.",
    );
    const done = await finishTask(c.tx, id + "_cancellation");
    const rest = await Promise.all(
      ["review", "followup", "delivery", "callback"].map((x) => finishTask(c.tx, id + "_" + x)),
    );
    done();
    if (a === "cancel") {
      rest.forEach((f) => f());
      if (o.hold) task(c, id, o.ref, "hold", "inventory", "Release cancelled order", c.now);
      if (o.paid > o.refunded) task(c, id, o.ref, "refund", "finance", "Review cancellation refund");
    }
    return update(
      c,
      o,
      {
        state: a === "cancel" ? "cancelled" : o.state,
        cancellation: a === "cancel" ? "approved" : "denied",
      },
      a,
      d.reason,
      (a === "cancel" ? "Cancellation approved" : "Cancellation declined") + " · " + d.reason,
    );
  }
  if (a === "refuse" || a === "collect" || a === "receive") {
    const reviewer = requireRole(c.actor, "service");
    ensure(
      !o.returnIssuer || o.returnIssuer !== reviewer.id,
      "A different service colleague must review this return.",
      403,
      "access",
    );
    ensure(o.returnState === (a === "receive" ? "collecting" : "requested"), "Check the return request.");
    const done = await finishTask(c.tx, id + "_return");
    const state = a === "refuse" ? "denied" : a === "collect" ? "collecting" : "received";
    if (a === "refuse") done();
    else
      task(
        c,
        id,
        o.ref,
        "return",
        a === "receive" ? "inventory" : "service",
        a === "receive" ? "Inspect the returned units" : "Confirm collection",
      );
    c.tx.set(doc("returns", id), { id, ref: o.ref, reason: d.reason, state, at: c.now }, { merge: true });
    return update(c, o, { returnState: state }, a, d.reason, "Return " + state + " · " + d.reason);
  }
  requireRole(c.actor, "inventory");
  ensure(
    o.returnState === "received" && ["restock", "quarantine"].includes(a),
    "Confirm receipt and inspect the returned units first.",
  );
  const done = await finishTask(c.tx, id + "_return");
  const rows = await c.tx.getAll(
    ...o.estimate.lines.map((i) => doc("inventory", stockKey(o.location, i.id))),
  );
  rows.forEach((r, i) => {
    const n = o.estimate.lines[i].quantity;
    move(c, r.data() as Stock, id, d.reason, a === "restock" ? n : 0, 0, a === "quarantine" ? n : 0);
  });
  done();
  c.tx.update(doc("returns", id), { inspection: d.reason, state: a, by: c.actor.staff!.id });
  if (o.paid > o.refunded) task(c, id, o.ref, "refund", "finance", "Review return refund");
  return update(
    c,
    o,
    { fulfilment: "returned", returnState: a === "restock" ? "restocked" : "quarantined" },
    a,
    d.reason,
    "Return inspected",
  );
}
