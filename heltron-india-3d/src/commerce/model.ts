import { PRODUCTS, type Product } from "@/data/products";

export const checks = ["inspection", "survey", "quotation"] as const;
export type Check = (typeof checks)[number];
export const uses = ["retail", "fleet", "bulk", "custom"] as const;
export type Purpose = (typeof uses)[number];
export type SaleProduct = Product & {
  version: number;
  rules: Check[];
  useRules?: Partial<Record<Purpose, Check[]>>;
  published: boolean;
  updatedAt?: number;
  imageNote?: string;
};
export type Selection = { id: string; quantity: number };
export type Basket = {
  items: Selection[];
  purpose: Purpose;
  pin: string;
  exchange: boolean;
  coupon: string;
  installation: boolean;
  cod: boolean;
};
export const emptyBasket: Basket = {
  items: [],
  purpose: "retail",
  pin: "",
  exchange: false,
  coupon: "",
  installation: false,
  cod: false,
};
export const titles: Record<string, string> = {
  "HTB-150TT": "Tall Tubular",
  "HTB-200TT": "Heavy-Duty Tubular",
  "HTB-220JT": "Jumbo Tubular",
  "HTB-100TT": "Compact Tubular",
  "HSB-150C10": "Solar Battery",
  "HSP-3KW-OG": "Rooftop Solar",
  "HI-1100SW": "Smart Sine Wave",
  "HI-3500HC": "Commercial UPS",
  "HER-120TR": "E-Ride Traction",
};
export const categories: Record<Product["category"], string> = {
  tubular_batteries: "Inverter batteries",
  inverters_ups: "Inverters & UPS",
  solar_solutions: "Solar power",
  mobility_traction: "E-Ride",
};
export const media: Record<string, string> = {
  "HTB-100TT": "/experience/frames/compact100-front.webp",
  "HTB-200TT": "/experience/frames/tall200-front.webp",
  "HTB-220JT": "/experience/frames/jumbo220-front.webp",
  "HSP-3KW-OG": "/images/corporate/solar-rooftop-residential.jpg",
  "HI-3500HC": "/images/corporate/heltron-commercial-ups-room.jpg",
};
const descriptions: Record<string, string> = {
  "HSB-150C10":
    "A 12 V deep-cycle solar battery rated at 150 Ah over ten hours. Check the controller and existing battery bank before choosing a replacement.",
  "HSP-3KW-OG":
    "A reference on-grid solar package. Heltron reviews the roof, connection and installation scope before confirming the design and price.",
  "HI-1100SW":
    "A pure sine wave inverter for a single 12 V battery. Plan the running load and backup duration together before choosing capacity.",
  "HI-3500HC":
    "A 48 V commercial UPS for a bank of four compatible 12 V batteries. Heltron checks the equipment load and starting demand before confirmation.",
  "HER-120TR":
    "A 12 V traction battery for e-rickshaws and e-loaders. Confirm the vehicle rating and set size for an individual purchase or a fleet quotation.",
};
export const reviewedCatalogue: SaleProduct[] = PRODUCTS.map((p) => ({
  ...p,
  version: 1,
  published: true,
  shortDescription: descriptions[p.sku] ?? p.shortDescription,
  specs:
    p.sku === "HSP-3KW-OG"
      ? {
          "Package rating": p.capacity,
          Connection: "On-grid, subject to a site survey",
          "Roof area": "About 300 sq ft, to be verified",
        }
      : p.specs,
  rules: p.sku === "HSP-3KW-OG" ? ["survey"] : [],
  image: media[p.sku] ?? p.image,
  imageNote:
    p.sku === "HI-3500HC"
      ? "Commercial UPS installation example"
      : p.sku === "HSP-3KW-OG"
        ? "Rooftop installation example"
        : "",
}));
export const codeDiscounts = ["HELTRON50", "DIWALI500", "POWER500"];
export function price(rupees: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(rupees);
}
export function money(paise: number) {
  return price(paise / 100);
}
export function dateText(time: number) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(time);
}
export function title(p: Product) {
  const base = PRODUCTS.find((item) => item.sku === p.sku);
  return base?.name === p.name && titles[p.sku]
    ? titles[p.sku]
    : p.name
        .replace(/^Heltron /i, "")
        .replace(p.capacity, "")
        .trim() || p.name;
}
export function caption(p: Product) {
  return p.capacity + " " + title(p);
}
export function actionFor(rules: Check[]) {
  return rules.includes("quotation")
    ? "Request a quote"
    : rules.includes("survey")
      ? "Request a survey"
      : "Order on WhatsApp";
}
export function requirements(p: SaleProduct, b: Basket, qty: number) {
  const out = new Set([...p.rules, ...(p.useRules?.[b.purpose] ?? [])]);
  if (b.exchange && (p.category === "tubular_batteries" || p.sku === "HSB-150C10" || p.sku === "HER-120TR"))
    out.add("inspection");
  if (b.purpose !== "retail" || qty > 10 || b.items.reduce((n, i) => n + i.quantity, 0) > 20)
    out.add("quotation");
  return [...out];
}
export const exchangeCreditLimitPaise = 200000;
export function exchangeEligible(p: Product) {
  return p.category === "tubular_batteries" || p.sku === "HSB-150C10" || p.sku === "HER-120TR";
}
export type Line = {
  id: string;
  sku: string;
  name: string;
  capacity: string;
  voltage: number;
  quantity: number;
  unit: number;
  version: number;
  warranty: string;
  check: Check[];
};
export type Estimate = {
  lines: Line[];
  subtotal: number;
  discount: number;
  credit: number;
  total: number;
  required: Check[];
};
export class CommerceError extends Error {
  constructor(
    message: string,
    readonly status = 422,
    readonly code = "invalid",
  ) {
    super(message);
  }
}
export function ensure(value: unknown, message: string, status = 409, code = "conflict"): asserts value {
  if (!value) throw new CommerceError(message, status, code);
}
export function calculate(b: Basket, products: SaleProduct[]): Estimate {
  ensure(b.items.length > 0 && b.items.length <= 24, "Choose up to 24 distinct models.", 422);
  const lines: Line[] = [];
  const seen = new Set<string>();
  for (const item of b.items) {
    const p = products.find((x) => x.id === item.id);
    ensure(
      p?.published && p.inStock,
      "A selected model is unavailable. Review the highlighted items in your cart.",
      409,
      "unavailable",
    );
    ensure(
      !seen.has(p.id) && Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 999,
      "Check the quantity for each model.",
      422,
    );
    seen.add(p.id);
    lines.push({
      id: p.id,
      sku: p.sku,
      name: p.name,
      capacity: p.capacity,
      voltage: p.voltage,
      quantity: item.quantity,
      unit: Math.round(p.sellingPrice * 100),
      warranty: p.warranty,
      version: p.version,
      check: requirements(p, b, item.quantity),
    });
  }
  ensure(
    !b.exchange ||
      lines.some(
        (l) => l.check.includes("inspection") && exchangeEligible(products.find((p) => l.id === p.id)!),
      ),
    "Select a battery to request an exchange.",
    422,
  );
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unit, 0);
  ensure(Number.isSafeInteger(subtotal) && subtotal > 0, "A price requires staff review.", 422);
  ensure(
    !b.coupon || codeDiscounts.includes(b.coupon),
    "This coupon is unavailable. Check or remove the code.",
    422,
  );
  const discount = b.coupon ? Math.min(50000, subtotal) : 0,
    credit = b.exchange ? Math.min(exchangeCreditLimitPaise, subtotal - discount) : 0;
  return {
    lines,
    subtotal,
    discount,
    credit,
    total: subtotal - discount - credit,
    required: [...new Set(lines.flatMap((l) => l.check))],
  };
}

