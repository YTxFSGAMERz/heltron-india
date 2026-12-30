/** Reproduce the four room, wiring, Studio and quote browser comments.
 * Browser input only. Intercept the outbound quote before it leaves Chromium.
 */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import {
  base,
  goTo,
  readTrack,
  launch,
  savedReplacement,
  followSystemMotion,
  nvidia,
  rendererName,
} from "./browser.mjs";
import { pointAt, pressObject } from "./target.mjs";
import { measure, startVitals } from "./document.mjs";
import { contact } from "./contact-sheet.mjs";

const software = process.argv.includes("--software");
assert.ok(!(software && nvidia), "Choose either the software renderer or NVIDIA");
const out =
  process.env.CURRENT_OUT ||
  (nvidia ? ".work/nvidia-current" : "artifacts/direct/current" + (software ? "-software" : ""));
const flags = software ? [] : ["--use-angle=gl", "--enable-gpu"];
if (nvidia) flags.push("--force-high-performance-gpu");
const browser = await launch(flags);
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  software,
  profiles: {},
  errors: [],
};
const delta = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const read = (page) => page.evaluate(() => window.__heltron());
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("heltron-home-energy-v2")));
const settle = (page, p) =>
  page.waitForFunction((n) => {
    const s = window.__heltron?.();
    return s?.ready && !s.pending.length && s.settled && (n == null || Math.abs(s.native - n) < 0.00012);
  }, p ?? null);
const modes = [
  ["Studio", 0.446],
  ["X-ray", 0.473],
  ["Cutaway", 0.503],
  ["Thermal", 0.534],
];
const ids = ["ceiling-fan", "led-bulb-9w", "smart-tv", "wifi-router", "laptop"];
const names = ["Ceiling fan", "LED lights", "Television", "Wi-Fi router", "Laptop"];

// Count saturated cyan tracer pixels in the *rendered* view, excluding
// the text panel, bottom controls and any outside page elements.
async function measureWire(page) {
  const bytes = await page.screenshot({ clip: await page.locator("canvas").boundingBox(), scale: "css" });
  const { data, info } = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let pixels = 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    if (g > 125 && b > 174 && b > r + 75 && g > r + 69 && b >= g) pixels++;
  }
  return { pixels, width: info.width, height: info.height };
}

async function wheel(page, record) {
  await goTo(page, 0.178);
  await page.mouse.move(349, 93);
  await settle(page);
  await page.waitForTimeout(650);
  const start = await page.evaluate(() => {
    window.readings = [];
    const sample = (t) => {
      const s = window.__heltron();
      const rect = document.querySelector(".n-planner").getBoundingClientRect();
      if (window.readings.at(-1)?.frame !== s.frames)
        window.readings.push({
          t,
          y: scrollY,
          p: s.p,
          native: s.native,
          planner: s.native < 0.28,
          eye: s.camera,
          frame: s.frames,
          top: rect.y,
          ready: s.ready,
        });
      window.sampling = requestAnimationFrame(sample);
    };
    window.sampling = requestAnimationFrame(sample);
    return scrollY;
  });
  const track = await readTrack(page);
  await page.mouse.wheel(0, 1);
  await page.waitForFunction((y) => Math.abs(scrollY - y) <= 1, track.at(0.3));
  await settle(page);
  const frames = await page.evaluate(() => {
    cancelAnimationFrame(window.sampling);
    return window.readings;
  });
  const room = frames.filter((f) => f.p >= 0.195 && f.p <= 0.27);
  assert.ok(room.length > 6);
  const first = room[0],
    last = room.at(-1);
  const travel = delta(first.eye, last.eye);
  const intervals = room.slice(1).map((s, i) => s.t - room[i].t);
  const rowTops = room.filter((s) => s.planner).map((s) => s.top);
  assert.ok(rowTops.length > 1);
  const drift = Math.max(...rowTops) - Math.min(...rowTops);
  const samples = [];
  let anchor = first;
  for (const frame of room) {
    if (frame.p - anchor.p < 0.011) continue;
    samples.push(delta(anchor.eye, frame.eye));
    anchor = frame;
  }
  const details = (record.wheel = {
    durationMs: +(last.t - first.t).toFixed(1),
    pixels: last.y - first.y,
    inputPixels: 1,
    nativePixels: frames.at(-1).y - start,
    metres: +travel.toFixed(4),
    maxFrameMs: +Math.max(...intervals).toFixed(1),
    controlsDeltaPx: drift,
    segments: samples.map((s) => +s.toFixed(4)),
  });
  console.log("Room", details);
  assert.ok(travel > 0.52 && samples.length >= 4 && samples.every((n) => n > 0.065));
  assert.ok(drift < 0.5 && frames.every((f) => f.ready));
  assert.equal(details.nativePixels, track.at(0.3) - start);
  await writeFile(out + "/wheel.json", JSON.stringify(frames, null, 2) + "\n");
}

