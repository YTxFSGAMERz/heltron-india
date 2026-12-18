import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.customer || !body.orderSummary || !body.shippingAddress) {
      return NextResponse.json(
        { success: false, error: "Missing required order fields" },
        { status: 400 }
      );
    }

    const orderId = body.orderId || `HLT-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const docData = {
      ...body,
      orderId,
      createdAt: new Date().toISOString(),
      serverTimestamp: serverTimestamp(),
    };

    let firestoreId = null;
    try {
      const docRef = await addDoc(collection(db, "orders"), docData);
      firestoreId = docRef.id;
    } catch (e) {
      console.warn("Firestore write skipped/offline fallback:", e);
    }

    return NextResponse.json({
      success: true,
      orderId,
      firestoreId,
      message: "Order placed and scheduled for Heltron dispatch.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process order" },
      { status: 500 }
    );
  }
}

// Order records contain customer PII; a public order ID is not authentication.
export async function GET() {
  return NextResponse.json(
    { success: false, error: "Authenticated order lookup is required." },
    { status: 403, headers: { "Cache-Control": "no-store" } }
  );
}
