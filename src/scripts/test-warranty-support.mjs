import fs from "fs";

const wFile = "src/app/warranty-policy/page.tsx";
const sFile = "src/app/support/page.tsx";

if (!fs.existsSync(wFile)) {
  console.error("Missing warranty policy page");
  process.exit(1);
}
const wContent = fs.readFileSync(wFile, "utf-8");
if (!wContent.includes("Free Replacement") || !wContent.includes("Pro-rata")) {
  console.error("Warranty policy missing schedule details");
  process.exit(1);
}

const sContent = fs.readFileSync(sFile, "utf-8");
if (!sContent.includes("Book a Service Engineer") || !sContent.includes("Digital Warranty Registration")) {
  console.error("Support page missing service engineer booking or digital registration");
  process.exit(1);
}

console.log("Warranty & Support verification test PASSED!");
process.exit(0);
