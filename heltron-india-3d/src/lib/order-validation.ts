import { PRODUCTS } from "../data/products";
import { PINCODE_DIRECTORY } from "../data/pincodes";

export class OrderValidationError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
  }
}

function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new OrderValidationError(label + " is required.");
  return value as Record<string, unknown>;
}

function field(value: unknown, label: string, max: number, optional = false): string {
  if (optional && (value === undefined || value === null || value === "")) return "";
  if (typeof value !== "string" || value.length > max || (!optional && !value.trim()))
    throw new OrderValidationError("Invalid " + label + ".");
  return value.trim();
}

const COUPONS = new Set(["HELTRON50", "DIWALI500", "POWER500"]);
const SLOTS = new Set(["morning", "afternoon", "evening"]);

export function validateOrder(input: unknown) {
  const body = object(input, "Order");
  const c = object(body.customer, "Customer");
  const a = object(body.shippingAddress, "Shipping address");
  const fullName = field(c.fullName, "name", 100);
  const phone = field(c.phone, "phone number", 16).replace(/\s/g, "").replace(/^\+91/, "");
  if (!/^[6-9]\d{9}$/.test(phone)) throw new OrderValidationError("Invalid Indian mobile number.");
  const email = field(c.email, "email", 254, true);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new OrderValidationError("Invalid email address.");
  const pincode = field(a.pincode, "PIN code", 6);
  if (!/^[1-9]\d{5}$/.test(pincode)) throw new OrderValidationError("Invalid PIN code.");
  const area = PINCODE_DIRECTORY[pincode];
  if (!area?.isServiceable || !area.codAvailable)
    throw new OrderValidationError("Delivery and cash on delivery require manual confirmation for this PIN code. Please contact Heltron.");
  const line1 = field(a.line1, "delivery address", 300);
  const line2 = field(a.line2, "additional address", 300, true);
  const landmark = field(a.landmark, "landmark", 150, true);
  const slot = field(body.installationSlot, "installation slot", 20);
  if (!SLOTS.has(slot)) throw new OrderValidationError("Invalid installation slot.");
  if (body.paymentMethod !== "cod")
    throw new OrderValidationError("Only cash on delivery is currently available.");
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20)
    throw new OrderValidationError("Your order must contain 1–20 product lines.");
  const seen = new Set<string>();
  let units = 0;
  let mrpTotal = 0;
  let sellingTotal = 0;
  const items = body.items.map((value: unknown) => {
    const item = object(value, "Product");
    const id = field(item.id, "product ID", 150);
    const quantity = item.quantity;
    const product = PRODUCTS.find((entry) => entry.id === id);
    if (!product?.inStock || seen.has(id) || typeof quantity !== "number" ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 10)
      throw new OrderValidationError("Invalid, duplicate, or unavailable product or quantity.");
    seen.add(id);
    units += quantity;
    if (units > 20) throw new OrderValidationError("Order exceeds the maximum quantity.");
    mrpTotal += product.mrp * quantity;
    sellingTotal += product.sellingPrice * quantity;
    return { id, name: product.name, sku: product.sku, capacity: product.capacity, quantity, unitPrice: product.sellingPrice };
  });
  const couponCode = field(body.couponCode, "coupon", 30, true).toUpperCase();
  if (couponCode && !COUPONS.has(couponCode)) throw new OrderValidationError("Invalid coupon.");
  if (body.exchangeScrap !== undefined && typeof body.exchangeScrap !== "boolean")
    throw new OrderValidationError("Invalid exchange selection.");
  const couponDiscount = couponCode ? Math.min(500, sellingTotal) : 0;
  const scrapRebate = body.exchangeScrap ? Math.min(2000, sellingTotal - couponDiscount) : 0;
  const totalPayable = sellingTotal - couponDiscount - scrapRebate;
  if (!Number.isSafeInteger(totalPayable) || totalPayable < 0)
    throw new OrderValidationError("Invalid order total.");
  if (typeof body.expectedTotal !== "number" || body.expectedTotal !== totalPayable)
    throw new OrderValidationError("The order total changed. Refresh your cart before placing the order.", 409);
  return {
    customer: { fullName, phone, email },
    shippingAddress: { line1, line2, landmark, pincode, city: area.city, state: area.state },
    installation: { slot, date: "To be confirmed" },
    payment: { method: "cod", status: "PENDING_CASH_ON_DELIVERY", amount: totalPayable, currency: "INR" },
    orderSummary: {
      items, mrpTotal, discount: mrpTotal - sellingTotal,
      couponCode: couponCode || null, couponDiscount, scrapRebate, totalPayable,
      scrapVerification: scrapRebate ? "PENDING_PHYSICAL_INSPECTION" : "NOT_REQUESTED",
    },
    status: "RECEIVED",
  };
}
