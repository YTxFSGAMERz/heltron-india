import fs from "fs";

const mFile = "src/app/media-room/page.tsx";
const bFile = "src/app/blogs/page.tsx";
const dFile = "src/data/blogs.ts";

if (!fs.existsSync(mFile) || !fs.existsSync(bFile) || !fs.existsSync(dFile)) {
  console.error("Missing media room or blogs files");
  process.exit(1);
}

const bData = fs.readFileSync(dFile, "utf-8");
if (!bData.includes("pm-surya-ghar-subsidy-guide-2026") || !bData.includes("tall-tubular-vs-short-tubular")) {
  console.error("Missing key technical blog posts");
  process.exit(1);
}

console.log("Media room and blogs verification test PASSED!");
process.exit(0);
