/** Check deployed paths against the nested baseline. Do not request any APIs
 * or contact third parties. Only the production server on loopback is read. */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { base } from "./browser.mjs";

const read = async (path) => JSON.parse(await readFile(path, "utf8"));
const manifest = Object.keys(await read(".next/server/app-paths-manifest.json"));
const prerenders = Object.keys((await read(".next/prerender-manifest.json")).routes);
const baseline = Object.keys(await read("artifacts/audit/baseline.json"));
const pages = baseline.filter((p) => p.startsWith("src/app/") && p.endsWith("/page.tsx"));
const api = baseline.filter((p) => p.startsWith("src/app/api/") && p.endsWith("/route.ts"));
assert.match(base, /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/);
assert.equal(pages.length, 27);
assert.equal(api.length, 5);
const missing = [],
  links = new Map(),
  report = { pages, api, responses: {}, errors: missing };
for (const path of [...pages, ...api]) {
  const key = path.replace(/^src\/app/, "").replace(/\.tsx?$/, "");
  if (!manifest.includes(key)) missing.push(["missing route", key]);
}
const routeList = new Set(prerenders.filter((p) => !p.startsWith("/_")));
for (const path of routeList) {
  const res = await fetch(base + path, { redirect: "manual" });
  const bytes = await res.arrayBuffer();
  const isHTML = res.headers.get("content-type")?.includes("text/html");
  const status = res.status;
  if (res.status !== 200) missing.push([path, status]);
  const entry = (report.responses[path] = { status, bytes: bytes.byteLength });
  if (!isHTML) continue;
  const html = new TextDecoder().decode(bytes);
  entry.title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  entry.canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  for (const [, url] of html.matchAll(/<(?:img|a|link|script)\b[^>]*? (?:src|href)="(\/[^"]+)"/g)) {
    const pathname = new URL(url, base).pathname;
    if (pathname.startsWith("/_next/") || pathname.startsWith("/api/")) continue;
    if (!links.has(pathname)) links.set(pathname, new Set());
    links.get(pathname).add(path);
  }
}
for (const [path, sources] of links) {
  if (routeList.has(path) || existsSync("public" + decodeURIComponent(path))) continue;
  if (!/^\/[A-Za-z0-9\/_\-.]+$/.test(path) || path.startsWith("//")) continue;
  const res = await fetch(base + path, { redirect: "manual" });
  if (res.status >= 400) missing.push(["href", path, res.status, Array.from(sources)]);
}
report.links = links.size;
await mkdir("artifacts/audit", { recursive: true });
await writeFile("artifacts/audit/routes.json", JSON.stringify(report, null, 2) + "\n");
console.log(
  pages.length,
  "page definitions,",
  api.length,
  "API contracts,",
  routeList.size,
  "prerendered paths,",
  links.size,
  "linked assets and destinations.",
);
assert.deepEqual(missing, []);
