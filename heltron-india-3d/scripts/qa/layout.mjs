/** Additional responsive coverage. Explicitly disable WebGL here to stress
 * the HTML controls, fallback posters, dynamic buyer row and clipping slider.
 * The interactive renderer is covered separately by motion-audit. */
import { launch, base, followSystemMotion, readTrack } from "./browser.mjs";
import { measure, startVitals } from "./document.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const browser = await launch(["--disable-webgl"]);
const out = "artifacts/audit";
await mkdir(out, { recursive: true });
const profiles = [
  [320, 568],
  [360, 640],
  [360, 800],
  [375, 667],
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [609, 509],
  [768, 1024],
  [820, 1180],
  [844, 390],
  [896, 414],
  [932, 430],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
];
// The short landscape view puts the load and inverter link next to the
// headline. Include its breakpoint and the original browser comment size.
const extraSwitchProfiles = [
  [344, 882],
  [540, 720],
  [599, 600],
  [600, 385],
  [680, 532],
  [760, 720],
  [858, 601],
];
const errors = [],
  results = [],
  switches = [];
try {
  for (const profile of [...profiles, ...extraSwitchProfiles]) {
    const [width, height] = profile;
    const small = width < 962;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: small,
      isMobile: small,
      reducedMotion: "reduce",
    });
    page.on("pageerror", (error) => errors.push([width, height, error.message]));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push([width, height, m.text()]);
    });
    await page.addInitScript(startVitals);
    await page.addInitScript(followSystemMotion);
    await page.goto(base + "/#builder");
    await page.waitForSelector("[data-failed=true]");
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.chapter === "1");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("button", { name: "A replacement", exact: true }).click();
    const row = { width, height, stops: [] };
    const general = profiles.includes(profile);
    if (general) results.push(row);
    const inspect = async (progress, view = "") => {
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const data = await page.evaluate(measure);
      const poster = page.locator(".n-art img");
      await poster.evaluate((img) => img.decode());
      if (
        data.outside.length ||
        data.textCollisions.length ||
        data.overflow ||
        data.art.height < 110 ||
        data.canvas !== 0 ||
        data.stages !== 1
      ) {
        const bad = [
          width,
          height,
          progress,
          view,
          data.overflow,
          Math.round(data.art.height),
          data.outside.slice(0, 6),
          data.textCollisions.slice(0, 4),
        ];
        errors.push(bad);
        console.log("Layout issue", ...bad);
        await page.screenshot({
          path: ".work/layout-" + width + "-" + height + "-" + progress + view + ".png",
        });
      }
      const record = {
        progress,
        chapter: data.active,
        textRanges: data.visibleTextRanges,
        artHeight: Math.round(data.art.height),
        overflow: data.overflow,
      };
      if (view) switches.push({ width, height, view, ...record });
      else row.stops.push(record);
    };
    const stops = general ? [0, 0.18, 0.3, 0.39, 0.5, 0.65, 0.8, 0.833, 0.879, 0.95] : [0.18, 0.39];
    const track = await readTrack(page);
    for (const progress of stops) {
      const top = track.at(progress);
      await page.evaluate((top) => scrollTo(0, top), top);
      await page.waitForFunction((v) => {
        const { transform } = getComputedStyle(document.querySelector(".n-progress i"));
        return Math.abs(new DOMMatrixReadOnly(transform).a - v) < 0.002;
      }, top / track.total);
      if (progress === 0.5) await page.getByRole("button", { name: "Cutaway", exact: true }).click();
      if (general) await inspect(progress);
      if (progress === 0.18) {
        await inspect(progress, "room-on");
        await page.locator(".n-look").click();
        await inspect(progress, "bay-on");
        await page.locator(".n-planner").getByRole("button", { name: "Turn inverter off" }).click();
        await page.waitForSelector('.nexus[data-supply="off"]');
        await inspect(progress, "bay-off");
        await page.locator(".n-look").click();
        await inspect(progress, "room-off");
        await page.locator(".n-planner").getByRole("button", { name: "Turn inverter on" }).click();
        await page.waitForSelector('.nexus[data-supply="mains"]');
      }
      if (progress === 0.39) {
        await inspect(progress, "pedestal-on");
        await page.locator(".n-current .n-key-action").press("Enter");
        await page.waitForSelector('.nexus[data-supply="off"]');
        await inspect(progress, "pedestal-off");
        await page.locator(".n-current").getByRole("button", { name: "Turn inverter on" }).click();
        await page.waitForSelector('.nexus[data-supply="mains"]');
      }
    }
    console.log(width, height, row.stops.length, "journey views and six power states");
    await page.close();
  }
} finally {
  await browser.close();
  await writeFile(out + "/layout.json", JSON.stringify({ results, switches, errors }, null, 2) + "\n");
}
assert.deepEqual(errors, []);
assert.equal(switches.length, (profiles.length + extraSwitchProfiles.length) * 6);
console.log(
  "Fallback layout checks passed",
  results.length,
  "journey sizes,",
  switches.length,
  "inverter views",
);
