import { base, launch } from "./browser.mjs";
import { createServer } from "node:net";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import lighthouse, { desktopConfig } from "lighthouse";
import { gzipSync, brotliCompressSync } from "node:zlib";
import assert from "node:assert/strict";

const hardware = process.argv.includes("--hardware");
const output = hardware ? "artifacts/performance/hardware" : "artifacts/performance";
await mkdir(output, { recursive: true });
const getPort = () =>
  new Promise((resolve, reject) => {
    const s = createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const port = s.address().port;
      s.close(() => resolve(port));
    });
  });
const results = {};
const config = {
  logLevel: "error",
  output: "json",
  // The report's optional full-page bitmap stretches this sticky stage to
  // the whole scroll track. On SwiftShader that can time out the DevTools
  // screenshot call. The motion audit captures the actual chapter views.
  // Keep every scored audit and Lighthouse's viewport filmstrip enabled.
  disableFullPageScreenshot: true,
  onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
};
// Separate Chrome processes keep the phone run free of desktop DevTools sessions,
// active WebGL work and any cached desktop responses.
async function measure(mode) {
  const port = await getPort();
  const browser = await launch(["--remote-debugging-port=" + port, ...(hardware ? ["--enable-gpu", "--use-angle=gl"] : [])]);
  try {
    const { lhr } = await lighthouse(
      base + "/",
      { ...config, port },
      mode === "desktop" ? desktopConfig : undefined,
    );
    if (lhr.runtimeError) throw new Error(mode + " — " + lhr.runtimeError.message);
    return lhr;
  } finally {
    await browser.close();
  }
}
const failures = [];
for (const mode of ["desktop", "mobile"]) {
  const lhr = await measure(mode),
    a = lhr.audits;
  const scores = Object.fromEntries(
    Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]),
  );
  const n = (key) => a[key].numericValue;
  const result = (results[mode] = {
    ...scores,
    lcp: n("largest-contentful-paint"),
    tbt: n("total-blocking-time"),
    cls: n("cumulative-layout-shift"),
    fcp: n("first-contentful-paint"),
    transfer: n("total-byte-weight"),
    method: lhr.configSettings.throttlingMethod,
    version: lhr.lighthouseVersion,
    device: lhr.configSettings.screenEmulation,
    page: lhr.finalDisplayedUrl,
    warnings: lhr.runWarnings,
  });
  const issues = [];
  for (const category of ["seo", "accessibility", "best-practices"]) {
    for (const ref of lhr.categories[category].auditRefs) {
      const audit = a[ref.id];
      if (audit?.score !== null && audit?.score < 1 && ref.weight) issues.push([ref.id, audit.title]);
    }
  }
  result.improvements = issues;
  const audits = Object.fromEntries(
    Object.entries(a).filter(([key]) => !key.includes("screenshot") && !key.includes("thumbnail")),
  );
  await writeFile(
    output + "/" + mode + "-lighthouse.json",
    JSON.stringify({ ...lhr, audits }, null, 2) + "\n",
  );
  console.log(mode, JSON.stringify(result));
  if (
    scores.seo !== 100 ||
    scores.accessibility < 95 ||
    result.lcp >= 1800 ||
    result.tbt >= 150 ||
    result.cls >= 0.05
  )
    failures.push(mode + " budgets");
}
const html = await readFile(".next/server/app/index.html");
const files = [
  ...new Set(
    Array.from(
      html
        .toString()
        .matchAll(/(?:src|href)="(\/_next\/static\/(?:chunks|media)\/[^"?]+\.(?:js|css|woff2))"/g),
      (m) => m[1],
    ),
  ),
];
const initial = {};
for (const path of ["index.html", ...files]) {
  const data = path === "index.html" ? html : await readFile(".next/" + path.slice(7));
  initial[path] = {
    bytes: data.length,
    gzip: gzipSync(data).length,
    brotli: brotliCompressSync(data).length,
  };
}
const groups = {};
for (const [name, data] of Object.entries(initial)) {
  const ext = name.split(".").pop();
  groups[ext] ??= { bytes: 0, gzip: 0, brotli: 0 };
  for (const k in data) groups[ext][k] += data[k];
}
results.initial = { groups, files: initial };
console.log("Initial static files", groups);
await writeFile(output + "/summary.json", JSON.stringify(results, null, 2) + "\n");
assert.deepEqual(failures, []);
