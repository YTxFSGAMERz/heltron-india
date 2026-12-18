import assert from "node:assert/strict";
import { devices } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { base, launch, rendererName, goTo, savedReplacement } from "./browser.mjs";
import { pressObject } from "./target.mjs";
import { measure, startVitals } from "./document.mjs";
const browser = await launch(["--use-angle=gl", "--enable-gpu"]);
// Exercise the Android browser path on the host adapter. A narrow
// viewport alone still sends the desktop Chromium user agent.
const d = devices["Pixel 7"],
  out = "artifacts/audit/android-path";
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  description:
    "Hardware Chrome on the host with the Playwright Pixel 7 profile, OS reduced motion and the default site animation. This is an emulation.",
  browser: browser.version(),
  viewport: d.viewport,
  deviceScaleFactor: d.deviceScaleFactor,
  shots: [],
  errors: [],
};
await mkdir(out, { recursive: true });
const page = await browser.newPage({ ...d, reducedMotion: "reduce" });
page.setDefaultTimeout(18000);
page.on("pageerror", (e) => report.errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") report.errors.push(e.text());
});
await page.addInitScript(startVitals);
await page.addInitScript(savedReplacement);
const snap = async (name, position) => {
  if (position != null) await goTo(page, position);
  await page.waitForFunction(() => {
    const s = window.__heltron?.();
    return s?.ready && s.settled && !s.pending.length;
  });
  const m = await page.evaluate(measure),
    r = m.render;
  const checks = [...m.overlaps, ...m.outside, ...m.textCollisions];
  assert.equal(checks.length, 0);
  assert.equal(m.overflow, 0);
  assert.equal(m.canvas, 1);
  assert.ok(r.maxCalls < 100);
  assert.equal(r.antialias, "MSAA");
  assert.ok(m.cls < 0.05);
  const s = {
    name,
    position: r.native,
    view: r.active,
    eye: r.camera,
    w: r.width,
    h: r.height,
    mode: r.appliedOptical,
    dpr: r.dpr,
    maxCalls: r.maxCalls,
    cls: m.cls,
    overlaps: checks.length,
    overflow: m.overflow,
  };
  report.shots.push(s);
  await page.screenshot({ path: out + "/" + name + ".png", scale: "css" });
  console.log(name, s.position, s.mode, s.maxCalls, s.cls);
};
try {
  await page.goto(base + "/?audit=1");
  await snap("01-dusk", 0);
  report.gpu = await rendererName(page);
  assert.doesNotMatch(report.gpu, /SwiftShader|llvmpipe/i);
  const aa = await page.evaluate(() => ({
    ua: navigator.userAgent,
    options: document.querySelector("canvas").getContext("webgl2").getContextAttributes(),
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
  }));
  assert.match(aa.ua, /Android/);
  assert.equal(aa.options.antialias, true);
  report.context = aa;
  await snap("02-room", 0.178);
  await snap("03-moving", 0.235);
  const [a, b] = report.shots.slice(1);
  report.metres = Math.hypot(...a.eye.map((x, i) => x - b.eye[i]));
  assert.ok(report.metres > 0.26);
  await pressObject(page, "wifi-router", true);
  await page.waitForFunction(() => Math.abs(window.__heltron().native - 0.3) < 0.0001);
  await snap("04-router");
  await snap("05-wire", 0.32);
  await snap("06-power", 0.391);
  await pressObject(page, "inverter", true);
  await page.waitForFunction(() => window.__heltron().power === 0);
  await snap("07-off");
  await pressObject(page, "inverter", true);
  await page.waitForFunction(() => window.__heltron().power === 1);
  await snap("08-on");
  for (const [name, pos] of [
    ["09-studio", 0.446],
    ["10-xray", 0.473],
    ["11-cutaway", 0.503],
    ["12-thermal", 0.534],
  ])
    await snap(name, pos);
  assert.deepEqual(
    report.shots.slice(-4).map((s) => s.mode),
    ["Studio", "X-ray", "Cutaway", "Thermal"],
  );
  await snap("13-layers", 0.65);
  await snap("14-history", 0.835);
  await snap("15-quote", 0.95);
  await snap("16-return", 0.2);
  const energy = await page.evaluate(() => JSON.parse(localStorage.getItem("heltron-home-energy-v2")));
  assert.equal(energy.supply, "battery");
  assert.equal(energy.follow, "wifi-router");
  const tiles = await Promise.all(
    report.shots.map(async (s, i) => ({
      input: await sharp(out + "/" + s.name + ".png")
        .resize(249)
        .png()
        .toBuffer(),
      top: Math.floor(i / 4) * 512,
      left: (i % 4) * 254,
    })),
  );
  await sharp({ create: { width: 1016, height: 2048, channels: 3, background: "#0b1b3d" } })
    .composite(tiles)
    .jpeg({ quality: 93 })
    .toFile(out + "/contact.jpg");
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log("PASS Android browser path", report.gpu, report.shots.length, "views");
} finally {
  await browser.close();
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
