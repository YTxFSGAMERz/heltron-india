import { base, launch, rendererName } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const before = process.argv.includes("--before");
const dir = "artifacts/entry/" + (before ? "before" : "after");
await mkdir(dir, { recursive: true });
const results = [];
for (const width of [1440, 390]) {
  for (let i = 0; i < 5; i++) {
    const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
    try {
      const mobile = width === 390;
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        deviceScaleFactor: mobile ? 2 : 1,
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(() => {
        new MutationObserver(() => {
          const root = document.querySelector(".nexus");
          if (root?.dataset.ready === "true" && !window.live) window.live = performance.now();
        }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-ready"] });
      });
      await page.goto(base + (before ? "/" : "/experience"), { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".nexus[data-ready=true],.nexus[data-failed=true]", { timeout: 45000 });
      const stats = await page.evaluate(() => ({
        live: window.live,
        bytes: performance.getEntriesByType("resource").reduce((sum, r) => sum + r.transferSize, 0),
      }));
      assert.ok(stats.live, "Hardware WebGL required");
      const gpu = await rendererName(page);
      if (!before) await page.locator(".entry-loader").first().waitFor({ state: "detached" });
      if (!i) await page.screenshot({ path: dir + "/" + width + ".png", scale: "css" });
      results.push({ width, gpu, ...stats, errors });
      console.log(results.at(-1));
      await writeFile(dir + "/results.json", JSON.stringify(results, null, 2));
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
}
