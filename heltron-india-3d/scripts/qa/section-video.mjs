import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import sharp from "sharp";
import { base, launch, savedReplacement, followSystemMotion, readTrack } from "./browser.mjs";
import { createHash } from "node:crypto";

const preview = process.argv.includes("--preview");
const out = preview ? ".work/sequence/preview/no-webgl" : "artifacts/sections/no-webgl";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const report = {
  build: preview ? "preview" : (await readFile(".next/BUILD_ID", "utf8")).trim(),
  errors: [],
  profiles: [],
  passed: false,
};
await mkdir(out, { recursive: true });
const browser = await launch(["--disable-webgl"]);
try {
  for (const [name, width, height, still, mobile] of [
    ["compact", 1190, 509, false, false],
    ["touch", 390, 844, false, true],
    ["still", 1440, 900, true, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: mobile ? 2 : 1,
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: still ? "reduce" : "no-preference",
    });
    const files = new Set();
    page.on("request", (r) => {
      if (r.url().includes("/sections/")) files.add(r.url().split("/").pop());
    });
    page.on("pageerror", (err) => report.errors.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push(m.text().slice(0, 200));
    });
    page.setDefaultTimeout(20000);
    if (!mobile) await page.addInitScript(savedReplacement);
    if (still) await page.addInitScript(followSystemMotion);
    await page.goto(base + "/experience#view-Cutaway", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const video = page.locator(".n-art video");
    const slider = page.getByRole("slider", { name: "Section depth" });
    const wait = async (n) => {
      await page.waitForFunction((n) => {
        const v = document.querySelector(".n-art video");
        const bar = document.querySelector('.n-studio input[type="range"]');
        return (
          v &&
          v.readyState >= 2 &&
          v.paused &&
          !v.seeking &&
          Number(v.dataset.frame) === n &&
          bar?.valueAsNumber === n &&
          Math.floor(v.currentTime * 24) + 3 === n
        );
      }, n);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    };
    try {
      await wait(50);
      assert.equal(await page.locator("canvas").count(), 0);
      assert.equal(await page.getByRole("combobox", { name: "Cut style" }).count(), 0);
      const clip = await page.locator(".n-art").boundingBox();
      const frame = async (id) => {
        const raw = await page.screenshot({ clip, path: out + "/" + name + "-" + id + ".png" });
        const top = await sharp(raw).metadata();
        const cropped = await sharp(raw)
          .extract({ left: 0, top: 0, width: top.width, height: Math.floor(top.height * 0.3) })
          .raw()
          .toBuffer();
        return { top: hash(cropped), full: hash(await sharp(raw).raw().toBuffer()) };
      };
      await page.screenshot({ path: out + "/" + name + ".png" });
      const first = await frame("mid");
      const track = await readTrack(page);
      const visit = async (p) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(p));
      await visit(0.491);
      await wait(28);
      const low = await frame("low");
      assert.notEqual(low.full, first.full);
      await visit(0.515);
      await wait(72);
      const high = await frame("high");
      assert.equal(low.top, high.top);
      assert.notEqual(high.full, low.full);
      await visit(0.503);
      await wait(50);
      assert.deepEqual(await frame("back"), first);
      await slider.focus();
      await slider.press("End");
      await wait(97);
      for (let i = 0; i < 7; i++) await slider.press("PageDown");
      await slider.press("Home");
      await wait(3);
      assert.equal((await frame("first")).top, first.top);
      const seek = await video.evaluate((v) => ({
        w: v.videoWidth,
        h: v.videoHeight,
        seconds: v.duration,
        frame: v.dataset.frame,
        muted: v.muted,
      }));
      assert.ok(seek.muted);
      const select = page.getByRole("combobox", { name: "Model to inspect" });
      if (!mobile) {
        await select.selectOption("PULSE1600");
        await wait(3);
        await page.waitForFunction(() =>
          document.querySelector(".n-art video").currentSrc.endsWith("pulse1600.mp4"),
        );
        await slider.press("End");
        await wait(97);
      }
      await visit(0.446);
      await page.waitForFunction(
        () =>
          !document.querySelector(".n-section-still video") &&
          !!document.querySelector('.n-shot-film[data-take$="-front"] video[data-show]'),
      );
      assert.ok(files.size >= 2 && [...files].every((path) => /\.(mp4|webp)$/.test(path)));
      report.profiles.push({ name, width, height, still, files: [...files], seek, returnedIdentical: true });
      console.log(name, seek);
    } catch (error) {
      console.log(
        name,
        await page.evaluate(() => {
          const v = document.querySelector(".n-art video");
          return [
            v?.currentTime,
            v?.dataset.frame,
            v?.readyState,
            v?.error?.message,
            document.querySelector('.n-studio input[type="range"]')?.value,
            scrollY,
            document.querySelector(".nexus").dataset.failed,
          ];
        }),
        report.errors,
      );
      throw error;
    } finally {
      await page.close();
    }
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await browser.close();
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
