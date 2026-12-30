// Run against next start. This samples actual painted HTML after native
// scroll events. It never calls the app's progress or composition functions.
import { base, launch, nvidia, rendererName, goTo, readTrack } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const hw = process.argv.includes("--hardware") || nvidia;
const lane = nvidia ? "nvidia" : hw ? "host" : "frames";
const dir = "artifacts/seamless/" + lane;
await mkdir(dir, { recursive: true });
const browser = await launch(hw ? ["--enable-gpu", "--use-angle=gl"] : ["--disable-webgl", "--disable-gpu"]);
const report = { lane, profiles: [], errors: [], directions: { forward: 0, reverse: 0 }, passed: false };
const save = () => writeFile(dir + "/visibility.json", JSON.stringify(report, null, 2) + "\n");
function observe() {
  const log = (window.testMarks = { firstPaint: 0, video: [], animation: {}, input: [], cls: 0, live: 0 });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      if (!entry.hadRecentInput) {
        log.cls += entry.value;
        if (entry.value > 0.0001)
          (log.shifts ??= []).push([
            scrollY,
            entry.value,
            ...(entry.sources ?? []).map((s) => [
              s.node?.className || s.node?.tagName,
              Math.round(s.previousRect.y),
              Math.round(s.currentRect.y),
              Math.round(s.previousRect.x),
              Math.round(s.currentRect.x),
            ]),
          ]);
      }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      if (entry.name === "first-contentful-paint") log.firstPaint = entry.startTime;
  }).observe({ type: "paint", buffered: true });
  document.addEventListener("animationstart", (e) => {
    if (e.target.closest(".n-opening"))
      log.animation[e.target.tagName + ":" + e.animationName] = Math.round(performance.now());
  });
  for (const name of ["pointermove", "pointerdown", "click", "wheel", "keydown", "scroll"])
    window.addEventListener(name, () => log.input.push(name), { once: true, passive: true });
  document.addEventListener(
    "playing",
    (e) => {
      const el = e.target;
      if (!el.closest?.(".n-arrival") || !el.requestVideoFrameCallback) return;
      function video(t, info) {
        if (log.video.length < 8) {
          log.video.push([Math.round(t), info.mediaTime]);
          el.requestVideoFrameCallback(video);
        }
      }
      el.requestVideoFrameCallback(video);
    },
    true,
  );
  new MutationObserver(() => {
    if (!log.live && document.querySelector('.nexus[data-ready="true"]')) log.live = performance.now();
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-ready"] });
}
async function sweep(descending) {
  const root = document.querySelector("#experience"),
    stage = root.querySelector(".n-stage");
  const max = root.offsetHeight - stage.offsetHeight;
  const positions = Array.from({ length: Math.floor(max / 60) + 1 }, (_, i) => i * 60);
  if (descending) positions.reverse();
  const row = {
    positions: 0,
    empty: [],
    outside: [],
    overflows: [],
    missing: [],
    minOpacity: 1,
    chapters: [],
    maxCalls: 0,
  };
  const tick = () => new Promise((resolve) => requestAnimationFrame(resolve));
  for (const y of positions) {
    window.scrollTo({ top: y, behavior: "instant" });
    await tick();
    await tick();
    const active = root.querySelectorAll(".n-beat.is-current");
    const sheet = active[0]?.querySelector(".n-sheet");
    const h = sheet?.querySelector('h1, h2:not([aria-hidden="true"] h2)');
    const bounds = h?.getBoundingClientRect(),
      art = root.querySelector(".n-art").getBoundingClientRect();
    const top = root.querySelector(".n-head").getBoundingClientRect().bottom;
    let alpha = 1;
    for (let e = h; e && e !== root; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.display === "none" || style.visibility !== "visible") alpha = 0;
      alpha *= Number(style.opacity);
    }
    const name = active[0]?.ariaLabel;
    if (row.chapters.at(-1) !== name) row.chapters.push(name);
    if (!h || !h.innerText.trim() || !bounds.height || !bounds.width || alpha < 0.72 || active.length !== 1)
      row.empty.push([y, name, h?.innerText, alpha]);
    if (
      bounds &&
      (bounds.top < top - 1 ||
        bounds.bottom > innerHeight + 1 ||
        (bounds.right > art.left + 1 &&
          bounds.top < art.bottom - 1 &&
          bounds.bottom > art.top + 1 &&
          bounds.left < art.right - 1))
    )
      row.outside.push([y, name, Math.round(bounds.top), Math.round(art.bottom)]);
    if (
      Math.abs(window.scrollY - y) > 1 ||
      root.scrollWidth > innerWidth ||
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
      row.overflows.push([y, scrollY]);
    if (!root.querySelector(".n-art canvas, .n-art img")) row.missing.push([y, name]);
    row.positions++;
    row.minOpacity = Math.min(row.minOpacity, alpha);
    row.maxCalls = Math.max(row.maxCalls, window.__heltron?.().maxCalls || 0);
  }
  return row;
}
async function transitions(page) {
  const track = await readTrack(page);
  await goTo(page, 0.17);
  const read = () =>
    page.evaluate(() => {
      const { native, p, target, frames } = window.__heltron();
      return {
        y: scrollY,
        native,
        pose: p,
        target,
        frames,
        copy: document.querySelector(".is-current h1,.is-current h2").innerText,
      };
    });
  const move = (p) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(p));
  const sample = async (p, landing) => {
    await move(p);
    await page.waitForTimeout(725);
    const s = await read();
    assert.equal(s.y, track.at(p));
    assert.ok(Math.abs(s.native - p) < 0.0001);
    assert.ok(Math.abs(s.target - landing) < 0.0001, "Unexpected landing " + JSON.stringify(s));
    return s;
  };
  const logs = [];
  for (const [p, landing] of [
    [0.117, 0.108],
    [0.123, 0.132],
    [0.171, 0.171],
    [0.339, 0.339],
    [0.413, 0.398],
    [0.428, 0.442],
    [0.499, 0.499],
    [0.599, 0.599],
    [0.808, 0.8055],
    [0.811, 0.8145],
    [0.888, 0.8845],
    [0.89, 0.8935],
    [0.903, 0.905],
    [0.92, 0.924],
  ])
    logs.push(await sample(p, landing));
  await goTo(page, 0.446);
  await move(0.427);
  await page.waitForTimeout(205);
  const inFlight = await read();
  assert.ok(inFlight.pose < 0.442);
  await move(0.415);
  await page.waitForTimeout(55);
  await move(0.424);
  await page.waitForTimeout(65);
  await move(0.448);
  await page.waitForTimeout(540);
  const stopped = await read();
  assert.equal(stopped.y, track.at(0.448));
  assert.ok(Math.abs(stopped.target - 0.448) < 0.0001);
  await page.mouse.wheel(0, 3);
  // A wheel gesture advances to the next complete shot, even when it
  // begins partway through Studio. Scrollbar placements above remain exact.
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 1, track.at(0.473));
  await page.waitForTimeout(300);
  const tiny = await read();
  assert.equal(tiny.y, track.at(0.473));
  assert.ok(Math.abs(tiny.target - tiny.native) < 0.000001);
  return { logs, inFlight, stopped, tiny };
}

