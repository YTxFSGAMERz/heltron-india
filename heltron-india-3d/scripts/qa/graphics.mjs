// Graphics regression check. Observe the actual canvas at device resolution.
// The WebGL allocation ledger and optional garbage collection live in QA only.
// A fresh Chrome process per sample isolates host RAM from other test runs.
import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { base, goTo, launch, nvidia, rendererName } from "./browser.mjs";

import { ledger, memory, snapshot } from "./graphics-memory.mjs";

const arg = (key) => process.argv.find((a) => a.startsWith("--" + key + "="))?.split("=")[1];
const site = resolve(arg("site") || ".");
const build = (await readFile(resolve(site, ".next/BUILD_ID"), "utf8")).trim();
const html = await readFile(resolve(site, ".next/server/app/experience.html"));
const documentHash = createHash("sha256").update(html).digest("hex");
const response = await fetch(base + "/experience");
assert.equal(response.status, 200);
assert.equal(
  createHash("sha256")
    .update(await response.bytes())
    .digest("hex"),
  documentHash,
  "A different build is running",
);
const tag = arg("tag") || build;
const out = "artifacts/graphics/" + tag + "/" + (nvidia ? "nvidia" : "host");
const repeats = Number(arg("repeat") || "1");
const viewport = arg("only");
const screens = !process.argv.includes("--no-images");
const flags = ["--enable-gpu", "--use-angle=gl", ...(nvidia ? ["--force-high-performance-gpu"] : [])];
const scenes = {
  dusk: 0,
  door: 0.071,
  entry: 0.104,
  home: 0.2,
  room: 0.255,
  wire: 0.3,
  inverter: 0.391,
  studio: 0.446,
  "x-ray": 0.47,
  cutaway: 0.504,
  thermal: 0.535,
  layers: 0.65,
  auto: 0.833,
  smart: 0.879,
  report: 0.95,
  return: 0.2,
};
const results = { build, documentHash, flags, samples: [], errors: [] };
await mkdir(out, { recursive: true });
const mib = (n) => Number((n / 1048576).toFixed(2));
for (let trial = 1; trial <= repeats; trial++)
  for (const [name, width, height, deviceScaleFactor] of [
    ["compact", 609, 509, 1.6],
    ["desktop", 1440, 900, 1],
    ["phone", 390, 844, 2.625],
  ]) {
    if (viewport && name !== viewport) continue;
    const mobile = name === "phone",
      images = screens && trial === 1;
    const browser = await launch(flags);
    try {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor,
        hasTouch: mobile,
        isMobile: mobile,
      });
      const session = await page.context().newCDPSession(page);
      const browserSession = await browser.newBrowserCDPSession();
      page.on("pageerror", (e) => results.errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") results.errors.push(m.text());
      });
      await page.addInitScript(ledger);
      if (arg("models")) {
        await page.route("**/models/*.glb", async (route) => {
          const file = route.request().url().split("/").pop();
          assert.match(file, /^[a-z0-9_]+\.glb$/);
          await route.fulfill({ path: resolve(arg("models"), file), contentType: "model/gltf-binary" });
        });
      }
      if (arg("quality"))
        await page.addInitScript((q) => localStorage.setItem("heltron-graphics-quality", q), arg("quality"));
      await page.goto(base + "/experience?audit=1", { waitUntil: "load" });
      await goTo(page, 0);
      const gpu = await rendererName(page);
      assert.doesNotMatch(gpu, /SwiftShader|llvmpipe/i);
      const row = { name, trial, width, height, deviceScaleFactor, gpu, views: {} };
      results.samples.push(row);
      console.log(name, trial, gpu);
      if (images) await mkdir(out + "/" + name, { recursive: true });
      for (const [view, n] of Object.entries(scenes)) {
        await goTo(page, n);
        // A live scene can be stationary for input before all subpixel
        // samples have arrived. Capture the finished surface on both paths.
        if (images)
          await page.waitForFunction(() => {
            const s = window.__heltron();
            return !s.motor || !s.refinement || s.refinement >= 9;
          });
        const state = await page.evaluate(snapshot);
        row.views[view] = state;
        if (images) await page.screenshot({ path: out + "/" + name + "/" + view + ".png", scale: "device" });
        if (["dusk", "home", "studio", "return"].includes(view)) {
          // Give queued uploads and asynchronous releases a chance to finish.
          await page.waitForTimeout(view === "return" ? 2600 : 800);
          Object.assign(state, await page.evaluate(snapshot), await memory(browserSession, session, page));
          console.log(
            view,
            state.canvas.join("×"),
            "DPR",
            state.dpr,
            "GL",
            mib(state.ledger.all),
            "MiB",
            "renderer",
            mib(state.pss.renderer),
            "MiB",
            "GPU process",
            mib(state.pss.gpu),
            "MiB",
            "calls",
            state.maxCalls,
          );
        }
        assert.ok(state.maxCalls < 100, JSON.stringify(state));
      }
      await writeFile(out + "/profile.json", JSON.stringify(results, null, 2) + "\n");
    } finally {
      await browser.close();
    }
  }
assert.deepEqual(results.errors, []);
console.log("Saved " + out);
