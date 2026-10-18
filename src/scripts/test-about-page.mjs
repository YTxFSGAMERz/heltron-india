import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const targetFile = path.resolve(__dirname, "../app/about-us/page.tsx");

console.log("Verifying About Us page at:", targetFile);

if (!fs.existsSync(targetFile)) {
  console.error("FAIL: About Us page does not exist at:", targetFile);
  process.exit(1);
}

const content = fs.readFileSync(targetFile, "utf-8");

const requiredKeywords = [
  "Nelamangala",
  "150,000",
  "Hadi",
  "Leadership",
  "Milestones",
  "ISO 9001:2015",
  "IS 13369",
];

const missing = [];

for (const keyword of requiredKeywords) {
  if (!content.includes(keyword)) {
    missing.push(keyword);
  }
}

if (missing.length > 0) {
  console.error("FAIL: Missing required keywords:", missing.join(", "));
  process.exit(1);
}

console.log("About Us verification test PASSED!");
process.exit(0);
