/** Real pointer + native scroll tests for the direct 3D controls.
 * Targets are measured in the rendered scene, never dispatched through a test hook.
 */
import { base, goTo, launch, followSystemMotion } from "./browser.mjs";
import { targetPoint, pointAt, pressObject } from "./target.mjs";
import { drag } from "./interactions.mjs";
import { contact } from "./contact-sheet.mjs";
import { measure, startVitals } from "./document.mjs";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
const sw = process.argv.includes("--software");
const only = process.env.DIRECT_PROFILE;
const out = process.env.DIRECT_OUT || (sw ? "artifacts/direct-software" : "artifacts/direct");
const browser = await launch(sw ? [] : ["--use-angle=gl", "--enable-gpu"]);
const report = { browser: browser.version(), profiles: {}, errors: [] };
const save = () => writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
const stepPoint = (page, x, y, touch) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
const sample = (page) => page.evaluate(() => window.__heltron());
const top = (page) => page.evaluate(() => scrollY);
const status = (page) => page.evaluate(() => document.querySelector(".nexus").dataset.supply);
const pauseFrames = (page) =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
const screenDelta = async (a, b, rect) => {
  const get = (buf) =>
    sharp(buf)
      .extract({
        left: Math.ceil(rect.x),
        top: Math.ceil(rect.y),
        width: Math.floor(rect.width) - 2,
        height: Math.floor(rect.height) - 2,
      })
      .resize(300)
      .removeAlpha()
      .raw()
      .toBuffer();
  const [u, v] = await Promise.all([a, b].map(get));
  let d = 0;
  for (let i = 0; i < u.length; i++) d += Math.abs(u[i] - v[i]);
  return +(d / u.length).toFixed(3);
};
const stable = async (page) => {
  await pauseFrames(page);
  await page.waitForFunction(
    () => {
      const s = window.__heltron?.();
      return s?.ready && s.settled && !s.pending.length;
    },
    null,
    { polling: 75 },
  );
};
async function monitor(page) {
  await page.evaluate(() => {
    window.samples = [];
    const loop = () => {
      const s = window.__heltron();
      const box = s.geometryBounds?.ndc;
      const extent = box ? Math.max(-box[0][0], -box[0][1], box[1][0], box[1][1]) : null;
      window.samples.push({
        t: performance.now(),
        extent,
        focus: s.selection,
        p: s.inspectionProgress,
        camera: s.camera,
        layers: s.layers,
        spread: s.spread,
        hinge: s.door,
        key: s.keyDepth,
        power: s.power,
        drift: s.drift,
      });
      window.sampleFrame = requestAnimationFrame(loop);
    };
    window.sampleFrame = requestAnimationFrame(loop);
  });
}
async function stop(page) {
  return page.evaluate(() => {
    cancelAnimationFrame(window.sampleFrame);
    return window.samples;
  });
}
async function run(profile, width, height, touch = false, reduced = false) {
  const small = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: small,
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(sw ? 80000 : 18000);
  page.on("pageerror", (e) => report.errors.push([profile, "error", e.message]));
  page.on("console", (e) => {
    if (e.type() === "error") report.errors.push([profile, "console", e.text()]);
  });
  page.on("response", (e) => {
    if (e.status() >= 400) report.errors.push([profile, e.status(), e.url()]);
  });
  const rec = (report.profiles[profile] = {
    width,
    height,
    touch,
    reduced,
    shots: [],
    motion: [],
    parts: [],
    inverters: [],
  });
  await mkdir(out + "/" + profile, { recursive: true });
  const shot = async (label, name = label) => {
    const path = profile + "/" + label + ".png";
    const m = await page.evaluate(measure),
      s = m.render;
    const issues = [...m.overlaps, ...m.outside, ...m.textCollisions];
    assert.ok(
      !m.overflow && !m.markerCount && !issues.length,
      label + " " + JSON.stringify([m.overflow, m.markerCount, issues]),
    );
    assert.ok(s.drawCalls > 0 && s.maxCalls < 100 && m.cls < 0.05);
    rec.maxCalls = Math.max(rec.maxCalls || 0, s.maxCalls);
    rec.cls = Math.max(rec.cls || 0, m.cls);
    const box = s.geometryBounds?.ndc;
    if (box)
      assert.ok(
        Math.min(box[0][0], box[0][1]) >= -1 && Math.max(box[1][0], box[1][1]) <= 1,
        label + " bounds " + JSON.stringify(box),
      );
    rec.shots.push({
      name,
      path,
      render: { drawCalls: s.drawCalls },
      hover: s.hover,
      selection: s.selection,
      pose: s.camera,
      stage: s.active,
      cls: m.cls,
    });
    return page.screenshot({ path: out + "/" + path });
  };
  const checkFrames = async (label) => {
    const frames = await stop(page);
    assert.ok(frames.length > 0, label + " has no frames");
    const bad = frames.find((s) => s.extent === null || s.extent > 1 || !s.layers.some((a) => a > 0.05));
    assert.ok(!bad, label + " clipped or empty " + JSON.stringify(bad));
    rec.labFrames = (rec.labFrames || 0) + frames.length;
    rec.maxExtent = Math.max(rec.maxExtent || 0, ...frames.map((s) => s.extent));
    return frames;
  };
  const waitSelection = (index) => page.waitForFunction((i) => window.__heltron().selection === i, index);
  const click = (id) => pressObject(page, id, touch);
  const blank = async () => {
    const box = await page.locator("canvas").boundingBox();
    await stepPoint(page, box.x + box.width * 0.06, box.y + box.height * 0.17, touch);
    await stable(page);
  };
  try {
    await page.addInitScript(startVitals);
    if (reduced) await page.addInitScript(followSystemMotion);
    await page.goto(base + "/experience?audit=1&software=webgl");
    await goTo(page, 0);
    assert.equal(await page.locator(".n-art button,.n-pin,.assembly-key").count(), 0);
    if (!touch) {
      // Probe parallax in the actual Studio. Check the fixed frame at 50%
      // separately, including every pixel before and after pointer travel.
      for (const [index, pos] of [0, 0.2, 0.39, 0.446, 0.65, 0.8795, 0.95].entries()) {
        await goTo(page, pos);
        const art = await page.locator("canvas").boundingBox();
        const edges = [];
        for (const [i, x] of [0.095, 0.91].entries()) {
          await page.mouse.move(x * width, height * (i ? 0.42 : 0.58));
          await stable(page);
          const s = await sample(page);
          const image = !reduced
            ? await shot(
                index + 1 + "-" + (i ? "right" : "left"),
                "0" + (index + 1) + (i ? "  Right" : "  Left"),
              )
            : null;
          edges.push({ camera: s.camera, parallax: s.parallax, image });
        }
        const displacement = Math.hypot(...edges[1].camera.map((n, i) => n - edges[0].camera[i]));
        const difference = reduced ? 0 : await screenDelta(edges[0].image, edges[1].image, art);
        if (index === 3) assert.equal((await sample(page)).appliedOptical, "Studio");
        rec.motion.push({ pos, meters: displacement, meanRGBChange: difference });
        console.log(profile, "camera", index + 1, displacement.toFixed(4), difference);
        if (reduced) assert.ok(displacement < 0.0001);
        else assert.ok(displacement > 0.02 && difference > 1.0, "missing camera response " + index);
      }
      await goTo(page, 0.5);
      const scan = [];
      for (const x of [0.095, 0.91]) {
        await page.mouse.move(x * width, height * 0.42);
        await stable(page);
        const { camera, appliedOptical, sectionFilm, drawCalls } = await sample(page);
        assert.equal(appliedOptical, "Cutaway");
        assert.equal(sectionFilm.weight, 1);
        assert.equal(drawCalls, 2);
        const bytes = await page.locator("canvas").screenshot();
        scan.push({ camera, frame: sectionFilm.frame, pixels: await sharp(bytes).raw().toBuffer() });
      }
      assert.ok(scan[0].frame >= 3 && scan[0].frame <= 97);
      assert.equal(scan[1].frame, scan[0].frame);
      assert.deepEqual(scan[1].camera, scan[0].camera);
      assert.ok(scan[0].pixels.equals(scan[1].pixels), "Pointer moved the fixed cutaway");
      rec.lockedSection = { frame: scan[0].frame, equalBytes: scan[0].pixels.length };
      console.log(profile, "fixed section", rec.lockedSection);
    }
    await goTo(page, 0);
    await blank();
    assert.equal(await top(page), 0);
    await monitor(page);
    await click("door");
    await page.waitForFunction(() => window.__heltron().active === 1);
    await stable(page);
    assert.ok((await sample(page)).door > 1.4);
    const entrance = await stop(page);
    rec.entryFrames = entrance.filter((s) => s.hinge > 0.08 && s.hinge < 1.5).length;
    assert.ok(reduced ? rec.entryFrames === 0 : rec.entryFrames > 2);
    assert.equal(await page.locator(".nexus[data-arriving],.nexus[data-approach]").count(), 0);
    const watts = async () => Number.parseInt(await page.locator("[data-watts]").textContent());
    for (const [id, w] of [
      ["ceiling-fan", 75],
      ["led-bulb-9w", 18],
      ["smart-tv", 100],
      ["wifi-router", 15],
      ["laptop", -65],
    ]) {
      const start = await watts();
      await click(id);
      await page.waitForFunction(() => Math.abs(window.__heltron().native - 0.3) < 0.00015);
      await stable(page);
      assert.equal(await watts(), start + Math.max(0, -w), id + " powered pick");
      assert.equal(
        await page.evaluate(() => JSON.parse(localStorage.getItem("heltron-home-energy-v2")).follow),
        id,
      );
      assert.equal((await sample(page)).active, 2);
      await goTo(page, 0.178);
      const toggle = page.locator('[data-device="' + id + '"] > button');
      await toggle.click();
      assert.equal(await watts(), start - Math.max(0, w), id + " planner removed");
      if (w > 0) {
        await toggle.click();
        if (id === "led-bulb-9w")
          await page.getByRole("button", { name: "Add one LED light", exact: true }).click();
      }
      await stable(page);
      assert.equal(await watts(), start, id + " return");
    }
    rec.watts = await watts();
    for (const mode of ["planner", "pedestal"]) {
      if (mode === "planner") {
        await page.getByRole("button", { name: "View inverter" }).click();
        await stable(page);
      } else {
        // Independent, fresh grid-powered household on the second path.
        await page.evaluate(() => localStorage.removeItem("heltron-home-energy-v2"));
        await page.reload();
        await goTo(page, 0.39);
      }
      await blank();
      assert.equal(await status(page), "mains");
      const y = await top(page);
      await page.evaluate(() => {
        const root = document.querySelector(".nexus");
        window.transfers = [];
        new MutationObserver(() => window.transfers.push([root.dataset.supply, performance.now()])).observe(
          root,
          { attributeFilter: ["data-supply"] },
        );
      });
      if (!touch) await pointAt(page, "inverter");
      await shot(mode + "-ready", mode + " · grid");
      await monitor(page);
      const key = await targetPoint(page, "inverter");
      await stepPoint(page, key.x, key.y, touch);
      await page.waitForFunction(
        () => document.querySelector(".nexus").dataset.supply === "off" && window.__heltron().power === 0,
      );
      await page.waitForTimeout(560);
      assert.equal(await status(page), "off", "Power switch must stay off until pressed again");
      await shot(mode + "-off", mode + " · switched off");
      await click("inverter");
      await stable(page);
      assert.equal(await status(page), "mains");
      assert.equal((await sample(page)).power, 1);
      assert.equal(await watts(), rec.watts);
      const keyTrace = await stop(page);
      const primary = await page.evaluate(() => window.transfers.splice(0));
      assert.deepEqual(
        primary.map(([value]) => value),
        ["off", "mains"],
      );

      // The grid simulation is independent of the physical on/off switch.
      const cut = page.locator(mode === "planner" ? "[data-outage]" : "[data-simulate]");
      if (touch) await cut.tap();
      else await cut.click();
      if (!reduced && !sw) {
        await page.waitForFunction(() => window.__heltron().power === 0);
        await shot(mode + "-cut", mode + " · outage");
      }
      await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
      await stable(page);
      await shot(mode + "-backup", mode + " · takeover");
      const transitions = await page.evaluate(() => window.transfers.splice(0));
      await click("inverter");
      await page.waitForFunction(
        () => document.querySelector(".nexus").dataset.supply === "off" && window.__heltron().power === 0,
      );
      await page.waitForTimeout(540);
      assert.equal(await status(page), "off", "Switch was ignored while on backup");
      await click("inverter");
      await stable(page);
      assert.equal((await sample(page)).power, 1);
      assert.equal(await watts(), rec.watts);
      const backup = await page.evaluate(() => window.transfers);
      assert.deepEqual(
        backup.map(([value]) => value),
        ["off", "battery"],
      );
      const press = Math.max(...keyTrace.map((s) => s.key));
      assert.equal(await top(page), y, "Power key moved the document");
      assert.equal(await status(page), "battery");
      if (!reduced) {
        assert.deepEqual(
          transitions.map((s) => s[0]),
          ["blackout", "battery"],
        );
        assert.ok(transitions[1][1] - transitions[0][1] >= 360);
        if (!sw) assert.ok(press > 0.001, "No physical travel on the power key");
      } else assert.equal(press, 0);
      rec.inverters.push({ mode, peakKeyMm: press * 1000, transitions, primary, backup });
      console.log(
        profile,
        mode,
        "transfer",
        transitions.map((s) => s[0]),
        "travel",
        press.toFixed(4),
      );
    }
    if (!touch) {
      // Tab from the inverter to the next action without moving the page.
      await page.evaluate(() => localStorage.removeItem("heltron-home-energy-v2"));
      await page.reload();
      await goTo(page, 0.39);
      const old = await top(page);
      await page.locator(".n-current .n-cta").focus();
      await page.keyboard.press("Shift+Tab");
      await page.waitForFunction(() => document.activeElement.matches(".n-key-action:focus-visible"));
      await shot("key-focus", "Inverter · keyboard");
      await page.keyboard.press("Enter");
      await page.waitForSelector('.nexus[data-supply="off"]');
      await page.keyboard.press("Space");
      await page.waitForSelector('.nexus[data-supply="mains"]');
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => document.activeElement.matches(".n-current .n-cta")));
      assert.equal(await top(page), old);
      await page.locator("[data-simulate]").click();
      await page.waitForSelector('.nexus[data-supply="battery"]');
      rec.keyboardKey = true;
    }
    await goTo(page, 0.65);
    await blank();
    assert.equal((await sample(page)).selection, null);
    if (!touch) {
      await page.mouse.move(3, 4);
      await stable(page);
      await page.keyboard.press("Tab");
      await page.locator(".n-parts button").nth(4).focus();
      await page.waitForFunction(
        () =>
          document.querySelector(".n-part-name")?.textContent === "Positive tubes" &&
          !document.querySelector(".n-part-name").hidden,
      );
      await page.keyboard.press("Enter");
      await waitSelection(4);
      await page.keyboard.press("Escape");
      await waitSelection(null);
      await page.evaluate(() => document.activeElement.blur());
      await stable(page);
      rec.keyboard = true;
    }
    for (let i = 0; i < 7; i++) {
      const id = "part" + (i + 1),
        name = (await page.locator(".n-parts button").nth(i).getAttribute("aria-label")).slice(2);
      const previous = await top(page);
      if (!touch) {
        await pointAt(page, id);
        const label = page.locator(".n-part-name");
        assert.ok(await label.isVisible(), "Missing label " + name);
        assert.equal(await label.textContent(), name);
        if (!reduced) await shot(id + "-hover", name + " · hover");
      }
      await monitor(page);
      const pt = await targetPoint(page, id);
      await stepPoint(page, pt.x, pt.y, touch);
      await waitSelection(i);
      if (!reduced && !sw) {
        await page.waitForFunction(() => {
          const u = window.__heltron().inspectionProgress;
          return u > 0.12 && u < 1;
        });
        await shot(id + "-moving", name + " · travel");
      }
      await stable(page);
      const frames = await checkFrames("Opening " + name);
      const settled = await sample(page);
      assert.equal(settled.selection, i);
      assert.ok(settled.layers.every((a, j) => a === Number(i === j)));
      const intermediate = frames.filter((s) => s.focus === i && s.p > 0 && s.p < 1);
      if (!reduced && !sw)
        assert.ok(
          intermediate.some((s) => s.layers.some((a) => a > 0 && a < 1)),
          name + " did not fade",
        );
      if (reduced) assert.equal(intermediate.length, 0);
      await shot(id + "-detail", name);
      await monitor(page);
      const dy = i % 2 ? 1 : -1;
      // Small accumulated movements must not hide the part prematurely.
      await page.evaluate((d) => window.scrollBy({ top: 7 * d, behavior: "instant" }), dy);
      await pauseFrames(page);
      assert.equal((await sample(page)).selection, i);
      await page.evaluate((d) => window.scrollBy({ top: d, behavior: "instant" }), dy);
      await waitSelection(null);
      await stable(page);
      await checkFrames("Closing " + name);
      const restored = await sample(page);
      assert.equal(await top(page), previous + dy * 8);
      assert.ok(restored.spread > 0.99 && restored.layers.every((a) => a === 1));
      rec.parts.push({
        name,
        scroll: dy * 8,
        travelFrames: intermediate.length,
        samples: intermediate.map((s) => ({ u: s.p, pose: s.camera, opacity: s.layers[(i + 1) % 7] })),
      });
      console.log(profile, "inspected", name, dy * 8, intermediate.length);
    }
    if (!reduced && !sw) {
      await monitor(page);
      await click("part5");
      await waitSelection(4);
      const start = await (
        await page.waitForFunction(() => {
          const s = window.__heltron();
          return s.selection === 4 && s.inspectionProgress > 0.18 && s.inspectionProgress < 1 ? s : false;
        })
      ).jsonValue();
      await page.mouse.wheel(0, -12);
      await waitSelection(null);
      await stable(page);
      const end = await sample(page);
      assert.equal(end.selection, null);
      assert.ok(
        start.inspectionProgress < 1 && end.layers.every((a) => a === 1),
        JSON.stringify([start.inspectionProgress, end.layers]),
      );
      await checkFrames("Interrupted travel");
      rec.interruptedAt = start.inspectionProgress;
      await shot("return", "Interrupted close-up · return");
      await monitor(page);
      await click("part2");
      await waitSelection(1);
      await page.locator(".n-parts button").nth(5).click();
      await waitSelection(5);
      await stable(page);
      assert.deepEqual((await sample(page)).layers, [0, 0, 0, 0, 0, 1, 0]);
      await click("part6");
      await waitSelection(null);
      await stable(page);
      await checkFrames("Retarget while moving");
      rec.retarget = true;
    }
    if (!sw) {
      const select = async (idx) => {
        await page.locator(".n-parts button").nth(idx).click();
        await waitSelection(idx);
        await stable(page);
      };
      await page.getByRole("button", { name: "Charge", exact: true }).click();
      const range = page.locator('input[aria-label="Layer separation"]');
      const spread = async (cmd) => {
        await range.press(cmd);
        await stable(page);
      };
      await monitor(page);
      await select(0);
      await select(6);
      await checkFrames("Container to lid");
      await page.keyboard.press("Escape");
      await waitSelection(null);
      await stable(page);
      // Reset native progress to the middle of the full-spread interval.
      // Earlier 8 px/wheel reversals can just reach the leading ramp.
      await goTo(page, 0.665);
      await spread("Home");
      await select(6);
      assert.equal((await sample(page)).spread, 0);
      await monitor(page);
      await page.mouse.wheel(0, -12);
      await waitSelection(null);
      await stable(page);
      await checkFrames("Closed to open");
      assert.equal((await sample(page)).spread, 1);
      await goTo(page, 0.575);
      await spread("End");
      await select(6);
      await monitor(page);
      await page.mouse.wheel(0, 12);
      await waitSelection(null);
      await stable(page);
      await checkFrames("Open to closed");
      if (!reduced) {
        const r = await sample(page);
        assert.ok(Math.abs(r.native - 0.664) < 0.0001, "Part exit missed the assembled overview");
        assert.equal(r.spread, 1, "Slider still overriding scroll");
      }
      await goTo(page, 0.65);
      await select(4);
      const y = await top(page);
      const before = await sample(page);
      await drag(page, touch, 98, 0);
      await stable(page);
      const after = await sample(page);
      assert.equal(await top(page), y);
      assert.notDeepEqual(before.camera, after.camera);
      assert.equal(after.selection, 4);
      await shot("orbit-detail", "Orbit · positive tubes");
      if (touch) await drag(page, true, 0, -50);
      else await page.mouse.wheel(0, 24);
      await waitSelection(null);
      await stable(page);
      assert.ok((await top(page)) > y);
      assert.equal(
        await page.getByRole("button", { name: "Charge", exact: true }).getAttribute("aria-pressed"),
        "true",
      );
      rec.extremes = rec.detailOrbit = true;
      await goTo(page, 0.65);
      if (!touch) {
        await page.mouse.move(width * 0.61, height * 0.4);
        await stable(page);
        await monitor(page);
        await page.mouse.wheel(0, 125);
        await page.mouse.move(width * 0.9, height * 0.57, { steps: 13 });
        await stable(page);
        const moves = await checkFrames("Scroll with a moving pointer");
        rec.coast = Math.max(...moves.map((s) => Math.abs(s.drift)));
        if (reduced) assert.equal(rec.coast, 0);
        else assert.ok(rec.coast > 0.01);
      }
    }
    for (const [pos, key] of [
      [0.8333, "eye"],
      [0.8795, "balance"],
    ]) {
      await goTo(page, pos);
      const before = await sample(page);
      await blank();
      assert.equal((await sample(page))[key], before[key]);
      await click(key === "eye" ? "lens" : "bus");
      await stable(page);
      assert.notEqual((await sample(page))[key], before[key]);
    }
    await goTo(page, 0.95);
    assert.equal(await status(page), "battery");
    assert.equal(await watts(), 208);
    rec.maxCalls = Math.max(rec.maxCalls, (await sample(page)).maxCalls);
    rec.cls = Math.max(rec.cls, await page.evaluate(() => window.__metrics().cls));
    assert.ok(rec.maxCalls < 100 && rec.cls < 0.05);
    rec.passed = true;
    console.log(profile, "PASS", rec.maxCalls, rec.cls);
  } catch (e) {
    report.errors.push([profile, e.message]);
    console.log(profile, "FAIL", e.stack);
    await page.screenshot({ path: out + "/" + profile + "/failure.png" }).catch(() => {});
  } finally {
    await page.close();
    if (rec.shots.length) await contact(out, profile, rec.shots, small);
    await save();
  }
}
await mkdir(out, { recursive: true });
try {
  for (const args of [
    ["desktop", 1440, 900, false, false],
    ["mobile", 390, 844, true, false],
    ["tablet", 1024, 768, true, false],
    ["reduced", 1440, 900, false, true],
  ]) {
    if (!only || only === args[0]) await run(...args);
  }
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await save();
}
