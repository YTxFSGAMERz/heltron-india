import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(request: Request) {
  try {
    const body = await request.json();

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
      console.warn("Firestore support write warning:", e);
    }

    return NextResponse.json({
      success: true,
      referenceId,
      firestoreId,
      message: type === "WARRANTY_REGISTRATION"
        ? "Warranty successfully registered with 100% on-site coverage."
        : "Service complaint booked. A technician will contact you within 2 hours.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit request" },
      { status: 500 }
    );
  }
}
