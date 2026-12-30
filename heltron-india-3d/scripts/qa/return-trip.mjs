// Exercise the reverse path with real wheel input, including the dwell
// that used to discard the shaders needed for the first reverse wipe.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { base, goTo, launch, nvidia, readTrack, rendererName, savedReplacement } from "./browser.mjs";

const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
const output = "artifacts/return";
await mkdir(output, { recursive: true });
const audit = { errors: [], passed: false, rotations: [] };
try {
  const open = async (mobile, lowMemory = false) => {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      deviceScaleFactor: mobile ? 2 : 1,
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.on("pageerror", (error) => audit.errors.push(error.message));
    page.on("console", (m) => {
      if (m.type() === "error" || /GL_INVALID/.test(m.text())) audit.errors.push(m.text());
    });
    if (mobile) await page.addInitScript(savedReplacement);
    if (lowMemory) await page.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
    });
    await page.goto(base + "/experience?audit=1");
    await goTo(page, 0);
    return page;
  };
  const page = await open(false);
  audit.renderer = await rendererName(page);
  const track = await readTrack(page);
  const settle = async (at) => {
    await page.waitForFunction(
      (goal) => {
        const view = window.__heltron();
        return Math.abs(scrollY - goal) < 1.1 && view.ready && view.settled && !document.querySelector("[data-travelling]");
      }, track.at(at), { timeout: 9000 },
    );
  };
  const observe = (view = page) => view.evaluate(() => {
    window.intervals = [];
    window.longFrames = [];
    let previous = 0;
    window.unready = 0;
    const tick = (time) => {
      const state = window.__heltron();
      if (previous) {
        const interval = time - previous;
        window.intervals.push(interval);
        if (interval > 50) {
          const { active, p, pending, programs } = state;
          window.longFrames.push({ interval, active, p, pending, programs });
        }
      }
      previous = time;
      if (!state.ready) window.unready++;
      window.observation = requestAnimationFrame(tick);
    };
    window.observation = requestAnimationFrame(tick);
  });
  const read = (view = page) => view.evaluate(() => {
    cancelAnimationFrame(window.observation);
    const intervals = window.intervals.sort((a, b) => a - b);
    return {
      y: scrollY,
      frames: intervals.length,
      over50: intervals.filter((t) => t > 50).length,
      p95: intervals[Math.floor(intervals.length * 0.95)],
      longest: intervals.at(-1),
      longFrames: window.longFrames,
      unready: window.unready,
    };
  });
  for (const at of [0.178, 0.446, 0.503, 0.833, 0.8795, 1]) await goTo(page, at);
  await page.waitForTimeout(13000);
  const loads = [];
  page.on("request", (r) => {
    if (r.url().includes("/models/")) loads.push(r.url());
  });
  await observe();
  await page.mouse.wheel(0, -1);
  await settle(0.8795);
  audit.returnAfterPause = { ...(await read()), loads: [...loads] };
  console.log("From report after pause", audit.returnAfterPause);
  assert.equal(audit.returnAfterPause.unready, 0);
  assert.deepEqual(audit.returnAfterPause.loads, []);

  await goTo(page, 1);
  await observe();
  // The next gesture often precedes the end of the previous smooth scroll.
  for (let i = 0; i < 15; i++) {
    await page.mouse.wheel(0, -60);
    await page.waitForTimeout(490);
  }
  await settle(0);
  audit.rapid = { ...(await read()), loads };
  console.log("15 consecutive upward inputs", audit.rapid);
  assert.ok(audit.rapid.frames > 15);
  assert.equal(audit.rapid.y, 0);
  assert.equal(audit.rapid.unready, 0);
  assert.deepEqual(loads, []);
  // Small, steady trackpad deltas used to pin the camera on the first
  // stop even when the document had gone well past it. A single short
  // or decaying flick is still just one stop.
  await goTo(page, 0.473);
  await page.waitForTimeout(300);
  // Ease off after the first impulse, continuing at a softer steady pace.
  await page.mouse.wheel(0, -40);
  await page.waitForTimeout(16);
  const distance = track.at(0.473) - track.at(0.446);
  for (let i = 0; i < Math.ceil(distance / 8) + 10; i++) {
    await page.mouse.wheel(0, -8);
    await page.waitForTimeout(16);
  }
  await settle(0.393);
  audit.slowStroke = await page.evaluate(() => scrollY);

  // On a busy phone or laptop, wheel events may be further apart than
  // the delay for one notch. No native landing should feed back into
  // the stroke or carry a 512 px movement across the rest of the site.
  await goTo(page, 0.446);
  await page.waitForTimeout(300);
  for (let i = 0; i < Math.ceil(distance / 8) + 10; i++) {
    await page.mouse.wheel(0, 8);
    await page.waitForTimeout(i % 5 === 3 ? 105 : 16);
  }
  await settle(0.503);
  audit.delayedStroke = await page.evaluate(() => scrollY);
  await goTo(page, 0.534);
  await page.waitForTimeout(300);
  for (let i = 0; i < 31; i++) {
    await page.mouse.wheel(0, Math.round(-84 * Math.pow(0.91, i)));
    await page.waitForTimeout(16);
  }
  await settle(0.503);
  audit.trackpadTail = await page.evaluate(() => scrollY);
  await page.close();

  // Check pixels after restoring the static room maps, the selected battery
  // and each comparison model. Keep a hash in the QA process, not a frame cache.
  const room = await browser.newPage({ viewport: { width: 1080, height: 740 }, reducedMotion: "reduce" });
  room.on("pageerror", (error) => audit.errors.push(error.message));
  room.on("console", (m) => {
    if (m.type() === "error" || /GL_INVALID/.test(m.text())) audit.errors.push(m.text());
  });
  await room.goto(base + "/experience?audit=1&capture=1");
  const sample = async () => {
    const pixels = {};
    for (const at of [0.178, 0.446, 0.833, 0.8795]) {
      await goTo(room, at);
      const image = await room.evaluate(async (pose) => {
        for (let j = 0; j < 3; j++) await window.__heltronFrame(1.4, { at: pose });
        return window.__heltronFrame(1.4, { at: pose });
      }, at);
      pixels[at] = createHash("sha256").update(image).digest("hex");
    }
    return pixels;
  };
  const original = await sample();
  audit.pixels = [original];
  audit.recoveries = 0;
  for (let i = 1; i <= 2; i++) {
    await room.evaluate(() => {
      window.extension = document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context");
      window.extension.loseContext();
    });
    await room.waitForFunction(() => window.__heltron().lost);
    await room.waitForTimeout(400);
    await room.evaluate(() => window.extension.restoreContext());
    await room.waitForFunction((n) => window.__heltron().restores === n && window.__heltron().ready, i);
    await room.waitForTimeout(300);
    const restored = await sample();
    audit.pixels.push(restored);
    assert.deepEqual(restored, original, "Appearance changed after WebGL context recovery");
    audit.recoveries++;
  }
  await room.close();

  const phone = await open(true);
  for (const at of [0.178, 0.503, 0.664, 0.8795, 1]) {
    await goTo(phone, at);
    for (const [width, height] of [[844,390],[390,844],[568,320],[320,568],[820,1180],[412,915]]) {
      await phone.setViewportSize({ width, height });
      await phone.waitForFunction(([w,h]) => {
        const s = window.__heltron();
        const rect = document.querySelector(".n-art").getBoundingClientRect();
        return innerWidth === w && innerHeight === h && s.ready &&
          Math.abs(rect.width - s.width) < 1 && Math.abs(rect.height - s.height) < 1;
      }, [width,height]);
      await phone.waitForTimeout(260);
      const goal = (await readTrack(phone)).at(at);
      const result = await phone.evaluate(() => {
        const {width, height, native} = window.__heltron();
        return { width, height, native, y: scrollY, overflow: document.documentElement.scrollWidth - innerWidth };
      });
      audit.rotations.push({ at, width, height, goal, result });
      assert.ok(Math.abs(result.y - goal) <= 1, JSON.stringify(audit.rotations.at(-1)));
      assert.ok(result.height > 110 && result.width > 150);
      assert.equal(result.overflow, 0);
    }
  }
  // Exercise the repeated same-width changes of a mobile browser's bars.
  // The story and projection must still agree when the allocation is trimmed.
  audit.bars = [];
  for (const [width, height, at] of [[390, 770, 0.178], [816, 320, 0.473]]) {
    await phone.setViewportSize({ width, height });
    await phone.waitForTimeout(300);
    await goTo(phone, at);
    await phone.waitForTimeout(300);
    const before = await phone.evaluate(() => window.__heltron().reallocations);
    const path = Array.from({ length: 18 }, (_, i) => (i + 1) * 4);
    for (const dy of [...path, ...path.slice(0, -1).reverse(), 0]) {
      await phone.setViewportSize({ width, height: height + dy });
      await phone.waitForTimeout(22);
    }
    await phone.waitForFunction(([w, h]) => {
      const s = window.__heltron();
      return innerWidth === w && innerHeight === h && s.ready && s.settled &&
        s.height === s.backingHeight && s.width === s.backingWidth && !s.slow;
    }, [width, height]);
    await phone.waitForTimeout(240);
    const result = await phone.evaluate((first) => {
      const { width, height, backingWidth, backingHeight, reallocations, native } = window.__heltron();
      return { width, height, backingWidth, backingHeight, native, allocations: reallocations - first };
    }, before);
    audit.bars.push(result);
    assert.equal(result.height, result.backingHeight);
    assert.equal(result.width, result.backingWidth);
    assert.ok(Math.abs(result.native - at) <= 0.00012, "Drift during height changes");
    assert.ok(result.allocations < 12, JSON.stringify(result));
  }
  console.log("Drawing buffer changes for 36 height steps", audit.bars.map((b) => b.allocations));
  await phone.close();

  // Exercise both exits from a parked lab. A device-memory override
  // selects the portable budget on the actual test adapter.
  const low = await open(true, true);
  const path = await readTrack(low);
  const repeats = [];
  low.on("request", (r) => {
    if (r.url().includes("/models/")) repeats.push(r.url());
  });
  for (const at of [0.178, 0.393, 0.446, 0.503, 0.664, 0.833, 0.8795, 1]) await goTo(low, at);
  const sampleMemory = () => low.evaluate(() => {
    const { quality, programs, geometry, textures } = window.__heltron();
    return { quality, programs, geometry, textures };
  });
  audit.warm = await sampleMemory();
  assert.equal(audit.warm.quality, "efficient");
  audit.mobileReturn = [];
  for (const [delta, at] of [[-45, 0.393], [45, 1]]) {
    await goTo(low, 0.664);
    await low.waitForFunction(n => {
      const s = window.__heltron();
      return s.ready && s.settled && !s.pending.length && s.geometry < n &&
        s.parked.includes("dusk_home_stage") && s.parked.includes("auto_smf") &&
        s.parked.includes("smart_lifepo4");
    }, audit.warm.geometry, { timeout: 12500 });
    const idle = await sampleMemory();
    assert.ok(idle.textures < audit.warm.textures);
    assert.equal(idle.programs, audit.warm.programs, "Lost linked materials during idle");
    repeats.length = 0;
    await observe(low);
    for (let step = 0; step < 5; step++) {
      await low.mouse.wheel(0, delta);
      if (step < 4) await low.waitForTimeout(500);
    }
    await low.waitForFunction(goal => {
      const s = window.__heltron();
      return s.ready && s.settled && !s.pending.length && Math.abs(scrollY - goal) < 1.1;
    }, path.at(at), { timeout: 12000 });
    const sample = { at, idle, ...(await read(low)), requests: [...repeats] };
    audit.mobileReturn.push(sample);
    assert.equal(sample.unready, 0);
    assert.deepEqual(sample.requests, []);
    console.log("From idle Anatomy to", at, "p95", sample.p95, "max", sample.longest);
  }
  // Real touch input can arrive before the previous swipe has started
  // its native landing. The middle swipe deliberately lasts over 600 ms.
  const cdp = await low.context().newCDPSession(low);
  const swipeBack = async (delay) => {
    for (let i = 0; i <= 6; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : i === 6 ? "touchEnd" : "touchMove",
        touchPoints: i === 6 ? [] : [{ id: 1, x: 153, y: 86 + i * 9 }],
      });
      if (i < 6) await low.waitForTimeout(delay);
    }
  };
  repeats.length = 0;
  await observe(low);
  await swipeBack(16);
  await low.waitForTimeout(160);
  await swipeBack(112);
  await swipeBack(16);
  const thirdFromEnd = path.at(0.74 + 0.14 / 3);
  await low.waitForFunction((goal) => {
    const s = window.__heltron();
    return s.ready && s.settled && !s.pending.length &&
      !document.querySelector("[data-travelling]") && Math.abs(scrollY - goal) < 1.1;
  }, thirdFromEnd, { timeout: 12000 });
  audit.touch = { ...(await read(low)), goal: thirdFromEnd, requests: [...repeats] };
  assert.equal(audit.touch.unready, 0);
  assert.deepEqual(audit.touch.requests, []);
  console.log("Three overlapping return swipes", audit.touch.y, "expected", thirdFromEnd);
  await low.close();
  assert.deepEqual(audit.errors, []);
  console.log(audit.rotations.length, "responsive views with position preserved");
  audit.passed = true;
} finally {
  await browser.close();
  await writeFile(output + "/" + (nvidia ? "nvidia" : "host") + ".json", JSON.stringify(audit, null, 2) + "\n");
}
