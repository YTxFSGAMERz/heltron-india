import fs from "fs";

const sitemap = "src/app/sitemap.ts";
const robots = "src/app/robots.ts";
const jsonLd = "src/components/JsonLdSchema.tsx";
const layout = "src/app/layout.tsx";

if (!fs.existsSync(sitemap) || !fs.existsSync(robots) || !fs.existsSync(jsonLd)) {
  console.error("Missing SEO files");
  process.exit(1);
}

const smContent = fs.readFileSync(sitemap, "utf-8");
const routes = [
  "/about-us",
  "/solar-solutions",
  "/inverters",
  "/products",
  "/commercial-solutions",
  "/load-calculator",
  "/sustainability-and-epr",
  "/careers",
  "/media-room",
  "/blogs",
  "/contact-us",
  "/privacy-policy",
  "/terms-and-conditions",
  "/warranty-policy"
];
for (const r of routes) {
  if (!smContent.includes(r)) {
    console.error(`Sitemap missing route: ${r}`);
    process.exit(1);
  }
}

const schemaContent = fs.readFileSync(jsonLd, "utf-8");
if (!schemaContent.includes("Organization") || !schemaContent.includes("LocalBusiness")) {
  console.error("JsonLd missing core enterprise schemas");
  process.exit(1);
}

console.log("SEO Engine verification test PASSED!");
process.exit(0);