export const roles = [
  "owner",
  "sales",
  "inventory",
  "finance",
  "dispatch",
  "service",
  "partners",
  "enquiries",
  "recruitment",
  "editor",
  "publisher",
  "reports",
] as const;
export type Role = (typeof roles)[number];
export type Staff = { id: string; name: string; roles: Role[]; version: number; active: boolean };
export const areas = {
  daily: ["Daily operations", []],
  orders: ["Orders", ["sales"]],
  customers: ["Customers", ["sales", "service"]],
  quotes: ["Quotes & surveys", ["sales"]],
  catalogue: ["Catalogue", ["editor", "publisher"]],
  inventory: ["Inventory", ["inventory"]],
  payments: ["Payments", ["finance"]],
  fulfilment: ["Fulfilment", ["dispatch"]],
  service: ["Service", ["service"]],
  enquiries: ["Enquiries", ["enquiries", "partners"]],
  recruitment: ["Recruitment", ["recruitment"]],
  content: ["Content", ["editor", "publisher"]],
  reports: ["Reports", ["reports", "finance"]],
  settings: ["Settings", ["owner"]],
} as const satisfies Record<string, readonly [string, readonly Role[]]>;
export type Area = keyof typeof areas;
export function permitted(s: Staff, ...any: Role[]) {
  return s.active && (!any.length || s.roles.includes("owner") || any.some((r) => s.roles.includes(r)));
}
export const states = {
  draft: "Draft saved",
  received: "Request received",
  review: "Under review",
  offered: "Offer prepared",
  confirmed: "Order confirmed",
  cancelled: "Cancelled",
  declined: "Declined",
  closed: "Completed",
} as const;
export type State = keyof typeof states;
export type Terms = {
  version: number;
  lines: Line[];
  subtotal: number;
  credit: number;
  discount: number;
  delivery: number;
  installation: number;
  adjustment: number;
  total: number;
  cod: boolean;
  reason: string;
  scope: string;
  expires: number;
  issued: number;
  needsApproval: boolean;
  policy: string;
};
export type Review = { kind: Check; note: string; time: number };
export type Hold = {
  location: string;
  until: number;
  owner: string;
  reason: string;
  created: number;
  items: Selection[];
};
export type PublicOrder = {
  id: string;
  ref: string;
  version: number;
  state: State;
  createdAt: number;
  updatedAt: number;
  estimate: Estimate;
  purpose: Purpose;
  installation: boolean;
  cod: boolean;
  offer: Terms | null;
  previous: number | null;
  approved: number | null;
  decision: "waiting" | "accepted" | "questioned" | "declined" | "unchanged";
  confirmed: number | null;
  paid: number;
  refunded: number;
  fulfilment: "waiting" | "scheduled" | "dispatched" | "delivered" | "installed" | "failed" | "returned";
  tracking: string;
  scheduled: string;
  cancellation: "" | "requested" | "approved" | "denied";
  returnState: "" | "requested" | "collecting" | "received" | "restocked" | "quarantined" | "denied";
  callback: boolean;
  handoff?: boolean;
  completed: Check[];
  parent?: string;
};
export type Order = PublicOrder & {
  basket: Basket;
  browser: string;
  customerId: string;
  grantVersion: number;
  channel: string;
  location: string;
  hold: Hold | null;
  checks: Review[];
  refundPending: number;
  cash: number;
  serials: string[];
  contactedAt: number;
  assigned: string;
  memo: string;
  legacy?: string;
  accountVersion?: number;
  firstConfirmedAt?: number;
  firstConfirmedAmount?: number;
  offerSequence?: number;
  linked?: string[];
  split?: boolean;
  cancellationIssuer?: string;
  returnIssuer?: string;
};
export type Contact = {
  name: string;
  phone: string;
  pin: string;
  address: string;
  city: string;
  email: string;
};
export type Stock = {
  id: string;
  location: string;
  sku: string;
  onHand: number;
  reserved: number;
  quarantine: number;
  version: number;
};
export type Task = {
  id: string;
  ref: string;
  source: string;
  target: "order" | "case";
  role: Role;
  kind: string;
  next: string;
  owner: string;
  ownerName: string;
  due: number;
  createdAt: number;
  updatedAt: number;
  open: boolean;
  version: number;
};
export type EventView = { time: number; text: string };
export function canClearExpiredSchedule(o: Order, now: number) {
  return !!(
    o.state === "confirmed" &&
    o.fulfilment === "scheduled" &&
    o.offer &&
    o.confirmed === o.offer.version &&
    o.offer.expires <= now &&
    !o.paid &&
    !o.cash &&
    !o.refundPending &&
    !o.returnState &&
    o.cancellation !== "requested"
  );
}
export function paymentAllowed(o: PublicOrder, now = Date.now()) {
  return !!(
    o.offer &&
    o.confirmed === o.offer.version &&
    ["confirmed", "closed"].includes(o.state) &&
    (o.offer.expires > now ||
      o.paid > 0 ||
      ["dispatched", "delivered", "failed", "installed"].includes(o.fulfilment)) &&
    o.cancellation !== "requested" &&
    (!o.returnState || o.returnState === "denied") &&
    o.fulfilment !== "returned" &&
    (o.decision === "unchanged" || (o.decision === "accepted" && o.approved === o.confirmed))
  );
}
export function orderText(o: PublicOrder) {
  const t = o.offer;
  if (!t)
    return (
      "Heltron request " +
      o.ref +
      " · " +
      o.estimate.lines.map((l) => l.quantity + " × " + l.sku).join(", ") +
      ". Estimate " +
      money(o.estimate.total) +
      "."
    );
  return [
    "Heltron " + o.ref + " · Offer " + t.version,
    t.lines.map((l) => l.quantity + " × " + l.sku).join(", "),
    "Items " + money(t.subtotal) + " · Discount " + money(t.discount) + " · Exchange " + money(t.credit),
    "Delivery " +
      money(t.delivery) +
      " · Installation " +
      money(t.installation) +
      " · Adjustment " +
      money(t.adjustment),
    "Previous " + money(o.previous ?? o.estimate.total) + " · Total " + money(t.total),
    t.cod ? "Cash on delivery available" : "Payment by arrangement",
    t.scope,
    t.reason,
    "Valid until " + dateText(t.expires) + " IST",
    t.needsApproval ? "Please review and reply with the reference, version and accepted total." : "",
  ]
    .filter(Boolean)
    .join("\n");
}
