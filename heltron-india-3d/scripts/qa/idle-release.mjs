// Distinguish intentional eviction from growth. Every cycle starts and
// ends with the same four warmed assemblies in a single browser tab.
import { base, goTo, launch, nvidia, rendererName } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const out = "artifacts/seamless/" + (nvidia ? "nvidia" : "host");
await mkdir(out, { recursive: true });
const report = { build: (await readFile(".next/BUILD_ID", "utf8")).trim(), errors: [], traces: [] };
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
try {
  for (const efficient of [false, true]) {
    const page = await browser.newPage({
      viewport: efficient ? { width: 390, height: 844 } : { width: 1100, height: 660 },
      hasTouch: efficient,
      isMobile: efficient,
      reducedMotion: "reduce",
    });
    if (efficient)
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
      });
    const requests = [];
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push(m.text());
    });
    page.on("pageerror", (e) => report.errors.push(e.message));
    page.on("request", (r) => {
      const path = new URL(r.url()).pathname;
      if (path.endsWith(".glb")) requests.push(path);
    });
    await page.goto(base + "/experience?audit=1");
    await goTo(page, 0);
    await page.evaluate(() => {
      window.firstSurface = document.querySelector("canvas");
    });
    const read = () =>
      page.evaluate(() => {
        const { geometry, textures, programs, maxCalls, quality, ready, errors } = window.__heltron();
        return {
          geometry,
          textures,
          programs,
          maxCalls,
          quality,
          ready,
          errors,
          persistent: window.firstSurface === document.querySelector("canvas"),
        };
      });
    const warm = async () => {
      // Re-enter through the garden too, including the low-memory profile.
      // The interior alone never uploads the exterior meshes or maps.
      for (const p of [0, 0.2, 0.446, 0.65, 0.8333, 0.875]) await goTo(page, p);
      // First paint may precede precompilation of the optical variants.
      // Compare the same fully linked set on both sides of the idle period.
      await page.waitForFunction(() => window.__heltron().preparing === 0);
      return read();
    };
    const first = await warm();
    const results = { efficient, adapter: await rendererName(page), first, requests, cycles: [] };
    report.traces.push(results);
    assert.equal(first.quality, efficient ? "efficient" : "auto");
    assert.ok(first.ready && first.persistent && !first.errors && first.maxCalls < 100);
    const initial = requests.length;
    await goTo(page, 0.65);
    await goTo(page, 0.8333);
    await goTo(page, 0.875);
    assert.equal(requests.length, initial, "Short reversals must not reload any model");
    for (let cycle = 0; cycle < 2; cycle++) {
      await goTo(page, efficient ? 0.65 : 0.446);
      await page.waitForFunction(
        (n) => {
          const a = window.__heltron();
          return a.settled && a.ready && a.geometry < n && !a.pending.length;
        },
        first.geometry,
        { timeout: 35000, polling: 250 },
      );
      const idle = await read();
      assert.ok(idle.ready && idle.persistent && !idle.errors && idle.maxCalls < 100);
      assert.ok(idle.textures < first.textures && idle.geometry < first.geometry);
      assert.equal(idle.programs, first.programs, "Idle release must preserve linked shaders");
      const restored = await warm();
      assert.equal(requests.length, initial, "Restoring a parked model repeated its request");
      assert.deepEqual(restored, first, "Re-entry changed the warm footprint");
      if (cycle === 1) assert.deepEqual(idle, results.cycles[0].idle);
      results.cycles.push({ idle, restored });
      console.log(
        first.quality,
        cycle + 1,
        first.geometry,
        "to",
        idle.geometry,
        "restored",
        restored.geometry,
      );
    }
    await page.close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await browser.close();
  await writeFile(out + "/idle-release.json", JSON.stringify(report, null, 2) + "\n");
}
