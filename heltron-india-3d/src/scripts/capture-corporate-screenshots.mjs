import { execFile, spawn } from "child_process";
import path from "path";
import fs from "fs";
import http from "http";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const outDir = path.resolve("artifacts", "screenshots");
const brainDir = path.resolve("C:\\Users\\Admin\\.gemini\\antigravity\\brain\\a53933df-8716-4c28-a3f5-088b0262c6f4\\screenshots");
const prevBrainDir = path.resolve("C:\\Users\\Admin\\.gemini\\antigravity\\brain\\53378948-d524-49bb-9b64-d8e99ffb8519\\screenshots");

for (const dir of [outDir, brainDir, prevBrainDir]) {
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {
      // ignore
    }
  }
}

const PORT = 3005;
const baseUrl = `http://localhost:${PORT}`;

const targets = [
  { url: `${baseUrl}/about-us`, filename: "about_us_corporate.png", height: 4800 },
  { url: `${baseUrl}/commercial-solutions`, filename: "commercial_solutions.png", height: 5200 },
  { url: `${baseUrl}/sustainability-and-epr`, filename: "sustainability_epr.png", height: 4800 },
  { url: `${baseUrl}/warranty-policy`, filename: "warranty_policy.png", height: 3800 },
  { url: `${baseUrl}/contact-us`, filename: "contact_us.png", height: 2600 },
];

function checkServer(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 400);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(2000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ok = await checkServer(url);
    if (ok) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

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
        for (const bDir of [brainDir, prevBrainDir]) {
          try {
            const bFile = path.join(bDir, target.filename);
            fs.copyFileSync(outFile, bFile);
            console.log(`Copied to brain: ${bFile}`);
          } catch (e) {
            // ignore
          }
        }
      }
      resolve();
    });
  });
}

async function run() {
  let serverProcess = null;
  const isUp = await checkServer(`${baseUrl}/about-us`);

  if (!isUp) {
    console.log(`Starting Next.js production server on port ${PORT}...`);
    serverProcess = spawn("npx.cmd", ["next", "start", "-p", String(PORT)], {
      stdio: "pipe",
      shell: true,
    });
    serverProcess.stdout.on("data", (d) => console.log(`[server] ${d.toString().trim()}`));
    serverProcess.stderr.on("data", (d) => console.error(`[server err] ${d.toString().trim()}`));

    const ready = await waitForServer(`${baseUrl}/about-us`, 30000);
    if (!ready) {
      console.error("Failed to connect to Next.js server within timeout!");
      if (serverProcess) serverProcess.kill();
      process.exit(1);
    }
    console.log("Server is ready, beginning screenshot capture...");
  } else {
    console.log("Using existing server on port " + PORT);
  }

  try {
    for (const t of targets) {
      await capture(t);
    }
    console.log("Corporate visual verification screenshots captured successfully!");
  } finally {
    if (serverProcess) {
      console.log("Stopping temporary Next.js server...");
      // On Windows kill process tree
      try {
        spawn("taskkill", ["/pid", serverProcess.pid.toString(), "/f", "/t"]);
      } catch (e) {
        serverProcess.kill();
      }
    }
  }
}

run();
