import fs from "fs";
const file = "src/app/commercial-solutions/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing commercial solutions page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Online UPS",
  "3-Phase",
  "Industrial",
  "Request for Quote",
  "Data Centers"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in commercial page`);
    process.exit(1);
  }
}
console.log("Commercial solutions page test PASSED!");
process.exit(0);
