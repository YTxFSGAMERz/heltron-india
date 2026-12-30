/**
 * Headless *host* GPU, separate from the software interaction suite and
 * physical Android checks. Measure actual drawn frames and rAF pacing
 * separately. Input is a time-based native scroll, with no CSS smoothing.
 */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { launch, base, goTo, savedReplacement, nvidia, rendererName, readTrack } from "./browser.mjs";
import { pressObject } from "./target.mjs";

const unpaced = process.argv.includes("--unpaced");
const circuits = process.argv.includes("--circuits");
// Keep the compositor's normal vsync. This opt-in diagnostic changes only
// how the disposable Chrome process reacts to OS power saver. It never
// changes the host profile, and the ordinary run still follows the OS.
const independent = process.argv.includes("--independent-refresh");
assert.ok(!(independent && unpaced), "Measure vsync separately from unpaced throughput");
const flags = [
  "--use-angle=gl",
  "--enable-gpu",
  ...(nvidia || process.argv.includes("--high-performance") ? ["--force-high-performance-gpu"] : []),
  ...(unpaced ? ["--disable-frame-rate-limit", "--disable-gpu-vsync"] : []),
  ...(independent ? ["--disable-features=BatterySaverModeFollowsSystemPowerSaver"] : []),
];
const browser = await launch(flags);
const out =
  process.env.PROFILE_OUT ||
  "artifacts/performance" + (independent ? "/independent-refresh" : "") + (nvidia ? "/discrete" : "");
await mkdir(out, { recursive: true });
const data = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  flags,
  profiles: [],
  errors: [],
};
const phases = circuits
  ? [
      ["Moving room", 0.178, 0.272, 3500],
      ["Wi-Fi lead", 0.3, 0.392, 3500, "wifi-router"],
      ["Laptop lead", 0.3, 0.392, 3500, "laptop"],
      ["X-ray", 0.461, 0.486, 2050],
      ["Cutaway sweep", 0.488, 0.518, 2450],
      ["Thermal", 0.52, 0.55, 2050],
      ["Return through Studio", 0.55, 0.443, 3700],
    ]
  : [
      ["Arrival to lounge", 0, 0.172, 3900],
      ["Fan running", 0.205, 0.205, 2500],
      ["Conduit to pedestal", 0.29, 0.397, 3200],
      ["Separate layers", 0.56, 0.665, 2450],
      ["Ions", 0.67, 0.67, 2050],
      ["4S balancing", 0.8795, 0.8795, 2050],
    ];
