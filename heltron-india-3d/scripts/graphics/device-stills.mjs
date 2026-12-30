// Capture true camera poses for browsers without WebGL. The site only
// fetches the current image. This is never a runtime canvas recording.
import { launch, base, goTo, rendererName } from "../qa/browser.mjs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import assert from "node:assert/strict";
const dir = "public/experience/frames/";
await mkdir(dir, { recursive: true });
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
const capture = async (page, name, w, at = 1) => {
  await page.waitForFunction(() => window.__heltron()?.ready && window.__heltron()?.settled);
  const src = await page.evaluate((t) => window.__heltronFrame(t), at);
  const data = await sharp(Buffer.from(src.split(",")[1], "base64"))
    .resize(w)
    .webp({ quality: 84, alphaQuality: 96, effort: 5, smartSubsample: true })
    .toFile(dir + name + ".webp");
  console.log(name, data.width, data.height, data.size);
};
try {
  for (const [kind, width, height, pixels] of [
    ["wide", 1912, 929, 1056],
    ["portrait", 390, 844, 604],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1.5,
      isMobile: kind === "portrait",
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(60000);
    await page.goto(base + "/experience?audit=1&capture=1");
    await goTo(page, 0);
    console.log(await rendererName(page));
    for (let i = 1; i <= 7; i++) {
      await goTo(page, 0.016 * i);
      await capture(page, "approach-" + kind + "-" + i, pixels);
    }
    await page.close();
  }

  const page = await browser.newPage({
    viewport: { width: 1360, height: 900 },
    deviceScaleFactor: 1.25,
    reducedMotion: "reduce",
  });
  const load = async (led, qty, tv, laptop) => {
    await page.evaluate(
      ({ led, qty, tv, laptop }) =>
        localStorage.setItem(
          "heltron-home-energy-v2",
          JSON.stringify({
            version: 2,
            supply: "mains",
            fan: "standard",
            hours: 4,
            buyer: "first",
            inverter: "unknown",
            quantities: { "ceiling-fan": 1, "led-bulb-9w": qty, "smart-tv": tv, "wifi-router": 1, laptop },
            follow: "led-bulb-9w",
            ceilingLed: led,
          }),
        ),
      { led, qty, tv, laptop },
    );
    await page.reload();
    await page.addStyleTag({
      content:
        ".nexus .n-art {width:720px!important;height:720px!important;inset:80px 0 auto auto!important;transform:none!important}",
    });
    await page.waitForFunction(() => window.__heltron?.().ready && window.__heltron().width === 720);
  };
  await page.goto(base + "/experience?audit=1&capture=1#builder");
  for (let bit = 0; bit < 15; bit++) {
    // Four illumination states, two screens. Other appliances have
    // sub-pixel indicator lights and share these exposures.
    const lights = bit & 3;
    await load(
      lights === 2 ? "ceiling-led-1" : null,
      lights === 3 ? 2 : lights ? 1 : 0,
      bit & 4 ? 1 : 0,
      bit & 8 ? 1 : 0,
    );
    await goTo(page, 0.18);
    const anchor = await page.evaluate(() => window.__heltron().targets["smart-tv"]);
    assert.ok(anchor);
    await capture(page, "room-" + bit, 900);
  }
  for (let i = 1; i <= 12; i++) {
    const led = "ceiling-led-" + i;
    await load(led, 2, 1, 1);
    for (const [pose, suffix] of [
      [0.3, ""],
      [0.328, "-path"],
    ]) {
      await goTo(page, pose);
      await capture(page, "wire-" + led + suffix, 800);
    }
  }
  await page.close();
} finally {
  await browser.close();
}
