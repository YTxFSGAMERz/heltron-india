import { PRODUCTS } from "@/data/products";
export class InvalidOrder extends Error {}
function text(value: unknown, max: number, required = true): string {
  if (typeof value !== "string" || value.trim().length > max || (required && !value.trim()))
    throw new InvalidOrder("Please check your contact and delivery details.");
  return value.trim();
}
// Ignore browser prices, payment status and delivery promises. This is a request
// for review, never a paid invoice or a dispatch confirmation.
export function prepareOrder(body: any) {
  if (!body || !Array.isArray(body.items) || !body.items.length || body.items.length > 20)
    throw new InvalidOrder("Choose between 1 and 20 products.");
  const quantities = new Map<string, number>();
  for (const item of body.items) {
    if (!item || typeof item.id !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10)
      throw new InvalidOrder("Product quantities must be between 1 and 10.");
    const n = (quantities.get(item.id) ?? 0) + item.quantity;
    if (n > 10) throw new InvalidOrder("Contact Heltron for bulk orders.");
    quantities.set(item.id, n);
  }
  const items = Array.from(quantities, ([id, quantity]) => {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) throw new InvalidOrder("A product is no longer available. Refresh your cart.");
    return { id, name: product.name, sku: product.sku, capacity: product.capacity, quantity, unitPrice: product.sellingPrice };
  });
  const customer = { fullName: text(body.customer?.fullName, 100), phone: text(body.customer?.phone, 10), email: text(body.customer?.email ?? "", 254, false) };
  if (!/^[6-9]\d{9}$/.test(customer.phone)) throw new InvalidOrder("Enter a valid Indian mobile number.");
  const a = body.shippingAddress;
  const shippingAddress = { line1: text(a?.line1, 250), line2: text(a?.line2 ?? "", 250, false), landmark: text(a?.landmark ?? "", 150, false), pincode: text(a?.pincode, 6), city: text(a?.city, 100), state: text(a?.state, 100) };
  if (!/^[1-9]\d{5}$/.test(shippingAddress.pincode)) throw new InvalidOrder("Enter a valid PIN code.");
  if (body.paymentMethod !== "cod") throw new InvalidOrder("Online payment is not available. Choose payment on delivery.");
  const slot = text(body.slot, 16);
  if (!["morning", "afternoon", "evening"].includes(slot)) throw new InvalidOrder("Choose an installation preference.");
  const code = typeof body.couponCode === "string" ? body.couponCode.trim().toUpperCase() : "";
  if (code && !["HELTRON50", "DIWALI500", "POWER500"].includes(code)) throw new InvalidOrder("That coupon is not available.");
  const selling = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const mrpTotal = items.reduce((n, i) => n + PRODUCTS.find(p => p.id === i.id)!.mrp * i.quantity, 0);
  const couponDiscount = code ? Math.min(500, selling) : 0;
  const scrapRebate = body.exchangeScrap === true ? Math.min(2000, selling - couponDiscount) : 0;
  const amount = selling - couponDiscount - scrapRebate;
  return {
    customer, shippingAddress, status: "PENDING_REVIEW",
    installation: { slot, date: "To be confirmed by Heltron" },
    payment: { method: "cod", status: "PENDING_CASH_ON_DELIVERY", currency: "INR", amount },
    orderSummary: { items, mrpTotal, discount: mrpTotal - selling, couponDiscount, couponCode: code || null, scrapRebate, totalPayable: amount },
    exchangeInspectionRequired: body.exchangeScrap === true,
  };
}
