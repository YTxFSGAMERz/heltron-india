// Additional checks for production links, input before the GLB is ready,
// small or hidden mechanical targets and reduced-motion stage resizing.
import { base, goTo, launch, followSystemMotion } from "./browser.mjs";
import { targetPoint, pressObject } from "./target.mjs";
import { drag } from "./interactions.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const out = process.env.EDGE_OUT || "artifacts/direct";
await mkdir(out, { recursive: true });
const report = { scenes: [], links: [], errors: [] };
function observe(page) {
  page.on("pageerror", (error) => report.errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") report.errors.push(message.text());
  });
}

async function beforeLoad(browser, width, height) {
  const touch = width < 1200;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: width < 600 });
  observe(page);
  const rec = { width, height };
  const blocked = Promise.withResolvers();
  await page.route(/\/models\/dusk_home_stage\.glb(?:\?.*)?$/, async (route) => {
    await blocked.promise;
    await route.continue();
  });
  try {
    await page.goto(base + "/experience?audit=1", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__heltron?.().pending.includes("dusk_home_stage"));
    await page.waitForFunction(() => document.querySelector(".n-poster img")?.naturalWidth > 0);
    const [x, y] = await page.locator(".n-poster img").evaluate((img) => {
      const b = img.getBoundingClientRect(),
        f = Math.max(b.width / img.naturalWidth, b.height / img.naturalHeight);
      return [
        b.x + b.width / 2 + 0.21 * f * img.naturalWidth,
        b.y + b.height / 2 + 0.04 * f * img.naturalHeight,
      ];
    });
    const hit = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    await hit(x - 90, y);
    assert.equal(await page.evaluate(() => scrollY), 0);
    await hit(x, y);
    assert.ok(await page.locator(".nexus").evaluate((el) => el.inert));
    assert.equal(await page.evaluate(() => scrollY), 0);
    rec.blockedDuringLoad = true;
    blocked.resolve();
    const ready = () =>
      page.waitForFunction(() => {
        const s = window.__heltron();
        return s.ready && s.settled && !s.pending.length;
      });
    await ready();
    await page.locator(".entry-loader").first().waitFor({ state: "detached" });
    await pressObject(page, "door", touch);
    await page.waitForFunction(() => window.__heltron().door > 1.48);
    rec.singleCanvas = (await page.locator("canvas").count()) === 1;
    assert.ok(rec.singleCanvas);
    await page.getByRole("button", { name: "View inverter" }).click();
    await page.waitForFunction(() => !!window.__heltron().targets.inverter);
    await ready();
    const key = await targetPoint(page, "inverter");
    const native = await page.evaluate(() => scrollY);
    // A click on the readout alongside the symbol must not fire the relay.
    await hit(key.x - 38, key.y);
    await page.waitForTimeout(520);
    assert.equal(await page.evaluate(() => document.querySelector(".nexus").dataset.supply), "mains");
    assert.equal(await page.evaluate(() => scrollY), native);
    rec.offKeyIgnored = true;
    await pressObject(page, "inverter", touch);
    await page.waitForSelector('.nexus[data-supply="off"]');
    await ready();
    await pressObject(page, "inverter", touch);
    await page.waitForSelector('.nexus[data-supply="mains"]');
    await page.locator("[data-outage]").click();
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
    await page.getByRole("button", { name: "Replay blackout" }).click();
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "blackout");
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
    rec.explicitReplay = true;
    if (!touch) {
      await goTo(page, 0.8333);
      await drag(page, false, 0, -315);
      await page.waitForFunction(() => window.__heltron().camera[1] < 0.48);
      await ready();
      const eye = await targetPoint(page, "lens");
      await hit(eye.x, eye.y);
      await page.waitForTimeout(450);
      rec.occludedLensIgnored = (await page.evaluate(() => window.__heltron().eye)) === 0;
      assert.ok(rec.occludedLensIgnored);
    }
    console.log("PASS", rec);
    report.scenes.push(rec);
  } finally {
    blocked.resolve();
    await page.close();
  }
}

