// The steady-state GPU profile visits each model before it takes measurements.
// Use a separate browser process for each cold reveal to avoid sharing compiled
// shaders between the short route and the entrance through the house.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { base, goTo, launch, savedReplacement } from "./browser.mjs";

const out = process.env.APPROACH_OUT || "artifacts/direct";
await mkdir(out, { recursive: true });
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: "",
  viewport: { width: 858, height: 601 },
  deviceScaleFactor: 1.4,
  profiles: [],
  errors: [],
};
try {
  for (const path of ["current", "home"]) {
    const browser = await launch(["--use-angle=gl", "--enable-gpu"]);
    try {
      report.browser = browser.version();
      const page = await browser.newPage({
        viewport: report.viewport,
        deviceScaleFactor: report.deviceScaleFactor,
        reducedMotion: "reduce",
      });
      page.on("pageerror", (err) => report.errors.push(err.message));
      page.on("console", (m) => {
        if (m.type() === "error" || m.text().includes("Deferring material")) report.errors.push(m.text());
      });
      await page.addInitScript(savedReplacement);
      await page.goto(base + "/experience?audit=1");
      if (path === "home") {
        await goTo(page, 0);
        await goTo(page, 0.178);
      }
      await goTo(page, 0.3);
      await page.mouse.move(510, 322);
      await page.waitForTimeout(2100);
      assert.equal(await page.locator("[data-watts]").textContent(), "228 W");
      const distance = await page.evaluate(() => {
        window.approach = [];
        function sample(t) {
          const s = window.__heltron();
          window.approach.push({ t, p: s.p, programs: s.programs, frames: s.frames, ready: s.ready });
          window.approachFrame = requestAnimationFrame(sample);
        }
        window.approachFrame = requestAnimationFrame(sample);
        return Math.round(document.getElementById("pedestal").getBoundingClientRect().top);
      });
      const start = performance.now();
      let moved = 0;
      while (moved < distance) {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
        const u = Math.min(1, (performance.now() - start) / 2400);
        const total = Math.round(distance * u * u * (3 - 2 * u));
        if (total !== moved) await page.mouse.wheel(0, total - moved);
        moved = total;
      }
      await page.waitForFunction(() => {
        const s = window.__heltron();
        return Math.abs(s.p - 0.393) < 0.0002 && s.settled;
      });
      const frames = await page.evaluate(() => {
        cancelAnimationFrame(window.approachFrame);
        return window.approach.filter((r, i, rows) => !i || r.frames !== rows[i - 1].frames);
      });
      const gaps = frames
        .slice(1)
        .map((r, i) => +(r.t - frames[i].t).toFixed(1))
        .sort((a, b) => a - b);
      const metrics = {
        path,
        frames: frames.length,
        newPrograms: frames.at(-1).programs - frames[0].programs,
        peakIntervalMs: gaps.at(-1),
        p95IntervalMs: gaps[Math.floor(gaps.length * 0.95)],
        unready: frames.filter((r) => !r.ready).length,
      };
      console.log(metrics);
      report.profiles.push({ ...metrics, samples: frames });
      assert.equal(metrics.unready, 0);
      assert.ok(frames.length > 15);
      assert.ok(frames.every((f, i) => !i || f.p >= frames[i - 1].p));
    } finally {
      await browser.close();
    }
  }
  assert.deepEqual(report.errors, []);
} finally {
  await writeFile(out + "/first-approach.json", JSON.stringify(report, null, 2) + "\n");
}
