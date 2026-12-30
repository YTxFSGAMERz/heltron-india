import { base, goTo, launch, nvidia, rendererName, savedReplacement, readTrack } from "./browser.mjs";
import { targetPoint } from "./target.mjs";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
const touch = process.argv.includes("--touch");
const powerDemo = process.argv.includes("--switch");
const circuitDemo = process.argv.includes("--current");
const fullHD = process.argv.includes("--full-hd");
assert.ok(!fullHD || (!touch && !powerDemo && !circuitDemo), "The full tour has its own desktop input path");
const viewport = circuitDemo
  ? { width: 609, height: 509 }
  : powerDemo
    ? { width: 858, height: 601 }
    : touch
      ? { width: 390, height: 844 }
      : fullHD
        ? { width: 1920, height: 1080 }
        : { width: 1440, height: 900 };
// CDP screencasts can return CSS pixels even at an emulated higher DPR.
// The full tour uses the actual output size at 1:1 and checks the result.
const scale = circuitDemo ? 1.6 : powerDemo ? 1.4 : touch ? 2 : 1;
const software = process.argv.includes("--software");
assert.ok(!(software && nvidia));
const flags = software ? [] : ["--use-angle=gl", "--enable-gpu"];
if (nvidia) flags.push("--force-high-performance-gpu");
if (fullHD) flags.push("--disable-features=BatterySaverModeFollowsSystemPowerSaver");
const browser = await launch(flags);
const out =
  process.env.SHOWCASE_OUT ||
  (software
    ? "artifacts/seamless/swiftshader"
    : fullHD
      ? "artifacts/graphics/tour"
      : nvidia
        ? "artifacts/direct/nvidia"
        : "artifacts/direct");
const encoder = nvidia ? "h264_nvenc" : "libx264";
let renderer;
const dir = ".work/capture-" + Date.now();
const pending = [],
  frames = [],
  errors = [];
