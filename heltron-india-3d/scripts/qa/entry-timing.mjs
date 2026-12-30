// Measure the live camera at the doorway without Chromium screencasting.
// A capture interval includes compositor and JPEG delivery time.
import { base, goTo, launch } from "./browser.mjs";
import { pointAt } from "./target.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
await mkdir("artifacts/direct", { recursive: true });
const data = { build: (await readFile(".next/BUILD_ID", "utf8")).trim(), errors: [], profiles: [] };
const browser = await launch(["--use-angle=gl", "--enable-gpu"]);
try {
  for (const [width, height, scale] of [
    [1440, 900, 1],
    [858, 601, 1.4],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: "no-preference",
    });
    page.on("pageerror", (e) => data.errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") data.errors.push(m.text());
    });
    await page.goto(base + "/experience?audit=1");
    for (const action of ["door", "wheel"]) {
      await goTo(page, 0);
      const { x, y } = await pointAt(page, "door");
      const span = await page.evaluate(() => {
        window.framesList = [];
        let last = -1;
        function record(t) {
          const s = window.__heltron();
          if (s.frames !== last) {
            const exposure = getComputedStyle(document.querySelector(".is-current .n-sheet")).opacity;
            window.framesList.push({
              t,
              p: s.p,
              s: s.native,
              x: s.camera[0],
              y: s.camera[1],
              z: s.camera[2],
              ready: s.ready,
              frame: s.frames,
              exposure: +exposure,
              door: s.door,
              w: s.width,
              h: s.height,
              fov: s.fov,
            });
            last = s.frames;
          }
          window.watchEntry = requestAnimationFrame(record);
        }
        window.watchEntry = requestAnimationFrame(record);
        return document.documentElement.scrollHeight - innerHeight;
      });
      if (action === "door") await page.mouse.click(x, y, { delay: 83 });
      else {
        for (let i = 0; i < Math.ceil((span * 0.14) / 120); i++) {
          await page.mouse.wheel(0, 120);
          await page.waitForTimeout(100);
        }
      }
      await page.waitForFunction(() => {
        const r = window.__heltron();
        return r.active === 1 && r.settled && r.ready && r.p > 0.132;
      });
      const frames = await page.evaluate(() => {
        cancelAnimationFrame(window.watchEntry);
        return window.framesList;
      });
      const slice = frames.filter((r) => r.p > 0.005 && r.p < 0.128);
      assert.ok(slice.length > 15, `${width} / ${action} advanced in only ${slice.length} frames`);
      const delta = slice.slice(1).map((r, i) => ({
        p: r.p,
        interval: +(r.t - slice[i].t).toFixed(2),
        step: +(r.p - slice[i].p).toFixed(5),
        dx: +Math.hypot(r.x - slice[i].x, r.y - slice[i].y, r.z - slice[i].z).toFixed(3),
      }));
      const threshold = delta.filter((r) => r.p > 0.087 && r.p < 0.118);
      const max = (rows, k) => Math.max(...rows.map((r) => r[k]));
      const shape = {
        width,
        height,
        scale,
        action,
        changes: slice.length,
        thresholdFrames: threshold.length,
        seconds: +((slice.at(-1).t - slice[0].t) / 1000).toFixed(3),
        maxInterval: max(delta, "interval"),
        maxStep: max(delta, "step"),
        maxThresholdInterval: max(threshold, "interval"),
        maxRoomStep: max(threshold, "step"),
        maxThresholdMotion: max(threshold, "dx"),
        empty: slice.filter((r) => !r.ready || r.exposure < 0.72).length,
        erroneousReverse: delta.filter((r) => r.step < -0.00001).length,
      };
      console.log(shape);
      data.profiles.push({ ...shape, frames: slice });
      assert.equal(shape.empty, 0);
      assert.equal(shape.erroneousReverse, 0);
      assert.ok(shape.thresholdFrames >= 5 && shape.maxRoomStep < 0.014);
    }
    await page.close();
  }
  assert.deepEqual(data.errors, []);
  console.log("PASS", data.build);
} finally {
  await browser.close();
  await writeFile("artifacts/direct/entry-timing.json", JSON.stringify(data, null, 2) + "\n");
}
