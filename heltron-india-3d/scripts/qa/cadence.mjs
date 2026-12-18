// Measure the browser's animation clock separately from Heltron. Keep all
// overrides in the disposable test browser, with vsync on for every run.
import { mkdir, writeFile } from "node:fs/promises";
import { launch, nvidia } from "./browser.mjs";

const directory = "artifacts/performance/independent-refresh";
const results = [];
await mkdir(directory, { recursive: true });
for (const independent of [false, true, false, true]) {
  const flags = [
    "--enable-gpu",
    "--use-angle=gl",
    ...(nvidia ? ["--force-high-performance-gpu"] : []),
    ...(independent ? ["--disable-features=BatterySaverModeFollowsSystemPowerSaver"] : []),
  ];
  const browser = await launch(flags);
  try {
    const page = await browser.newPage({ viewport: { width: 609, height: 509 }, deviceScaleFactor: 1.6 });
    const info = await page.evaluate(async () => {
      const times = [];
      const start = performance.now();
      await new Promise((resolve) =>
        requestAnimationFrame(function count(now) {
          if (now - start > 260) times.push(now);
          if (now - start > 2300) resolve();
          else requestAnimationFrame(count);
        }),
      );
      const intervals = times
        .slice(1)
        .map((t, i) => t - times[i])
        .sort((a, b) => a - b);
      const round = (n) => Math.round(n * 100) / 100;
      return {
        idleHz: round((1000 * intervals.length) / (times.at(-1) - times[0])),
        medianMs: round(intervals[Math.floor(intervals.length / 2)]),
        p95Ms: round(intervals[Math.floor(intervals.length * 0.95)]),
      };
    });
    console.log(independent ? "Independent" : "Browser default", info);
    results.push({ independent, flags, version: browser.version(), ...info });
  } finally {
    await browser.close();
  }
}
await writeFile(directory + "/blank.json", JSON.stringify(results, null, 2) + "\n");
