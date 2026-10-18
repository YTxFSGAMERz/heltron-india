import fs from "fs";
const file = "src/app/sustainability-and-epr/page.tsx";
if (!fs.existsSync(file)) {
  console.error("File missing: " + file);
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "CPCB",
  "Battery Waste Management Rules",
  "EPR",
  "Scrap Buyback",
  "Green Certificate"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in EPR page`);
    process.exit(1);
  }
}
console.log("Sustainability & EPR page verified successfully!");
process.exit(0);
