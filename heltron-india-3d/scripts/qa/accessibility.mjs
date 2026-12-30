/** Exercise focus, native find, product navigation, timeline motion and
 * the accessible controls with the real WebGL stage mounted. */
import { launch, base, goTo, followSystemMotion } from "./browser.mjs";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const host = process.argv.includes("--hardware");
const browser = await launch(host ? ["--use-angle=gl", "--enable-gpu"] : []);
const dir = "artifacts/audit";
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const audit = { build, browser: browser.version(), host, profiles: [], errors: [] };
await mkdir(dir, { recursive: true });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const mobile = width < 600;
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => audit.errors.push([width, e.message]));
    page.on("console", (e) => {
      if (e.type() === "error") audit.errors.push([width, e.text(), e.location().url, page.url()]);
    });
    ctx.on("response", (r) => {
      if (r.status() >= 400) audit.errors.push([width, r.status(), r.url()]);
    });
    const results = { width, height, stops: [], search: [] };
    audit.profiles.push(results);
    await page.addInitScript(followSystemMotion);
    await page.goto(base + "/experience?audit=1&software=webgl");
    await goTo(page, 0);
    await page.evaluate(() => (window.__fromHome = document.querySelector("canvas")));
    for (const p of [0, 0.2, 0.3, 0.5, 0.66, 0.833, 0.8795, 0.95]) {
      await goTo(page, p);
      const { violations, passes } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const failures = violations.map((v) => [
        v.id,
        v.impact,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]);
      results.stops.push({ progress: p, rules: passes.length, failures });
      if (failures.length) audit.errors.push([width, p, failures]);
      console.log(
        width,
        p,
        passes.length,
        "rules passed,",
        violations.length,
        "violations",
        JSON.stringify(failures).slice(0, 220),
      );
    }
    // Search out of order, including a closed disclosure and two distinct
    // positions within the timeline. Never use a scripted key interceptor.
    await goTo(page, 0.2);
    for (const [word, chapter, era] of [
      ["Inside the cell", 4],
      ["Follow the current", 2],
      ["After", 0],
      ["Magic Eye", 5, "2"],
      ["Vision 2027", 5, "3"],
      ["Since 1999", 5, "0"],
      ["HTB-200TT", 6],
      ["Collector bars", 6],
      ["What stays on", 1],
    ]) {
      const found = await page.evaluate((w) => window.find(w, false, false, true), word);
      assert.ok(found, word);
      await page.waitForFunction(
        ([name, c, phase]) => {
          const s = document.querySelector(".nexus");
          const node = getSelection()?.anchorNode?.parentElement;
          if (
            !s ||
            !node ||
            !node.closest(".is-current") ||
            s.dataset.chapter !== String(c) ||
            s.dataset.reading === "false"
          )
            return false;
          if (phase && document.querySelector(".n-stories").dataset.era !== phase) return false;
          const rect = node.getBoundingClientRect();
          return (
            rect.y > 0 &&
            rect.y < innerHeight &&
            rect.x >= 0 &&
            rect.x < innerWidth &&
            getSelection()?.toString().includes(name) &&
            (!node.closest(".n-specs") || document.querySelector(".n-specs").open)
          );
        },
        [word, chapter, era],
        { timeout: 15000 },
      );
      const view = await page.evaluate(() => [
        window.scrollY,
        document.querySelector(".n-stories").dataset.era,
        document.querySelector(".n-specs").open,
      ]);
      results.search.push({ word, chapter, view });
      console.log(width, "Find", word, view);
    }
    await page.evaluate(() => getSelection().removeAllRanges());
    if (mobile) await page.locator(".n-menu").click();
    await page.locator(".n-toplinks [href='/products']").click();
    await page.waitForURL(/\/products$/);
    await page.locator("h1").first().waitFor();
    assert.equal(await page.locator("canvas").count(), 0);
    await page.goBack();
    await goTo(page, 0.66);
    results.sameCanvas = await page.evaluate(
      () =>
        window.__fromHome === document.querySelector("canvas") &&
        document.querySelectorAll("canvas").length === 1,
    );
    assert.ok(results.sameCanvas);
    await ctx.close();
  }
  assert.deepEqual(audit.errors, []);
} finally {
  await browser.close();
  await writeFile(dir + "/accessibility.json", JSON.stringify(audit, null, 2) + "\n");
}
