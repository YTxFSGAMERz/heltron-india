// Verify the offline frame proof in a real browser without a web server or GPU.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { launch } from "./browser.mjs";

const dir = "artifacts/sections/";
const url = pathToFileURL(resolve(dir, "inspect.html")).href;
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  sha256: createHash("sha256")
    .update(await readFile(dir + "inspect.html"))
    .digest("hex"),
  models: [],
  layouts: [],
  requests: [],
  errors: [],
};
const browser = await launch(["--disable-gpu", "--disable-webgl"]);
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    offline: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") report.errors.push(msg.text());
  });
  page.on("request", (r) => {
    if (!r.url().startsWith("data:") && r.url() !== url) report.requests.push(r.url());
  });
  await page.goto(url);
  const ready = async (id) => {
    await page.waitForFunction(
      (name) =>
        document.querySelector("#hero").getAttribute("aria-label").startsWith(name) &&
        !document.getElementById("save").disabled,
      id,
      { timeout: 8000 },
    );
  };
  const models = Object.values(JSON.parse(await readFile(dir + "validation.json", "utf8"))).map((m) => m.sku);
  const measure = async (w, h) => {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => {
      const rect = (id) => document.getElementById(id).getBoundingClientRect();
      return {
        width: innerWidth,
        height: innerHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        stacked: document.body.scrollHeight > innerHeight,
        slider: rect("depth").width,
        hero: rect("hero").width,
        detail: rect("detail").width,
        controlsVisible: rect("depth").bottom <= innerHeight,
        clearance:
          document.querySelector(".transport").getBoundingClientRect().top -
          Math.max(rect("detail").bottom, rect("hero").bottom),
        boxInside: rect("box").left > rect("hero").left && rect("box").right < rect("hero").right,
      };
    });
    report.layouts.push(layout);
    assert.ok(
      layout.hero >= 236 &&
        layout.detail >= 230 &&
        layout.slider >= 88 &&
        layout.clearance >= 0 &&
        layout.controlsVisible &&
        layout.boxInside &&
        layout.overflow <= 0,
      JSON.stringify(layout),
    );
  };
  await ready(models[0]);
  for (const [w, h] of [
    [1440, 900],
    [1190, 509],
    [858, 601],
    [768, 1024],
    [609, 509],
    [412, 915],
    [390, 844],
    [360, 640],
    [320, 568],
  ]) {
    await measure(w, h);
    await page.screenshot({ path: dir + "review-" + w + ".png", fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("#depth").focus();
  await page.keyboard.press("ArrowLeft");
  assert.equal(await page.locator("#depthValue").innerText(), "41%");
  await page.keyboard.press("ArrowRight");
  const download = page.waitForEvent("download");
  await page.locator("#save").click();
  const png = await download;
  assert.equal(png.suggestedFilename(), "HTB-100TT-42.png");
  const image = await sharp(await png.path()).metadata();
  assert.deepEqual([image.format, image.width, image.height, image.hasAlpha], ["png", 1152, 1152, true]);
  await png.delete();
  for (const [i, sku] of models.entries()) {
    await page.selectOption("#model", String(i));
    await ready(sku);
    await page.locator("#lid").click();
    const stats = await page.evaluate(() => {
      const slider = document.getElementById("depth");
      const set = (n) => {
        slider.value = n;
        slider.dispatchEvent(new Event("input"));
      };
      const detail = document.getElementById("detail"),
        hero = document.getElementById("hero");
      const ctx = hero.getContext("2d");
      function hash(pixels) {
        let h = 2166136261;
        for (let j = 0; j < pixels.length; j += 4) {
          h = Math.imul(h ^ pixels[j], 16777619);
          h = Math.imul(h ^ pixels[j + 1], 16777619);
          h = Math.imul(h ^ pixels[j + 2], 16777619);
        }
        return h;
      }
      const patches = (n) => {
        set(n);
        return [
          hash(detail.getContext("2d").getImageData(0, 0, detail.width, detail.height).data),
          hash(ctx.getImageData(220, 400, 580, 527).data),
        ];
      };
      const sweep = Array.from({ length: 95 }, (_, k) => patches(3 + k));
      const errors = [];
      for (let j = 94; j >= 0; j--) {
        const [lid, bays] = patches(j + 3);
        if (lid !== sweep[j][0] || bays !== sweep[j][1]) errors.push(j + 3);
      }
      set(42);
      document.getElementById("tubes").click();
      const sample = detail.getContext("2d").getImageData(0, 0, detail.width, detail.height).data;
      let orange = 0;
      for (let k = 0; k < sample.length; k += 4)
        if (sample[k] > 95 && sample[k] > sample[k + 1] * 1.3 && sample[k + 1] > sample[k + 2] * 1.4)
          orange++;
      return {
        frames: sweep.length,
        uniqueLid: new Set(sweep.map((d) => d[0])).size,
        uniqueBays: new Set(sweep.map((d) => d[1])).size,
        orange,
        errors,
      };
    });
    report.models.push({ sku, ...stats });
    console.log(sku, stats);
    assert.equal(stats.uniqueLid, 1);
    assert.equal(stats.uniqueBays, 95);
    assert.ok(stats.orange > 250);
    assert.deepEqual(stats.errors, []);
  }
  await page.locator("#hero").click({ position: { x: 210, y: 219 } });
  assert.equal(await page.locator("#tubes").getAttribute("aria-pressed"), "false");
  await page.locator("#play").click();
  await page.waitForFunction(() => +document.querySelector("#depth").value > 45);
  await page.locator("#play").click();
  assert.equal(await page.locator("#play").getAttribute("aria-pressed"), "false");
  await page.locator("#depth").press("End");
  assert.ok(await page.locator("#next").isDisabled());
  await page.locator("#depth").press("Home");
  assert.ok(await page.locator("#back").isDisabled());
  assert.deepEqual(report.requests, []);
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log(
    "Verified frame playback, keyboard, magnifier, PNG,",
    report.layouts.length,
    "layouts and zero network requests",
  );
} finally {
  await browser.close();
  await writeFile(dir + "review.json", JSON.stringify(report, null, 2) + "\n");
}
