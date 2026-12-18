// Measure the cost of a native scroll in the actual interactive room.
// This uses regular display timing. The device profiles measure GPU work separately.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { base, launch, nvidia, goTo, rendererName, readTrack } from "./browser.mjs";
import { sitesForComparison } from "./test-builds.mjs";

const independent = process.argv.includes("--independent-refresh");
const out = "artifacts/graphics/scroll" + (independent ? "/independent-refresh" : "");
const sites = await sitesForComparison(base);
await mkdir(out, { recursive: true });
const flags = [
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
  ...(independent ? ["--disable-features=BatterySaverModeFollowsSystemPowerSaver"] : []),
];
const browser = await launch(flags);
const result = {
  build: sites.at(-1).build,
  browser: browser.version(),
  flags,
  method:
    "CDP Performance counters, milliseconds per delivered native scroll event. Two 126-step passes in opposite directions with the complete WebGL stage visible. Stage loading and settling excluded. The timing window begins on the first animation callback and ends one callback after the last scroll event. Frames count draws and do not imply a display refresh.",
  samples: [],
  errors: [],
  passed: false,
};
const round = (n) => Math.round(n * 10000) / 10000;
try {
  for (const [width, height, deviceScaleFactor] of [
    [609, 509, 1.6],
    [1440, 900, 1],
    [390, 844, 2.625],
  ]) {
    const mobile = width === 390;
    const sample = { width, height, deviceScaleFactor, visits: [] };
    result.samples.push(sample);
    for (const { url, build } of sites) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor,
        isMobile: mobile,
        hasTouch: mobile,
      });
      page.on("pageerror", (e) => result.errors.push(e.message));
      page.on("console", (e) => {
        if (e.type() === "error") result.errors.push(e.text());
      });
      try {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Performance.enable");
        const counters = async () =>
          Object.fromEntries(
            (await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]),
          );
        await page.goto(url + "/?audit=1", { waitUntil: "load" });
        await goTo(page, 0.2);
        const renderer = await rendererName(page);
        assert.doesNotMatch(renderer, /SwiftShader|llvmpipe/i);
        const visit = { build, renderer, passes: [] };
        sample.visits.push(visit);
        // Warm the room, then use two passes to eliminate direction bias.
        await goTo(page, 0.262);
        const track = await readTrack(page);
        for (const [a, b] of [
          [0.162, 0.262],
          [0.262, 0.162],
        ]) {
          await goTo(page, a);
          const from = await counters();
          const sweep = await page.evaluate(
            async ([a, b, run]) => {
              const span = document.documentElement.scrollHeight - innerHeight;
              const planner = document.querySelector(".n-planner");
              const start = planner.getBoundingClientRect();
              let events = 0;
              const count = () => events++;
              window.addEventListener("scroll", count, { passive: true });
              const tick = () => new Promise((resolve) => requestAnimationFrame(resolve));
              const intervals = [];
              const t0 = await tick();
              const startFrame = window.__heltron().frames;
              let last = t0;
              for (let i = 1; i <= 126; i++) {
                scrollTo({ top: Math.round((a + ((b - a) * i) / 126) * run), behavior: "instant" });
                const now = await tick();
                intervals.push(now - last);
                last = now;
              }
              const endTime = await tick();
              intervals.push(endTime - last);
              const time = endTime - t0;
              const draws = window.__heltron().frames - startFrame;
              window.removeEventListener("scroll", count);
              const end = planner.getBoundingClientRect();
              const scale = new DOMMatrixReadOnly(
                getComputedStyle(document.querySelector(".n-progress i")).transform,
              ).a;
              intervals.sort((a, b) => a - b);
              const quantile = (q) => Math.round(intervals[Math.floor(q * (intervals.length - 1))] * 10) / 10;
              return {
                events,
                elapsedMs: Math.round(time),
                draws,
                meanDrawsPerSecond: Math.round((draws * 10000) / time) / 10,
                medianIntervalMs: quantile(0.5),
                p95IntervalMs: quantile(0.95),
                longestIntervalMs: quantile(1),
                over50Ms: intervals.filter((t) => t > 50).length,
                native: scrollY / span,
                indicator: scale,
                plannerDrift: Math.hypot(start.x - end.x, start.y - end.y),
              };
            },
            [a, b, track.run],
          );
          const to = await counters();
          assert.ok(sweep.events >= 120 && sweep.events <= 127, JSON.stringify(sweep));
          assert.ok(sweep.draws > 0 && sweep.p95IntervalMs > 0);
          assert.ok(
            Math.abs(sweep.native - track.at(b) / track.total) < 0.0001 &&
              Math.abs(sweep.indicator - sweep.native) < 0.0001,
          );
          assert.ok(sweep.plannerDrift < 0.5);
          const ms = (k) => round((1000 * (to[k] - from[k])) / sweep.events);
          visit.passes.push({
            ...sweep,
            styleMs: ms("RecalcStyleDuration"),
            layoutMs: ms("LayoutDuration"),
            scriptMs: ms("ScriptDuration"),
            taskMs: ms("TaskDuration"),
          });
        }
        visit.styleMs = round(visit.passes.reduce((t, p) => t + p.styleMs, 0) / visit.passes.length);
        console.log(width, build, visit.styleMs, "ms/event in style recalculation");
      } finally {
        await page.close();
      }
    }
    if (sites.length > 1) {
      const [previous, current] = sample.visits;
      assert.equal(previous.renderer, current.renderer);
      sample.styleReductionPercent = round(100 * (1 - current.styleMs / previous.styleMs));
      assert.ok(sample.styleReductionPercent > 0, "Room scroll style cost increased at " + width);
    }
  }
  assert.deepEqual(result.errors, []);
  result.passed = true;
} finally {
  await browser.close();
  await writeFile(out + "/" + (nvidia ? "nvidia" : "host") + ".json", JSON.stringify(result, null, 2) + "\n");
}
