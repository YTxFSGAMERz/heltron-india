// Revisit the entire route in one tab. The two orientations have different
// framebuffer sizes, so compare each pass with the same orientation two trips ago.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { base, launch, goTo, expectedStops, nvidia, rendererName, readTrack } from "./browser.mjs";
import { ledger, memory } from "./graphics-memory.mjs";

const frames = process.argv.includes("--frames");
const name = frames ? "frames" : nvidia ? "nvidia" : "host";
const file = "artifacts/return/repeat-" + name + ".json";
const args = frames
  ? ["--disable-webgl", "--disable-gpu"]
  : ["--enable-gpu", "--use-angle=gl", "--disable-features=BatterySaverModeFollowsSystemPowerSaver"];
const result = { errors: [], cycles: [] };

function monitor() {
  Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
  // Avoid the test itself pinning an unreferenced decoded bitmap.
  const store = [];
  const create = window.createImageBitmap.bind(window);
  window.createImageBitmap = async (...args) => {
    const image = await create(...args);
    store.push(new WeakRef(image));
    return image;
  };
  window.bitmapSize = () =>
    store.reduce((sum, ref) => {
      const image = ref.deref();
      return image?.width ? sum + image.width * image.height * 4 : sum;
    }, 0);
  window.modelRequests = [];
  window.sectionRequests = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const path = new URL(entry.name).pathname;
      if (path.endsWith(".glb")) window.modelRequests.push(path);
      if (path.endsWith(".bin") && path.startsWith("/sections/")) window.sectionRequests.push(path);
    }
  }).observe({ type: "resource" });
}

function beginTrace() {
  const trace = (window.travelTrace = {
    last: 0, time: [], missing: 0, backstep: 0, stalled: 0, position: 1, movedAt: 0,
  });
  function sample(now) {
    const s = window.__heltron?.();
    if (s) {
      if (!s.ready) trace.missing++;
      if (s.p > trace.position + 0.00012) trace.backstep++;
      if (Math.abs(s.p - trace.position) > 0.00001) {
        trace.movedAt = now;
        trace.position = s.p;
      } else if (trace.movedAt && s.p > 0.001 && s.p < 0.999 && s.native < s.p - 0.0005) {
        trace.stalled = Math.max(trace.stalled, Math.round(now - trace.movedAt));
      }
    }
    if (trace.last) trace.time.push(now - trace.last);
    trace.last = now;
    trace.frame = requestAnimationFrame(sample);
  }
  trace.frame = requestAnimationFrame(sample);
}

function finishTrace() {
  const { frame, time, missing, backstep, stalled } = window.travelTrace;
  cancelAnimationFrame(frame);
  time.sort((a, b) => a - b);
  return {
    events: time.length, y: scrollY, missing, backstep, stalled,
    max: Math.round(time.at(-1)),
    over50: time.filter((t) => t > 50.1).length,
    p95: Math.round(time[Math.floor(time.length * 0.95)]),
  };
}

async function swipeUpstream(client, page, x) {
  for (let j = 0; j < expectedStops.length - 1; j++) {
    for (let k = 0; k <= 6; k++) {
      await client.send("Input.dispatchTouchEvent", {
        type: k === 0 ? "touchStart" : k === 6 ? "touchEnd" : "touchMove",
        touchPoints: k === 6 ? [] : [{ x, y: 86 + 10 * k, id: 1 }],
      });
      if (k < 6) await page.waitForTimeout(18);
    }
    if (j < expectedStops.length - 2) await page.waitForTimeout(260);
  }
  await page.waitForFunction(
    () => scrollY === 0 && !document.querySelector("[data-travelling]") && (window.__heltron?.()?.settled ?? true),
    null,
    { timeout: 8500 },
  );
}

