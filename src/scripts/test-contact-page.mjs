import fs from "fs";
const file = "src/app/contact-us/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing contact us page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Nelamangala",
  "JP Nagar",
  "1800",
  "Grievance",
  "Regional Depots",
  "connect@heltronindia.com"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in contact page`);
    process.exit(1);
  }
}
console.log("Contact page verification test PASSED!");
process.exit(0);
