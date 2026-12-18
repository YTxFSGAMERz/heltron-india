// Measure the extra cost of the frame sequence at the reported window size
// and at full desktop size. Keep Chrome's response-body logging off. The
// renderer, browser and GPU process PSS are OS estimates, not VRAM counters.
import assert from "node:assert/strict";
import { mkdir, mkdtempDisposable, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";
import {
  base,
  chromeArgs,
  graphicsEnvironment,
  nvidia,
  rendererName,
  readTrack,
  savedReplacement,
} from "./browser.mjs";
import { ledger, memory } from "./graphics-memory.mjs";
import { sitesForComparison } from "./test-builds.mjs";

const out = "artifacts/sections/" + (nvidia ? "nvidia" : "host");
const sites = await sitesForComparison(base);
const flags = chromeArgs([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
const report = {
  build: sites.at(-1).build,
  flags,
  networkEnabled: false,
  method:
    "Linux Chrome. Four passes in a new browser profile per build and viewport with the same 228 W replacement household. After one warm-up, medians of three settled visits. Each visit sweeps in both directions, drags the model, resets the camera and returns to Studio. Bytes after test-only garbage collection. PSS includes proportional shares of shared pages. GPU process PSS is not VRAM. WebGL sums tracked textures, buffers and renderbuffers, excluding the browser framebuffer, compiled programs and driver overhead.",
  visits: [],
  passed: false,
};
const mib = (n) => +(n / 1048576).toFixed(2);
const median = (a) => a.sort((a, b) => a - b)[Math.floor(a.length / 2)];
const states = ["fixed", "orbit", "reset", "exit"];

async function measure({ url, build, documentHash }, viewport) {
  const revised = build === report.build;
  await using profile = await mkdtempDisposable(".work/tmp/film-");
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
    const visit = { build, documentHash, viewport, browser: await browser.version(), cycles: [], errors: [] };
    report.visits.push(visit);
    const [page] = await browser.pages();
    const host = await browser.target().createCDPSession();
    const session = await page.createCDPSession();
    page.setDefaultTimeout(60000);
    page.on("pageerror", (e) => visit.errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") visit.errors.push(e.text());
    });
    await page.evaluateOnNewDocument(ledger);
    await page.evaluateOnNewDocument(savedReplacement);
    await page.goto(url + "/?audit=1#view-Studio", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => window.__heltron?.().ready);
    const track = await readTrack(page);
    const wait = async (n, view) => {
      await page.waitForFunction(
        (top, view, expected) => {
          const s = window.__heltron?.();
          return (
            s?.ready &&
            // scrollTo changes scrollY synchronously. Wait until the engine
            // has handled that exact native position and finished drawing.
            Math.abs(s.native - expected) * (document.documentElement.scrollHeight - innerHeight) < 0.6 &&
            s.settled &&
            !s.pending.length &&
            !s.motor &&
            Math.abs(scrollY - top) < 0.6 &&
            s.appliedOptical === view
          );
        },
        { polling: 60 },
        track.at(n),
        view,
        track.position(track.at(n)),
      );
    };
    const go = async (n, view = "Cutaway") => {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), track.at(n));
      await wait(n, view);
    };
    const read = async (state) => {
      const snap = await page.evaluate(() => {
        const s = window.__heltron();
        return {
          model: s.model,
          width: s.backingWidth,
          height: s.backingHeight,
          draws: s.drawCalls,
          percent: Math.round(s.slice * 100),
          peak: s.maxCalls,
          errors: s.errors,
          film: s.sectionFilm,
          counts: [s.geometry, s.textures, s.programs],
          watts: document.querySelector("[data-watts]").textContent,
        };
      });
      assert.equal(snap.watts, "228 W");
      assert.equal(snap.model, "compact100");
      if (state !== "exit")
        assert.equal(snap.percent, 50, "Memory must be sampled at the same section depth");
      assert.ok(!snap.errors && snap.draws > 0 && snap.peak < 100);
      if (revised) {
        const f = snap.film;
        if (state === "exit") {
          assert.equal(f.status, "idle");
          assert.equal(f.indexBytes + f.allocation, 0);
          assert.equal(f.orbit, false);
        } else {
          assert.equal(f.frame, 50);
          assert.equal(f.orbit, true);
          assert.equal(f.solid, state === "orbit");
          assert.equal(f.weight, state === "orbit" ? 0 : 1);
          assert.ok(f.allocation > 0 && f.indexBytes > 0);
        }
      }
      const { heap, pss, ledger: gl } = await memory(host, session, page);
      assert.ok(pss.renderer && pss.gpu && pss.browser);
      assert.deepEqual(gl.unknown, []);
      return {
        snap,
        heap,
        pss,
        webgl: gl.all,
        buffers: gl.buffers,
        textures: gl.textures,
        renderbuffers: gl.renderbuffers,
      };
    };
    await go(0.446, "Studio");
    visit.renderer = await rendererName(page);
    assert.doesNotMatch(visit.renderer, /SwiftShader|llvmpipe/i);
    console.log(viewport.width, build, visit.renderer);
    for (let cycle = 0; cycle < 4; cycle++) {
      for (const n of [0.493, 0.515, 0.503]) await go(n);
      const fixed = await read("fixed");
      const { x, y, width, height } = await page.$eval(".n-art", (el) => el.getBoundingClientRect().toJSON());
      await page.mouse.move(x + width * 0.5, y + height * 0.48);
      await page.mouse.down();
      await page.mouse.move(x + width * 0.68, y + height * 0.48 - 6, { steps: 7 });
      await page.mouse.up();
      await wait(0.503, "Cutaway");
      const orbit = await read("orbit");
      await page.click('[aria-label="Reset camera"]');
      await wait(0.503, "Cutaway");
      const reset = await read("reset");
      await go(0.446, "Studio");
      const exit = await read("exit");
      visit.cycles.push({ fixed, orbit, reset, exit });
      console.log("Visit", cycle + 1, "WebGL MiB", ...[fixed, orbit, reset, exit].map((r) => mib(r.webgl)));
    }
    assert.deepEqual(visit.errors, []);
    visit.median = {};
    for (const state of states) {
      const samples = visit.cycles.slice(1).map((row) => row[state]);
      const first = samples[0];
      for (const s of samples.slice(1)) {
        assert.equal(s.webgl, first.webgl, state + " WebGL allocation changed on revisit");
        assert.deepEqual(s.snap.counts, first.snap.counts, state + " resource growth");
      }
      visit.median[state] = {
        webgl: first.webgl,
        renderer: median(samples.map((s) => s.pss.renderer)),
        combined: median(samples.map(({ pss: p }) => p.renderer + p.gpu + p.browser)),
        arrayBuffers: median(samples.map((s) => s.heap.backingStorageSize)),
        heap: median(samples.map((s) => s.heap.usedSize)),
      };
    }
    console.log("Renderer process PSS MiB", ...states.map((state) => mib(visit.median[state].renderer)));
  } finally {
    await browser.close();
  }
}

await mkdir(".work/tmp", { recursive: true });
await mkdir(out, { recursive: true });
try {
  for (const [width, height] of [
    [1190, 509],
    [1440, 900],
  ]) {
    for (const site of sites) await measure(site, { width, height, deviceScaleFactor: 1 });
    if (sites.length === 2) {
      const [old, fresh] = report.visits.slice(-2);
      assert.equal(old.browser, fresh.browser);
      assert.equal(old.renderer, fresh.renderer);
      const delta = {};
      for (const state of states) {
        const before = old.cycles.at(-1)[state].snap,
          after = fresh.cycles.at(-1)[state].snap;
        assert.deepEqual([before.width, before.height], [after.width, after.height]);
        delta[state] = Object.fromEntries(
          Object.entries(fresh.median[state]).map(([key, n]) => [key, n - old.median[state][key]]),
        );
      }
      fresh.changeVsPrevious = delta;
      console.log("WebGL change vs previous in MiB", ...states.map((k) => mib(delta[k].webgl)));
    }
  }
  report.passed = true;
} finally {
  await writeFile(out + "/memory.json", JSON.stringify(report, null, 2) + "\n");
}
