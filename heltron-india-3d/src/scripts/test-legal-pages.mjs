import fs from "fs";

const pages = [
  { file: "src/app/privacy-policy/page.tsx", checks: ["DPDP Act 2023", "Grievance Officer", "connect@heltronindia.com", "Data Retention"] },
  { file: "src/app/terms-and-conditions/page.tsx", checks: ["Bengaluru Jurisdiction", "Limitation of Liability", "Warranty Disclaimers", "Intellectual Property"] },
  { file: "src/app/cancellation-and-returns/page.tsx", checks: ["7-Day Replacement", "Hazardous Materials", "Doorstep Pickup", "Lead Acid Handling"] }
];

for (const { file, checks } of pages) {
  if (!fs.existsSync(file)) {
    console.error(`File missing: ${file}`);
    process.exit(1);
  }
  const content = fs.readFileSync(file, "utf-8");
  for (const check of checks) {
    if (!content.includes(check)) {
      console.error(`Missing '${check}' in ${file}`);
      process.exit(1);
    }
  }
}

console.log("All legal & compliance pages verified successfully!");
process.exit(0);