await mkdir(dir, { recursive: true });
await mkdir(out, { recursive: true });
try {
  const page = await browser.newPage({
    viewport,
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: scale,
    reducedMotion: powerDemo || circuitDemo ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(software ? 90000 : 16000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  if (powerDemo || circuitDemo) await page.addInitScript(savedReplacement);
  await page.goto(base + "/experience?audit=1" + (software ? "&software=webgl" : ""));
  await goTo(page, circuitDemo ? 0.178 : powerDemo ? 0.3 : 0);
  renderer = await rendererName(page);
  if (software) assert.match(renderer, /SwiftShader/i);
  console.log("Renderer", renderer, "video encoder", encoder);
  const cdp = await page.context().newCDPSession(page);
  const wait = (t) => page.waitForTimeout(t);
  const tick = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
  const settled = async () => {
    await tick();
    await tick();
    await page.waitForFunction(() => {
      const s = window.__heltron();
      return s.ready && s.settled && !s.pending.length;
    });
  };
  const state = () => page.evaluate(() => window.__heltron());
  // Chromium excludes the OS cursor from CDP screencasts. Mirror the actual
  // pointer into a pointer-transparent SVG on this private recording page.
  if (!touch)
    await page.evaluate(() => {
      const c = document.createElement("div");
      c.style.cssText =
        "position:fixed;top:0;left:0;pointer-events:none;z-index:999999;filter:drop-shadow(0 1px 2px #0009);transform:translate(-60px,-60px)";
      c.innerHTML =
        '<svg width="20" height="25" viewBox="0 0 20 25"><path d="M1 1L17 13H10L14 21L10 23L6 15L1 20Z" fill="white" stroke="#19202C" stroke-width="1.35" stroke-linejoin="round"/></svg>';
      document.body.appendChild(c);
      const cursor = (e, down) =>
        (c.style.transform =
          "translate(" + (e.clientX - 1) + "px," + (e.clientY - 1) + "px) scale(" + (down ? 0.83 : 1) + ")");
      document.addEventListener("pointermove", (e) => cursor(e, e.buttons), true);
      document.addEventListener("pointerup", (e) => cursor(e, false), true);
      document.addEventListener("pointerdown", (e) => cursor(e, true), true);
    });
  let x = 350,
    y = 465;
  if (!touch) await page.mouse.move(x, y);
  await settled();
  const drive = async (ms, fn) => {
    const start = performance.now();
    let u = 0;
    while (u < 1) {
      await tick();
      u = Math.min(1, (performance.now() - start) / ms);
      await fn(u * u * (3 - 2 * u));
    }
  };
  const move = async (X, Y, duration = 630) => {
    const a = x,
      b = y;
    await drive(duration, (t) => page.mouse.move(a + (X - a) * t, b + (Y - b) * t));
    x = X;
    y = Y;
  };
  const aim = async (id, ms = 650) => {
    const a = await targetPoint(page, id);
    await move(a.x, a.y, ms);
    const b = await targetPoint(page, id);
    await move(b.x, b.y, 170);
    const target = id.startsWith("part") ? Number(id.slice(4)) - 1 : id;
    await page.waitForFunction((n) => window.__heltron().hover === n, target, { timeout: 2500 });
  };
  const click = async (id, ms = 620, delay = 290) => {
    console.log("click", id, frames.length);
    await aim(id, ms);
    await wait(delay);
    const current = await targetPoint(page, id);
    await page.mouse.click((x = current.x), (y = current.y), { delay: 83 });
  };
  const roll = async (p, ms) => {
    const track = await readTrack(page);
    const distance = track.at(p) - (await page.evaluate(() => scrollY));
    let sum = 0;
    await drive(ms, async (u) => {
      const next = Math.round(u * distance);
      if (sum !== next) await page.mouse.wheel(0, next - sum);
      sum = next;
    });
    await wait(320);
  };
  const onFrame = ({ sessionId, data, metadata }) => {
    // A final JPEG can arrive while stopScreencast is in flight. Drain
    // its acknowledgement and disk write before closing the CDP session.
    pending.push(cdp.send("Page.screencastFrameAck", { sessionId }).catch((e) => errors.push(e.message)));
    const file = String(frames.length).padStart(5, "0") + ".jpg";
    frames.push({ file, t: metadata.timestamp });
    pending.push(writeFile(dir + "/" + file, Buffer.from(data, "base64")));
  };
  cdp.on("Page.screencastFrame", onFrame);
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 94,
    maxWidth: Math.ceil(viewport.width * scale),
    maxHeight: Math.ceil(viewport.height * scale),
    everyNthFrame: 1,
  });
  await wait(520);
  if (circuitDemo) {
    // Use the original pointer location and saved household. Leave the
    // actual quote link alone. The intercepted navigation is in current.mjs.
    const follow = async (id, label) => {
      await click(id, 540, 180);
      await page.waitForFunction(() => Math.abs(window.__heltron().native - 0.3) < 0.00015);
      await settled();
      assert.equal(await page.locator(".n-follow [aria-pressed=true]").innerText(), label);
      await wait(320);
    };
    const room = async () => {
      await page.evaluate(() => document.getElementById("builder").scrollIntoView({ behavior: "smooth" }));
      await page.waitForFunction(() => Math.abs(window.__heltron().native - 0.178) < 0.00015);
      await settled();
    };
    assert.equal(await page.locator("[data-watts]").textContent(), "228 W");
    assert.ok(await page.locator(".n-planner [data-planner-quote]").isVisible());
    await move(349, 93);
    await roll(0.261, 3200);
    await follow("wifi-router", "Wi-Fi router");
    await roll(0.328, 2200);
    await room();
    await follow("ceiling-led-2", "LED lights");
    await roll(0.337, 2300);
    await room();
    await follow("laptop", "Laptop");
    await roll(0.322, 3000);
    await roll(0.389, 4400);
    await settled();
    await move(530, 350, 470);
    for (const [p, name, ms] of [
      [0.446, "Studio", 2200],
      [0.473, "X-ray", 850],
      [0.502, "Cutaway", 1150],
      [0.534, "Thermal", 1450],
    ]) {
      await roll(p, ms);
      await settled();
      assert.equal((await state()).optical, name);
    }
    await wait(630);
    assert.equal(await page.locator("[data-watts]").textContent(), "228 W");
  } else if (powerDemo) {
    // Reproduce the marked switch in the browser comment. This recording
    // starts on backup with OS animations off and no website preference.
    const root = page.locator(".nexus");
    assert.equal(await root.getAttribute("data-reduced"), "false");
    assert.equal(await root.getAttribute("data-supply"), "battery");
    assert.equal(await page.locator("[data-watts]").textContent(), "228 W");
    await move(510, 322, 480);
    await roll(0.393, 2400);
    await settled();
    await move(698, 174, 760);
    await page.waitForFunction(() => window.__heltron().hover === "inverter");
    await wait(380);
    await page.mouse.click(x, y, { delay: 95 });
    await page.waitForSelector('.nexus[data-supply="off"]');
    await move(768, 240, 480);
    await wait(1170);
    assert.equal((await state()).power, 0);
    await move(698, 174, 490);
    await page.mouse.click(x, y, { delay: 90 });
    await page.waitForSelector('.nexus[data-supply="battery"]');
    await move(576, 390, 790);
    await settled();
    assert.equal((await state()).power, 1);
    await page.mouse.wheel(0, 120);
    await wait(730);
    await roll(0.495, 2350);
    await move(723, 212, 740);
    await settled();
    assert.equal((await state()).active, 3);
  } else if (touch) {
    const tap = async (id) => {
      const pt = await targetPoint(page, id);
      console.log("tap", id, frames.length);
      await page.touchscreen.tap(pt.x, pt.y);
    };
    const stopAt = async (chapter) => {
      await page.waitForFunction((n) => window.__heltron().active === n, chapter);
      await settled();
      await wait(600);
    };
    const press = async (name) => {
      await page.getByRole("button", { name, exact: true }).tap();
    };
    // Native gestures on the product. A horizontal swipe should change
    // the viewing angle, a vertical swipe should leave the close-up.
    const swipe = async (dx, dy, duration) => {
      const point = async (type, f) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x: 170 + dx * f, y: 214 + dy * f }],
        });
      await point("touchStart", 0);
      await drive(duration, (t) => point("touchMove", t));
      await wait(120);
      await point("touchEnd", 1);
    };
    await wait(480);
    await tap("door");
    await stopAt(1);
    await tap("laptop");
    await stopAt(2);
    await page.waitForFunction(() => document.querySelector("[data-watts]").textContent.includes("273"));
    await wait(1000);
    await page.getByRole("link", { name: "02 Home" }).tap();
    await stopAt(1);
    await page.locator('[data-device="laptop"] > button').tap();
    await page.waitForFunction(() => document.querySelector("[data-watts]").textContent.includes("208"));
    await wait(700);
    await press("View inverter");
    await page.waitForFunction(() => !!window.__heltron().targets.inverter);
    await settled();
    await wait(550);
    await tap("inverter");
    await page.waitForSelector('.nexus[data-supply="off"]');
    await wait(950);
    await tap("inverter");
    await page.waitForSelector('.nexus[data-supply="mains"]');
    await settled();
    await press("Simulate power cut");
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
    await wait(950);
    await press("Show room");
    await page.waitForFunction(() => !!window.__heltron().targets["smart-tv"]);
    await settled();
    await wait(600);
    await tap("smart-tv");
    await stopAt(2);
    await press("Trace to battery");
    await page.waitForFunction(() => !!window.__heltron().targets.battery);
    await settled();
    await wait(660);
    await tap("battery");
    await stopAt(3);
    await press("X-ray");
    await wait(1300);
    await press("Studio");
    await wait(530);
    await page.getByRole("link", { name: "Explore all seven layers" }).tap();
    await stopAt(4);
    await tap("part5");
    await page.waitForFunction(() => window.__heltron().selection === 4);
    await settled();
    await wait(470);
    const detail = await state();
    await swipe(127, 0, 960);
    await settled();
    const rotated = await state();
    assert.equal(rotated.selection, 4);
    assert.equal(rotated.native, detail.native);
    assert.notDeepEqual(rotated.camera, detail.camera);
    await wait(600);
    await swipe(0, 68, 420);
    await page.waitForFunction(() => window.__heltron().selection === null);
    await settled();
    assert.ok((await state()).native < detail.native);
    await wait(820);
    await tap("part1");
    await page.waitForFunction(() => window.__heltron().selection === 0);
    await settled();
    const back = await state();
    await wait(675);
    await swipe(0, -68, 420);
    await page.waitForFunction(() => window.__heltron().selection === null);
    await settled();
    assert.ok((await state()).native > back.native);
    await wait(880);
  } else {
    await click("door", 1150);
    await page.waitForFunction(() => window.__heltron().active === 1);
    await settled();
    await wait(600);
    await click("laptop", 650);
    await wait(400);
    const watts = () =>
      page
        .locator("[data-watts]")
        .first()
        .textContent()
        .then((s) => parseInt(s, 10));
    assert.equal(await watts(), 273);
    await page.waitForFunction(() => Math.abs(window.__heltron().native - 0.3) < 0.00015);
    await settled();
    await move(fullHD ? 1005 : 755, fullHD ? 540 : 450, 570);
    await roll(0.32, 1800);
    await roll(0.389, 3400);
    await click("inverter", 540);
    await page.waitForSelector('.nexus[data-supply="off"]');
    await wait(940);
    await click("inverter", 340);
    await page.waitForSelector('.nexus[data-supply="mains"]');
    await settled();
    const demo = await page.locator("[data-simulate]").boundingBox();
    await move(demo.x + demo.width / 2, demo.y + demo.height / 2, 750);
    await page.mouse.click(x, y, { delay: 67 });
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
    await wait(560);
    await click("battery", 640);
    await page.waitForFunction(() => window.__heltron().active === 3);
    await wait(400);
    await move(fullHD ? 735 : 535, 220, 950);
    await move(fullHD ? 1710 : 1325, 581, 1160);
    await roll(0.546, 4150);
    await roll(0.663, 2100);
    await settled();
    await aim("part3", 580);
    await wait(350);
    await click("part5", 670, 400);
    await page.waitForFunction(() => window.__heltron().selection === 4);
    await wait(820);
    await page.mouse.down();
    await move(fullHD ? 1180 : 885, fullHD ? 563 : 469, 915);
    await page.mouse.up();
    await wait(470);
    await page.mouse.wheel(0, -12);
    await page.waitForFunction(() => window.__heltron().selection === null);
    await settled();
    await click("part1", 800, 300);
    await page.waitForFunction(() => window.__heltron().selection === 0);
    await wait(1130);
    await page.mouse.wheel(0, 28);
    await page.waitForFunction(() => window.__heltron().selection === null);
    await move(fullHD ? 1715 : 1285, 568, 630);
    await wait(745);
  }
  if (!powerDemo && !circuitDemo) assert.ok((await state()).layers.every((a) => a === 1));
  if (fullHD) {
    const activate = async (selector) => {
      const button = page.locator(selector);
      await button.waitFor({ state: "visible" });
      const rect = await button.boundingBox();
      assert.ok(rect);
      await move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, 720);
      await wait(180);
      await page.mouse.click(x, y, { delay: 76 });
    };
    await roll(0.746, 2400);
    await settled();
    await wait(500);
    await roll(0.79, 1900);
    await wait(520);
    await roll(0.833, 1800);
    await settled();
    await click("lens", 760);
    await page.waitForFunction(() => window.__heltron().eye === 1);
    await activate("[data-cover]");
    await page.waitForFunction(() => window.__heltron().cover > 0.95);
    await wait(1180);
    await roll(0.8795, 2400);
    await settled();
    await wait(650);
    await activate("[data-board]");
    await page.waitForFunction(() => window.__heltron().board);
    await wait(1550);
    await roll(0.95, 2900);
    await settled();
    await wait(1650);
    await activate('a.n-small[href="#builder"]');
    await page.waitForFunction(() => window.__heltron().active === 1);
    await settled();
    assert.equal(await page.locator(".nexus").getAttribute("data-supply"), "battery");
    assert.equal(await page.locator("[data-watts]").first().textContent(), "273 W");
    await move(1100, 480, 840);
    await wait(1300);
  }
  await cdp.send("Page.stopScreencast");
  cdp.off("Page.screencastFrame", onFrame);
  await Promise.all(pending);
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);

