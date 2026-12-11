import fs from "fs";
import path from "path";

const requiredRoutes = [
  "src/app/page.tsx",
  "src/app/about-us/page.tsx",
  "src/app/solar-solutions/page.tsx",
  "src/app/inverters/page.tsx",
  "src/app/products/page.tsx",
  "src/app/commercial-solutions/page.tsx",
  "src/app/e-ride/page.tsx",
  "src/app/load-calculator/page.tsx",
  "src/app/store-locator/page.tsx",
  "src/app/become-a-partner/page.tsx",
  "src/app/sustainability-and-epr/page.tsx",
  "src/app/warranty-policy/page.tsx",
  "src/app/support/page.tsx",
  "src/app/careers/page.tsx",
  "src/app/media-room/page.tsx",
  "src/app/blogs/page.tsx",
  "src/app/contact-us/page.tsx",
  "src/app/privacy-policy/page.tsx",
  "src/app/terms-and-conditions/page.tsx",
  "src/app/cancellation-and-returns/page.tsx"
];

let missing = 0;
for (const route of requiredRoutes) {
  if (!fs.existsSync(path.resolve(route))) {
    console.error(`Route missing: ${route}`);
    missing++;
  }
}

if (missing > 0) {
  console.error(`Missing routes count: ${missing}`);
  process.exit(1);
} else {
  console.log(`All ${requiredRoutes.length} enterprise corporate routes verified successfully!`);
  process.exit(0);
}
