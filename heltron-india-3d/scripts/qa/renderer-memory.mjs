// Chrome's Network domain retains a rolling buffer of response bodies, even
// for cached GLBs. Keep it off to measure a long visit independently of the
// network diagnostics in graphics.mjs. All profiling is confined to QA.
import assert from "node:assert/strict";
import { mkdir, mkdtempDisposable, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { base, chromeArgs, graphicsEnvironment, nvidia, rendererName, readTrack } from "./browser.mjs";
import { ledger, memory } from "./graphics-memory.mjs";
import { sitesForComparison } from "./test-builds.mjs";

const out = process.env.MEMORY_OUT || "artifacts/graphics/memory";
const sites = await sitesForComparison(base);
// Alternate which fresh browser sees a cold driver first. Always publish
// the data in reference, current order so the comparison is unambiguous.
const currentFirst = sites.length > 1 && process.argv.includes("--current-first");
const viewport = { width: 609, height: 509, deviceScaleFactor: 1.6 };
const flags = chromeArgs([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
const results = {
  build: sites.at(-1).build,
  viewport,
  flags,
  networkEnabled: false,
  currentFirst,
  method:
    "Chrome on Linux. A fresh local profile per build. After five swaps, exercise all optics and the separated assembly before returning to the same 208 W Studio. Same Studio checkpoint. Memory in bytes after test-only garbage collection. Median over cycles two to ten. Renderer, browser and GPU process PSS include a proportional share of shared pages. GPU process PSS does not measure physical VRAM.",
  visits: [],
  passed: false,
};
const sequence = [
  ['[data-device="laptop"] > button', "tall200"],
  ['[aria-label="Add one Laptop"]', "jumbo220"],
  ['[aria-label="Backup duration"] button:first-child', "compact100"],
  ['[aria-label="Backup duration"] button:nth-child(2)', "jumbo220"],
  ['[data-device="laptop"] > button', "pulse1600"],
];
const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
const mib = (v) => Math.round(v / 10485.76) / 100;

async function measure({ url, build, documentHash }) {
  // Independent temporary profile. The local machine's Chrome profile, flags
  // and account settings are never read or changed.
  await using profile = await mkdtempDisposable(".work/tmp/memory-");
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    headless: true,
    pipe: true,
    networkEnabled: false,
    userDataDir: resolve(profile.path),
    args: flags,
    defaultViewport: viewport,
    env: { ...((await graphicsEnvironment()) || process.env), TMPDIR: "/proc/self/cwd/.work/tmp" },
  });
  try {
    const visit = { build, documentHash, browser: await browser.version(), cycles: [], errors: [], swaps: 0 };
    results.visits.push(visit);
    const [page] = await browser.pages();
    page.setDefaultTimeout(60000);
    const session = await page.createCDPSession();
    const host = await browser.target().createCDPSession();
    page.on("pageerror", (e) => visit.errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") visit.errors.push(e.text());
    });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(ledger);
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem("heltron-motion", "still");
      performance.setResourceTimingBufferSize(1000);
    });
    await page.goto(url + "/?audit=1", { waitUntil: "load" });
    const track = await readTrack(page);
    const go = async (n) => {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), track.at(n));
      await page.waitForFunction(
        (p) => {
          const s = window.__heltron?.();
          return s?.ready && Math.abs(s.native - p) < 0.0001 && s.settled && !s.pending.length;
        },
        { polling: 75 },
        n,
      );
    };
    for (const p of [0, 0.2, 0.446, 0.47, 0.504, 0.535, 0.65, 0.833, 0.879, 0.446]) await go(p);
    visit.renderer = await rendererName(page);
    assert.doesNotMatch(visit.renderer, /SwiftShader|llvmpipe/i);
    console.log(build, visit.renderer);
    for (let cycle = 1; cycle <= 10; cycle++) {
      await go(0.2);
      for (const [selector, key] of sequence) {
        await page.evaluate((sel) => document.querySelector(sel).click(), selector);
        await page.waitForFunction(
          (key) => {
            const s = window.__heltron();
            return s.ready && s.packet === key && s.settled && !s.pending.length;
          },
          { polling: 80 },
          key,
        );
        // Include an idle period between selections so that each swap has
        // to start a new worker instead of borrowing the previous batch.
        await delay(450);
        visit.swaps++;
      }
      await go(0.446);
      await delay(900);
      // Settled describes the visible scene. It does not guarantee that
      // idle compilation of hidden parts has run. Keep the first reading
      // for diagnosis, then actually render each of those materials on the
      // returned battery. Compare states with identical render histories.
      const firstPrograms = await page.evaluate(() => window.__heltron().programs);
      const rendered = [];
      for (const p of [0.47, 0.504, 0.535, 0.65, 0.446]) {
        await go(p);
        rendered.push(
          await page.evaluate(() => {
            const s = window.__heltron();
            return [s.active, s.appliedOptical, s.frames, s.programs];
          }),
        );
      }
      assert.deepEqual(
        rendered.map((s) => s[0]),
        [3, 3, 3, 4, 3],
      );
      assert.deepEqual(
        [rendered[0][1], rendered[1][1], rendered[2][1], rendered[4][1]],
        ["X-ray", "Cutaway", "Thermal", "Studio"],
      );
      assert.ok(rendered.slice(1).every((sample, i) => sample[2] > rendered[i][2]));
      await delay(900);
      const details = await page.evaluate(() => {
        const s = window.__heltron();
        const files = performance.getEntriesByType("resource");
        return {
          assembly: s.model,
          geometries: s.geometry,
          textures: s.textures,
          programs: s.programs,
          maxCalls: s.maxCalls,
          error: s.errors,
          watts: document.querySelector("[data-watts]").textContent,
          basis: files.filter((f) => f.name.includes("/basis/basis_transcoder")).length,
          compressed: files.some((f) => new URL(f.name).pathname.startsWith("/gpu/models/")),
          models: files.filter((f) => new URL(f.name).pathname.endsWith(".glb")).length,
        };
      });
      assert.equal(details.assembly, "pulse1600");
      assert.ok(!details.error && details.maxCalls > 0 && details.maxCalls < 100);
      assert.equal(details.watts, "208 W");
      const { heap, pss, ledger: gl } = await memory(host, session, page);
      assert.ok(pss.renderer && pss.gpu && pss.browser);
      assert.deepEqual(gl.unknown, []);
      const held = [details.geometries, details.textures, details.programs, gl.all];
      const afterGC = await page.evaluate(() => window.__heltron().programs);
      assert.equal(afterGC, details.programs, "Studio program count changed during the memory sample");
      visit.cycles.push({ cycle, firstPrograms, rendered, details, pss, heap, held });
      console.log(
        cycle,
        "renderer MiB",
        mib(pss.renderer),
        "WebGL MiB",
        mib(gl.all),
        "programs on arrival and after inspection",
        firstPrograms,
        afterGC,
        "Basis requests",
        details.basis,
      );
    }
    const warm = visit.cycles.slice(1);
    assert.equal(visit.swaps, 50);
    assert.deepEqual(visit.errors, []);
    for (const pass of warm) assert.deepEqual(pass.held, warm[0].held);
    visit.median = {
      renderer: median(warm.map((r) => r.pss.renderer)),
      combined: median(warm.map(({ pss: p }) => p.renderer + p.gpu + p.browser)),
      gpu: median(warm.map((r) => r.pss.gpu)),
      webgl: warm[0].held[3],
      arrayBuffers: median(warm.map((r) => r.heap.backingStorageSize)),
    };
    if (build === results.build) {
      assert.ok(visit.cycles.every((p) => p.details.basis === (p.details.compressed ? 2 : 0)));
      assert.ok(visit.cycles.at(-1).details.models >= 50);
    }
    console.log(
      "Medians in MiB",
      Object.fromEntries(Object.entries(visit.median).map(([k, v]) => [k, mib(v)])),
    );
  } finally {
    await browser.close();
  }
}
await mkdir(".work/tmp", { recursive: true });
await mkdir(out, { recursive: true });
try {
  for (const site of currentFirst ? sites.toReversed() : sites) await measure(site);
  if (currentFirst) results.visits.reverse();
  if (sites.length === 2) {
    const [before, after] = results.visits;
    assert.equal(before.renderer, after.renderer);
    assert.equal(before.browser, after.browser);
    results.reductionPercent = Object.fromEntries(
      Object.entries(before.median).map(([k, v]) => [k, Math.round(10000 * (1 - after.median[k] / v)) / 100]),
    );
    assert.ok(after.median.webgl < before.median.webgl);
  }
  results.passed = true;
} finally {
  await writeFile(
    out + "/" + (nvidia ? "nvidia" : "host") + ".json",
    JSON.stringify(results, null, 2) + "\n",
  );
}
