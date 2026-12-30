// End-to-end check of *input* rather than scrollTo screenshots. A tiny
// physical wheel gesture has to move both the document and the scene.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { base, expectedStops as points, launch, nvidia, readTrack, rendererName } from "./browser.mjs";

const args = new Set(process.argv.slice(2));
const hardware = nvidia || args.has("--hardware");
const low = args.has("--throttle");
const mobile = args.has("--mobile");
const reduced = args.has("--reduce");
const instant = args.has("--instant");
const profile = [
  nvidia ? "nvidia" : hardware ? "radeon" : "frames",
  mobile ? "phone" : "desktop",
  reduced ? "reduced" : "",
  instant ? "instant" : "",
  low ? "throttle" : "",
]
  .filter(Boolean)
  .join("-");
const dir = "artifacts/checkpoints/" + profile;
await mkdir(dir, { recursive: true });
const browser = await launch([
  ...(hardware ? ["--enable-gpu", "--use-angle=gl"] : ["--disable-webgl", "--disable-gpu"]),
  ...(instant ? ["--disable-smooth-scrolling"] : []),
]);
const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const page = await browser.newPage({
  viewport,
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
  reducedMotion: reduced ? "reduce" : "no-preference",
});
const evidence = { profile, viewport, steps: [], checks: [], issues: [], errors: [] };
const verify = (pass, what, detail = null) => {
  if (!pass) {
    console.log("FAIL", what, JSON.stringify(detail)?.slice(0, 320));
    evidence.issues.push({ what, detail });
  }
};
const chapters = [0, 0, 1, 2, 2, 2, 3, 3, 3, 3, 4, 5, 5, 5, 5, 6];
const names = [
  "garden",
  "door",
  "room",
  "fan",
  "wire",
  "pedestal",
  "studio",
  "xray",
  "cutaway",
  "thermal",
  "lab",
  "heritage",
  "tubular",
  "smf",
  "lithium",
  "report",
];
const modes = { 7: "X-ray", 8: "Cutaway", 9: "Thermal" };
const capture = [];
const stats = () => {
  const root = document.getElementById("experience");
  const p = window.__heltron?.();
  const el = document.querySelector('.is-current h1,.is-current h2:not([aria-hidden="true"] h2)');
  const video = document.querySelector(".n-shot-film video") || document.querySelector(".n-art video");
  const plate = document.querySelector(".n-shot-film");
  return {
    y: scrollY,
    mode: root.dataset.mode,
    chapter: Number(root.dataset.chapter),
    travelling: root.dataset.travelling,
    heading: el?.innerText,
    frames: p?.frames,
    p: p?.p,
    settled: p?.settled,
    draws: p?.drawCalls,
    supply: p?.power,
    camera: p?.camera,
    zoom: p?.lens,
    dolly: p?.glide,
    fan: p?.fan,
    slice: p?.slice,
    selection: p?.selection,
    film: plate?.dataset.take,
    time: video?.currentTime,
    playing: video && !video.paused,
    videoReady: video?.readyState,
    thumb: document.querySelector(".n-poster")?.dataset.poster,
    modeApplied: p?.appliedOptical,
    rendered: root.dataset.failed === "true",
    hidden: document.hidden,
    scrollWidth: document.documentElement.scrollWidth,
    width: innerWidth,
    framesShowing: !!video?.hasAttribute("data-show"),
  };
};
const read = () => page.evaluate(stats);
const wait = (ms) => page.waitForTimeout(ms);
let cdp;
const swipe = async (distance, dx = 0) => {
  const box = await page.locator(".n-art").boundingBox();
  const x = box.x + box.width * 0.52,
    y = box.y + box.height * 0.54;
  for (let i = 0; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : i === 8 ? "touchEnd" : "touchMove",
      touchPoints: i === 8 ? [] : [{ id: 9, x: x + (dx * i) / 7, y: y - (distance * i) / 7 }],
    });
    await wait(24);
  }
};
const gesture = (sign) => (mobile ? swipe(sign * 28) : page.mouse.wheel(0, sign));
const start = () =>
  page.evaluate(() => {
    window.sampleMotion = [];
    const frame = () => {
      const a = document.querySelector(".n-beat.is-current .n-sheet");
      const title = a?.querySelector('h1,h2:not([aria-hidden="true"] h2)');
      const bounds = title?.getBoundingClientRect();
      const s = window.__heltron?.();
      window.sampleMotion.push({
        y: scrollY,
        t: performance.now(),
        p: s?.p,
        ready: s?.ready,
        calls: s?.drawCalls,
        mode: s?.appliedOptical,
        depth: s?.slice,
        spread: s?.spread,
        visible: !!(
          bounds &&
          bounds.width > 5 &&
          bounds.top >= -1 &&
          bounds.bottom <= innerHeight + 1 &&
          Number(getComputedStyle(a).opacity) > 0.72
        ),
        video: document.querySelector(".n-shot-film")?.dataset.take,
      });
      window.nextMotion = requestAnimationFrame(frame);
    };
    frame();
  });
