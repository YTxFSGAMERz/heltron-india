import { NextResponse } from "next/server";
import { configured } from "@/commerce/server/firebase";
import { catalogue } from "@/commerce/server/catalogue";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const category = params.get("category"),
    q = params.get("q")?.trim().slice(0, 100).toLowerCase();
  try {
    const products = (await catalogue()).filter(
      (p) =>
        (!category || p.category === category) &&
        (params.get("featured") !== "true" || p.featured) &&
        (!q || [p.name, p.shortDescription, p.capacity, p.sku].join(" ").toLowerCase().includes(q)),
    );
    return NextResponse.json(
      { success: true, total: products.length, products },
      { headers: { "Cache-Control": "no-store", "X-Heltron-Catalogue": configured() ? "firestore" : "bundled" } },
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "The catalogue is temporarily unavailable." },
      { status: 503 },
    );
  }
}
