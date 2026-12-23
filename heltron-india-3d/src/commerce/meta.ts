import type { Metadata } from "next";
import { brand } from "@/config/brand.config";
export function metadataFor(
  path: string,
  name: string,
  description: string,
  privateView = false,
  image = "/images/brand/heltron-banner-150ah.jpg",
): Metadata {
  const title = name + " | Heltron India";
  return {
    title: { absolute: title },
    description,
    alternates: privateView ? { canonical: null } : { canonical: path },
    keywords: null,
    robots: { index: !privateView, follow: !privateView },
    openGraph: {
      title,
      description,
      url: brand.origin + path,
      siteName: brand.title,
      type: "website",
      images: [image],
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
