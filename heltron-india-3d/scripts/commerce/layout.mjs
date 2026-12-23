import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { engine, startBrowser } from "./engines.mjs";
import { base } from "../qa/browser.mjs";

assert.match(base, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
const browser = await startBrowser();
const read = async (f) => JSON.parse(await readFile(f, "utf8"));
const { articles, pages } = await read("scripts/qa/public-routes.json");
const { products } = await read("src/config/catalog.json");
const paths = process.env.HELTRON_ROUTES?.split(",") || [
  ...pages.filter((p) => p !== "/" && !p.includes("[")),
  "/blogs/" + articles[0],
  "/products/" + products[0].slug,
  "/track",
  "/account",
  "/admin",
];
const widths = (process.env.HELTRON_WIDTHS || "320,390,768,1024,1440").split(",").map(Number);
const tag = process.env.HELTRON_REPORT || engine;
const dir = "artifacts/commerce/layout/" + tag;
const rows = [],
  failures = [];
const axe = process.argv.includes("--axe");
const zoom = process.argv.includes("--zoom");
await mkdir(dir, { recursive: true });
async function run(width) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 600 ? 844 : 960 },
    isMobile: engine !== "firefox" && width < 600,
    hasTouch: width < 600,
    reducedMotion: "reduce",
  });
  await ctx.route("**/*", (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  let path = "";
  page.setDefaultTimeout(36000);
  page.on("pageerror", (err) => failures.push({ width, path, error: err.message.slice(0, 210) }));
  page.on("response", (r) => {
    if (r.status() >= 400 && !(r.status() === 401 && /\/api\/(session|admin\/me)/.test(r.url())))
      failures.push({ width, path, http: r.status(), url: new URL(r.url()).pathname });
  });
  for (path of paths) {
    try {
      const response = await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 55000 });
      assert.equal(response.status(), 200);
      await page.locator(".ht[data-ready=true]").waitFor();
      await page.locator(".ht h1").first().waitFor({ timeout: 11000 });
      await page.locator(".ht .ht-spin").first().waitFor({ state: "hidden" });
      if (zoom) await page.addStyleTag({ content: "html {font-size:200%!important}" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter((i) => i.getBoundingClientRect().top < innerHeight)
            .map((i) => i.decode().catch(() => {})),
        );
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const metrics = await page.evaluate(() => {
        const problems = [
          ...document.querySelectorAll(".ht :is(h1,h2,h3,button,input,a,select,label,summary)"),
        ]
          .filter((n) => {
            const rect = n.getBoundingClientRect();
            return (
              rect.width > 0 &&
              rect.height > 0 &&
              (rect.left < -2 || rect.right > innerWidth + 2) &&
              !n.matches(".ht-skip,.sr-only") &&
              !n.closest("[hidden],dialog:not([open])") &&
              !n.closest(".ht-scroll,.ht-comparison,.ht-table-wrap")
            );
          })
          .map((n) => [n.tagName, n.className.toString(), n.innerText.slice(0, 35)])
          .slice(0, 6);
        const headings = document.querySelectorAll(".ht h1").length;
        const missing = [...document.images]
          .filter((im) => im.complete && !im.naturalWidth)
          .map((im) => im.alt);
        return {
          width: innerWidth,
          delta: document.documentElement.scrollWidth - innerWidth,
          headings,
          problems,
          missing,
        };
      });
      if (metrics.delta > 1 || metrics.headings !== 1 || metrics.problems.length || metrics.missing.length)
        failures.push({ path, width, metrics });
      const name = (path.slice(1).replace(/[^\w-]/g, "_") || "index") + "-" + width;
      if (process.argv.includes("--shots"))
        await page.screenshot({
          path: dir + "/" + name + ".jpg",
          quality: 84,
          fullPage: true,
          type: "jpeg",
        });
      const record = { path, width, metrics };
      if (axe) {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        record.rules = result.passes.length;
        record.violations = result.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => [n.target, n.failureSummary]),
        }));
        if (record.violations.length) failures.push({ width, path, axe: record.violations });
      }
      rows.push(record);
    } catch (e) {
      failures.push({ path, width, error: e.message.slice(0, 350) });
    }
  }
  console.log(engine, width, "complete,", rows.length, "layouts,", failures.length, "findings");
  await ctx.close();
}
try {
  const queue = [...widths];
  await Promise.all(
    Array.from({ length: Math.min(widths.length, 2) }, async () => {
      while (queue.length) await run(queue.shift());
    }),
  );
} finally {
  await browser.close();
  await writeFile(dir + "/audit.json", JSON.stringify({ engine, widths, rows, failures }, null, 2) + "\n");
  console.log(JSON.stringify(failures.slice(0, 4)).slice(0, 1450));
}
assert.equal(failures.length, 0, "Inspect " + dir + "/audit.json");
