/** Reproduce the reported window, device scale, load and OS motion preference.
 * Use real clicks and wheel events, including the original marker coordinates.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { base, goTo, launch, savedReplacement, readTrack } from "./browser.mjs";
import { pressObject } from "./target.mjs";
import { measure, startVitals } from "./document.mjs";
import { contact } from "./contact-sheet.mjs";

const out = process.env.SWITCH_OUT || "artifacts/direct/switch-scroll";
await mkdir(out, { recursive: true });
const browser = await launch(process.argv.includes("--software") ? [] : ["--use-angle=gl", "--enable-gpu"]);
const viewport = { width: 858, height: 601 };
const page = await browser.newPage({ viewport, deviceScaleFactor: 1.4, reducedMotion: "reduce" });
const report = {
  viewport,
  deviceScaleFactor: 1.4,
  browser: browser.version(),
  errors: [],
  shots: [],
  travel: [],
};
page.on("pageerror", (e) => report.errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") report.errors.push(e.text());
});
const read = () =>
  page.evaluate(() => {
    const s = window.__heltron(),
      root = document.querySelector(".nexus");
    return {
      supply: root.dataset.supply,
      reduced: root.dataset.reduced === "true",
      camera: s.camera,
      power: s.power,
      section: s.active,
      p: s.p,
      key: s.targets.inverter,
      hover: s.hover,
      watts: document.querySelector("[data-watts]").textContent,
      quote: document.querySelector("[data-quote]").href,
      y: scrollY,
      span: document.documentElement.scrollHeight - innerHeight,
    };
  });
const ready = async (supply) => {
  await page.waitForFunction(
    (expected) => {
      const s = window.__heltron?.();
      return (
        s?.ready &&
        s.settled &&
        !s.pending.length &&
        (!expected || document.querySelector(".nexus").dataset.supply === expected)
      );
    },
    supply,
    { timeout: 60000 },
  );
};
async function shot(id, name) {
  const path = id + ".png";
  const m = await page.evaluate(measure);
  assert.deepEqual([...m.overlaps, ...m.outside, ...m.textCollisions], [], id);
  assert.ok(
    m.overflow === 0 && m.canvas === 1 && m.markerCount === 0 && m.cls < 0.05 && m.render.maxCalls < 100,
  );
  await page.screenshot({ path: out + "/" + path });
  report.shots.push({ name, path, render: { drawCalls: m.render.drawCalls }, cls: m.cls });
}
async function notch(at, pixels) {
  await goTo(page, at);
  const track = await readTrack(page);
  const a = await read();
  await page.evaluate(() => {
    window.motionSamples = [];
    const record = () => {
      const s = window.__heltron();
      window.motionSamples.push([performance.now(), s.p, s.native, ...s.camera, s.sectionFilm.frame]);
      window.watchMotion = requestAnimationFrame(record);
    };
    record();
  });
  await page.mouse.wheel(0, pixels);
  await page.waitForFunction((y) => scrollY === y, a.y + pixels);
  const expected = track.position(a.y + pixels);
  await page.waitForFunction((y) => Math.abs(window.__heltron().native - y) < 1e-6, expected);
  await ready();
  const b = await read();
  const frames = await page.evaluate(() => {
    cancelAnimationFrame(window.watchMotion);
    return window.motionSamples;
  });
  const distance = frames.map(([, , , x, y, z]) =>
    Math.hypot(x - a.camera[0], y - a.camera[1], z - a.camera[2]),
  );
  const first = frames.find(([, , n]) => Math.abs(n - a.p) > 0.0001);
  const finish = frames.find(([, p]) => Math.abs(p - b.p) < 0.00001);
  const intermediate = new Set(frames.filter(([, p]) => (p - a.p) * (p - b.p) < 0).map(([, p]) => p)).size;
  const sample = {
    at,
    pixels: b.y - a.y,
    span: a.span,
    percent: Math.abs((b.p - a.p) * 100),
    intermediate,
    peakTravelMm: Math.max(...distance) * 1000,
    cameraMs: Math.round(finish[0] - first[0]),
  };
  console.log("Wheel", sample);
  report.travel.push(sample);
  assert.equal(sample.pixels, pixels);
  assert.ok(Math.abs(sample.percent - Math.abs(expected - track.position(a.y)) * 100) < 0.001);
  if (at === 0.5) assert.ok(sample.percent > 0.25 && sample.percent < 0.3);
  else assert.ok(sample.percent < 0.9 && sample.percent > 0.7);
  assert.ok(intermediate >= 4 && sample.cameraMs > 200);
  if (at === 0.5) {
    // The fixed studio lens must not move. The motion belongs exclusively
    // to the actual Cycles section frames, including in the reverse direction.
    sample.plates = [...new Set(frames.map(f=>f[6]))];
    assert.ok(sample.peakTravelMm < 0.001, "Cutaway lens drifted");
    assert.ok(sample.plates.length >= 3 && sample.plates.every(n=>n>=3 && n<=97));
    for(let i=1;i<sample.plates.length;i++)
      assert.ok((sample.plates[i]-sample.plates[i-1])*pixels>0,"Exposure moved against the wheel");
  } else assert.ok(sample.peakTravelMm > 2);
  assert.equal(b.reduced, false);
}
try {
  await page.addInitScript(startVitals);
  await page.addInitScript(savedReplacement);
  await page.goto(base + "/?audit=1#pedestal");
  await ready("battery");
  assert.ok(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches));
  const marker = { x: 698, y: 174 };
  await page.mouse.move(marker.x, marker.y);
  await page.waitForFunction(() => window.__heltron().hover === "inverter");
  await ready();
  const before = await read();
  assert.equal(before.watts, "228 W");
  assert.equal(before.power, 1);
  assert.equal(before.reduced, false);
  assert.equal(before.section, 2);
  await shot("01-on", "Backup on · 228 W");
  await page.mouse.click(marker.x, marker.y);
  await ready("off");
  await page.waitForTimeout(1100);
  const off = await read();
  assert.equal(off.supply, "off");
  assert.equal(off.power, 0);
  assert.equal(off.quote, before.quote);
  assert.equal(off.y, before.y);
  await shot("02-off", "Switch off · 0 W output");
  await page.mouse.click(marker.x, marker.y);
  await ready("battery");
  const back = await read();
  assert.equal(back.power, 1);
  assert.equal(back.quote, before.quote);
  assert.equal(back.y, before.y);
  await shot("03-on", "Same switch · 228 W restored");
  report.switch = {
    marker,
    projected: before.key,
    sources: [before.supply, off.supply, back.supply],
    power: [before.power, off.power, back.power],
    watts: back.watts,
  };
  console.log("Power", report.switch);
  // Use the public URL as well. No target projection or diagnostics here.
  await page.goto(base + "/#pedestal");
  const root = page.locator(".nexus");
  await page.waitForSelector('.nexus[data-ready="true"][data-chapter="2"][data-supply="battery"] canvas');
  assert.equal(await page.evaluate(() => typeof window.__heltron), "undefined");
  assert.equal(await root.getAttribute("data-reduced"), "false");
  assert.equal(await page.locator("[data-watts]").textContent(), "228 W");
  const top = await page.evaluate(() => scrollY);
  await page.mouse.move(marker.x, marker.y);
  await page.waitForFunction(() => document.querySelector("canvas").style.cursor === "pointer");
  for (const source of ["off", "battery"]) {
    await page.mouse.click(marker.x, marker.y);
    await page.waitForSelector(`.nexus[data-supply="${source}"]`);
    await page.waitForTimeout(600);
    assert.equal(await root.getAttribute("data-supply"), source);
    assert.equal(await page.evaluate(() => scrollY), top);
    assert.equal(await page.locator("[data-quote]").evaluate((a) => a.href), before.quote);
  }
  report.publicURL = true;
  await page.goto(base + "/?audit=1#pedestal");
  await ready("battery");
  // The inverter is still visible just before the studio dissolves in.
  await goTo(page, 0.417);
  await pressObject(page, "inverter", false);
  await ready("off");
  await pressObject(page, "inverter", false);
  await ready("battery");
  report.transitionKey = true;
  await goTo(page, 0.393);
  await pressObject(page, "inverter", false);
  await ready("off");
  await goTo(page, 0.2);
  assert.equal((await read()).power, 0);
  await shot("04-dark", "Lounge · output off");
  await goTo(page, 0.393);
  assert.equal((await read()).supply, "off");
  await page.reload();
  await goTo(page, 0.393);
  await ready("battery");
  assert.equal((await read()).quote, before.quote);
  assert.equal((await read()).power, 1);
  report.visitStartsOn = true;
  await goTo(page, 0.2);
  await shot("05-lit", "New visit · saved evening setup");
  await page.mouse.move(638, 255);
  await ready();
  for (const [at, pixels] of [
    [0, 120],
    [0.2, -120],
    [0.393, 120],
    [0.5, -120],
    [0.665, 120],
    [0.832, -120],
    [0.95, 120],
  ])
    await notch(at, pixels);
  await goTo(page, 0.393);
  const settings = page.getByRole("button", { name: "Display settings" });
  const choose = async (name) => {
    await settings.click();
    await page.getByRole("button", { name, exact: true }).click();
    await page.getByRole("button", { name: "Close settings" }).click();
  };
  await settings.click();
  await page.screenshot({ path: out + "/06-settings.png" });
  await page.keyboard.press("Escape");
  await choose("System");
  await ready();
  assert.equal((await read()).reduced, true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector('.nexus[data-reduced="false"]');
  await choose("Still");
  await ready();
  await page.reload();
  await goTo(page, 0.393);
  const still = await read();
  assert.equal(still.reduced, true);
  await page.mouse.wheel(0, 120);
  await page.waitForFunction((y) => scrollY === y, still.y + 120);
  await ready();
  assert.deepEqual((await read()).camera, still.camera);
  await pressObject(page, "inverter", false);
  await ready("off");
  await pressObject(page, "inverter", false);
  await ready("battery");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await choose("Animated");
  await ready();
  assert.equal((await read()).reduced, false);
  await page.reload();
  await goTo(page, 0.393);
  assert.equal((await read()).reduced, false);
  report.motionModes = true;
  await goTo(page, 0.2);
  await page.getByRole("button", { name: "View inverter" }).click();
  await page.waitForFunction(() => !!window.__heltron().targets.inverter);
  await ready();
  // Interrupt the 400 ms transfer with the physical switch.
  const key = (await read()).key;
  await page.locator("[data-replay]").click();
  await page.waitForSelector('.nexus[data-supply="blackout"]');
  await page.mouse.click(key.x, key.y);
  await ready("off");
  await page.waitForTimeout(550);
  assert.equal((await read()).power, 0);
  await pressObject(page, "inverter", false);
  await ready("battery");
  report.manualOverride = true;
  for (const id of ["ceiling-fan", "led-bulb-9w", "smart-tv", "wifi-router", "laptop"])
    await page.locator('[data-device="' + id + '"] > button').click();
  await ready();
  assert.equal((await read()).watts, "0 W");
  await pressObject(page, "inverter", false);
  await ready("off");
  await pressObject(page, "inverter", false);
  await ready("battery");
  assert.equal((await read()).watts, "0 W");
  report.zeroLoad = true;
  assert.deepEqual(report.errors, []);
  await contact(out, "switch", report.shots, false);
  report.passed = true;
  console.log("PASS switch, native wheel and motion preferences");
} catch (e) {
  await page.screenshot({ path: out + "/failed.png" }).catch(() => {});
  console.log(await read().catch(() => null));
  throw e;
} finally {
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
