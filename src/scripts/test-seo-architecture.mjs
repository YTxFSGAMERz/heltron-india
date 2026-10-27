import fs from "fs";
import path from "path";

console.log("==================================================");
console.log("   HELTRON INDIA ENTERPRISE SEO ARCHITECTURE TEST ");
console.log("==================================================");

let errors = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    errors++;
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

// 1. Core Technical Assets
assert(fs.existsSync("src/app/sitemap.ts"), "sitemap.ts exists");
assert(fs.existsSync("src/app/robots.ts"), "robots.ts exists");
assert(fs.existsSync("public/llms.txt"), "public/llms.txt (GEO standard) exists");
assert(fs.existsSync("public/llms-full.txt"), "public/llms-full.txt exists");

// 2. Strategic Deliverables & Documentation Check
const deliverables = [
  "README.md",
  "SEO-STRATEGY.md",
  "COMPETITOR-ANALYSIS.md",
  "CONTENT-CALENDAR.md",
  "IMPLEMENTATION-ROADMAP.md",
  "SITE-STRUCTURE.md",
  "docs/README.md",
  "docs/architecture/system-architecture.md",
  "docs/seo/seo-master-guide.md",
  "docs/seo/keyword-matrix.md",
  "docs/engineering/hadi-spine-technology.md",
  "docs/engineering/cpcb-epr-circular-economy.md",
  "docs/api/api-reference.md",
  "docs/operations/deployment-and-runbook.md"
];
for (const d of deliverables) {
  assert(fs.existsSync(d), `Documentation deliverable: ${d} exists`);
}

// 3. Sitemap Coverage Verification
const sitemapContent = fs.readFileSync("src/app/sitemap.ts", "utf-8");
const expectedRoutes = [
  "/solar-solutions",
  "/inverters",
  "/commercial-solutions",
  "/e-ride",
  "/load-calculator",
  "/compare",
  "/shop",
  "/store-locator",
  "/become-a-partner",
  "/about-us",
  "/blogs",
  "/contact-us",
  "/support",
  "/warranty-policy",
  "/sustainability-and-epr"
];
for (const r of expectedRoutes) {
  assert(sitemapContent.includes(r), `Sitemap contains route: ${r}`);
}

// 4. LLMs.txt GEO Content Verification
const llmsContent = fs.readFileSync("public/llms.txt", "utf-8");
assert(llmsContent.includes("Heltron Batteries India Private Limited"), "llms.txt includes corporate entity");
assert(llmsContent.includes("Nelamangala"), "llms.txt includes Nelamangala manufacturing plant");
assert(llmsContent.includes("100-bar"), "llms.txt includes Hadi 100-bar spine casting technology");
assert(llmsContent.includes("HTB-150TT"), "llms.txt includes flagship 150Ah model");
assert(llmsContent.includes("PM Surya Ghar"), "llms.txt includes PM Surya Ghar subsidy details");

// 5. Global Schema.org Verification (WebSite, Organization, LocalBusiness, Store)
const jsonLdContent = fs.readFileSync("src/components/JsonLdSchema.tsx", "utf-8");
assert(jsonLdContent.includes('"@type": "WebSite"'), "Global Schema includes WebSite");
assert(jsonLdContent.includes('"@type": "Organization"'), "Global Schema includes Organization");
assert(jsonLdContent.includes("LocalBusiness"), "Global Schema includes LocalBusiness (Nelamangala)");
assert(jsonLdContent.includes("AutoPartsStore"), "Global Schema includes AutoPartsStore (#1 Battery Store)");
assert(jsonLdContent.includes("OfferCatalog"), "Global Schema includes OfferCatalog for Products");
assert(jsonLdContent.includes("SearchAction"), "WebSite schema includes SearchAction (sitelinks search)");

// 6. Dynamic Product Route Server-Side Metadata & Schema
const productPageContent = fs.readFileSync("src/app/products/[slug]/page.tsx", "utf-8");
assert(!productPageContent.includes('"use client"'), "Product page is a Server Component (no 'use client')");
assert(productPageContent.includes("export async function generateMetadata"), "Product page exports generateMetadata()");
assert(productPageContent.includes("export async function generateStaticParams"), "Product page exports generateStaticParams()");
assert(productPageContent.includes('"@type": "Product"'), "Product page renders Product JSON-LD");
assert(productPageContent.includes('"@type": "Offer"'), "Product page renders Offer JSON-LD");
assert(productPageContent.includes('"@type": "AggregateRating"'), "Product page renders AggregateRating JSON-LD");
assert(productPageContent.includes('"@type": "BreadcrumbList"'), "Product page renders BreadcrumbList JSON-LD");
assert(fs.existsSync("src/components/products/ProductDetailClient.tsx"), "ProductDetailClient component exists");

// 7. Dynamic Blog Route Server-Side Metadata & Schema
const blogPageContent = fs.readFileSync("src/app/blogs/[slug]/page.tsx", "utf-8");
assert(!blogPageContent.includes('"use client"'), "Blog page is a Server Component (no 'use client')");
assert(blogPageContent.includes("export async function generateMetadata"), "Blog page exports generateMetadata()");
assert(blogPageContent.includes("export async function generateStaticParams"), "Blog page exports generateStaticParams()");
assert(blogPageContent.includes("BlogPosting"), "Blog page renders BlogPosting JSON-LD");
assert(blogPageContent.includes('"@type": "Person"'), "Blog page renders Person (Author) JSON-LD for E-E-A-T");
assert(blogPageContent.includes('"@type": "BreadcrumbList"'), "Blog page renders BreadcrumbList JSON-LD");
assert(fs.existsSync("src/components/blogs/BlogDetailClient.tsx"), "BlogDetailClient component exists");

// 8. Section Layout Metadata & Canonicals
const sectionLayouts = [
  "src/app/products/layout.tsx",
  "src/app/solar-solutions/layout.tsx",
  "src/app/inverters/layout.tsx",
  "src/app/commercial-solutions/layout.tsx",
  "src/app/load-calculator/layout.tsx",
  "src/app/about-us/layout.tsx",
  "src/app/store-locator/layout.tsx",
  "src/app/become-a-partner/layout.tsx",
  "src/app/sustainability-and-epr/layout.tsx",
  "src/app/warranty-policy/layout.tsx",
  "src/app/support/layout.tsx",
  "src/app/contact-us/layout.tsx",
  "src/app/compare/layout.tsx",
  "src/app/shop/layout.tsx",
  "src/app/blogs/layout.tsx",
  "src/app/e-ride/layout.tsx",
  "src/app/careers/layout.tsx",
  "src/app/media-room/layout.tsx",
  "src/app/privacy-policy/layout.tsx",
  "src/app/terms-and-conditions/layout.tsx",
  "src/app/cancellation-and-returns/layout.tsx"
];

for (const layoutPath of sectionLayouts) {
  assert(fs.existsSync(layoutPath), `Layout exists: ${layoutPath}`);
  const content = fs.readFileSync(layoutPath, "utf-8");
  assert(content.includes("export const metadata"), `${layoutPath} exports metadata`);
  assert(content.includes("canonical:"), `${layoutPath} defines canonical URL`);
}

console.log("--------------------------------------------------");
if (errors > 0) {
  console.error(`Total failures: ${errors}`);
  process.exit(1);
} else {
  console.log("🎉 ALL ENTERPRISE SEO ARCHITECTURE TESTS PASSED!");
  process.exit(0);
}
