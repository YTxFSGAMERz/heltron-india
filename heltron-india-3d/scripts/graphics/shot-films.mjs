// Offline companion to scene-frames.mjs. Sample the production renderer
// on an exact clock. One silent, independently decodable take per shot.
// No desktop recording, interpolated stills or browser-side encoding.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { launch, base, goTo, rendererName } from "../qa/browser.mjs";

const filter = new RegExp(process.env.SHOTS || ".");
const out = "public/experience/motion";
const work = ".work/shots";
await Promise.all([out, work].map((dir) => mkdir(dir, { recursive: true })));
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
const errors = [];
let gpu = "";
const fps = 24;
const records = [];
const backdrop = new Map();
async function studio(size) {
  if (!backdrop.has(size)) {
    const svg =
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="floor" cx="58%" cy="44%" r="80%">' +
      '<stop stop-color="#26313f"/><stop offset="46%" stop-color="#141c28"/>' +
      '<stop offset="72%" stop-color="#0b0f16"/><stop offset="100%" stop-color="#080b10"/>' +
      '</radialGradient></defs><rect width="100%" height="100%" fill="url(#floor)"/></svg>';
    backdrop.set(
      size,
      await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    );
  }
  const { data, info } = backdrop.get(size);
  return sharp(data, { raw: info });
}
async function scene({
  lights = 2,
  laptop = 0,
  tv = 1,
  hours = 4,
  follow = "ceiling-fan",
  led = null,
  start = 0.178,
  width = 720,
  height = 720,
} = {}) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 }, deviceScaleFactor: 1.5 });
  page.setDefaultTimeout(60000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await page.addInitScript((state) => localStorage.setItem("heltron-home-energy-v2", JSON.stringify(state)), {
    version: 2,
    supply: "mains",
    fan: "standard",
    hours,
    buyer: "first",
    inverter: "unknown",
    quantities: { "ceiling-fan": 1, "led-bulb-9w": lights, "smart-tv": tv, "wifi-router": 1, laptop },
    follow,
    ceilingLed: led,
  });
  const hash = start === 0.178 ? "builder" : start === 0.3 ? "current" : "nps-exterior";
  await page.goto(base + "/experience?audit=1&capture=1#" + hash);
  await page.addStyleTag({
    content:
      ".nexus .n-art{width:" +
      width +
      "px!important;height:" +
      height +
      "px!important;inset:80px 0 auto auto!important;transform:none!important}",
  });
  await goTo(page, start);
  const s = await page.evaluate(() => window.__heltron());
  assert.equal(s.width, width);
  assert.equal(s.height, height);
  if (!gpu) {
    gpu = await rendererName(page);
    console.log(gpu);
  }
  return page;
}
async function film(
  page,
  name,
  at,
  {
    count = 4 * fps,
    amplitude = 0,
    size = 768,
    height = size,
    studioView = false,
    scrub = false,
    crf = 20,
  } = {},
) {
  if (!filter.test(name)) return;
  console.log("Drawing", name);
  const file = name + ".mp4";
  const target = join(work, file);
  const encoder = spawn(
    "ffmpeg",
    [
      "-nostdin",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      size + "x" + height,
      "-framerate",
      String(fps),
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "slow",
      "-crf",
      String(crf),
      "-pix_fmt",
      "yuv420p",
      "-g",
      String(scrub ? 8 : count),
      "-movflags",
      "+faststart",
      target,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(encoder, "close");
  try {
    for (let index = 0; index < count; index++) {
      const pose = typeof at === "function" ? at(index / (count - 1)) : at;
      const data = await page.evaluate(
        ({ time, at, amplitude }) => window.__heltronFrame(time, { at, amplitude }),
        { time: index / fps, at: pose, amplitude },
      );
      if (errors.length) throw Error(errors[0]);
      const image = sharp(Buffer.from(data.split(",")[1], "base64")).resize(size, height, { fit: "fill" });
      // Sharp has already un-premultiplied the resized pixels by the time
      // raw() delivers them. Keep soft contact shadows at their true alpha.
      const rgb = studioView
        ? (await studio(size)).composite([
            await image
              .raw()
              .toBuffer({ resolveWithObject: true })
              .then(({ data, info }) => ({ input: data, raw: { ...info, premultiplied: false } })),
          ])
        : image.flatten({ background: "#080b10" });
      const baked = await rgb.removeAlpha().raw().toBuffer();
      assert.equal(baked.length, size * height * 3);
      if (!encoder.stdin.write(baked)) await once(encoder.stdin, "drain");
    }
  } finally {
    encoder.stdin.end();
    const [code] = await done;
    assert.equal(code, 0);
  }
  const bytes = (await stat(target)).size;
  await rename(target, join(out, file));
  records.push({ name, width: size, height, bytes, frames: count, fps });
  console.log("Encoded", name, bytes);
}
const click = async (p, selector) => {
  await p
    .locator(selector)
    .first()
    .evaluate((e) => e.click());
  await p.waitForTimeout(120);
  await p.waitForFunction(() => window.__heltron().settled && window.__heltron().ready);
};
const any = (...names) => names.some((name) => filter.test(name));
try {
  // Symmetric paths can be scrubbed both ways. The fixed approach has a
  // matching, independently looping doorstep at frame 32.
  for (const [kind, width, height] of [
    ["wide", 960, 640],
    ["portrait", 608, 720],
  ]) {
    if (!any("walk-" + kind, "door-" + kind)) continue;
    const p = await scene({ width, height });
    await film(p, "walk-" + kind, (t) => t * 0.18, { count: 73, size: width, height, scrub: true, crf: 24 });
    await film(p, "door-" + kind, 0.08, { size: width, height, crf: 22 });
    await p.close();
  }
  for (let bit = 0; bit < 16; bit++) {
    const name = bit === 15 ? "room" : "room-" + bit;
    if (!filter.test(name)) continue;
    const lights = bit & 3;
    const p = await scene({
      lights: lights === 3 ? 2 : lights ? 1 : 0,
      led: lights === 2 ? "ceiling-led-1" : null,
      tv: bit & 4 ? 1 : 0,
      laptop: bit & 8 ? 1 : 0,
    });
    await film(p, name, 0.18, { size: 864, crf: 19 });
    await p.close();
  }
  const appliances = [
    "ceiling-fan",
    "led-bulb-9w",
    "smart-tv",
    "wifi-router",
    "laptop",
    ...Array.from({ length: 12 }, (_, i) => "ceiling-led-" + (i + 1)),
  ];
  for (const id of appliances) {
    const names = ["wire-" + id, "path-" + id];
    if (id === "ceiling-fan") names.push("trunk");
    if (!any(...names)) continue;
    const light = id.startsWith("ceiling-led-");
    const p = await scene({
      start: 0.3,
      laptop: id === "laptop" ? 1 : 0,
      follow: light ? "led-bulb-9w" : id,
      led: light ? id : null,
    });
    await film(p, "wire-" + id, 0.3, { size: 768 });
    await film(p, "path-" + id, (t) => 0.3 + 0.063 * t, { count: 33, size: 704, scrub: true, crf: 24 });
    if (id === "ceiling-fan") {
      await goTo(p, 0.363);
      await film(p, "trunk", 0.363, { size: 768 });
    }
    await p.close();
  }
  for (const [model, lights, laptop, hours] of [
    ["pulse1600", 2, 0, 4],
    ["compact100", 2, 0, 1],
    ["tall200", 6, 0, 4],
    ["jumbo220", 8, 1, 4],
  ]) {
    const keys = ["front", "xray", "thermal", "bay", "open", "charge", "discharge", "tubular"].map(
      (k) => model + "-" + k,
    );
    if (model === "pulse1600") keys.push("NPS-T1500-front", "PULSE1600-front");
    if (!any(...keys)) continue;
    const p = await scene({ lights, laptop, hours, start: 0.446 });
    assert.equal(await p.evaluate(() => window.__heltron().packet), model);
    const product = { studioView: true, size: 816, amplitude: 0.42, crf: 21 };
    await film(p, model + "-front", 0.446, product);
    if (model === "pulse1600")
      for (const skin of ["NPS-T1500", "PULSE1600"]) {
        if (!filter.test(skin + "-front")) continue;
        await Promise.all([
          p.waitForResponse((r) => r.url().includes(skin + ".webp")),
          p.locator(".n-studio select").selectOption(skin),
        ]);
        await p.waitForTimeout(400);
        await film(p, skin + "-front", 0.446, product);
        await p.locator(".n-studio select").selectOption("catalog");
      }
    for (const [name, pos] of [
      ["xray", 0.473],
      ["thermal", 0.534],
      ["bay", 0.393],
      ["tubular", 0.7866667],
    ]) {
      const key = model + "-" + name;
      if (!filter.test(key)) continue;
      await goTo(p, pos);
      await film(p, key, pos, name === "bay" ? { size: 820 } : product);
    }
    if (any(model + "-open", model + "-charge", model + "-discharge")) {
      await goTo(p, 0.664);
      const lab = { ...product, amplitude: 0, size: 864, crf: 20 };
      await film(p, model + "-open", (t) => 0.563 + 0.085 * t, { ...lab, count: 37, scrub: true });
      await film(p, model + "-discharge", 0.664, lab);
      if (filter.test(model + "-charge")) {
        await p.getByRole("button", { name: "Charge", exact: true }).click();
        await film(p, model + "-charge", 0.664, lab);
      }
    }
    await p.close();
  }
  if (any("eye-0", "eye-1", "eye-2", "straps", "lithium", "board")) {
    const p = await scene({ start: 0.446 });
    const product = { studioView: true, size: 816, amplitude: 0.34, crf: 21 };
    await goTo(p, 0.83333);
    for (let i = 0; i < 3; i++) {
      await film(p, "eye-" + i, 0.83333, product);
      await click(p, "[data-lens]");
    }
    await click(p, "[data-cover]");
    await film(p, "straps", 0.83333, product);
    await goTo(p, 0.8795);
    await film(p, "lithium", 0.8795, product);
    await click(p, "[data-board]");
    await film(p, "board", 0.8795, product);
    await p.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(join(work, "last.json"), JSON.stringify({ gpu, records }, null, 2) + "\n");
} finally {
  await browser.close();
}
