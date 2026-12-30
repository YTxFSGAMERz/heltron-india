import type { MetadataRoute } from "next";
import { brand } from "@/config/brand.config";
import { liveProducts, publicContent } from "@/commerce/server/catalogue";
import { guides } from "@/commerce/reading";
export const dynamic = "force-dynamic";
const pages = [
  "",
  "/experience",
  "/products",
  "/shop",
  "/inverters",
  "/solar-solutions",
  "/commercial-solutions",
  "/e-ride",
  "/load-calculator",
  "/compare",
  "/store-locator",
  "/become-a-partner",
  "/contact-us",
  "/support",
  "/sustainability-and-epr",
  "/careers",
  "/about-us",
  "/blogs",
  "/media-room",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cancellation-and-returns",
  "/warranty-policy",
];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, content] = await Promise.all([liveProducts(), publicContent()]);
  return [
    ...pages.map((path) => ({ url: brand.origin + path })),
    ...products.map((p) => ({
      url: brand.origin + "/products/" + p.slug,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    })),
    ...guides(content).map((g) => ({
      url: brand.origin + "/blogs/" + g.id,
      lastModified: g.updatedAt ? new Date(g.updatedAt) : g.effective,
    })),
  ];
}