async function run(name, width, height, dpr, touch, still) {
  if (process.env.CURRENT_PROFILE && name !== process.env.CURRENT_PROFILE) return;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: still ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(software ? 100000 : 26000);
  const record = (report.profiles[name] = {
    width,
    height,
    dpr,
    touch,
    still,
    shots: [],
    picks: [],
    modes: [],
    tabs: [],
  });
  const dir = out + "/" + name;
  await mkdir(dir, { recursive: true });
  page.on("pageerror", (e) => report.errors.push([name, e.message]));
  page.on("console", (e) => {
    if (e.type() === "error" || e.text().includes("Deferring material preparation"))
      report.errors.push([name, e.text()]);
  });
  page.on("response", (e) => {
    if (e.status() >= 400) report.errors.push([name, e.status(), e.url()]);
  });
  await page.addInitScript(startVitals);
  if (name === "reported") await page.addInitScript(savedReplacement);
  if (still) await page.addInitScript(followSystemMotion);
  const press = (el) => (touch ? el.tap() : el.click());
  const btn = (label) => page.getByRole("button", { name: label, exact: true });
  // The planner remains in HTML but its offscreen layout is deferred.
  // Check its actual value even while following a wire in the next chapter.
  const watts = () => page.locator("[data-watts]").textContent();
  const href = () => page.locator("[data-planner-quote]").getAttribute("href");
  const message = async () => {
    const url = new URL(await href());
    assert.equal(url.origin, "https://wa.me");
    assert.equal(url.pathname, "/917975319194");
    assert.equal(url.href, await page.locator("[data-quote]").getAttribute("href"));
    return url.searchParams.get("text");
  };
  const shot = async (id, title) => {
    const m = await page.evaluate(measure);
    assert.deepEqual([...m.overlaps, ...m.outside, ...m.textCollisions], [], name + " " + id);
    assert.equal(m.overflow, 0);
    assert.equal(m.markerCount, 0);
    assert.equal(m.canvas, 1);
    assert.ok(m.render.ready && m.render.drawCalls > 0 && m.render.maxCalls < 100 && m.cls < 0.05);
    const path = name + "/" + id + ".jpg";
    await page.screenshot({ path: out + "/" + path, quality: 94 });
    record.shots.push({
      name: title,
      path,
      render: { drawCalls: m.render.drawCalls },
      cls: m.cls,
      p: m.render.p,
    });
    record.maxCalls = Math.max(record.maxCalls || 0, m.render.maxCalls);
    record.cls = Math.max(record.cls || 0, m.cls);
  };
  const tabState = async (mode) => {
    await page.waitForFunction((m) => window.__heltron().optical === m && window.__heltron().settled, mode);
    assert.equal(await page.locator('.n-optics [aria-pressed="true"]').innerText(), mode);
    const frame = await read(page);
    assert.equal(frame.appliedOptical, mode, "Rendered material does not match the active tab");
    return frame;
  };
  try {
    await page.goto(base + "/experience?audit=1&software=webgl#builder");
    await goTo(page, 0.178);
    record.renderer = await rendererName(page);
    if (nvidia) console.log(name, record.renderer);
    assert.equal(await page.locator(".nexus").getAttribute("data-reduced"), String(still));
    assert.ok(await page.locator(".n-planner .n-cta[data-planner-quote]").isVisible());
    await shot("01-room", "Home · " + (await watts()));
    if (name === "reported") {
      assert.equal(await watts(), "228 W");
      assert.match(await message(), /228 W for 1 hour\./);
      assert.ok(await btn("Replay blackout").isEnabled());
      await wheel(page, record);
    } else {
      assert.match(await message(), /my first backup system[\s\S]*208 W for 4 hours[\s\S]*HTB-150TT/);
      assert.ok(await page.locator(".n-planner [data-outage]").isEnabled());
    }
    for (const [i, id] of ids.entries()) {
      await goTo(page, 0.178);
      const before = await saved(page);
      if (id === "wifi-router" && !still) {
        if (!touch) {
          await pointAt(page, id);
          await page.waitForTimeout(290);
          assert.deepEqual(await saved(page), before, "Hover must not change the plan");
          await shot("01-router-hover", "Router · preview on hover");
        }
        await page.evaluate(() => {
          window.approach = [];
          const sample = (t) => {
            const s = window.__heltron();
            if (s.p >= 0.28 && s.p < 0.2995 && s.p !== window.approach.at(-1)?.p)
              window.approach.push({ t, p: s.p });
            window.sampler = requestAnimationFrame(sample);
          };
          window.sampler = requestAnimationFrame(sample);
        });
      }
      await pressObject(page, id, touch);
      await settle(page, 0.3);
      if (id === "wifi-router" && !still) {
        const approach = await page.evaluate(() => {
          cancelAnimationFrame(window.sampler);
          return window.approach;
        });
        if (!software) {
          assert.ok(approach.length > 8);
          const duration = approach.at(-1).t - approach[0].t;
          record.approach = { frames: approach.length, durationMs: +duration.toFixed(1) };
          assert.ok(duration > 410, "The native jump skipped the close-up");
        }
      }
      const s = await read(page),
        after = await saved(page);
      assert.equal(after.follow, id);
      assert.equal(after.supply, before.supply);
      assert.deepEqual(after.quantities, { ...before.quantities, [id]: before.quantities[id] || 1 });
      assert.equal(await page.locator(".n-follow [aria-pressed=true]").innerText(), names[i]);
      assert.equal(s.active, 2);
      const wire = await measureWire(page);
      console.log(name, "device", id, wire.pixels, await watts());
      assert.ok(wire.pixels >= 12, id + " missing visible tracer");
      await shot("02-" + id, names[i] + " · " + (before.quantities[id] ? "on" : "switched on"));
      assert.ok(record.picks.every((other) => delta(other.camera, s.camera) > 0.12));
      record.picks.push({ id, wire, camera: s.camera, watts: await watts(), geometries: s.geometry });
      if (!still && (id === "wifi-router" || id === "laptop")) {
        const leg = id === "laptop" ? 0.311 : 0.32;
        await goTo(page, leg);
        assert.ok((await measureWire(page)).pixels > 20);
        await shot("03-" + id, "Wire · " + names[i]);
        await goTo(page, 0.3);
        const back = await read(page);
        assert.ok(delta(s.camera, back.camera) < 0.04);
      }
    }
    await goTo(page, 0.178);
    const targets = (await read(page)).targets;
    const lamps = Object.keys(targets).filter((id) => id.startsWith("ceiling-led-"));
    // The fourth downlight sits behind the moving fan blade from the
    // desktop camera. Select it too, avoiding the cropped outer fittings.
    const visible = lamps.filter((id) => ["1", "2", "4", "5"].includes(id.split("-").at(-1)));
    assert.equal(visible.length, 4, "Expected four interior ceiling lights");
    for (const id of visible) {
      await goTo(page, 0.178);
      const before = await watts();
      await pressObject(page, id, touch);
      await settle(page, 0.3);
      assert.equal((await saved(page)).follow, "led-bulb-9w");
      assert.equal((await saved(page)).ceilingLed, id);
      assert.equal(await watts(), before);
      const wire = await measureWire(page);
      assert.ok(wire.pixels >= 20, id);
      await shot("04-" + id, "Ceiling light " + id.split("-").at(-1));
      const { camera: ledCamera, geometry, circuitGeometry, glowGeometry } = await read(page);
      assert.ok(Number.isInteger(circuitGeometry));
      assert.equal(circuitGeometry, glowGeometry, "Two buffers for one wire");
      assert.ok(record.picks.every((other) => delta(other.camera, ledCamera) > 0.12));
      record.picks.push({ id, camera: ledCamera, wire, geometries: geometry, circuitGeometry });
    }
    // All lights share the same load. Rebinding the live route must not
    // allocate another WebGL geometry for every fitting.
    const lightGeometry = record.picks.filter((p) => p.id.startsWith("ceiling-led-"));
    // A moving camera can expose a previously culled furnishing. Test the
    // identity of the actual trace mesh independently of other room draws.
    assert.equal(new Set(lightGeometry.map((p) => p.circuitGeometry)).size, 1, "Extra geometry per light");
    await goTo(page, 0.178);
    await pressObject(page, "led-bulb-9w", touch);
    await settle(page, 0.3);
    assert.equal((await saved(page)).ceilingLed, null);
    if (!still) {
      // Switch circuits directly during the moving Current view.
      await goTo(page, 0.287);
      const tv = (await read(page)).targets["smart-tv"];
      assert.ok(tv, "TV should remain available during approach");
      await pressObject(page, "smart-tv", touch);
      await settle(page, 0.3);
      assert.equal((await saved(page)).follow, "smart-tv");
      record.rerouted = true;
    }
    await goTo(page, 0.178);
    if (name === "reported") {
      // A dark downlight should start just one 9 W circuit. Replacing it
      // with the floor lamp must not add a second unit to the plan.
      await press(page.locator('[data-device="led-bulb-9w"] > button'));
      assert.equal(await watts(), "210 W");
      await settle(page);
      await pressObject(page, "ceiling-led-2", false);
      await settle(page, 0.3);
      assert.equal(await watts(), "219 W");
      assert.equal((await saved(page)).ceilingLed, "ceiling-led-2");
      await goTo(page, 0.178);
      await pressObject(page, "led-bulb-9w", false);
      await settle(page, 0.3);
      assert.equal(await watts(), "219 W");
      assert.equal((await saved(page)).ceilingLed, null);
      await goTo(page, 0.178);
      await press(btn("Add one LED light"));
      assert.equal(await watts(), "228 W");
      await press(btn("Add one LED light"));
      await press(btn("Add one Television"));
      await press(btn("Add one Television"));
      await press(btn("4 h"));
      assert.equal(await watts(), "437 W");
      await settle(page);
      await shot("05-quote", "Replacement · 437 W for 4 hours");
      record.message = await message();
      for (const term of [
        "1 × BLDC fan",
        "3 × LED lights",
        "3 × television",
        "1 × Wi-Fi router",
        "1 × laptop",
        "437 W for 4 hours",
        "replacement",
        "Example setup",
        "HI-3500HC",
        "4 × 100 Ah HTB-100TT",
        "photo of my inverter label",
      ]) {
        assert.ok(record.message.includes(term), term);
      }
      const selected = await href();
      const navigation = Promise.withResolvers();
      await page.context().route("https://wa.me/**", async (route) => {
        navigation.resolve(route.request().url());
        await route.fulfill({
          status: 200,
          contentType: "text/html",
          body: "<title>Local quote interception</title>",
        });
      });
      const [popup] = await Promise.all([
        page.waitForEvent("popup"),
        press(page.locator("[data-planner-quote]")),
      ]);
      assert.equal(await navigation.promise, selected);
      await popup.close();
      record.linkIntercepted = true;
      await press(btn("Replay blackout"));
      await page.waitForSelector('.nexus[data-supply="battery"]');
      assert.equal(await href(), selected);
      await page.locator(".n-planner select").selectOption("smart1100");
      assert.match(await message(), /My inverter is the HI-1100SW/);
      assert.doesNotMatch(await message(), /HTB-|Example setup/);
      await page.locator(".n-planner select").selectOption("unknown");
    }
    await goTo(page, 0.393);
    await shot("06-inverter", "Inverter · " + (await watts()));
    let size = null,
      tabTop = null;
    const modesForward = async (sequence, reverse) => {
      for (const [mode, fraction] of sequence) {
        if (touch || still) await goTo(page, fraction);
        else {
          // A nudge should reach the next mode, without precomputing its distance.
          await page.mouse.move(width * 0.81, height * 0.36);
          await page.mouse.wheel(0, reverse ? -1 : 1);
          await settle(page, fraction);
        }
        const s = await tabState(mode);
        const rect = await page.locator(".n-optics").boundingBox();
        size ??= s.height;
        tabTop ??= rect.y;
        assert.equal(s.height, size, "Studio viewport changed");
        assert.ok(Math.abs(rect.y - tabTop) < 1, "Mode controls moved " + rect.y + " vs " + tabTop);
        record.modes.push(mode);
        if (!reverse) await shot("07-" + mode, mode + " · scroll");
      }
    };
    await modesForward(modes, false);
    await modesForward(modes.slice(0, 3).reverse(), true);
    if (!still) {
      await goTo(page, 0.492);
      const a = await read(page);
      const depth = page.getByRole("slider", { name: "Section depth" });
      assert.equal(Number(await depth.inputValue()), Math.round(a.slice * 100));
      await goTo(page, 0.514);
      const b = await read(page);
      assert.equal(Number(await depth.inputValue()), Math.round(b.slice * 100));
      assert.equal(await page.locator(".n-studio output").textContent(), Math.round(b.slice * 100) + "%");
      assert.ok(b.slice - a.slice > 0.36);
      record.scan = [a.slice, b.slice];
    }
    for (const [mode, fraction] of [modes[3], modes[0], modes[1], modes[2]]) {
      await press(btn(mode));
      await settle(page, fraction);
      const s = await tabState(mode);
      record.tabs.push({ mode, position: s.native });
    }
    const slider = page.getByRole("slider", { name: "Section depth" });
    await slider.press("End");
    await page.waitForFunction(() => Math.abs(window.__heltron().slice - 0.97) < 0.001);
    await goTo(page, 0.535);
    await tabState("Thermal");
    await goTo(page, 0.503);
    const cut = await tabState("Cutaway");
    assert.ok(Math.abs(cut.slice - 0.5) < 0.005);
    // A large wheel step can reach the stencil band before the room has
    // faded. Check the transition high-water mark as well as settled views.
    await goTo(page, 0.35);
    await goTo(page, 0.5);
    const jump = await tabState("Cutaway");
    assert.ok(jump.maxCalls < 100, "Room to Cutaway peaked at " + jump.maxCalls + " calls");
    record.maxCalls = jump.maxCalls;
    record.jump = { from: 0.35, to: jump.native, mode: jump.appliedOptical, calls: jump.drawCalls };
    await goTo(page, 0.65);
    await goTo(page, 0.178);
    assert.equal(await watts(), name === "reported" ? "437 W" : "273 W");
    assert.equal((await saved(page)).supply, name === "reported" ? "battery" : "mains");
    record.maxCalls = (await read(page)).maxCalls;
    assert.ok(record.maxCalls < 100);
    await contact(out, name, record.shots, touch);
    record.passed = true;
    console.log("PASS", name, record.modes.join(" > "), record.maxCalls, "draws", record.cls, "CLS");
  } catch (e) {
    await page.screenshot({ path: dir + "/failure.jpg" }).catch(() => {});
    console.log(name, (await read(page).catch(() => null))?.native, e.message);
    throw e;
  } finally {
    await page.close();
  }
}
try {
  for (const args of [
    ["reported", 609, 509, 1.6, false, false],
    ["phone", 390, 844, 2, true, false],
    ["desktop", 1440, 900, 1, false, false],
    ["still", 390, 844, 1, true, true],
  ])
    await run(...args);
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
