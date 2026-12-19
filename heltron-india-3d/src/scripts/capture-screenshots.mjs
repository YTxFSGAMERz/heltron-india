import { execFile } from "child_process";
import path from "path";
import fs from "fs";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const outDir = path.resolve("artifacts", "screenshots");
const brainDir = path.resolve("C:\\Users\\Admin\\.gemini\\antigravity\\brain\\53378948-d524-49bb-9b64-d8e99ffb8519\\screenshots");

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}
if (!fs.existsSync(brainDir)) {
  fs.mkdirSync(brainDir, { recursive: true });
}

const targets = [
  { url: "http://localhost:3000/", filename: "heltron_home.png", height: 12500 },
  { url: "http://localhost:3000/solar-solutions", filename: "heltron_solar.png", height: 3800 },
  { url: "http://localhost:3000/products", filename: "heltron_products.png", height: 2400 },
  { url: "http://localhost:3000/load-calculator", filename: "heltron_calculator.png", height: 1400 },
];

function capture(target) {
  return new Promise((resolve) => {
    const outFile = path.join(outDir, target.filename);
    console.log(`Capturing ${target.url} -> ${outFile}`);
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=1440,${target.height || 1200}`,
      "--run-all-compositor-stages-before-draw",
      "--virtual-time-budget=6000",
      `--screenshot=${outFile}`,
      target.url,
    ];
    execFile(chromePath, args, { timeout: 45000 }, (error, stdout, stderr) => {
      if (error) {
        console.warn(`Warning capturing ${target.url}:`, error.message);
      } else {
        console.log(`Saved ${target.filename}`);
        const brainFile = path.join(brainDir, target.filename);
        try {
          fs.copyFileSync(outFile, brainFile);
          console.log(`Copied to brain: ${brainFile}`);
        } catch (e) {
          console.warn(`Failed copying to brain: ${e.message}`);
        }
      }
      resolve();
    });
  });
}

async function run() {
  for (const t of targets) {
    await capture(t);
  }
  console.log("All screenshots captured and mirrored to brain!");
}

run();
