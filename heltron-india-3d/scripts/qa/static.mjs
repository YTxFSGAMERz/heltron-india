/** Check the unhydrated document as delivered to a browser without script. */
import assert from "node:assert/strict";
import { base, launch } from "./browser.mjs";
import { writeFile, mkdir, readFile } from "node:fs/promises";
const browser = await launch(["--disable-webgl"]);
const report = [];
const out = "artifacts/audit/";
await mkdir(out, { recursive: true });
try {
  const icon = await fetch(base + "/favicon.ico");
  assert.equal(icon.status, 200);
  assert.deepEqual(Buffer.from(await icon.arrayBuffer()).subarray(22), await readFile("src/app/icon.png"));
  for (const [width, height, variant] of [
    [1440, 900, "desktop"],
    [390, 844, "mobile"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 600,
      javaScriptEnabled: false,
    });
    const errors = [];
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    await page.goto(base + "/experience");
    const stats = await page.evaluate(() => {
      const bounds = [...document.querySelectorAll(".n-beat")].map((el) =>
        el.getBoundingClientRect().toJSON(),
      );
      return {
        bounds,
        overflowing: document.documentElement.scrollWidth - innerWidth,
        headings: [...document.querySelectorAll(".nexus h1,.nexus h2")]
          .filter((h) => h.getClientRects().length)
          .map((h) => h.textContent),
        visibleButtons: [...document.querySelectorAll(".nexus button")]
          .filter((el) => el.offsetHeight)
          .map((el) => el.textContent),
        quote: document.querySelector(".n-report a")?.href,
        incomplete: [...document.images]
          .filter((el) => el.offsetWidth && (!el.complete || el.naturalWidth === 0))
          .map((el) => el.alt),
      };
    });
    assert.equal(stats.overflowing, 0);
    assert.equal(stats.bounds.length, 7);
    assert.ok(stats.headings.length >= 10);
    assert.ok(stats.quote?.includes("wa.me/") && decodeURIComponent(stats.quote).includes("208"));
    assert.deepEqual(stats.incomplete, []);
    assert.deepEqual(stats.visibleButtons, []);
    assert.ok(stats.bounds.every((b, i) => i === 0 || b.top >= stats.bounds[i - 1].bottom - 1));
    await page.screenshot({ path: out + "static-" + variant + ".png", fullPage: true, timeout: 60000 });
    await page.locator(".n-skip").focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () => document.querySelector(".n-planner").getBoundingClientRect().y < innerHeight / 2,
    );
    const top = await page.locator(".n-planner").evaluate((el) => el.getBoundingClientRect().y);
    assert.ok(top >= -2);
    await page.locator(".n-specs summary").click();
    await page.getByRole("link", { name: "HTB-200TT", exact: true }).waitFor({ state: "visible" });
    assert.deepEqual(errors, []);
    report.push({ variant, width, height, top, ...stats });
    console.log(
      variant,
      stats.bounds.length,
      "sections",
      stats.headings.length,
      "headings, keyboard skip and native specs passed",
    );
    await page.close();
  }
} finally {
  await writeFile(out + "static.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
