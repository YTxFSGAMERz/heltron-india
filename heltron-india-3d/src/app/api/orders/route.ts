import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { prepareOrder, InvalidOrder } from "@/lib/orderRequest";
import { getOrderDatabase } from "@/lib/firebase-order-writer";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };

function failure(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status, headers });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return failure("Content-Type must be application/json.", 415);
  const maxBytes = 32768;
  if (Number(request.headers.get("content-length") || "0") > maxBytes)
    return failure("Order payload is too large.", 413);
  let input: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure("Order body is required.", 400);
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let json = "";
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          return failure("Order payload is too large.", 413);
        }
        json += decoder.decode(value, { stream: true });
      }
      json += decoder.decode();
    } finally {
      reader.releaseLock();
    }
    input = JSON.parse(json);
  } catch {
    return failure("Invalid JSON order body.", 400);
  }

  let validated;
  try {
    validated = prepareOrder(input);
  } catch (error) {
    if (error instanceof InvalidOrder) return failure(error.message, 400);
    return failure("Invalid order.", 400);
  }

  const orderId = "HLT-" + randomUUID();
  const order = { ...validated, orderId, createdAt: new Date().toISOString() };
  try {
    const db = getOrderDatabase();
    await db
      .collection("orders")
      .doc(orderId)
      .create({
        ...order,
        serverTimestamp: FieldValue.serverTimestamp(),
      });
    return NextResponse.json(
      { success: true, orderId, order, receipt: order },
      { status: 201, headers },
    );
  } catch {
    // Do not log customer payloads or credential details, or report success on failed writes.
    console.error("Order persistence failed.");
    return failure("Order could not be confirmed. Please contact Heltron before retrying.", 503);
  }
}

export async function GET() {
  return failure("Authenticated order lookup is required.", 403);
}
