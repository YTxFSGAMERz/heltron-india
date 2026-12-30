// Real browser playback. Frame timestamps retain the pauses between inputs.
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, writeFile, mkdtempDisposable } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import sharp from "sharp";
import { base, expectedStops as positions, goTo, launch, rendererName, readTrack } from "./browser.mjs";

const mobile = process.argv.includes("--mobile");
const lite = process.argv.includes("--frames");
const returning = process.argv.includes("--reverse");
const slug = (returning ? "return" : "one-scroll") + (mobile ? "-phone" : "") + (lite ? "-frames" : "");
const out = returning ? "artifacts/return" : "artifacts/checkpoints";
await mkdir(out, { recursive: true });
await mkdir(".work/stops", { recursive: true });
const temporary = await mkdtempDisposable(".work/stops/" + slug + "-");
const dir = temporary.path;
const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 };
const browser = await launch(
  lite ? ["--disable-webgl", "--disable-gpu"] : ["--enable-gpu", "--use-angle=gl"],
);
const page = await browser.newPage({ viewport, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile });
const cdp = await page.context().newCDPSession(page);
const frames = [],
  writes = [],
  markers = [],
  holds = [],
  errors = [];
const wait = (ms) => page.waitForTimeout(ms);
const input = async (sign) => {
  if (!mobile) return page.mouse.wheel(0, sign);
  for (let i = 0; i <= 7; i++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : i === 7 ? "touchEnd" : "touchMove",
      touchPoints: i === 7 ? [] : [{ id: 1, x: 178, y: 216 - i * 5 * sign }],
    });
    await wait(25);
  }
};
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text());
});
function receiveFrame({ data, metadata, sessionId }) {
  const path = String(frames.length).padStart(5, "0") + ".jpg";
  frames.push({ path, t: metadata.timestamp });
  writes.push(
    cdp.send("Page.screencastFrameAck", { sessionId }),
    writeFile(dir + "/" + path, Buffer.from(data, "base64")),
  );
}
cdp.on("Page.screencastFrame", receiveFrame);
let renderer;
try {
  await page.goto(base + "/experience?audit=1");
  await page.waitForFunction(() => {
    const el = document.querySelector("#experience");
    return el.dataset.ready === "true" || el.dataset.failed === "true";
  });
  renderer = lite ? "Frame view" : await rendererName(page);
  const track = await readTrack(page);
  if (!mobile) await page.mouse.move(870, 344);
  if (returning) {
    // Begin on a fully visited report after the idle timer has fired.
    // Record actual upward gestures, with the browser's original timing.
    for (const at of [0, 0.178, 0.393, 0.446, 0.503, 0.664, 0.8333, 0.8795, 1]) {
      if (lite) await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(at));
      else await goTo(page, at);
    }
    await wait(13000);
  }
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
  await wait(1450);
  // Use the last received frame of each hold. Sampling a movie at fixed
  // intervals can catch a transition or miss an entire stop on a slower GPU.
  if (returning) holds.push(frames.at(-1));
  const path = returning
    ? [...positions.keys()].slice(0, -1).reverse()
    : [...positions.keys()].slice(1).concat(14, 13);
  for (const i of path) {
    const dir = returning || i <= markers.length ? -1 : 1;
    await input(dir);
    await page.waitForFunction(
      ([to, lite]) => {
        if (Math.abs(scrollY - to) > 1 || document.querySelector("#experience").dataset.travelling)
          return false;
        if (lite) return true;
        const s = window.__heltron?.();
        return s?.ready && s.settled && !s.pending.length;
      },
      [track.at(positions[i]), lite],
      { timeout: 12500 },
    );
    const details = await page.evaluate(() => {
      const s = window.__heltron?.();
      return {
        y: scrollY,
        p: s?.p,
        hover: s?.hover,
        chapter: s?.active,
        draws: s?.drawCalls,
        dolly: s?.glide,
      };
    });
    console.log(i, frames.length, JSON.stringify(details));
    markers.push({ index: i, dir, ...details, frame: frames.length });
    await wait(lite ? 1450 : returning ? 320 : 850);
    if (returning) holds.push(frames.at(-1));
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - track.at(positions[i])) <= 1);
  }
  await cdp.send("Page.stopScreencast");
  // Chrome can deliver a last frame after acknowledging stop. Freeze the
  // capture list before draining outstanding acknowledgements and writes.
  cdp.off("Page.screencastFrame", receiveFrame);
  await Promise.all(writes);
  assert.deepEqual(errors, []);
} finally {
  cdp.off("Page.screencastFrame", receiveFrame);
  await Promise.allSettled(writes);
  await browser.close();
}
assert.ok(frames.length > 100);
if (returning) {
  assert.equal(holds.length, positions.length);
  assert.equal(new Set(holds).size, positions.length, "A return checkpoint had no new frame");
  const width = mobile ? 260 : 480;
  const height = Math.round(width * viewport.height / viewport.width);
  const gap = 3;
  const tiles = [];
  const stops = resolve(out, "stops");
  await mkdir(stops, { recursive: true });
  for (const [index, frame] of holds.entries()) {
    assert.ok(frame);
    // Keep native-resolution review stills separate from the small contact
    // sheet. They stay under artifacts and are never sent to site visitors.
    const source = resolve(dir, frame.path);
    await copyFile(source, resolve(stops, slug + "-" + index + ".jpg"));
    const input = await sharp(source).resize(width, height).png().toBuffer();
    tiles.push({ input, left: (index % 4) * (width + gap), top: Math.floor(index / 4) * (height + gap) });
  }
  await sharp({
    create: { width: width * 4 + gap * 3, height: height * 4 + gap * 3, channels: 3, background: "#2b3038" },
  }).composite(tiles).jpeg({ quality: 92 }).toFile(resolve(out, slug + "-journey.jpg"));
}
frames.sort((a, b) => a.t - b.t);
const entry = (f) => "file '" + f.path + "'\noption framerate 1000\n";
const manifest =
  frames
    .map(
      (f, i) =>
        entry(f) + "duration " + Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.35) - f.t).toFixed(5) + "\n",
    )
    .join("") + entry(frames.at(-1));
await writeFile(dir + "/clip.ffconcat", manifest);
const seconds = frames.at(-1).t - frames[0].t;
await writeFile(
  out + "/" + slug + ".json",
  JSON.stringify({ seconds, frames: frames.length, renderer, viewport, markers, errors }, null, 2) + "\n",
);
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-y",
  "-f",
  "concat",
  "-safe",
  "0",
  "-i",
  dir + "/clip.ffconcat",
  "-vf",
  "fps=30",
  "-c:v",
  "libx264",
  "-preset",
  "fast",
  "-crf",
  "17",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  resolve(out, slug + ".mp4"),
]);
// Keep failed encodes for diagnosis. A successful reel needs no individual JPEGs.
await temporary.remove();
console.log(slug, frames.length, seconds, renderer);
