import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.businessName || !body.contactPerson || !body.phone) {
      return NextResponse.json(
        { success: false, error: "businessName, contactPerson, and phone are required" },
        { status: 400 }
      );
    }

    const leadId = `HLT-B2B-${Date.now().toString().slice(-5)}`;
    const docData = {
      ...body,
      leadId,
      status: "NEW_LEAD",
      createdAt: new Date().toISOString(),
      serverTimestamp: serverTimestamp(),
    };

    let firestoreId = null;
    try {
      const docRef = await addDoc(collection(db, "partner_inquiries"), docData);
      firestoreId = docRef.id;
    } catch (e) {
      return NextResponse.json({ success: false, error: "Could not save your application. Please try again." }, { status: 503 });
    }

    return NextResponse.json({
      success: true,
      leadId,
      firestoreId,
      message: "Dealership inquiry received. Area Channel Manager will reach out within 24 hours.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit partner application" },
      { status: 500 }
    );
  }
}
