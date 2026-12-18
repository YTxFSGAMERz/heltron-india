import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { orderDatabase } from "@/lib/firebaseAdmin";
import { InvalidOrder, prepareOrder } from "@/lib/orderRequest";
export const runtime = "nodejs";
export async function POST(request: Request) {
  let order;
  let requestId;
  try {
    const raw = await request.text();
    if (raw.length > 20000) throw new InvalidOrder("Order request is too large.");
    const body = JSON.parse(raw);
    requestId = body.requestId;
    if (typeof requestId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(requestId)) throw new InvalidOrder("Refresh checkout and try again.");
    order = prepareOrder(body);
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof InvalidOrder ? error.message : "Invalid order request." }, { status: 400 });
  }
  try {
    const db = orderDatabase();
    const ref = db.collection("orders").doc(requestId);
    const fingerprint = createHash("sha256").update(JSON.stringify(order)).digest("hex");
    const receipt = await db.runTransaction(async transaction => {
      const previous = await transaction.get(ref);
      if (previous.exists) {
        if (previous.data()?.fingerprint !== fingerprint) throw new InvalidOrder("This request changed. Start a new checkout.");
        return previous.data()!.receipt;
      }
      const receipt = { ...order, orderId: "HLT-" + requestId, createdAt: new Date().toISOString() };
      transaction.create(ref, { ...receipt, fingerprint, receipt });
      return receipt;
    });
    return NextResponse.json({ success: true, receipt }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof InvalidOrder ? error.message : "We could not save your order. Your cart is safe. Please try again or contact Heltron." }, { status: error instanceof InvalidOrder ? 409 : 503 });
  }
}
// Guessing an order number must never expose a customer's address or phone.
export async function GET() {
  return NextResponse.json({ success: false, error: "Order lookup requires customer verification. Please contact Heltron." }, { status: 403 });
}
