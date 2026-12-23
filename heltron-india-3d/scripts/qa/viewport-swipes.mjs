// A phone may resize with the original finger still on the display.
// Exercise that case on both a stable and a changing scroll distance.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { base, expectedStops, goTo, launch, nvidia, readTrack, rendererName } from "./browser.mjs";

const frames = process.argv.includes("--frames");
const browser = await launch(frames ? ["--disable-webgl", "--disable-gpu"] : ["--enable-gpu", "--use-angle=gl"]);
const profile = frames ? "frames" : nvidia ? "nvidia" : "host";
const result = { profile, errors: [], steps: [] };
const phone = { width: 390, height: 826 };
const landscape = { width: 826, height: 390 };
const tablet = { width: 820, height: 1180 };
const split = { width: 590, height: 680 };
const wide = { width: 1180, height: 820 };

// Initial checkpoint, direction, change, first changing frame, starting
// viewport and optional ending viewport. The finger lifts at step seven.
const cases = [
  [15, -1, "bars", 1], [9, -1, "bars", 3], [14, -1, "bars", 4], [2, -1, "bars", 6],
  [7, 1, "bars", 2], [2, 1, "bars", 4], [0, 1, "bars", 6], [8, 1, "bars", 7],
  [9, -1, "fixed", 3], [15, -1, "fixed", 1], [8, 1, "fixed", 3], [2, 1, "fixed", 2],
  [2, -1, "bars", 4, landscape], [15, -1, "bars", 5, landscape],
  [15, -1, "turn", 3], [7, 1, "turn", 4], [2, 1, "turn", 5, landscape, phone],
  [14, -1, "turn", 7], [1, 1, "turn", 9], [11, -1, "turn", 10, landscape, phone],
  [8, 1, "turn", 4, tablet, wide], [5, -1, "turn", 5, split, phone],
];
try {
  const page = await browser.newPage({ viewport: phone, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true });
  page.on("pageerror", (e) => result.errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") result.errors.push(e.text());
  });
  const cdp = await page.context().newCDPSession(page);
  await page.goto(base + "/?audit=1");
  await page.waitForSelector(frames ? "[data-failed=true]" : "[data-ready=true]");
  if (!frames) {
    result.renderer = await rendererName(page);
    for (const at of [0.178, 0.393, 0.446, 0.503, 0.664, 0.833, 0.8795, 1]) await goTo(page, at);
  }
  for (const [from, direction, action, first, initial = phone, target = landscape] of cases) {
    const { width, height } = initial;
    await page.evaluate(() => document.querySelector("#experience").style.removeProperty("--run"));
    await page.setViewportSize(initial);
    await page.waitForTimeout(300);
    const track = await readTrack(page);
    if (action === "fixed") {
      // Simulate a dynamic viewport with a constant small viewport unit.
      await page.evaluate((run) => document.querySelector("#experience").style.setProperty("--run", run + "px"), track.run);
    }
    if (frames) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), track.at(expectedStops[from]));
    } else await goTo(page, expectedStops[from]);
    await page.waitForTimeout(340);
    const x = initial === landscape ? 624 : 162;
    const startY = direction < 0 ? 110 : 248;
    for (let i = 0; i < 13; i++) {
      if (i <= 7) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : i === 7 ? "touchEnd" : "touchMove",
          touchPoints: i === 7 ? [] : [{ x, y: startY - direction * 12 * i, id: 1 }],
        });
      }
      if (action === "turn") {
        if (i === first) await page.setViewportSize(target);
      } else if (i >= first && i - first < 6) {
        await page.setViewportSize({ width, height: height + direction * (i - first + 1) * 10 });
      }
      await page.waitForTimeout(39);
    }
    await page.waitForTimeout(1750);
    const goal = (await readTrack(page)).at(expectedStops[from + direction]);
    const end = await page.evaluate(() => {
      const s = window.__heltron?.();
      const art = document.querySelector(".n-art").getBoundingClientRect();
      return {
        y: scrollY,
        width: innerWidth,
        height: innerHeight,
        ready: s?.ready,
        fits: !s || (Math.abs(art.width - s.width) < 1 && Math.abs(art.height - s.height) < 1),
        overflow: document.documentElement.scrollWidth - innerWidth,
        chapter: Number(document.querySelector("#experience").dataset.chapter),
      };
    });
    const success = Math.abs(goal - end.y) <= 1 && end.fits && end.overflow === 0 && (frames || end.ready);
    result.steps.push({ from, direction, action, first, initial, goal, end, success });
    console.log(profile, action, from, direction, first, success ? "PASS" : "FAIL", end.y, goal);
  }
  await mkdir("artifacts/return", { recursive: true });
  await writeFile("artifacts/return/swipes-" + profile + ".json", JSON.stringify(result, null, 2) + "\n");
  assert.ok(result.steps.every((s) => s.success), "Swipe lost or projection stale after a viewport change");
  assert.deepEqual(result.errors, []);
} finally {
  await browser.close();
}