// The visitor can cross a chapter boundary before the GPU probe returns.
// Keep both the existing CSS pose and native scrollbar on the first GL frame.
async function lateStart() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 768 } });
  page.on("pageerror", (e) => report.errors.push(["late start", e.message]));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(["late start", m.text()]);
  });
  let resume;
  const wait = new Promise((resolve) => (resume = resolve));
  await page.route("**/experience/graphics.js", async (route) => {
    await wait;
    await route.continue();
  });
  const probe = page.waitForRequest("**/experience/graphics.js");
  const read = () =>
    page.evaluate(() => {
      const s = window.__heltron?.();
      return {
        y: scrollY,
        native: s?.native,
        pose: s?.p,
        target: s?.target,
        offset: document.querySelector(".is-current .n-sheet").style.getPropertyValue("--approach"),
      };
    });
  try {
    await page.goto(base + "/experience?audit=1", { waitUntil: "domcontentloaded" });
    await probe;
    const track = await readTrack(page);
    const y = track.at(0.123);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForFunction(
      () =>
        document.querySelector("#experience").dataset.chapter === "1" &&
        document.querySelector(".is-current .n-sheet").style.getPropertyValue("--approach") === "0px",
    );
    const before = await read();
    assert.equal(before.y, y);
    assert.equal(before.pose, undefined);
    resume();
    await page.waitForFunction(() => window.__heltron?.().ready && window.__heltron().settled, null, {
      timeout: 60000,
    });
    const live = await read();
    await page.setViewportSize({ width: 1240, height: 768 });
    await page.waitForTimeout(550);
    const resized = await read();
    for (const sample of [live, resized]) {
      assert.equal(sample.y, y);
      assert.ok(Math.abs(sample.native - track.position(y)) < 0.00001);
      assert.ok(Math.abs(sample.pose - 0.132) < 0.0001 && sample.target === 0.132);
      assert.equal(sample.offset, "0px");
    }
    return { before, live, resized };
  } finally {
    resume();
    await page.close();
  }
}
try {
  for (const [width, height, mobile] of [
    [1912, 929, false],
    [390, 844, true],
    [320, 568, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });
    page.on("pageerror", (e) => report.errors.push([width, e.message.slice(0, 260)]));
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push([width, m.text().slice(0, 260)]);
    });
    page.setDefaultTimeout(60000);
    const info = { width, height };
    report.profiles.push(info);
    await page.addInitScript(observe);
    await page.goto(base + "/experience?audit=1", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () =>
        document.querySelector('.nexus[data-ready="true"],.nexus[data-failed="true"]') &&
        window.testMarks.video.length >= 2,
    );
    await page.waitForTimeout(380);
    info.load = await page.evaluate(() => ({
      ...window.testMarks,
      copy: document.querySelector("h1").innerText,
      scroll: scrollY,
      removed: document.querySelectorAll(
        ".n-controls,.n-quote,.n-dialog,.n-progress,.n-status,[data-sound],audio",
      ).length,
      quote: [...document.querySelectorAll(".n-talk,[data-planner-quote],.n-report .n-cta")].map(
        (a) => a.href,
      ),
      camera: window.__heltron?.().camera,
      glbs: performance
        .getEntriesByType("resource")
        .filter((e) => e.name.includes(".glb"))
        .map((e) => new URL(e.name).pathname),
    }));
    await save();
    assert.equal(info.load.removed, 0);
    assert.equal(info.load.scroll, 0);
    assert.equal(info.load.quote.length, 3);
    assert.equal(new Set(info.load.quote).size, 1);
    assert.ok(info.load.quote[0].includes("wa.me"));
    assert.deepEqual(info.load.input, []);
    assert.ok(info.load.video.at(-1)[1] > info.load.video[0][1]);
    assert.ok(Object.keys(info.load.animation).some((k) => k.startsWith("H1:")));
    if (hw) {
      info.gpu = await rendererName(page);
      assert.deepEqual(info.load.glbs, ["/models/dusk_home_stage.glb"]);
      const distance = Math.hypot(...info.load.camera.map((v, i) => v - [-3.86, 1.53, 11.75][i]));
      assert.ok(distance < 0.26, "Opening left its exterior camera mark");
    } else assert.equal(info.load.glbs.length, 0);
    await page.screenshot({ path: dir + "/" + width + "-dusk.png" });
    for (const key of ["forward", "reverse"]) {
      const row = (info[key] = await page.evaluate(sweep, key === "reverse"));
      report.directions[key] += row.positions;
      console.log(
        width,
        key,
        row.positions,
        "samples",
        "empty",
        row.empty.length,
        "outside",
        row.outside.length,
        "overflow",
        row.overflows.length,
        "missing",
        row.missing.length,
        "max calls",
        row.maxCalls,
      );
      if (
        row.chapters.length !== 7 ||
        row.empty.length ||
        row.outside.length ||
        row.overflows.length ||
        row.missing.length ||
        row.maxCalls >= 100
      )
        report.errors.push([width, key, "visibility/layout"]);
      await save();
    }
    if (hw && !mobile) info.transitions = await transitions(page);
    info.cls = await page.evaluate(() => window.testMarks.cls);
    info.shifts = await page.evaluate(() => window.testMarks.shifts);
    if (info.cls >= 0.05) report.errors.push([width, "CLS", info.cls]);
    await page.close();
  }
  if (hw) report.lateStart = await lateStart();
  assert.deepEqual(report.directions, { forward: 779, reverse: 779 });
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log(lane, "PASS");
} finally {
  await save();
  await browser.close();
}
