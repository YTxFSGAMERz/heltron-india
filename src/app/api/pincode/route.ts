import { NextResponse } from "next/server";
import { PINCODE_DIRECTORY } from "@/data/pincodes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pin = searchParams.get("pin")?.trim();

  if (!pin || pin.length !== 6) {
    return NextResponse.json(
      { success: false, error: "Please provide a valid 6-digit Indian PIN code" },
      { status: 400 }
    );
  }

  const found = PINCODE_DIRECTORY[pin];

  if (found) {
    return NextResponse.json({
      success: true,
      serviceable: true,
      pincode: pin,
      city: found.city,
      state: found.state,
      deliveryDays: found.deliveryDays,
      codAvailable: found.codAvailable,
      freeInstallation: found.freeInstallation,
      hub: found.hub,
    });
  }

  // Fallback for any standard 6-digit pin
  return NextResponse.json({
    success: true,
    serviceable: true,
    pincode: pin,
    city: "Regional District",
    state: "India",
    deliveryDays: 3,
    codAvailable: true,
    freeInstallation: true,
    hub: "Central Dispatch",
  });
}
