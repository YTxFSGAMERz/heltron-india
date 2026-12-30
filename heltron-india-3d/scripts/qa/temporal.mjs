// Look for shimmer by reading the composited WebGL drawing buffer in rAF.
// Readbacks slow the browser. Measure frame rate in the separate GPU profile.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { base, goTo, launch, nvidia, rendererName } from "./browser.mjs";

const name = nvidia ? "nvidia" : "host";
const out = (process.env.STABILITY_OUT || "artifacts/graphics/temporal") + "/" + name;
const report = { build: (await readFile(".next/BUILD_ID", "utf8")).trim(), tests: [], errors: [] };
const browser = await launch([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
await mkdir(out, { recursive: true });
async function observe({ count, zone }) {
  const canvas = document.querySelector("canvas"),
    gl = canvas.getContext("webgl2");
  const w = canvas.width,
    h = canvas.height;
  const buf = new Uint8Array(w * h * 4);
  const lo = new Uint8Array(w * h).fill(255),
    hi = new Uint8Array(w * h);
  let prev = window.__heltron().frames,
    n = 0;
  const ids = [],
    start = performance.now();
  while (n < count) {
    await new Promise(requestAnimationFrame);
    const s = window.__heltron();
    if (performance.now() - start > 20000) throw Error("Live view did not advance");
    if (prev === s.frames) continue;
    if (canvas.width !== w || canvas.height !== h) throw Error("Backing store changed at rest");
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    prev = s.frames;
    // Reading a discarded drawing buffer would make the comparison invalid.
    let energy = 0;
    for (let p = 0; p < w * h; p++) {
      const y = (buf[4 * p] * 54 + buf[4 * p + 1] * 183 + buf[4 * p + 2] * 19) >> 8;
      energy += y;
      lo[p] = Math.min(y, lo[p]);
      hi[p] = Math.max(y, hi[p]);
    }
    if (energy < w * h * 4) throw Error("Empty frame " + s.frames);
    ids.push(prev);
    n++;
  }
  function change(staticArea) {
    const hist = new Array(256).fill(0);
    let area = 0,
      total = 0,
      visible = 0,
      peak = 0;
    for (let p = 0; p < w * h; p++) {
      const y = 1 - (Math.floor(p / w) + 0.5) / h;
      const x = ((p % w) + 0.5) / w;
      // The upper band includes the moving fan. The middle of the battery
      // includes live ions. Exclude the active leads above the fitted pack.
      const quiet =
        zone === "room"
          ? y > 0.425
          : zone === "dusk"
            ? x > 0.45 && x < 0.8 && y > 0.538 && y < (w < h ? 0.605 : 0.654)
            : zone === "layers"
              ? y < 0.17 || y > 0.87
              : y > 0.745;
      if (staticArea !== null && quiet !== staticArea) continue;
      const d = hi[p] - lo[p];
      total += d;
      peak = Math.max(peak, d);
      hist[d]++;
      area++;
      if (d >= 10) visible++;
    }
    function percentile(f) {
      let sum = 0;
      for (let i = 0; i <= 255; i++) {
        sum += hist[i];
        if (sum >= area * f) return i;
      }
    }
    return {
      pixels: area,
      mean: +(total / area).toFixed(4),
      p95: percentile(0.95),
      p99: percentile(0.99),
      peak,
      percentOver9: +((100 * visible) / area).toFixed(4),
    };
  }
  const result = {
    canvas: [w, h],
    ids,
    still: change(true),
    live: change(false),
    animatedArea: window.__heltron().animatedArea,
  };
  if (zone === "dusk") {
    // This region looks through glass. The reflected canopy moves even
    // when the camera stands still. Preserve the raw live measurement.
    result.liveGlass = result.still;
    result.live = change(null);
    // Compare the entire scene across full repeats of the four-second
    // exterior animation at eight phases, including the seam. Keep the
    // worst difference seen at each pixel for the original shimmer gate.
    const reference = new Uint8Array(w * h);
    const phaseIds = [];
    lo.fill(0);
    hi.fill(0);
    for (let phase = 0; phase < 8; phase++) {
      for (let turn = 0; turn < 2; turn++) {
        await window.__heltronFrame(phase * 0.5 + turn * 4);
        const frame = window.__heltron();
        if (w !== canvas.width || h !== canvas.height) throw Error("Backing store changed during replay");
        phaseIds.push(frame.frames);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        let energy = 0;
        for (let i = 0; i < reference.length; i++) {
          const luma = (buf[4 * i] * 54 + buf[4 * i + 1] * 183 + buf[4 * i + 2] * 19) >> 8;
          energy += luma;
          if (turn === 0) reference[i] = luma;
          else hi[i] = Math.max(hi[i], Math.abs(reference[i] - luma));
        }
        if (energy < w * h * 4) throw Error("Empty replay " + frame.frames);
      }
    }
    result.phaseIds = phaseIds;
    result.replayedGlass = change(true);
    result.still = change(null);
  }
  return result;
}
try {
  for (const [width, height, deviceScaleFactor] of [
    [609, 509, 1.6],
    [1440, 900, 1],
    [390, 844, 2.625],
  ]) {
    const mobile = width === 390;
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      isMobile: mobile,
      hasTouch: mobile,
    });
    page.on("pageerror", (e) => report.errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push(m.text());
    });
    await page.addInitScript(() => localStorage.setItem("heltron-graphics-quality", "high"));
    await page.goto(base + "/experience?audit=1&capture=1", { waitUntil: "load" });
    for (const [zone, position] of [
      ["dusk", 0],
      ["room", 0.2],
      ["inverter", 0.391],
      ["layers", 0.65],
    ]) {
      if (zone !== "dusk") await page.mouse.move(0, 0);
      await goTo(page, position);
      // The camera glides on an unattended cinematic stop. Aim at the
      // doorway to hold it for a stationary pixel comparison.
      if (zone === "dusk") {
        const door = await page.evaluate(() => window.__heltron().targets.door);
        await page.mouse.move(door.x, door.y);
        await page.waitForFunction(() => window.__heltron().hover === "door");
      }
      await page.waitForFunction(() => window.__heltron().refinement > 16, undefined, { timeout: 15000 });
      const result = await page.evaluate(observe, { zone, count: 16 });
      const gpu = await rendererName(page);
      report.tests.push({ width, height, deviceScaleFactor, zone, position, gpu, ...result });
      console.log(
        width,
        zone,
        result.canvas.join("×"),
        "steady p99",
        result.still.p99,
        "≥10 levels",
        result.still.percentOver9 + "%",
        "live peak",
        result.live.peak,
        "active area",
        result.animatedArea,
      );
      assert.equal(result.ids.length, new Set(result.ids).size);
      assert.equal(result.ids.length, 16);
      assert.ok(result.live.peak > 20, "Moving part froze");
      if (zone === "dusk") {
        assert.equal(new Set(result.phaseIds).size, 16);
        assert.ok(result.liveGlass.p99 <= 2, "Large changes behind the glass");
        assert.ok(
          result.replayedGlass.p99 <= 2 && result.replayedGlass.percentOver9 < 0.1,
          width + " glass failed to reproduce after one loop",
        );
      }
      assert.ok(
        result.still.p99 <= 2 && result.still.percentOver9 < 0.1,
        width + " " + zone + " shimmer returned",
      );
      if (zone !== "dusk")
        assert.ok(result.animatedArea > 0 && result.animatedArea < 0.75, "Unexpected live redraw area");
    }
    await page.close();
  }
  assert.deepEqual(report.errors, []);
} finally {
  await writeFile(out + "/frames.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