// Detect accidental canvas clears, including those between the resting
// screenshots. Inspect a crop inside the exposed stage across all chapters.
// Clear frames show only the smooth background and any recorded pointer.
async function inspectFrame({ file }) {
  const [width, height, x0, x1, y0, y1] = circuitDemo
    ? [244, 204, 139, 241, 20, 181]
    : powerDemo
      ? [257, 180, 130, 253, 17, 162]
      : touch
        ? [195, 422, 5, 190, 42, 168]
        : [288, 180, 117, 284, 18, 161];
  const pixels = await sharp(dir + "/" + file)
    .resize(width, height)
    .greyscale()
    .raw()
    .toBuffer();
  let gradient = 0,
    lit = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const p = y * width + x;
      gradient += Math.abs(pixels[p] - pixels[p - 1]) + Math.abs(pixels[p] - pixels[p - width]);
      lit += Number(pixels[p] > 78);
    }
  return { file, contrast: gradient / ((y1 - y0) * (x1 - x0)), lit };
}
// JPEGs can finish encoding out of order. Replay them in the compositor's
// presentation order and keep the clock from each original frame.
frames.sort((a, b) => a.t - b.t);
const stats = [];
for (let i = 0; i < frames.length; i += 8) {
  stats.push(...(await Promise.all(frames.slice(i, i + 8).map(inspectFrame))));
}
const flat = stats.filter((f) => f.contrast < 0.8 && f.lit < 50);
assert.ok(frames.length > 100);
const { width, height } = await sharp(dir + "/" + frames[0].file).metadata();
if (fullHD) assert.deepEqual([width, height], [1920, 1080]);
const capture = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  renderer,
  encoder,
  width,
  height,
  frames: stats.length,
  seconds: frames.at(-1).t - frames[0].t,
  minContrast: Math.min(...stats.map((f) => f.contrast)),
  minLit: Math.min(...stats.map((f) => f.lit)),
  flat,
  errors,
  source: fullHD
    ? "Seven chapters at 1920 × 1080. Real browser events and compositor timestamps, with an input cursor added in the recording only. Video cadence is independent of performance measurements."
    : circuitDemo
      ? "Chromium at 609 × 509. Native wheel, physical picks and scroll inspection with a recording-only pointer."
      : powerDemo
        ? "Chromium at 858 × 601 with reduced OS motion, saved 228 W load and a recording-only pointer."
        : touch
          ? "Chromium mobile viewport, native touch input and compositor timestamps."
          : "Chromium CDP screencast with recording-only cursor and elapsed time from frame timestamps.",
};