// Open the exact local URLs offered in the handoff, without audit hooks.
async function checkLink(browser, width, height, hash, chapter) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 600,
    hasTouch: width < 600,
  });
  observe(page);
  try {
    await page.goto(base + "/experience#" + hash);
    await page.waitForSelector('.nexus[data-ready="true"][data-chapter="' + chapter + '"] canvas');
    const top = await page.locator("#" + hash).evaluate((el) => Math.abs(el.getBoundingClientRect().top));
    assert.ok(top < 1.5, hash + " anchor inset " + top);
    assert.equal(await page.evaluate(() => typeof window.__heltron), "undefined");
    if (chapter === 4) {
      const part = page.locator(".n-parts button").nth(4);
      await part.click();
      await page.waitForSelector(".n-parts button[aria-pressed=true]");
      await page.mouse.wheel(0, -12);
      await page.waitForFunction(() => !document.querySelector(".n-parts button[aria-pressed=true]"));
    } else {
      await page.locator(".n-current .n-key-action").focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector('.nexus[data-supply="off"]');
      await page.keyboard.press("Enter");
      await page.waitForSelector('.nexus[data-supply="mains"]');
      await page.locator("[data-simulate]").click();
      await page.waitForSelector('.nexus[data-supply="battery"]');
    }
    report.links.push({ width, height, hash, chapter, top });
    console.log("PASS", hash, width);
  } finally {
    await page.close();
  }
}

async function reducedResize(browser) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    locale: "en-IN",
  });
  observe(page);
  const samples = [];
  try {
    await page.addInitScript(followSystemMotion);
    await page.goto(base + "/experience?audit=1&software=webgl");
    await goTo(page, 0.5);
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: "Cutaway", exact: true }).click();
      await page.waitForFunction(() => {
        const s = window.__heltron();
        return s.optical === "Cutaway" && s.settled;
      });
      const section = page.locator('input[aria-label="Section depth"]');
      await section.press("ArrowRight");
      await page.waitForFunction(() => {
        const s = window.__heltron();
        return (
          s.settled &&
          Math.abs(
            s.slice - Number(document.querySelector('input[aria-label="Section depth"]').value) / 100,
          ) < 0.001
        );
      });
      const start = await page.evaluate(() => window.__heltron().frames);
      await page.getByRole("button", { name: "Thermal", exact: true }).click();
      await page.waitForFunction(
        () => window.__heltron().optical === "Thermal" && window.__heltron().settled,
      );
      const settled = await page.evaluate(() => window.__heltron().frames);
      const end = await page.evaluate(async () => {
        for (let k = 0; k < 20; k++) await new Promise(requestAnimationFrame);
        return window.__heltron().frames;
      });
      assert.equal(settled - start, 1, "One paint after the slider is removed");
      assert.equal(end, settled, "Reduced motion must settle after the new size is drawn");
      samples.push({ cycle: i + 1, start, settled, end, idleChecks: 20 });
      console.log("PASS", samples.at(-1));
    }
    await writeFile(out + "/reduced-thermal.json", JSON.stringify(samples, null, 2) + "\n");
  } finally {
    await page.close();
  }
}

const hardware = await launch(["--use-angle=gl", "--enable-gpu"]);
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
    [1024, 768],
  ]) {
    await beforeLoad(hardware, w, h);
    if (w === 1024) continue;
    await checkLink(hardware, w, h, "pedestal", 2);
    await checkLink(hardware, w, h, "inside-nps", 4);
  }
} finally {
  await hardware.close();
}
const software = await launch();
try {
  await reducedResize(software);
} finally {
  await software.close();
}
assert.deepEqual(report.errors, []);
await writeFile(out + "/edge-checks.json", JSON.stringify(report, null, 2) + "\n");
