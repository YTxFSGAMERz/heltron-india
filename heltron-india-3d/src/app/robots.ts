import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: ["/cart", "/checkout", "/order-confirmation", "/account", "/admin", "/track", "/api/"],
    },
    sitemap: "https://www.heltronindia.com/sitemap.xml",
  };
}
