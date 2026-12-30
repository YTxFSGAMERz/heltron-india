// Native wheel regression for the two reported targets. This deliberately
// measures the physical document independently of the story mapping.
import { base, launch, nvidia, rendererName, readTrack } from "./browser.mjs";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const baseline = process.argv.includes("--baseline");
const software = process.argv.includes("--software");
const path =
  "artifacts/cutaway/" + (baseline ? "before" : software ? "software" : nvidia ? "nvidia" : "host");
await mkdir(path, { recursive: true });
const site = process.env.CUTAWAY_SITE || ".";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const report = {
  build: (await readFile(site + "/.next/BUILD_ID", "utf8")).trim(),
  profiles: [],
  errors: [],
  passed: false,
};
assert.equal(
  hash(new Uint8Array(await (await fetch(base + "/experience")).arrayBuffer())),
  hash(await readFile(site + "/.next/server/app/experience.html")),
);
const browser = await launch(
  software ? [] : ["--enable-gpu", "--use-angle=gl", ...(nvidia ? ["--force-high-performance-gpu"] : [])],
);
async function inspect(width, height, kind) {
  const mobile = kind === "touch",
    still = kind === "still",
    reported = kind === "reported";
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
    reducedMotion: still || reported ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(45000);
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") report.errors.push(e.text());
  });
  await page.addInitScript(
    ({ reported, still }) => {
      if (reported)
        localStorage.setItem(
          "heltron-home-energy-v2",
          JSON.stringify({
            version: 2,
            quantities: { "ceiling-fan": 1, "led-bulb-9w": 2, "smart-tv": 1, "wifi-router": 1, laptop: 0 },
            buyer: "replacement",
            inverter: "heavy3500",
            supply: "battery",
            hours: 4,
          }),
        );
    },
    { reported, still },
  );
  const wait = async (mode = null, y = null) => {
    await page.waitForFunction(
      ([m, top]) => {
        const s = window.__heltron?.();
        // scrollY updates before the next scroll event reaches the scene.
        const length = document.documentElement.scrollHeight - innerHeight;
        const extra =
          parseFloat(
            getComputedStyle(document.querySelector("#experience")).getPropertyValue("--scan-extra"),
          ) || 0;
        const nativeY =
          s && s.native * (length - extra) + extra * Math.max(0, Math.min(1, (s.native - 0.487) / 0.032));
        return (
          s?.ready &&
          Math.abs(nativeY - scrollY) < 1 &&
          s.settled &&
          !s.pending.length &&
          (m === null || s.appliedOptical === m) &&
          (top === null || scrollY === top) &&
          getComputedStyle(document.querySelector(".n-beat.is-current .n-sheet")).opacity === "1" &&
          document.querySelector(".n-controls, .n-progress") === null
        );
      },
      [mode, y],
    );
  };
  const read = () =>
    page.evaluate(() => {
      const s = window.__heltron(),
        field = document.querySelector('[aria-label="Section depth"]');
      return {
        y: scrollY,
        mode: s.appliedOptical,
        sectionFilm: s.sectionFilm,
        slider: field?.valueAsNumber ?? null,
        output: field?.parentElement.querySelector("output").textContent ?? null,
        depth: s.slice * 100,
        cap: s.footprint?.cap,
        peak: s.maxCalls,
        canvas: document.querySelectorAll("canvas").length,
        overflow: document.documentElement.scrollWidth - innerWidth,
        frames: s.frames,
      };
    });
  const tab = async (mode) => {
    await page.getByRole("button", { name: mode, exact: true }).click();
    await wait(mode);
  };
  const jump = async (mode) => {
    await page
      .locator("#view-" + mode)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "start" }));
    await wait(mode);
  };
  const shot = async (name) => page.screenshot({ path: path + "/" + kind + "-" + name + ".png" });
  const verify = (s) => {
    assert.equal(s.canvas, 1);
    assert.ok(s.peak < 100);
    assert.equal(s.overflow, 0);
    if (s.mode === "Cutaway") {
      if (!baseline) {
        assert.equal(s.sectionFilm.status, "ready");
        assert.equal(s.sectionFilm.style, "stepped");
        assert.equal(s.sectionFilm.weight, 1);
        assert.equal(s.sectionFilm.frame, s.slider);
      }
      assert.ok(Number.isFinite(s.cap));
      assert.equal(s.slider, Math.round(s.depth));
      assert.equal(s.output, s.slider + "%");
    }
  };
  // Positioning the native scrollbar is still precise. A wheel or a
  // completed swipe now selects a whole shot, tested independently below.
  const scrub = async (px) => {
    const y = await page.evaluate(() => scrollY);
    await page.evaluate((d) => window.scrollBy({ top: d, behavior: "instant" }), px);
    await wait(null, y + px);
    const s = await read();
    verify(s);
    assert.equal(s.y - y, px);
    return s;
  };
  try {
    await page.goto(base + "/experience?audit=1&software=webgl#view-Cutaway", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await wait("Cutaway");
    const profile = {
      kind,
      width,
      height,
      gpu: await rendererName(page),
      meta: await page.evaluate(() => ({
        sku: document.querySelector(".n-studio h2").textContent,
        note: document.querySelector(".n-studio .n-note").textContent,
        height: document.documentElement.scrollHeight - innerHeight,
        reduced: document.querySelector(".nexus").dataset.reduced,
        stops: Object.fromEntries(
          [...document.querySelectorAll(".n-anchor")].map((e) => [
            e.id,
            Math.round(e.getBoundingClientRect().top + scrollY),
          ]),
        ),
      })),
      center: await read(),
      passes: [],
    };
    report.profiles.push(profile);
    console.log(
      kind,
      profile.meta.sku,
      profile.meta.note,
      profile.center.y,
      profile.center.mode,
      profile.center.depth,
    );
    if (reported) {
      assert.match(profile.meta.sku, /100TT/);
      assert.match(profile.meta.note, /1 of 4/);
    }
    assert.equal(profile.meta.reduced, String(still || reported));
    verify(profile.center);
    assert.equal(profile.center.slider, 50);
    await shot("center");
    const track = await readTrack(page);
    const slider = page.getByRole("slider", { name: "Section depth" });
    const target = async (area) => {
      if (area === "scene") await page.locator(".n-art").hover();
      else await slider.hover();
    };
    for (const [area, sign] of [
      ["scene", 1],
      ["slider", -1],
    ]) {
      if (sign < 0) await tab("Cutaway");
      await target(area);
      const bounds = await page
        .locator(area === "scene" ? ".n-art" : ".n-studio .n-range input")
        .boundingBox();
      const hit = [bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, area];
      await page.mouse.move(hit[0], hit[1]);
      if (reported)
        assert.ok(
          await page.evaluate(
            ([x, y, area]) =>
              !!document.elementFromPoint(x, y)?.closest(area === "scene" ? ".n-art" : ".n-range"),
            hit,
          ),
          "The reported pointer must be over the corresponding control",
        );
      await wait("Cutaway");
      const pass = { area, sign, samples: [await read()] };
      profile.passes.push(pass);
      for (let k = 1; k <= 16; k++) {
        const last = pass.samples.at(-1);
        const item = await scrub(sign * 120);
        pass.samples.push(item);
        if (k === 1 || k === 2 || k === 4) await shot(area + "-" + k);
        if (item.mode !== "Cutaway") break;
        assert.equal(item.slider, Math.round(item.depth));
        {
          const delta = sign * (item.depth - last.depth);
          assert.ok(delta > 0, "A 120px scrollbar movement should reveal more of the section");
          if (!baseline) assert.ok(delta <= 6, "More than six percentage points per 120px");
        }
      }
      const end = pass.samples.at(-1);
      console.log(kind, area, pass.samples.map((s) => s.slider ?? s.mode).join(" → "));
      assert.equal(end.mode, sign > 0 ? "Thermal" : "X-ray");
      if (!baseline) assert.ok(pass.samples.length >= 7, "The free slider/scrollbar range was shortened");
      if (!baseline) {
        await tab("Cutaway");
        await target(area);
        await page.mouse.wheel(0, sign);
        await wait(sign > 0 ? "Thermal" : "X-ray", track.at(sign > 0 ? 0.534 : 0.473));
        await page.mouse.wheel(0, -sign);
        await wait("Cutaway", track.at(0.503));
        assert.equal((await read()).slider, 50);
        pass.checkpoint = true;
      }
    }
    if (!baseline && reported) {
      // Cross either edge at trackpad granularity. Check the actual plane on
      // the first presented frame as well as the direction of every later one.
      profile.entries = [];
      for (const sign of [1, -1]) {
        const edge = profile.center.y - sign * 710;
        const start = edge - sign * 12;
        await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), start);
        await wait(sign > 0 ? "X-ray" : "Thermal", start);
        await target("scene");
        await page.evaluate(() => {
          window.scanFrames = [];
          const record = () => {
            const s = window.__heltron();
            if (s.appliedOptical === "Cutaway" && s.frames !== window.scanFrames.at(-1)?.frame)
              window.scanFrames.push({
                frame: s.frames,
                depth: s.slice * 100,
                cap: s.footprint?.cap,
                y: scrollY,
              });
            window.scanLoop = requestAnimationFrame(record);
          };
          record();
        });
        await scrub(sign * 24);
        for (let i = 0; i < 12; i++)
          await page.evaluate((d) => window.scrollBy({ top: d, behavior: "instant" }), sign * 8);
        await wait("Cutaway", start + sign * 120);
        const samples = await page.evaluate(() => {
          cancelAnimationFrame(window.scanLoop);
          return window.scanFrames;
        });
        assert.ok(samples.length >= 2);
        assert.ok(
          Math.abs(samples[0].depth - (sign > 0 ? 21 : 79)) < 1,
          "Cutaway entered on the wrong plane",
        );
        for (let i = 1; i < samples.length; i++) {
          const a = samples[i - 1],
            b = samples[i];
          assert.ok(
            sign * (b.depth - a.depth) >= -0.001 && sign * (a.cap - b.cap) >= -1e-6,
            "The plane moved against the wheel",
          );
        }
        assert.ok(sign * (samples.at(-1).depth - samples[0].depth) > 3);
        profile.entries.push({ sign, frames: samples.length, first: samples[0], last: samples.at(-1) });
      }
      console.log(
        "First scan frames",
        profile.entries.map((e) => e.first.depth.toFixed(2)),
      );
    }
    await tab("Cutaway");
    if (mobile) {
      // Use actual browser touch events. Rest before lifting to remove
      // momentum from the travel measurement, without changing scroll policy.
      const dev = await page.context().newCDPSession(page);
      const box = await page.locator("canvas").boundingBox();
      const event = (type, offset) =>
        dev.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd" ? [] : [{ x: box.x + box.width / 2, y: box.y + box.height / 2 + offset }],
        });
      profile.swipes = [];
      for (const sign of [1, -1]) {
        const from = await read();
        await event("touchStart", 0);
        for (let n = 1; n <= 14; n++) await event("touchMove", -sign * n * 8);
        // While the finger is down the section follows the finger 1:1.
        await page.waitForTimeout(175);
        await page.waitForFunction(([old, sign]) => sign * (scrollY - old) > 60, [from.y, sign]);
        await wait("Cutaway");
        const to = await read();
        verify(to);
        const delta = sign * (to.y - from.y);
        const points = sign * (to.depth - from.depth);
        assert.ok(delta <= 115 && points > 2 && points < 6);
        profile.swipes.push({ sign, delta, points, from: from.output, to: to.output });
        await event("touchEnd", 0);
        if (!baseline) {
          await wait(sign > 0 ? "Thermal" : "X-ray", track.at(sign > 0 ? 0.534 : 0.473));
          await tab("Cutaway");
          await wait("Cutaway", track.at(0.503));
        }
      }
      await dev.detach();
      console.log("Touch swipes", profile.swipes);
    }
    if (!baseline && !still) {
      // Even when the first manual value is the auto control's original
      // default, its text must take over from the frame loop immediately.
      const displaced = await scrub(120);
      assert.ok(displaced.slider > 50);
      await page.locator('[aria-label="Section depth"]').evaluate((field) => field.focus());
      for (let i = displaced.slider; i > 50; i--) {
        await page.keyboard.press("ArrowLeft");
        const { slider: position, output } = await read();
        assert.equal(position, i - 1);
        assert.equal(output, position + "%");
      }
      await wait("Cutaway");
      assert.equal((await scrub(120)).output, "50%");
    }
    await slider.press("Home");
    await wait("Cutaway");
    await page.waitForFunction(() => Math.abs(window.__heltron().slice - 0.03) < 0.0001);
    const held = await scrub(120);
    assert.equal(held.slider, 3);
    await slider.press("End");
    await page.waitForFunction(() => Math.abs(window.__heltron().slice - 0.97) < 0.0001);
    await wait("Cutaway");
    profile.manual = [held, await read()];
    verify(profile.manual[1]);
    assert.equal(profile.manual[1].slider, 97);
    await jump("Thermal");
    await tab("Cutaway");
    assert.equal((await read()).slider, 50);
    profile.cleared = true;
  } catch (e) {
    await shot("failure").catch(() => {});
    throw e;
  } finally {
    await page.close();
  }
}
try {
  await inspect(1190, 509, "reported");
  if (!baseline) {
    await inspect(1440, 900, "desktop");
    await inspect(390, 844, "touch");
    await inspect(1190, 509, "still");
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await browser.close();
  await writeFile(path + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
console.log("PASS", path);
