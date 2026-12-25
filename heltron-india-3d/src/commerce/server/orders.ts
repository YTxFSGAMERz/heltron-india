import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  basket,
  line,
  contact,
  text,
  decision,
  key,
  note,
  phone,
  revision,
  review,
  terms,
} from "../contracts";
import {
  calculate,
  exchangeEligible,
  ensure,
  permitted,
  type Basket,
  type Order,
  type PublicOrder,
  type Stock,
  type Contact,
  type Terms,
  type Task,
} from "../model";
import { canManage, canRead, notFound, requireRole, type Actor } from "./session";
import { db, digest, secret } from "./firebase";
import { doc, read, issue, task, audit, finishTask, type Change } from "./records";
import { getProducts, stockKey } from "./catalogue";
import { InvalidOrder, prepareOrder } from "@/lib/orderRequest";
import { CommerceError } from "../model";

export async function loadOrder(c: Change, id: string, version?: number) {
  const order = await read<Order>(c.tx, "orders", key.parse(id));
  if (!order || !order.ref) notFound();
  if (version !== undefined)
    ensure(
      order.version === version,
      "Someone updated this order. Refresh and check the latest details.",
      409,
      "stale",
    );
  return order;
}
export function update(
  c: Change,
  o: Order,
  fields: Partial<Order>,
  action: string,
  detail: string,
  visible = "",
) {
  const updated = { ...fields, version: o.version + 1, updatedAt: c.now };
  c.tx.update(doc("orders", o.id), updated);
  audit(c, action, o.id, o.ref, detail, visible);
  return { id: o.id, ref: o.ref, version: updated.version };
}
export function publicView(o: Order): PublicOrder {
  const {
    id,
    ref,
    version,
    state,
    createdAt,
    updatedAt,
    estimate,
    purpose,
    installation,
    cod,
    offer,
    previous,
    approved,
    decision,
    confirmed,
    paid,
    refunded,
    fulfilment,
    tracking,
    scheduled,
    cancellation,
    returnState,
    callback,
    completed,
    handoff = false,
  } = o;
  return {
    id,
    ref,
    version,
    state,
    createdAt,
    updatedAt,
    estimate,
    purpose,
    installation,
    cod,
    offer,
    previous,
    approved,
    decision,
    confirmed,
    paid,
    refunded,
    fulfilment,
    tracking,
    scheduled,
    cancellation,
    returnState,
    callback,
    completed,
    handoff,
  };
}
export async function detail(a: Actor, id: string, staff = false) {
  const record = doc("orders", key.parse(id));
  const o = (await record.get()).data() as Order | undefined;
  if (!o?.ref || (!staff && !canRead(a, o))) notFound();
  const events = (await record.collection("events").orderBy("time", "desc").limit(60).get()).docs.map((s) =>
    s.data(),
  );
  const offers = (await record.collection("offers").orderBy("version", "desc").limit(20).get()).docs.map(
    (s) => s.data(),
  );
  if (!staff) return { order: publicView(o), events, offers, serverTime: Date.now() };
  const s = requireRole(a, "sales", "inventory", "finance", "dispatch", "service");
  const contact = permitted(s, "sales", "dispatch", "service")
    ? ((await doc("orderContacts", o.id).get()).data() ?? null)
    : null;
  const ledger = permitted(s, "finance")
    ? (await db().collection("payments").where("order", "==", o.id).limit(100).get()).docs.map((t) =>
        t.data(),
      )
    : [];
  const refunds = permitted(s, "finance")
    ? (await db().collection("refunds").where("order", "==", o.id).limit(100).get()).docs.map((t) =>
        t.data(),
      )
    : [];
  const { browser, grantVersion, ...staffView } = o;
  const requests = permitted(s, "service", "sales")
    ? (await record.collection("requests").orderBy("at", "desc").limit(30).get()).docs.map((d) => d.data())
    : [];
  return {
    serverTime: Date.now(),
    requests,
    order: {
      ...staffView,
      memo: permitted(s, "sales", "service") ? o.memo : "",
      checks: permitted(s, "sales") ? o.checks : [],
      customerId: permitted(s, "sales", "service") ? o.customerId : "",
    },
    contact,
    events,
    offers,
    ledger,
    refunds,
  };
}
function initial(c: Change, id: string, ref: string, b: Basket, estimate: Order["estimate"]): Order {
  return {
    id,
    ref,
    createdAt: c.now,
    updatedAt: c.now,
    version: 1,
    state: "draft",
    basket: b,
    estimate,
    browser: c.actor.browser,
    customerId: c.actor.uid || "",
    purpose: b.purpose,
    installation: b.installation,
    cod: b.cod,
    grantVersion: 0,
    channel: "",
    checks: [],
    completed: [],
    offer: null,
    previous: null,
    confirmed: null,
    approved: null,
    decision: "waiting",
    paid: 0,
    refunded: 0,
    refundPending: 0,
    cash: 0,
    location: "main",
    hold: null,
    fulfilment: "waiting",
    tracking: "",
    scheduled: "",
    serials: [],
    cancellation: "",
    returnState: "",
    callback: false,
    contactedAt: 0,
    assigned: "",
    memo: "",
  };
}
export async function saveDraft(c: Change, input: unknown) {
  ensure(c.actor.browser, "Allow essential cookies to save your order.", 401);
  const b = basket.parse(input);
  const estimate = calculate(
    b,
    await getProducts(
      b.items.map((i) => i.id),
      c.tx,
    ),
  );
  const id = randomUUID(),
    ref = issue(c, "order", id);
  const order = initial(c, id, ref, b, estimate);
  c.tx.create(doc("orders", id), order);
  audit(c, "draft", id, ref, "Saved estimate", "Draft saved");
  return { id, ref, estimate };
}
// Old callers still receive the COD receipt. The business record uses the same review pipeline.
export async function legacyOrder(c: Change, body: unknown) {
  let order: ReturnType<typeof prepareOrder>;
  try {
    order = prepareOrder(body);
  } catch (e) {
    throw new CommerceError(e instanceof InvalidOrder ? e.message : "Check the order details.", 400);
  }
  const b: Basket = {
    items: order.orderSummary.items.map((i) => ({ id: i.id, quantity: i.quantity })),
    purpose: "retail",
    pin: order.shippingAddress.pincode,
    exchange: order.exchangeInspectionRequired,
    coupon: order.orderSummary.couponCode || "",
    installation: true,
    cod: true,
  };
  const products = await getProducts(
    b.items.map((i) => i.id),
    c.tx,
  );
  const estimate = calculate(b, products);
  const id = "HLT-" + randomUUID(),
    ref = issue(c, "order", id);
  const o = initial(c, id, ref, b, estimate);
  const { customer, shippingAddress: addr } = order;
  const mrpTotal = estimate.lines.reduce(
    (n, l) => n + products.find((p) => p.id === l.id)!.mrp * l.quantity,
    0,
  );
  const receipt = {
    ...order,
    orderId: id,
    createdAt: new Date(c.now).toISOString(),
    payment: { ...order.payment, amount: estimate.total / 100 },
    orderSummary: {
      ...order.orderSummary,
      items: estimate.lines.map((l) => ({
        id: l.id,
        name: l.name,
        sku: l.sku,
        capacity: l.capacity,
        quantity: l.quantity,
        unitPrice: l.unit / 100,
      })),
      mrpTotal,
      discount: mrpTotal - estimate.subtotal / 100,
      totalPayable: estimate.total / 100,
    },
  };
  c.tx.create(doc("orders", id), {
    ...o,
    state: "received",
    contactedAt: c.now,
    channel: "website",
    legacy: id,
  });
  c.tx.create(doc("orderContacts", id), {
    name: customer.fullName,
    phone: customer.phone,
    pin: addr.pincode,
    address: [addr.line1, addr.line2, addr.landmark].filter(Boolean).join(", "),
    city: addr.city,
    email: customer.email,
    receipt,
  });
  task(c, id, ref, "review", "sales", "Review cash on delivery request");
  audit(c, "received", id, ref, "Website", "Request received");
  return { id, ref };
}
export async function callback(c: Change, id: string, body: unknown) {
  const input = z.strictObject({ phone, consent: z.literal(true) }).parse(body),
    o = await loadOrder(c, id);
  if (!canManage(c.actor, o)) notFound();
  ensure(
    ["draft", "received"].includes(o.state) && !o.contactedAt,
    "This order has moved forward. Review its status.",
  );
  if (o.callback) return { id: o.id, ref: o.ref, version: o.version };
  c.tx.set(doc("orderContacts", id), { phone: input.phone, callbackConsent: c.now }, { merge: true });
  task(c, id, o.ref, "callback", "sales", "Call customer");
  return update(
    c,
    o,
    { callback: true, state: "received", channel: "callback" },
    "callback",
    "Consent recorded",
    "Callback requested",
  );
}
export async function recordContact(c: Change, id: string, body: unknown) {
  requireRole(c.actor, "sales");
  const { version, channel, ...details } = contact.parse(body),
    o = await loadOrder(c, id, version);
  ensure(["draft", "received", "review"].includes(o.state), "This order already has an offer.");
  const prior = await read<Contact>(c.tx, "orderContacts", id);
  const changedNumber = !!prior?.phone && prior.phone !== details.phone;
  const taskDone = await finishTask(c.tx, id + "_callback");
  const reviewTask = await read<Task>(c.tx, "tasks", id + "_review");
  taskDone();
  if (!reviewTask?.open) task(c, id, o.ref, "review", "sales", "Check the order and prepare an offer");
  c.tx.set(doc("orderContacts", id), details, { merge: true });
  return update(
    c,
    o,
    {
      ...(changedNumber ? { browser: "", grantVersion: o.grantVersion + 1, customerId: "" } : {}),
      state: "review",
      channel,
      contactedAt: o.contactedAt || c.now,
      callback: false,
      basket: { ...o.basket, pin: details.pin },
    },
    "contact",
    channel,
    "Heltron is reviewing your request",
  );
}
export async function recordCheck(c: Change, id: string, body: unknown) {
  requireRole(c.actor, "sales");
  const input = review.parse(body),
    o = await loadOrder(c, id, input.version);
  ensure(
    ["received", "review", "offered", "confirmed"].includes(o.state) &&
      !o.paid &&
      o.fulfilment === "waiting",
    "Checks are locked.",
  );
  const checks = [
    ...o.checks.filter((x) => x.kind !== input.kind),
    { kind: input.kind, note: input.note, time: c.now },
  ];
  return update(
    c,
    o,
    {
      checks,
      completed: checks.map((k) => k.kind),
      state: "review",
      confirmed: null,
      approved: null,
      decision: "waiting",
    },
    "check",
    input.kind + " • " + input.note,
    "Heltron completed the " + input.kind,
  );
}
export async function batches(c: Change, o: Order, location: string) {
  const lines = o.estimate.lines;
  const docs = await c.tx.getAll(...lines.map((l) => doc("inventory", stockKey(location, l.id))));
  return docs.map((d, i) => {
    const s = d.data() as Stock | undefined,
      l = lines[i];
    ensure(
      s && s.sku === l.sku && s.location === location,
      "Set the stock for " + l.sku + " at " + location + " first.",
    );
    const held =
      o.hold?.location === location ? (o.hold.items.find((it) => it.id === l.id)?.quantity ?? 0) : 0;
    ensure(s.onHand - s.reserved + held >= l.quantity, "Insufficient available stock for " + l.sku + ".");
    return { s, l, held };
  });
}
async function verify(c: Change, o: Order, location: string) {
  const details = await read<Contact>(c.tx, "orderContacts", o.id);
  ensure(details?.address && details.pin && details.phone, "Record delivery and contact information.");
  ensure(!o.hold || o.hold.location === location, "Use the held location or release that hold first.");
  const current = calculate(
    o.basket,
    await getProducts(
      o.basket.items.map((i) => i.id),
      c.tx,
    ),
  );
  for (const check of current.required)
    ensure(o.completed.includes(check), "Complete the " + check + " first.");
  await batches(c, o, location);
  return current;
}
export async function prepareOffer(c: Change, id: string, input: unknown) {
  requireRole(c.actor, "sales");
  const data = terms.parse(input),
    o = await loadOrder(c, id, data.version);
  ensure(
    ["review", "received", "offered", "confirmed"].includes(o.state) &&
      !o.paid &&
      o.fulfilment === "waiting" &&
      !o.cash &&
      o.cancellation !== "requested",
    "Resolve open issues or payments before revising the order.",
  );
  ensure(
    data.expires > c.now && data.expires < c.now + 180 * 86400000,
    "Choose an expiry within the next 180 days.",
  );
  const est = await verify(c, o, data.location);
  ensure(
    data.credit <= est.subtotal - est.discount,
    "Exchange credit cannot exceed the equipment value.",
    422,
  );
  ensure(
    !data.credit || (o.basket.exchange && o.completed.includes("inspection")),
    "Complete an exchange inspection before applying credit.",
  );
  const total =
    est.subtotal - est.discount - data.credit + data.adjustment + data.delivery + data.installation;
  ensure(total > 0 && Number.isSafeInteger(total), "Check the final amount.");
  const policy = await read<{ version: number; published: boolean }>(
    c.tx,
    "content",
    "terms-and-conditions",
  );
  const changed =
    !!o.split ||
    !!o.offer ||
    total !== o.estimate.total ||
    est.subtotal !== o.estimate.subtotal ||
    data.credit !== o.estimate.credit ||
    data.cod !== o.cod ||
    !!data.adjustment ||
    !!data.installation ||
    !!data.delivery ||
    est.required.length > 0 ||
    !!o.installation ||
    est.lines.some((l, i) => l.version !== o.estimate.lines[i]?.version);
  const offer: Terms = {
    version: (o.offer?.version ?? o.offerSequence ?? 0) + 1,
    lines: est.lines,
    subtotal: est.subtotal,
    credit: data.credit,
    discount: est.discount,
    delivery: data.delivery,
    installation: data.installation,
    adjustment: data.adjustment,
    total,
    cod: data.cod,
    reason: data.reason,
    scope: data.scope,
    issued: c.now,
    expires: data.expires,
    needsApproval: changed,
    policy: policy?.published ? "terms-" + policy.version : "terms-base",
  };
  c.tx.create(doc("orders", id).collection("offers").doc(String(offer.version)), offer);
  return update(
    c,
    o,
    {
      state: "offered",
      offer,
      location: data.location,
      previous: o.offer?.total ?? o.estimate.total,
      decision: changed ? "waiting" : "unchanged",
      approved: null,
      confirmed: null,
    },
    "offer",
    data.reason,
    "Offer " + offer.version + " prepared",
  );
}
export async function confirm(c: Change, id: string, input: unknown) {
  requireRole(c.actor, "sales");
  const d = z.strictObject({ version: revision, offer: revision, verified: z.literal(true) }).parse(input);
  const o = await loadOrder(c, id, d.version),
    t = o.offer;
  ensure(
    t && o.state === "offered" && t.version === d.offer && t.expires > c.now,
    "Prepare an up-to-date offer first.",
  );
  const current = await verify(c, o, o.location);
  ensure(
    t.lines.every((l, i) => current.lines[i]?.version === l.version && current.lines[i]?.unit === l.unit),
    "The catalogue changed. Prepare a new offer.",
  );
  const close = await finishTask(c.tx, id + "_review");
  close();
  task(
    c,
    id,
    o.ref,
    "followup",
    "sales",
    t.needsApproval ? "Await customer approval" : "Arrange payment and delivery",
    t.expires,
  );
  return update(
    c,
    o,
    {
      confirmed: t.version,
      state: "confirmed",
      firstConfirmedAt: o.firstConfirmedAt || c.now,
      firstConfirmedAmount: o.firstConfirmedAmount || t.total,
    },
    "confirm",
    "Terms and stock verified",
    "Heltron confirmed offer " + t.version + (t.needsApproval ? " · your approval is needed" : ""),
  );
}
export async function decide(c: Change, id: string, body: unknown, viaStaff = false) {
  const input = decision.parse(body),
    o = await loadOrder(c, id),
    t = o.offer;
  if (viaStaff) {
    requireRole(c.actor, "sales");
    ensure(input.note, "Record the customer's WhatsApp reply.", 422);
  } else if (!canManage(c.actor, o)) notFound();
  ensure(
    t && t.version === input.version && t.total === input.total,
    "This is an older offer. Review the latest amount.",
    409,
    "stale",
  );
  ensure(
    o.cancellation !== "requested" && o.confirmed === t.version && t.needsApproval,
    "Wait for Heltron to confirm this offer.",
  );
  if (o.approved === t.version && input.action === "accept" && o.decision === "accepted")
    return { id: o.id, ref: o.ref, version: o.version };
  ensure(
    o.state === "confirmed" && t.expires > c.now && !o.paid && o.fulfilment === "waiting",
    "This offer is no longer available for approval.",
  );
  ensure(
    o.decision !== "questioned" && o.decision !== "declined",
    "Heltron must review the disputed terms.",
  );
  const accept = input.action === "accept",
    channel = viaStaff ? "WhatsApp" : "website";
  const response = accept ? "accepted" : input.action === "question" ? "questioned" : "declined";
  const ref = doc("orders", id).collection("decisions");
  c.tx.create(accept ? ref.doc(String(t.version)) : ref.doc(), {
    version: t.version,
    total: t.total,
    response,
    note: input.note,
    channel,
    by: c.actor.uid || "guest",
    at: c.now,
  });
  task(
    c,
    id,
    o.ref,
    "followup",
    "sales",
    accept ? "Arrange payment and delivery" : "Review the customer's reply",
    t.expires,
  );
  return update(
    c,
    o,
    { decision: response, approved: accept ? t.version : null },
    "decision",
    channel + " • " + response,
    "Offer " + t.version + " " + response + " via " + channel,
  );
}
export async function issueGuest(a: Actor, id: string, revoke: boolean, version: number) {
  const s = requireRole(a, "sales", "service"),
    token = secret(),
    until = Date.now() + 7 * 86400000;
  return db().runTransaction(async (tx) => {
    const c = { tx, actor: a, now: Date.now(), op: randomUUID() };
    const o = await loadOrder(c, id, version);
    ensure(o.contactedAt && o.state !== "draft", "Verify contact before issuing a link.");
    const access = await read<{ active: boolean; version: number }>(tx, "staff", s.id);
    ensure(access?.active && access.version === s.version, "Sign in again to refresh your access.", 403);
    const rev = o.grantVersion + 1;
    if (!revoke)
      tx.create(doc("guestGrants", digest(token)), {
        id,
        rev,
        until,
        by: s.id,
        authority: s.roles.includes("service") ? "read" : "customer",
        expiresAt: new Date(until),
      });
    update(
      c,
      o,
      { grantVersion: rev, browser: "" },
      "guest",
      revoke ? "Revoked private access" : "Replaced private access",
    );
    return { id, rev, ...(revoke ? {} : { path: "/track#" + token }) };
  });
}
export async function exchangeGuest(input: unknown) {
  const { token } = z.strictObject({ token: z.string().regex(/^[\w-]{43}$/) }).parse(input);
  const session = secret(),
    until = Date.now() + 24 * 3600000;
  const id = await db().runTransaction(async (tx) => {
    const grant = doc("guestGrants", digest(token)),
      snap = await tx.get(grant);
    if (!snap.exists || snap.get("until") <= Date.now()) notFound();
    const id = snap.get("id"),
      o = await read<Order>(tx, "orders", id),
      authority = snap.get("authority"),
      issuer = snap.get("by");
    if (
      !o ||
      snap.get("rev") !== o.grantVersion ||
      (authority !== "read" && authority !== "customer") ||
      typeof issuer !== "string" ||
      !issuer
    )
      notFound();
    tx.delete(grant);
    tx.create(doc("guestSessions", digest(session)), {
      id,
      rev: o.grantVersion,
      until,
      authority,
      issuer,
      expiresAt: new Date(until),
    });
    return id;
  });
  return { session, id };
}
export async function phoneOrder(c: Change, value: unknown) {
  requireRole(c.actor, "sales");
  const b = z.strictObject({ name: text(100), phone, consent: z.literal(true), basket }).parse(value);
  const estimate = calculate(
    b.basket,
    await getProducts(
      b.basket.items.map((i) => i.id),
      c.tx,
    ),
  );
  const id = randomUUID(),
    ref = issue(c, "order", id);
  const order = initial(c, id, ref, b.basket, estimate);
  c.tx.create(doc("orders", id), {
    ...order,
    browser: "",
    customerId: "",
    state: "received",
    channel: "phone",
  });
  c.tx.create(doc("orderContacts", id), { name: b.name, phone: b.phone, consentAt: c.now });
  task(c, id, ref, "review", "sales", "Verify delivery address and scope");
  audit(c, "phone-order", id, ref, "Phone request with consent", "Phone order received");
  return { id, ref };
}
export async function split(c: Change, id: string, value: unknown) {
  requireRole(c.actor, "sales");
  const d = z
    .strictObject({
      version: revision,
      items: z.array(key).min(1).max(23),
      reason: note,
      consent: z.literal(true),
    })
    .parse(value);
  const o = await loadOrder(c, id, d.version);
  ensure(
    o.contactedAt &&
      ["review", "offered", "confirmed"].includes(o.state) &&
      !o.paid &&
      !o.cash &&
      !o.hold &&
      o.fulfilment === "waiting" &&
      !o.cancellation &&
      !o.returnState,
    "Resolve payments, reservations and service requests first.",
  );
  const items = o.basket.items.filter((i) => d.items.includes(i.id));
  const left = o.basket.items.filter((i) => !d.items.includes(i.id));
  ensure(items.length === d.items.length && left.length > 0, "Move a subset of the order, once.");
  const products = await getProducts(
    o.basket.items.map((i) => i.id),
    c.tx,
  );
  const contact = await read<Contact>(c.tx, "orderContacts", id);
  ensure(contact?.address, "Check the delivery address.");
  const moveExchange =
    o.basket.exchange && !left.some((l) => products.some((p) => p.id === l.id && exchangeEligible(p)));
  const first = { ...o.basket, items: left, exchange: o.basket.exchange && !moveExchange },
    second = { ...o.basket, items, coupon: "", exchange: moveExchange };
  const a = calculate(first, products),
    b = calculate(second, products);
  const end = await finishTask(c.tx, id + "_followup");
  end();
  const child = randomUUID(),
    ref = issue(c, "order", child);
  const next = initial(c, child, ref, second, b);
  c.tx.create(doc("orders", child), {
    ...next,
    parent: id,
    split: true,
    channel: o.channel,
    contactedAt: c.now,
    state: "review",
    browser: o.browser,
    customerId: o.customerId,
  });
  const { phone, name, address, pin, city, email } = contact;
  c.tx.create(doc("orderContacts", child), { phone, name, address, pin, city, email: email || "" });
  c.tx.create(doc("orders", id).collection("splits").doc(child), {
    at: c.now,
    by: c.actor.staff!.id,
    agreement: d.reason,
    original: o.estimate,
    items,
  });
  task(c, child, ref, "review", "sales", "Prepare linked offer");
  task(c, id, o.ref, "review", "sales", "Review remaining items");
  audit(c, "child", child, ref, d.reason, "Linked to " + o.ref);
  update(
    c,
    o,
    {
      state: "review",
      basket: first,
      estimate: a,
      split: true,
      linked: [...(o.linked || []), child],
      decision: "waiting",
      offer: null,
      checks: [],
      completed: [],
      offerSequence: o.offer?.version ?? o.offerSequence ?? 0,
      approved: null,
      confirmed: null,
    },
    "split",
    d.reason,
    "Items moved to " + ref + " with your agreement",
  );
  return { id: child, ref };
}
export async function editDraft(c: Change, id: string, body: unknown) {
  const d = z.strictObject({ version: revision, items: z.array(line).min(1).max(24) }).parse(body);
  const o = await loadOrder(c, id);
  if (!canManage(c.actor, o)) notFound();
  ensure(
    o.version === d.version && o.state === "draft" && !o.handoff && !o.contactedAt,
    "The draft has changed or is already shared. Refresh and review it.",
    409,
    "stale",
  );
  ensure(
    d.items.every((l) => o.basket.items.some((i) => l.id === i.id)),
    "Add new models in the cart.",
    422,
  );
  const b = { ...o.basket, items: d.items };
  const products = await getProducts(
    d.items.map((i) => i.id),
    c.tx,
  );
  if (!products.some(exchangeEligible)) b.exchange = false;
  const estimate = calculate(b, products);
  c.tx.create(doc("orders", id).collection("estimates").doc(String(o.version)), {
    at: c.now,
    estimate: o.estimate,
  });
  return update(c, o, { estimate, basket: b }, "draft-update", "Updated quantities", "Draft updated");
}
export async function markHandoff(c: Change, id: string, body: unknown) {
  const input = z.strictObject({ version: revision, channel: z.enum(["phone", "whatsapp"]) }).parse(body);
  const o = await loadOrder(c, id);
  if (!canManage(c.actor, o)) notFound();
  ensure(
    o.state === "draft" && o.version === input.version,
    "Refresh your order before sharing.",
    409,
    "stale",
  );
  if (o.handoff) return { id: o.id, ref: o.ref, version: o.version };
  return update(
    c,
    o,
    { handoff: true },
    "prepared",
    input.channel,
    "Contact details prepared · awaiting Heltron",
  );
}
