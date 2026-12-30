// Fallback photographs from the production camera. Keep the same labels,
// materials, section coordinates and projected pick points as the live scene.
import { launch, base, goTo, rendererName } from "../qa/browser.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import assert from "node:assert/strict";
const output = "public/experience/frames/";
await mkdir(output, { recursive: true });
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
const records = {};
async function pageFor(lights = 2, laptop = 0, hours = 4, hash = "nps-exterior") {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 900 },
    deviceScaleFactor: 1.25,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(45000);
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 250));
  });
  page.on("pageerror", (err) => console.error(err.message));
  await page.addInitScript(
    ({ lights, laptop, hours }) =>
      localStorage.setItem(
        "heltron-home-energy-v2",
        JSON.stringify({
          version: 2,
          supply: "mains",
          fan: "standard",
          hours,
          buyer: "first",
          inverter: "unknown",
          quantities: { "ceiling-fan": 1, "led-bulb-9w": lights, "smart-tv": 1, "wifi-router": 1, laptop },
          follow: "ceiling-fan",
        }),
      ),
    { lights, laptop, hours },
  );
  await page.goto(base + "/experience?audit=1&capture=1#" + hash);
  await page.addStyleTag({
    content:
      ".nexus .n-art {width:720px!important;height:720px!important;inset:80px 0 auto auto!important;transform:none!important}",
  });
  await page.waitForFunction(() => window.__heltron?.().ready && window.__heltron().width === 720);
  return page;
}
const button = async (p, selector) =>
  p
    .locator(selector)
    .first()
    .evaluate((e) => e.click());
const wait = async (page) => {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => window.__heltron().settled && window.__heltron().ready);
};
async function render(page, file, points = false, at = 1) {
  await wait(page);
  const data = await page.evaluate((t) => window.__heltronFrame(t), at);
  const image = sharp(Buffer.from(data.split(",")[1], "base64"));
  const result = await image
    .webp({ quality: 89, alphaQuality: 96, effort: 5, smartSubsample: true })
    .toFile(output + file + ".webp");
  if (points)
    records[file] = await page.evaluate(() => {
      const rect = document.querySelector(".n-mount").getBoundingClientRect();
      return Object.fromEntries(
        Object.entries(window.__heltron().targets).map(([name, point]) => [
          name,
          [
            +((point.x - rect.left) / rect.width).toFixed(4),
            +((point.y - rect.top) / rect.height).toFixed(4),
          ],
        ]),
      );
    });
  console.log(file, result.width, result.height, result.size);
}
async function angles(page, model) {
  for (const [mode, pose] of [
    ["front", 0.446],
    ["xray", 0.473],
    ["thermal", 0.534],
  ]) {
    await goTo(page, pose);
    const key = model + "-" + mode;
    await render(page, key);
    for (const side of ["left", "right"]) {
      await button(page, '.n-studio [aria-label="Rotate ' + side + '"]');
      await button(page, '.n-studio [aria-label="Rotate ' + side + '"]');
      await render(page, key + "-" + side);
      await button(page, '.n-studio [aria-label="Reset camera"]');
      await wait(page);
    }
  }
}
try {
  for (const [model, lights, laptop, hours] of [
    ["pulse1600", 2, 0, 4],
    ["compact100", 2, 0, 1],
    ["tall200", 6, 0, 4],
    ["jumbo220", 8, 1, 4],
  ]) {
    if (process.env.SCENES === "rooms") break;
    const page = await pageFor(lights, laptop, hours);
    await goTo(page, 0.446);
    const snap = await page.evaluate(() => window.__heltron());
    console.log(model, await rendererName(page), snap.model);
    assert.equal(snap.model, model);
    await angles(page, model);
    if (model === "pulse1600")
      for (const edition of ["NPS-T1500", "PULSE1600"]) {
        await goTo(page, 0.446);
        await Promise.all([
          page.waitForResponse((r) => r.url().includes(edition + ".webp")),
          page.locator(".n-studio select").selectOption(edition),
        ]);
        await page.waitForTimeout(300);
        await render(page, edition + "-front");
        for (const side of ["left", "right"]) {
          await button(page, '.n-studio [aria-label="Rotate ' + side + '"]');
          await button(page, '.n-studio [aria-label="Rotate ' + side + '"]');
          await render(page, edition + "-front-" + side);
          await button(page, '.n-studio [aria-label="Reset camera"]');
        }
        await page.locator(".n-studio select").selectOption("catalog");
      }
    await goTo(page, 0.664);
    for (const [pos, step] of [
      [0.59, 1],
      [0.606, 2],
      [0.621, 3],
      [0.664, 4],
    ]) {
      await goTo(page, pos);
      await render(page, model + "-layers-" + step, step === 4);
    }
    for (let i = 1; i <= (model === "pulse1600" ? 7 : 1); i++) {
      await button(page, ".n-parts button:nth-child(" + i + ")");
      await page.waitForFunction((i) => window.__heltron().selection === i - 1, i);
      await render(page, model + "-part-" + i);
    }
    await goTo(page, 0.393);
    await render(page, model + "-bay", true);
    await page.close();
  }
  if (process.env.SCENES !== "packs") {
    const page = await pageFor(2, 1, 4, "builder");
    await goTo(page, 0.18);
    await render(page, "room", true);
    for (const [i, id] of ["ceiling-fan", "led-bulb-9w", "smart-tv", "wifi-router", "laptop"].entries()) {
      await goTo(page, 0.3);
      const buttons = page.locator(".n-current button[aria-pressed]");
      if ((await buttons.count()) === 5) await buttons.nth(i).evaluate((b) => b.click());
      else throw Error("Expected five active circuits: " + (await page.locator(".n-current").innerText()));
      await wait(page);
      await render(page, "wire-" + id);
      await goTo(page, 0.328);
      await render(page, "wire-" + id + "-path");
    }

    await goTo(page, 0.83);
    for (let eye = 0; eye < 3; eye++) {
      await render(page, "eye-" + eye, true);
      await button(page, "[data-lens]");
    }
    await button(page, "[data-cover]");
    await render(page, "straps");
    await goTo(page, 0.859);
    await render(page, "lithium", true);
    await button(page, "[data-board]");
    await render(page, "board", true);
    await page.close();
  }
  await writeFile(
    process.env.SCENES
      ? ".work/seam/targets-" + process.env.SCENES + ".json"
      : "src/config/sceneTargets.json",
    JSON.stringify(records, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