console.log("captured", dir, capture);
await writeFile(
  out +
    (circuitDemo
      ? "/capture-current.json"
      : powerDemo
        ? "/capture-switch.json"
        : touch
          ? "/capture-touch.json"
          : "/capture.json"),
  JSON.stringify(capture, null, 2) + "\n",
);
assert.deepEqual(flat, []);
const entry = (file) => "file '" + file + "'\noption framerate 1000\n";
const list =
  frames
    .map(
      ({ file, t }, i) =>
        entry(file) + "duration " + (frames[i + 1] ? Math.max(0.001, frames[i + 1].t - t) : 0.65).toFixed(5),
    )
    .join("\n") +
  "\n" +
  entry(frames.at(-1).file);
await writeFile(dir + "/list.txt", list);
const movie =
  out +
  (circuitDemo ? "/current.mp4" : powerDemo ? "/switch.mp4" : touch ? "/touch.mp4" : "/playthrough.mp4");
execFileSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    dir + "/list.txt",
    "-vf",
    "fps=" + (fullHD ? 60 : 30) + ",pad=ceil(iw/2)*2:ceil(ih/2)*2,format=yuv420p",
    "-c:v",
    encoder,
    ...(nvidia
      ? ["-preset", "p5", "-tune", "hq", "-rc", "vbr", "-b:v", "0", "-cq", "17"]
      : ["-preset", "fast", "-threads", "5", "-crf", "17"]),
    "-movflags",
    "+faststart",
    movie,
  ],
  { stdio: "inherit" },
);
console.log("PASS", movie);