try {
  for (const [width, height, deviceScaleFactor] of [
    ...(circuits ? [[609, 509, 1.6]] : []),
    [390, 844, 2.625],
    [1440, 900, 1],
  ]) {
    const mobile = width < 600;
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.on("pageerror", (error) => data.errors.push([width, error.message]));
    page.on("console", (entry) => {
      if (entry.type() === "error") data.errors.push([width, entry.text()]);
    });
    const idle = await page.evaluate(async () => {
      let n = 0,
        first = 0;
      return new Promise((resolve) =>
        requestAnimationFrame(function tick(time) {
          if (!first) first = time;
          else n++;
          if (time - first < 1800) requestAnimationFrame(tick);
          else resolve(Math.round((10000 * n) / (time - first)) / 10);
        }),
      );
    });
    console.log(width, "empty document rAF", idle);
    if (independent) assert.ok(idle > 50, "No independent display cadence in this test browser");
    if (circuits) await page.addInitScript(savedReplacement);
    await page.goto(base + "/experience?audit=1&timing=1", { waitUntil: "load" });
    await goTo(page, 0);
    const gpu = await rendererName(page);
    if (nvidia) console.log(width, gpu);
    assert.ok(!/SwiftShader|llvmpipe/i.test(gpu), gpu);
    const row = { width, height, deviceScaleFactor, gpu, blankFPS: idle, samples: [] };
    data.profiles.push(row);
    // Populate program and mesh caches once before measuring sustained motion.
    const warm = circuits
      ? [0.2, 0.33, 0.4, 0.446, 0.473, 0.5, 0.534, 0.2]
      : [0.2, 0.33, 0.4, 0.5, 0.65, 0.83, 0.8795, 0.2, 0];
    for (const p of warm) await goTo(page, p);
    const track = await readTrack(page);
    for (const [name, from, to, duration, device] of phases) {
      if (device) {
        await goTo(page, 0.178);
        await pressObject(page, device, mobile);
        await page.waitForFunction(() => {
          const s = window.__heltron();
          return s.ready && s.settled && Math.abs(s.native - 0.3) < 0.0001;
        });
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("heltron-home-energy-v2")));
        assert.equal(saved.follow, device);
        assert.equal(saved.supply, "battery");
      }
      await goTo(page, from);
      const sample = await page.evaluate(
        async ([from, to, ms]) => {
          const a = window.__heltron();
          const intervals = [];
          const elapsed = await new Promise((resolve) => {
            let begin = 0,
              prev = 0;
            function tick(now) {
              if (prev) intervals.push(now - prev);
              if (!begin) begin = now;
              prev = now;
              const t = Math.min(1, (now - begin) / ms);
              if (to !== from) scrollTo({ top: Math.round(from + (to - from) * t), behavior: "instant" });
              if (t < 1) requestAnimationFrame(tick);
              else resolve(now - begin);
            }
            requestAnimationFrame(tick);
          });
          const b = window.__heltron();
          intervals.sort((a, b) => a - b);
          const n = intervals.length;
          const q = (v) => Math.round(v * 10) / 10;
          return {
            firstFrame: a.frames,
            lastFrame: b.frames,
            elapsed: q(elapsed),
            frames: b.frames - a.frames,
            renderFPS: q((1000 * (b.frames - a.frames)) / elapsed),
            rafFPS: q((n * 1000) / elapsed),
            medianMs: q(intervals[Math.floor(n / 2)]),
            p95Ms: q(intervals[Math.floor(n * 0.95)]),
            maxIntervalMs: q(intervals[n - 1]),
            dpr: b.dpr,
            width: b.width,
            height: b.height,
            maxCalls: b.maxCalls,
            slow: b.slow,
            reallocations: b.reallocations - a.reallocations,
            material: b.appliedOptical,
          };
        },
        [track.at(from), track.at(to), duration],
      );
      await page.waitForTimeout(150);
      sample.gpuTime = await page.evaluate(
        ({ firstFrame, lastFrame }) => window.__heltronTiming?.(firstFrame, lastFrame),
        sample,
      );
      row.samples.push({ name, ...sample });
      if (circuits && from >= 0.46) {
        const expected = name === "Return through Studio" ? "Studio" : name.split(" ")[0];
        assert.equal(sample.material, expected);
      }
      assert.ok(sample.frames > 0 && sample.maxCalls < 100 && sample.dpr <= 1.75);
      if (sample.slow) assert.ok(sample.dpr <= 1.25);
      console.log(
        width,
        name,
        sample.renderFPS + " fps",
        sample.medianMs + " median",
        sample.p95Ms + " P95",
        sample.maxIntervalMs + " max",
        sample.dpr + " DPR",
        sample.gpuTime ?? "GPU timer unsupported",
      );
    }
    // A hidden canvas must stop scheduling visible work. Use the live observer
    // and move its host outside the viewport, then restore its original position.
    await goTo(page, 0.2);
    await page.locator(".n-mount").evaluate((el) => (el.style.transform = "translateY(-200vh)"));
    await page.waitForFunction(() => !window.__heltron().visible && !window.__heltron().motor);
    const before = await page.evaluate(() => window.__heltron().frames);
    await page.waitForTimeout(450);
    assert.equal(await page.evaluate(() => window.__heltron().frames), before);
    await page.locator(".n-mount").evaluate((el) => el.style.removeProperty("transform"));
    await page.waitForFunction((n) => window.__heltron().frames > n, before);
    row.offscreenPause = true;
    await page.close();
  }
  assert.deepEqual(data.errors, []);
} finally {
  await browser.close();
  await writeFile(
    out + (circuits ? "/circuits-gpu" : "/host-gpu") + (unpaced ? "-unpaced.json" : ".json"),
    JSON.stringify(data, null, 2) + "\n",
  );
}
