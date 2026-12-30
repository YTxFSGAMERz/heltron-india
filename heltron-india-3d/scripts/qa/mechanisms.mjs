/** Supplemental GPU checks for all seven isolated mechanical assemblies,
 * each appliance circuit, the 1:1 legacy rail, the outage and label choices. */
import { base, launch, goTo } from "./browser.mjs";
import { measure, startVitals } from "./document.mjs";
import { contact } from "./contact-sheet.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import sharp from "sharp";
import { pressObject } from "./target.mjs";

const host = process.argv.includes("--hardware");
const browser = await launch(host ? ["--use-angle=gl", "--enable-gpu"] : []);
const out = "artifacts/audit/mechanisms";
await mkdir(out, { recursive: true });
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  host,
  profiles: [],
  errors: [],
};
async function luminosity(bytes, rect) {
  const stats = await sharp(bytes)
    .extract({
      left: Math.ceil(rect.x),
      top: Math.ceil(rect.y),
      width: Math.floor(rect.width) - 1,
      height: Math.floor(rect.height) - 1,
    })
    .resize(160)
    .greyscale()
    .toBuffer();
  return (await sharp(stats).stats()).channels[0].mean;
}
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const small = width < 600,
      profile = small ? "touch" : "desktop";
    const page = await browser.newPage({ viewport: { width, height }, isMobile: small, hasTouch: small });
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => report.errors.push([profile, e.message]));
    page.on("console", (e) => {
      if (e.type() === "error") report.errors.push([profile, e.text()]);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) report.errors.push([profile, r.status(), r.url()]);
    });
    await page.addInitScript(startVitals);
    await page.goto(base + "/experience?audit=1&software=webgl");
    const shots = [],
      attempt = { width, height, shots, route: [], cut: {}, rail: [] };
    report.profiles.push(attempt);
    await mkdir(out + "/" + profile, { recursive: true });
    const click = async (locator) => (small ? locator.tap() : locator.click());
    const wait = async () =>
      page.waitForFunction(() => {
        const s = window.__heltron();
        return s.ready && !s.pending.length && s.settled;
      });
    const shot = async (id, name, extra = {}) => {
      await wait();
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      );
      const path = profile + "/" + id + ".png";
      const m = await page.evaluate(measure),
        r = m.render;
      const issues = [...m.overlaps, ...m.outside, ...m.textCollisions];
      if (m.overflow || r.maxCalls >= 100 || issues.length)
        report.errors.push([profile, id, m.overflow, r.maxCalls, issues]);
      const box = r.geometryBounds;
      if (box?.ndc) {
        const [[x0, y0], [x1, y1]] = box.ndc;
        if (Math.min(x0, y0) < -1 || Math.max(x1, y1) > 1)
          report.errors.push([profile, id, "framing", box.ndc]);
      }
      const bytes = await page.screenshot({ path: out + "/" + path });
      const photo = { path, name, render: r, issues, overflow: m.overflow, ...extra };
      shots.push(photo);
      console.log(profile, id, r.drawCalls, issues.length);
      return { bytes, m };
    };
    await goTo(page, 0.2);
    const on = await shot("room", "Grid supply");
    attempt.cut.before = await luminosity(on.bytes, on.m.art);
    // With software WebGL a readback can take longer than the 400 ms event.
    // Capture the actual outage on a hardware GPU without modifying time.
    if (host) {
      await click(page.locator("[data-outage]"));
      await page.waitForFunction(() => window.__heltron().power === 0);
      const capture = await page.screenshot({ path: out + "/" + profile + "/cut.png" });
      attempt.cut.dark = await luminosity(capture, on.m.art);
      shots.push({
        path: profile + "/cut.png",
        name: "Grid off",
        render: { drawCalls: (await page.evaluate(() => window.__heltron())).drawCalls },
      });
      await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
      const after = await shot("relay", "Inverter takeover");
      attempt.cut.after = await luminosity(after.bytes, after.m.art);
      if (attempt.cut.dark >= attempt.cut.before * 0.5 || attempt.cut.after < attempt.cut.before * 0.85)
        report.errors.push([profile, "room lighting", attempt.cut]);
    }
    // This tap changes both the household and the model loaded for the bay.
    // A settled 208 W frame is still the old view. Observe both commits
    // before asking the browser for the next native scroll position.
    await click(page.locator('[data-device="laptop"] > button'));
    await page.waitForFunction(() => {
      const s = window.__heltron();
      return (
        document.querySelector('[data-device="laptop"] > button').getAttribute("aria-pressed") === "true" &&
        document.querySelector("[data-watts]").textContent === "273 W" &&
        s.packet === "tall200" &&
        s.ready &&
        !s.pending.length &&
        s.settled
      );
    });
    try {
      await goTo(page, 0.3);
    } catch (error) {
      report.errors.push([profile, "laptop to wire", await page.evaluate(() => window.__heltron())]);
      throw error;
    }
    attempt.laptop = await page.evaluate(() => {
      const s = window.__heltron();
      return {
        watts: document.querySelector("[data-watts]").textContent,
        packet: s.packet,
        native: s.native,
      };
    });
    assert.equal(attempt.laptop.packet, "tall200");
    assert.equal(attempt.laptop.watts, "273 W");
    const buttons = page.locator(".n-follow button");
    const count = await buttons.count();
    assert.equal(count, 5);
    for (let i = 0; i < count; i++) {
      await click(buttons.nth(i));
      await page.waitForFunction(
        (i) => document.querySelectorAll(".n-follow button")[i]?.getAttribute("aria-pressed") === "true",
        i,
      );
      await wait();
      const caption = await buttons.nth(i).textContent();
      const { m } = await shot("trace" + i, "Power for " + caption);
      attempt.route.push({ caption, camera: m.render.camera, fov: m.render.fov });
      await goTo(page, 0.348);
      await goTo(page, 0.3);
    }
    await goTo(page, 0.2);
    await click(page.locator('[data-device="laptop"] > button'));
    await wait();
    await goTo(page, 0.66);
    for (let i = 0; i < 7; i++) {
      const item = page.locator(".n-parts button").nth(i);
      const label = (await item.getAttribute("aria-label")).slice(2);
      await click(item);
      await page.waitForFunction((n) => window.__heltron().selection === n, i);
      await shot("part" + (i + 1), String(i + 1) + "   " + label);
      await click(item);
      await page.waitForFunction(() => window.__heltron().selection === null);
    }
    await click(page.getByRole("button", { name: "Charge", exact: true }));
    await shot("charge", "Boost · charge");
    await click(page.getByRole("button", { name: "Discharge", exact: true }));
    await shot("drain", "Home · discharge");
    for (const q of [0.757, 0.779, 0.813, 0.854]) {
      await goTo(page, q);
      attempt.rail.push(
        await page.evaluate((mobile) => {
          const track = document.querySelector("[data-rail]");
          const m = new DOMMatrixReadOnly(getComputedStyle(track).transform);
          return { y: scrollY, x: m.m41, t: m.m42, distance: mobile ? m.m42 : m.m41 };
        }, small),
      );
    }
    const first = attempt.rail[0];
    for (const stop of attempt.rail) {
      if (Math.abs(stop.y - first.y + stop.distance - first.distance) > 0.02)
        report.errors.push([profile, "rail", stop]);
    }
    await goTo(page, 0.833);
    for (let i = 0; i < 3; i++) {
      await shot("eye" + i, "Magic Eye · " + ["green", "dark", "clear"][i]);
      await pressObject(page, "lens", small);
      await page.waitForFunction((n) => window.__heltron().eye === n, (i + 1) % 3);
    }
    await goTo(page, 0.95);
    await click(page.locator(".n-specs summary"));
    await page.screenshot({ path: out + "/" + profile + "/specifications.png" });
    await page.keyboard.press("Escape");
    await page.close();
    await contact(out, profile, shots, small);
  }
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
