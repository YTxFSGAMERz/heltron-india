import fs from "fs";
const file = "src/app/careers/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing careers page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Life @ Heltron",
  "Nelamangala",
  "Electrochemical",
  "Apply Now",
  "Workplace Culture"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in careers page`);
    process.exit(1);
  }
}
console.log("Careers page verification test PASSED!");
process.exit(0);
