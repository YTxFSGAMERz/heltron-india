/** Crawl the actual HTML, including no-JavaScript content and published structured data. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { base, launch } from "../../scripts/qa/browser.mjs";
const origin = "https://www.heltronindia.com";
assert.match(base, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
const { pages, additional, articles } = JSON.parse(await readFile("scripts/qa/public-routes.json", "utf8"));
const local = (path) =>
  fetch(base + path, {
    redirect: "manual",
    headers: { "user-agent": "Googlebot/2.1 (+https://www.google.com/bot.html)" },
  });
const text = async (path) => {
  const res = await local(path);
  assert(res.ok, path + " " + res.status);
  return res.text();
};
const { products } = JSON.parse(await text("/api/products"));
const sitemap = await text("/sitemap.xml");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const robots = await text("/robots.txt");
assert(robots.includes(origin + "/sitemap.xml"));
assert.equal(locations.length, new Set(locations).size);
const privatePath = /^\/(api|cart|checkout|track|account|admin|order-confirmation)(\/|$)/;
const urls = locations.map((s) => {
  assert.equal(new URL(s).origin, origin);
  const path = new URL(s).pathname;
  assert(!privatePath.test(path), s);
  return path;
});
const info = pages.filter((p) => !p.includes("[") && !privatePath.test(p));
const models = products.map((p) => "/products/" + p.slug);
for (const path of [...info, ...models, ...articles.map((a) => "/blogs/" + a)])
  assert(urls.includes(path), path + " missing from the sitemap");
const browser = await launch(["--disable-webgl"]);
try {
  const page = await browser.newPage();
  await page.route("**/*", (r) => r.abort());
  const images = new Set(),
    names = new Set();
  for (const path of urls) {
    const html = await text(path);
    const d = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const get = (q, a = "content") => doc.querySelector(q)?.getAttribute(a);
      return {
        title: doc.title,
        desc: get('meta[name="description"]'),
        og: get('meta[property="og:url"]'),
        image: get('meta[property="og:image"]'),
        canonical: get('link[rel="canonical"]', "href"),
        robots: get('meta[name="robots"]'),
        h1: [...doc.querySelectorAll("h1")].map((el) => el.textContent.trim()),
        text: doc.querySelector("#main")?.innerText || doc.body.textContent,
        schemas: [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap((el) => {
          const d = JSON.parse(el.textContent);
          return d["@graph"] ?? [d];
        }),
      };
    }, html);
    assert(d.title && d.desc && d.canonical && d.image, path + " metadata");
    assert(!names.has(d.title), path + " duplicate title");
    names.add(d.title);
    assert(!/noindex/i.test(d.robots), path + " robots");
    assert.equal(new URL(d.canonical).href, origin + path, path);
    assert.equal(new URL(d.image).origin, origin);
    images.add(new URL(d.image).pathname);
    assert(
      d.schemas.some((s) => s["@type"] === "Organization" && s.url === origin),
      path + " organization graph",
    );
    if (path === "/") continue;
    assert.equal(d.h1.length, 1, path + " must have one primary heading");
    assert(d.h1[0].length > 2);
    assert.equal(d.og, origin + path, path + " social URL");
    if (path.startsWith("/products/")) {
      const product = products.find((p) => path === "/products/" + p.slug),
        schema = d.schemas.find((s) => s["@type"] === "Product");
      assert(product && schema, path);
      assert.equal(schema.sku, product.sku);
      assert.equal(schema.url, d.canonical);
      assert.equal(schema.name, product.name);
      assert.equal(schema.image, origin + product.image);
      assert(
        d.text.includes("₹" + product.sellingPrice.toLocaleString("en-IN")),
        path + " visible price differs from catalogue",
      );
      assert(
        !schema.offers && !schema.aggregateRating,
        "Unconfirmed amounts and ratings cannot be advertised as offers.",
      );
    }
    if (path.startsWith("/blogs/")) {
      const article = d.schemas.find((s) => s["@type"] === "Article");
      assert(article && article.headline === d.h1[0], path + " article");
      assert.equal(article.mainEntityOfPage, d.canonical);
      assert(Number.isFinite(Date.parse(article.dateModified)));
    }
  }
  for (const image of images) {
    const res = await local(image);
    assert.equal(res.status, 200, image);
    assert.match(res.headers.get("content-type"), /^image\//, image);
    await res.body.cancel();
  }
  console.log(
    urls.length,
    "public URLs verified in server HTML,",
    images.size,
    "social images,",
    products.length,
    "current models.",
  );
  const privatePages = [...pages.filter((p) => privatePath.test(p)), ...additional];
  for (const path of privatePages) {
    const response = await local(path);
    assert(response.ok, path);
    assert.match(response.headers.get("x-robots-tag") || "", /noindex/i, path + " header");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer", path);
    const html = await response.text();
    assert.match(html, /<meta name="robots" content="noindex/i, path + " markup");
    assert.doesNotMatch(html, /<link rel="canonical"/, path);
    assert(!urls.includes(path));
  }
  for (const path of ["/products/nonexistent-example", "/blogs/nonexistent-example"]) {
    const res = await local(path);
    assert.equal(res.status, 404, path);
    assert.match(await res.text(), /noindex/);
  }
  const redirect = await local("/products/heltron-200ah-heavy-tubular");
  assert.equal(redirect.status, 308);
  assert.equal(
    new URL(redirect.headers.get("location"), base).pathname,
    "/products/heltron-200ah-tall-tubular",
  );
  for (const path of ["/llms.txt", "/llms-full.txt"]) {
    const body = await text(path);
    assert.doesNotMatch(body, /instant|guaranteed|₹|heltron-200ah-heavy/i);
    for (const url of body.match(/https:\/\/www\.heltronindia\.com\/[^)\s]*/g) || [])
      assert(urls.includes(new URL(url).pathname) || url.endsWith("/sitemap.xml"), url);
  }
  console.log(
    privatePages.length,
    "private pages, canonical redirect, missing records and public summaries passed.",
  );
} finally {
  await browser.close();
}
