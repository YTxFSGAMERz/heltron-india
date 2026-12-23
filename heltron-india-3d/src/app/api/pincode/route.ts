import { NextResponse } from "next/server";
import { lookupPincode } from "@/data/pincodes";
export async function GET(request: Request) {
  const pin = new URL(request.url).searchParams.get("pin")?.trim() ?? "";
  if (!/^[1-9]\d{5}$/.test(pin))
    return NextResponse.json({ success: false, error: "Enter a six-digit Indian PIN." }, { status: 400 });
  const info = lookupPincode(pin),
    known = info.isServiceable;
  return NextResponse.json({
    success: true,
    serviceable: known,
    manualReview: !known,
    pincode: pin,
    city: known ? info.city : null,
    state: known ? info.state : null,
    deliveryDays: known ? info.deliveryDays : null,
    codAvailable: known && info.codAvailable,
    freeInstallation: known && !!info.freeInstallation,
    hub: known ? info.hub : null,
  });
}