async function snapshot(host, client, page) {
  if (frames) await page.waitForTimeout(1000);
  else {
    await page.waitForFunction(() => {
      const s = window.__heltron();
      return s.settled && s.ready && !s.pending.length && s.parked.length === 3;
    }, null, { timeout: 22000 });
  }
  await page.waitForTimeout(400);
  const { heap, ledger, pss } = await memory(host, client, page);
  const data = await page.evaluate(() => {
    const s = window.__heltron?.();
    return {
      bitmaps: window.bitmapSize(),
      models: window.modelRequests.length,
      sections: window.sectionRequests.length,
      cached: s?.sectionFilm?.cachedBytes,
      geometry: s?.geometry,
      textures: s?.textures,
      programs: s?.programs,
      parked: s?.parked,
      dpr: s?.dpr,
      quality: s?.quality,
      draws: s?.maxCalls,
      canvas: document.querySelectorAll(".n-mount canvas").length,
      videos: document.querySelectorAll("video").length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      y: scrollY,
    };
  });
  const { nodes, jsEventListeners } = await client.send("Memory.getDOMCounters");
  return {
    ...data, nodes, jsEventListeners, used: heap.usedSize, backing: heap.backingStorageSize, pss, gl: ledger.all,
  };
}

function validate() {
  const stable = ["models", "sections", "cached", "geometry", "textures", "programs", "gl", "bitmaps", "canvas"];
  for (const [i, q] of result.cycles.entries()) {
    assert.equal(q.movement.y, 0);
    assert.equal(q.movement.missing, 0);
    assert.ok(q.movement.events > 0);
    if (!frames) {
      // Four principal assemblies, plus the single section mesh and its
      // compressed film. This profile selects the small-device variant.
      assert.equal(q.exterior.models, 5);
      assert.equal(q.exterior.sections, 1);
      assert.ok(q.exterior.cached > 0 && q.exterior.cached < 1024 * 1024);
    }
    for (const phase of ["report", "exterior"]) {
      const at = q[phase];
      assert.equal(at.overflow, 0);
      assert.equal(at.canvas, frames ? 0 : 1);
      if (!frames) assert.ok(at.draws < 100);
      if (i < 2) continue;
      const previous = result.cycles[i - 2][phase];
      for (const key of stable) assert.equal(at[key], previous[key], phase + " " + key);
    }
  }
  assert.deepEqual(result.errors, []);
}

await mkdir("artifacts/return", { recursive: true });
const browser = await launch(args);
try {
  const host = await browser.newBrowserCDPSession();
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2.5,
  });
  const client = await page.context().newCDPSession(page);
  // Disable DevTools retention of response bodies for the duration of the run.
  await client.send("Network.disable");
  await page.addInitScript(ledger);
  await page.addInitScript(monitor);
  page.on("console", (event) => {
    if (event.type() === "error" || /GL_INVALID/.test(event.text())) result.errors.push(event.text());
  });
  page.on("pageerror", (e) => result.errors.push(e.message));
  await page.goto(base + "/experience?audit=1");
  await page.waitForSelector(frames ? "[data-failed=true]" : "[data-ready=true]");
  result.adapter = frames ? "Rendered frames" : await rendererName(page);
  for (let i = 0; i < 8; i++) {
    const landscape = i % 2 === 1;
    const width = landscape ? 844 : 390;
    const height = landscape ? 390 : 844;
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(420);
    const track = await readTrack(page);
    for (const at of expectedStops.slice(1)) {
      if (frames) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(at));
        await page.waitForTimeout(285);
      } else await goTo(page, at);
    }
    const report = await snapshot(host, client, page);
    await page.evaluate(beginTrace);
    await swipeUpstream(client, page, landscape ? 655 : 158);
    const movement = await page.evaluate(finishTrace);
    const exterior = await snapshot(host, client, page);
    const cycle = { i, width, height, report, movement, exterior };
    result.cycles.push(cycle);
    console.log(i, width, "end", movement.y, "models", exterior.models, "p95", movement.p95, "max", movement.max);
  }
  result.models = await page.evaluate(() => window.modelRequests);
  result.sections = await page.evaluate(() => window.sectionRequests);
  validate();
  if (!frames) {
    await page.waitForFunction(() => window.__heltron().sectionFilm.cachedBytes === 0, null, {
      timeout: 75000, polling: 500,
    });
    result.expired = await snapshot(host, client, page);
    assert.equal(result.expired.cached, 0);
    assert.equal(result.expired.gl, result.cycles.at(-1).exterior.gl);
    assert.deepEqual(result.errors, []);
    console.log("Released the temporary compressed section after leaving the studio.");
  }
} finally {
  await browser.close();
  await writeFile(file, JSON.stringify(result, null, 2) + "\n");
}
