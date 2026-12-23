import { base, launch } from "../qa/browser.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const browser = await launch(["--disable-webgl"]);
const samples = [];
try {
  for (const width of [390, 1440]) {
    for (const path of [
      "/products",
      "/products/heltron-150ah-tall-tubular",
      "/checkout",
      "/account",
      "/admin",
    ]) {
      const p = await browser.newPage({
        viewport: { width, height: 900 },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      await p.route("**/*", (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
      await p.addInitScript(() => {
        window.lab = { lcp: 0, cls: 0 };
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) window.lab.lcp = Math.round(e.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) window.lab.cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        localStorage.setItem(
          "heltron_cart",
          JSON.stringify([{ id: "heltron-150ah-tall-tubular", quantity: 1 }]),
        );
      });
      await p.goto(base + path);
      await p.locator(".ht[data-ready=true] h1").first().waitFor();
      await p.evaluate(() => document.fonts.ready);
      await p.waitForLoadState("networkidle");
      const sample = await p.evaluate(() => {
        const resources = performance.getEntriesByType("resource");
        const bytes = (pattern) =>
          Math.round(
            resources
              .filter((r) => pattern.test(new URL(r.name).pathname))
              .reduce((n, r) => n + r.transferSize, 0) / 1024,
          );
        return {
          ...window.lab,
          transferKiB: bytes(/./),
          scriptsKiB: bytes(/\.js$/),
          fontsKiB: bytes(/\.woff2$/),
          models: resources.filter((r) => /\.glb|\/sections\/|\/experience\/motion\//.test(r.name)).length,
          canvas: document.querySelectorAll("canvas").length,
        };
      });
      samples.push({ width, path, ...sample });
      await p.context().close();
    }
  }
} finally {
  await browser.close();
}
await mkdir("artifacts/commerce", { recursive: true });
await writeFile("artifacts/commerce/metrics.json", JSON.stringify(samples, null, 2));
console.table(samples);
assert(
  samples.every((x) => !x.models && !x.canvas),
  "Commerce routes must not fetch or mount the home scene.",
);