const readFrames = () =>
  page.evaluate(() => {
    cancelAnimationFrame(window.nextMotion);
    return window.sampleMotion;
  });
let track;
const landed = async (index, deadline = 8000) => {
  const y = track.at(points[index]);
  try {
    await page.waitForFunction(
      ({ y, chapter, hardware }) => {
        const e = document.getElementById("experience");
        if (Math.abs(scrollY - y) > 1.01 || Number(e.dataset.chapter) !== chapter || e.dataset.travelling)
          return false;
        if (!hardware) return true;
        const s = window.__heltron();
        return s.ready && s.settled && s.active === chapter;
      },
      { y, chapter: chapters[index], hardware },
      { timeout: deadline, polling: 60 },
    );
    return true;
  } catch {
    return false;
  }
};
const face = async (i) => {
  const snap = await page.screenshot({
    path: dir + "/" + String(i).padStart(2, "0") + "-" + names[i] + ".jpg",
    type: "jpeg",
    quality: 90,
    scale: "css",
    timeout: 30000,
  });
  const width = mobile ? 244 : 504,
    height = Math.round((viewport.height * width) / viewport.width);
  capture.push({
    input: await sharp(snap).resize(width, height).jpeg({ quality: 88 }).toBuffer(),
    left: (i % 4) * width,
    top: Math.floor(i / 4) * height,
  });
};
async function step(i, d) {
  await start();
  if (d) await gesture(d);
  const reached = await landed(i);
  const trace = await readFrames();
  const target = track.at(points[i]);
  const s = await read();
  const step = {
    name: names[i],
    direction: d,
    y: s.y,
    target,
    p: s.p,
    heading: s.heading,
    shot: s.film,
    draws: s.draws,
    mode: s.mode,
    elapsed: Math.round((trace.at(-1)?.t ?? 0) - (trace[0]?.t ?? 0)),
    nativeSteps: new Set(trace.map((x) => x.y)).size,
    poses: new Set(trace.map((x) => x.p)).size,
    blank: trace.filter((x) => !x.visible).length,
    unavailable: trace.filter((x) => x.ready === false).length,
    peak: Math.max(0, ...trace.map((x) => x.calls || 0)),
    movies: [...new Set(trace.map((x) => x.video).filter(Boolean))],
  };
  evidence.steps.push(step);
  const name = (d < 0 ? "back " : "forward ") + names[i];
  verify(reached, name + " landing", { target, s });
  verify(Math.abs(s.y - target) < 1.01 && s.chapter === chapters[i], name + " location", s);
  verify(!step.blank, name + " readable heading", trace.filter((t) => !t.visible).slice(0, 3));
  verify(s.mode === (modes[i] ?? "Studio"), name + " optical state", s);
  verify(s.width === s.scrollWidth, name + " no page overflow", s);
  verify(step.peak < 100, name + " draw budget", step.peak);
  if (d && hardware && !reduced) verify(step.poses > 6, name + " real intermediate camera positions", step);
  if (i === 10 && d === 1 && hardware && !reduced) {
    verify(
      trace.some((t) => t.spread > 0.12 && t.spread < 0.88),
      name + " animated separation",
    );
  }
  if (!reached) throw Error("Did not reach " + name + " after one input");
  await wait(hardware ? 180 : 310);
  const a = await read();
  if (d >= 0) await face(i);
  await wait(d >= 0 ? 690 : 180);
  const b = await read();
  step.holdMotion = hardware
    ? {
        travel: Math.hypot(...a.camera.map((x, j) => x - b.camera[j])),
        zoom: Math.abs(a.zoom - b.zoom),
        frames: b.frames - a.frames,
        rotor: Math.abs(a.fan - b.fan),
      }
    : {
        shot: b.film,
        ready: b.videoReady,
        playing: b.playing,
        position: b.time,
        delta: Math.abs(b.time - a.time),
      };
  verify(Math.abs(b.y - target) < 1.01, name + " never auto-advances", b);
  if (d >= 0) {
    if (hardware && !reduced)
      verify(
        step.holdMotion.frames >= 3 && (step.holdMotion.travel > 0.00005 || step.holdMotion.zoom > 0.00001),
        name + " moving hold",
        step,
      );
    if (!hardware && i === 8 && !reduced)
      verify(
        await page
          .locator(".n-section-still [data-inspecting] > span")
          .evaluate((el) => el.getAnimations().some((animation) => animation.playState === "running")),
        "Cutaway reflection active",
      );
    if (!hardware && i !== 8)
      verify(
        b.videoReady >= 2 && b.playing && (i === 0 || b.framesShowing) && step.holdMotion.delta > 0.01,
        name + " animated rendering",
        b,
      );
  }
  console.log(profile, name, step.y, step.elapsed, step.poses, step.peak, JSON.stringify(step.holdMotion));
}
page.on("console", (m) => {
  if (m.type() === "error") evidence.errors.push(m.text().slice(0, 300));
});
page.on("pageerror", (e) => evidence.errors.push(e.message.slice(0, 300)));
page.on("response", (e) => {
  if (e.status() >= 400) evidence.errors.push(String(e.status()) + " " + e.url());
});
try {
  await page.addInitScript(() => {
    window.shift = 0;
    window.blockedInput = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    for (const k of ["wheel", "touchstart", "touchmove", "touchend"])
      window.addEventListener(
        k,
        (e) => {
          queueMicrotask(() => {
            if (e.defaultPrevented) window.blockedInput++;
          });
        },
        { passive: true },
      );
  });
  cdp = await page.context().newCDPSession(page);
  if (low) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(base + "/experience?audit=1");
  await page.waitForFunction(
    () => {
      const r = document.getElementById("experience");
      return r?.dataset.ready === "true" || r?.dataset.failed === "true";
    },
    null,
    { timeout: 90000 },
  );
  await page.evaluate(() => document.fonts.ready);
  if (hardware) evidence.gpu = await rendererName(page);
  track = await readTrack(page);
  await wait(350);
  await step(0, 0);
  for (let i = 1; i < points.length; i++) await step(i, 1);
  for (let i = points.length - 2; i >= 0; i--) await step(i, -1);
  if (mobile && !hardware) {
    // Enter the section while a finger is still touching the X-ray image.
    // React removes that image before touchend, so a window-only listener
    // used to leave the page stranded at the first millimetre of the cut.
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), track.at(0.487) - 10);
    await page.waitForSelector(".n-frame img");
    await page.evaluate(() => {
      const original = document.querySelector(".n-frame img");
      original.addEventListener("touchend", () => { window.endedOnRemovedImage = !original.isConnected; },
        { once: true, passive: true });
    });
    await swipe(100);
    verify(await landed(8), "complete a swipe from X-ray into Cutaway", await read());
    verify(await page.evaluate(() => window.endedOnRemovedImage), "poster changed during swipe");
    evidence.checks.push("touch release on a replaced poster");
  }
  if (!mobile) {
    // A rapid burst shouldn't consume adjacent stops. Reversing the
    // wheel before a ride finishes has to take priority over the old goal.
    for (let j = 0; j < 5; j++) await page.mouse.wheel(0, 2);
    verify(await landed(1), "wheel burst", await read());
    // With instant OS scrolling the first shot lands before the trackpad's
    // tail has expired. Begin a distinct gesture before testing reversal.
    await wait(300);
    await page.mouse.wheel(0, 120);
    await wait(205);
    await page.mouse.wheel(0, -1);
    verify(await landed(1), "rapid reverse", await read());
    // Even a whole trackpad burst that covers more than one of the
    // closely spaced optics must finish on the adjacent mode.
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(0.446));
    verify(await landed(6), "studio start", await read());
    await wait(300);
    for (let j = 0; j < 7; j++) await page.mouse.wheel(0, 120);
    verify(await landed(7), "one stop for a long gesture", await read());
    await page.keyboard.press("Home");
    verify(await landed(0), "keyboard Home", await read());
    // Chrome reports the last pixel before it emits scrollend. A key
    // pressed in that final compositor frame is still part of the old run.
    await wait(160);
    await page.keyboard.press("PageDown");
    await wait(820);
    const pd = await read();
    verify(pd.y > 0 && pd.y < track.at(0.08) - 5, "PageDown remains native", pd);
    await page.keyboard.press("End");
    verify(await landed(15), "keyboard End", await read());
    await wait(160);
    await page.keyboard.press("Home");
    verify(await landed(0), "keyboard return", await read());
    evidence.checks.push("wheel burst", "long gesture", "reverse interruption", "PageDown", "End", "Home");
  }
  Object.assign(evidence, await page.evaluate(() => ({ cls: window.shift, blocked: window.blockedInput })));
  verify(evidence.cls < 0.05, "CLS", evidence.cls);
  verify(evidence.blocked === 0, "no cancelled input", evidence.blocked);
  verify(evidence.errors.length === 0, "no browser errors", evidence.errors);
  assert.deepEqual(evidence.issues, []);
  evidence.passed = true;
} finally {
  await browser.close();
  await writeFile(dir + "/report.json", JSON.stringify(evidence, null, 2) + "\n");
  if (capture.length) {
    const width = mobile ? 244 : 504,
      height = Math.round((viewport.height * width) / viewport.width);
    await sharp({ create: { width: 4 * width, height: 4 * height, channels: 3, background: "#080b10" } })
      .composite(capture)
      .jpeg({ quality: 91 })
      .toFile(dir + "/contact.jpg");
  }
}
