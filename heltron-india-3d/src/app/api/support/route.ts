import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.customerName !== "string" || !body.customerName.trim() || typeof body.phone !== "string" || !/^[6-9]\d{9}$/.test(body.phone))
      return NextResponse.json({ success: false, error: "Please enter your name and a valid mobile number." }, { status: 400 });

    const type = body.type || "WARRANTY_REGISTRATION"; // WARRANTY_REGISTRATION or SERVICE_TICKET
    const referenceId = `HC-${Date.now().toString().slice(-6)}`;

    const docData = {
      ...body,
      referenceId,
      type,
      status: "OPEN",
      createdAt: new Date().toISOString(),
      serverTimestamp: serverTimestamp(),
    };

    let firestoreId = null;
    try {
      const docRef = await addDoc(collection(db, "support_tickets"), docData);
      firestoreId = docRef.id;
    } catch (e) {
      return NextResponse.json({ success: false, error: "Could not save your request. Please try again or contact Heltron." }, { status: 503 });
    }

    return NextResponse.json({
      success: true,
      referenceId,
      firestoreId,
      message: type === "WARRANTY_REGISTRATION"
        ? "Registration request received. Heltron will verify coverage."
        : "Service request received. Heltron will confirm availability.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit request" },
      { status: 500 }
    );
  }
}
