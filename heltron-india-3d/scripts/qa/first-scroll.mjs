// Cold wheel pass through the planner, current and all four inspection
// modes. Time the first Cutaway here, before any tab pre-warms its shaders.
import { base, goTo, launch, savedReplacement, readTrack } from "./browser.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const out = process.env.CURRENT_OUT || "artifacts/direct/current";
const browser = await launch(["--use-angle=gl", "--enable-gpu"]);
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  profiles: {},
  errors: [],
};
await mkdir(out, { recursive: true });
const schedule = [
  [0.27, 2340],
  [0.3, 1140],
  [0.395, 3550],
  [0.445, 1450],
  [0.562, 4760],
];

async function sweep(name, width, height, deviceScaleFactor) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width === 390,
    hasTouch: width === 390,
    deviceScaleFactor,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (err) => report.errors.push([name, err.message]));
  page.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("Deferring material")) report.errors.push([name, m.text()]);
  });
  await page.addInitScript(savedReplacement);
  await page.goto(base + "/?audit=1");
  await goTo(page, 0.178);
  await page.waitForTimeout(1450);
  await page.mouse.move(width * 0.81, height * 0.46);
  const track = await readTrack(page);
  await page.evaluate(() => {
    const frames = [],
      tasks = [];
    const observer = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) tasks.push({ start: e.startTime, duration: e.duration });
    });
    observer.observe({ type: "longtask" });
    let raf;
    function sample(t) {
      const s = window.__heltron();
      if (frames.at(-1)?.frame !== s.frames) {
        frames.push({
          t,
          frame: s.frames,
          p: s.p,
          native: s.native,
          camera: s.camera,
          ready: s.ready,
          mode: s.optical,
          applied: s.appliedOptical,
          sectionFrame: s.sectionFilm?.frame,
          weight: s.sectionFilm?.weight,
          calls: s.drawCalls,
          programs: s.programs,
        });
      }
      raf = requestAnimationFrame(sample);
    }
    raf = requestAnimationFrame(sample);
    window.stopReading = () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      return { frames, tasks };
    };
  });
  let start = 0.178;
  for (const [p, duration] of schedule) {
    const distance = track.at(p) - track.at(start);
    const begin = performance.now();
    let moved = 0;
    while (moved < distance) {
      await page.evaluate(() => new Promise(requestAnimationFrame));
      const amount = Math.round(Math.min(1, (performance.now() - begin) / duration) * distance);
      if (amount > moved) await page.mouse.wheel(0, amount - moved);
      moved = amount;
    }
    start = p;
  }
  await page.waitForFunction(() => {
    const s = window.__heltron();
    return Math.abs(s.native - 0.562) < 0.0001 && s.settled;
  });
  const { frames, tasks } = await page.evaluate(() => window.stopReading());
  const intervals = frames
    .slice(1)
    .map((s, i) => +(s.t - frames[i].t).toFixed(1))
    .sort((a, b) => a - b);
  const metrics = {
    width,
    height,
    deviceScaleFactor,
    frames: frames.length,
    peakIntervalMs: intervals.at(-1),
    p95IntervalMs: intervals[Math.floor(intervals.length * 0.95)],
    tasks,
    maxCalls: Math.max(...frames.map((s) => s.calls)),
    unready: frames.filter((s) => !s.ready || !s.calls).length,
    modes: [...new Set(frames.filter((s) => s.native > 0.426 && s.native < 0.56).map((s) => s.mode))],
    newProgramsDuringScan: frames.at(-1).programs - frames.find((s) => s.native >= 0.45).programs,
  };
  const first = frames.findIndex((s) => s.applied === "Cutaway" && s.weight === 1);
  assert.ok(first > 0 && first < frames.length - 1, "No rendered Cutaway during native scroll");
  const entry = frames[first];
  const scan = frames.filter((s) => s.applied === "Cutaway" && s.weight === 1);
  assert.ok(scan.every((s) => s.calls === 2 && s.sectionFrame >= 3 && s.sectionFrame <= 97));
  metrics.cutaway = {
    draws: scan.length,
    distinctFrames: new Set(scan.map((s) => s.sectionFrame)).size,
    firstDepth: entry.sectionFrame,
    nextIntervalMs: +(frames[first + 1].t - entry.t).toFixed(1),
    nearbyTasks: tasks.filter((r) => Math.abs(r.start - entry.t) < 90).map((t) => t.duration),
  };
  await page.close();
  report.profiles[name] = metrics;
  console.log(name, metrics);
  await writeFile(out + "/" + name + "-timing.json", JSON.stringify({ frames, tasks }) + "\n");
  assert.deepEqual(metrics.modes, ["Studio", "X-ray", "Cutaway", "Thermal"]);
  assert.equal(metrics.newProgramsDuringScan, 0, "Compile inspection shaders before the first scan");
  assert.equal(metrics.unready, 0);
  assert.ok(metrics.maxCalls < 100 && metrics.frames > 20);
  assert.ok(frames.every((s, i) => !i || s.p >= frames[i - 1].p));
}
try {
  await sweep("reported", 609, 509, 1.6);
  await sweep("desktop", 1440, 900, 1);
  await sweep("phone", 390, 844, 2);
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(out + "/timing.json", JSON.stringify(report, null, 2) + "\n");
}
