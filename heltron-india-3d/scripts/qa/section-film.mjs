// Motion stability at the point of display, independent of the encoder.
// Inspect the just-drawn WebGL buffer in the browser callback. A screenshot
// taken after requestAnimationFrame alone can miss a moving-only defect.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import {
  base,
  goTo,
  launch,
  nvidia,
  readTrack,
  rendererName,
  savedReplacement,
  followSystemMotion,
} from "./browser.mjs";
import sharp from "sharp";

const software = process.argv.includes("--software");
const checkOld = process.argv.includes("--control");
const compact = process.argv.includes("--compact");
const preview = process.argv.includes("--preview");
const mode = software ? "software" : nvidia ? "nvidia" : "host";
const output =
  (preview ? ".work/sequence/preview" : "artifacts/sections") + "/" + (checkOld ? "control-" : "") + mode;
const site = process.env.SECTION_SITE || ".";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const report = { build: "preview", passed: false, errors: [], profiles: [] };
await mkdir(output, { recursive: true });
if (!preview) {
  report.build = (await readFile(site + "/.next/BUILD_ID", "utf8")).trim();
  assert.equal(
    hash(new Uint8Array(await (await fetch(base + "/experience")).arrayBuffer())),
    hash(await readFile(site + "/.next/server/app/experience.html")),
  );
}

function installMeter() {
  const next = window.requestAnimationFrame;
  let last = -1,
    still,
    inside,
    first,
    previous;
  function sample() {
    if (!window.measureCut) return;
    const s = window.__heltron?.();
    // The page can run another RAF callback before the renderer draws.
    // A previously presented buffer has already been discarded then.
    if (
      !s?.ready ||
      s.frames <= window.measureCut.startFrame ||
      last === s.frames ||
      s.appliedOptical !== "Cutaway"
    )
      return;
    last = s.frames;
    const gl = document.querySelector(".n-art canvas").getContext("webgl2");
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight,
      side = Math.min(w, h);
    const box = window.measureCut;
    const x = Math.round((w - side) / 2 + side * 0.14),
      y = Math.round((h - side) / 2 + side * 0.2);
    const width = Math.round(side * 0.72),
      height = Math.round(side * 0.19);
    // Historical builds could resize in motion. Only compare the lid on
    // the original pixel grid, and measure each resize as a separate event.
    const sameGrid = !box.buffer || (w === box.buffer[0] && h === box.buffer[1]);
    const resized = !still || still.length !== width * height * 4;
    if (resized) {
      still = new Uint8Array(width * height * 4);
      inside = new Uint8Array(still.length);
      first ??= new Uint8Array(still.length);
      previous = new Uint8Array(still.length);
    }
    gl.readPixels(x, h - y - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, still);
    gl.readPixels(
      x,
      h - y - height - Math.round(side * 0.19),
      width,
      height,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      inside,
    );
    if (resized) previous.set(inside);
    if (!box.samples.length) {
      first.set(still);
      box.region = { x, y, width, height };
      box.buffer = [w, h];
      box.opaque = 0;
      for (let i = 3; i < still.length; i += 4) if (first[i] === 255) box.opaque++;
    }
    let lid = 0,
      moving = 0,
      changed = 0;
    for (let i = 0; i < still.length; i += 4) {
      if (
        still[i] !== first[i] ||
        still[i + 1] !== first[i + 1] ||
        still[i + 2] !== first[i + 2] ||
        still[i + 3] !== first[i + 3]
      )
        lid++;
      if (
        inside[i] !== previous[i] ||
        inside[i + 1] !== previous[i + 1] ||
        inside[i + 2] !== previous[i + 2] ||
        inside[i + 3] !== previous[i + 3]
      )
        moving++;
      if (
        Math.abs(inside[i] - previous[i]) +
          Math.abs(inside[i + 1] - previous[i + 1]) +
          Math.abs(inside[i + 2] - previous[i + 2]) >
        24
      )
        changed++;
    }
    previous.set(inside);
    box.samples.push({
      id: last,
      depth: s.slice,
      index: s.sectionFilm?.frame,
      lid: sameGrid ? lid : null,
      moving,
      changed,
      stopped: s.settled,
      calls: s.drawCalls,
      scale: s.dpr,
      weight: s.sectionFilm?.weight,
      revision: s.reallocations,
    });
  }
  window.requestAnimationFrame = (cb) =>
    next.call(window, (t) => {
      cb(t);
      sample();
    });
}

const browser = await launch(
  software ? [] : ["--enable-gpu", "--use-angle=gl", ...(nvidia ? ["--force-high-performance-gpu"] : [])],
);
async function wait(page, mode = "Cutaway", frame = null, packet = null) {
  await page.waitForFunction(
    ([mode, frame, packet]) => {
      const s = window.__heltron?.();
      return (
        s?.ready &&
        s.settled &&
        !s.pending.length &&
        s.appliedOptical === mode &&
        (!frame || s.sectionFilm?.frame === frame) &&
        (!packet || s.packet === packet)
      );
    },
    [mode, frame, packet],
  );
}
const snapshot = (page) =>
  page.evaluate(() => {
    const s = window.__heltron();
    return {
      model: s.model,
      frame: s.sectionFilm,
      depth: s.slice,
      draw: s.drawCalls,
      maximum: s.maxCalls,
      scale: s.dpr,
      samples: s.refinement,
      antialias: s.antialias,
      geometry: s.geometry,
      textures: s.textures,
      programs: s.programs,
      frames: s.frames,
      over: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      canvases: document.querySelectorAll("canvas").length,
      restores: s.restores,
    };
  });
const input = (page) => page.getByRole("slider", { name: "Section depth" });
async function manual(page, n) {
  await input(page).evaluate((el, n) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, n);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, n);
  await page.waitForFunction((n) => {
    const s = window.__heltron?.();
    return s?.ready && s.settled && !s.motor && Math.abs(s.slice * 100 - n) < 0.000001;
  }, n);
}
async function capture(page, name) {
  const clip = await page.locator(".n-art").boundingBox();
  const data = await page.screenshot({ clip, path: output + "/" + name + ".png" });
  const raw = await sharp(data).removeAlpha().raw().toBuffer();
  return hash(raw);
}
async function newView(kind, width, height, dpr, model = "compact100", fail = "") {
  const mobile = kind === "mobile",
    still = kind === "still";
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: dpr,
    reducedMotion: still ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(software ? 90000 : 45000);
  page.on("pageerror", (error) => report.errors.push(kind + " " + error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") report.errors.push(kind + " " + msg.text().slice(0, 500));
  });
  if (fail)
    await page.route("**/sections/*", (route) =>
      new URL(route.request().url()).pathname.endsWith(fail) || fail === "all"
        ? route.fulfill({ status: 200, contentType: "application/octet-stream", body: "incomplete" })
        : route.continue(),
    );
  if (model === "compact100") await page.addInitScript(savedReplacement);
  if (model === "tall200" || model === "jumbo220")
    await page.addInitScript((key) => {
      const jumbo = key === "jumbo220";
      localStorage.setItem(
        "heltron-home-energy-v2",
        JSON.stringify({
          version: 2,
          supply: "mains",
          buyer: "first",
          fan: "standard",
          hours: 4,
          inverter: "unknown",
          quantities: {
            "ceiling-fan": 1,
            "smart-tv": 1,
            "led-bulb-9w": 2,
            "wifi-router": 1,
            laptop: jumbo ? 2 : 1,
          },
        }),
      );
    }, model);
  if (still) await page.addInitScript(followSystemMotion);
  if (kind === "efficient")
    await page.addInitScript(() => Object.defineProperty(navigator, "deviceMemory", { get: () => 2 }));
  await page.addInitScript(installMeter);
  try {
    await page.goto(base + "/experience?audit=1&software=webgl#view-Cutaway", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await wait(page);
  } catch (error) {
    console.error(kind, await snapshot(page).catch(() => undefined), report.errors.slice(0, 2));
    throw error;
  }
  const start = await snapshot(page);
  assert.equal(start.over, 0);
  assert.equal(start.canvases, 1);
  assert.equal(start.model, model);
  if (!checkOld && !fail) {
    assert.equal(start.frame.status, "ready");
    assert.ok(start.frame.orbit);
    assert.equal(start.frame.weight, 1);
    assert.equal(start.frame.frame, 50);
    assert.match(start.frame.url, new RegExp("/" + model + "(-small|-lite)?\\.bin$"));
    assert.ok(start.draw <= 3 && start.maximum < 100);
  }
  const result = { kind, width, height, dpr, renderer: await rendererName(page), start };
  if (software) assert.match(result.renderer, /SwiftShader/);
  report.profiles.push(result);
  return { page, result };
}

async function motion(page, result) {
  const tr = await readTrack(page);
  const start = 0.489,
    finish = 0.517;
  await goTo(page, start);
  const x = Math.round(result.width * 0.72),
    y = Math.round(result.height * 0.45);
  // Use the same pointer and compositing state for both ends of the trip.
  // Moving onto the canvas after the first shot can change rounding in the
  // translucent CSS edge of the stage, even with an identical WebGL buffer.
  await page.mouse.move(x, y);
  await wait(page);
  const settlePaint = () =>
    page.evaluate(async () => {
      for (let j = 0; j < 10; j++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
  await settlePaint();
  const home = await capture(page, result.kind + "-near");
  const from = tr.at(start),
    to = tr.at(finish);
  // Sample real wheel deltas over the battery, then an identical, reproducible
  // displacement per RAF in both directions, including frame settling.
  await page.evaluate(() => {
    window.measureCut = { startFrame: window.__heltron().frames, samples: [] };
  });
  await page.mouse.wheel(0, 120);
  await page.waitForFunction((y) => scrollY === y, tr.at(0.503));
  await wait(page);
  const wheel = await page.evaluate((from) => scrollY - from, from);
  assert.equal(wheel, tr.at(0.503) - from, "Section did not reach its centre");
  // Only compare the fixed-camera pass. The shot at the centre animates
  // the lens independently of the physical section plane.
  await goTo(page, start);
  await page.evaluate(() => {
    window.measureCut = { startFrame: window.__heltron().frames, samples: [] };
  });
  const run = (a, b) =>
    page.evaluate(
      async ([a, b]) => {
        for (let n = 1; n <= 52; n++) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          window.scrollTo({ top: Math.round(a + ((b - a) * n) / 52), behavior: "instant" });
        }
      },
      [a, b],
    );
  await run(from, to);
  await wait(page);
  const end = await capture(page, result.kind + "-far");
  assert.notEqual(home, end);
  await run(to, from);
  await wait(page);
  const samples = await page.evaluate(() => {
    const result = window.measureCut;
    window.measureCut = null;
    return result;
  });
  const returned = await capture(page, result.kind + "-returned");
  await settlePaint();
  const stopped = await capture(page, result.kind + "-rest");
  const entries = samples.samples,
    frames = entries.filter((s) => !s.stopped);
  const lid = Math.max(...entries.map((s) => s.lid)),
    interior = Math.max(...entries.map((s) => s.changed));
  const metrics = {
    samples: entries.length,
    whileMoving: frames.length,
    unique: new Set(entries.map((s) => s.index ?? Math.round(s.depth * 100))).size,
    region: samples.region,
    lidPixels: samples.region.width * samples.region.height,
    opaquePixels: samples.opaque,
    maxLidPixelsChanged: lid,
    maxAdjacentInteriorChange: interior,
    maxCalls: Math.max(...entries.map((s) => s.calls)),
    scales: [...new Set(entries.map((s) => s.scale))],
    reallocations: entries.at(-1).revision - entries[0].revision,
    returnedIdentical: returned === home,
    sameAtRest: stopped === returned,
    wheel,
  };
  result.motion = metrics;
  console.log(result.kind, JSON.stringify(metrics));
  await writeFile(output + "/" + result.kind + "-sweep.json", JSON.stringify(samples, null, 2) + "\n");
  assert.ok(entries[0].id > samples.startFrame, "The capture must begin with a fresh draw");
  assert.ok(samples.opaque > metrics.lidPixels * 0.1);
  assert.ok(frames.length >= 20 && metrics.unique >= 20);
  assert.ok(interior > 50);
  if (checkOld) return;
  assert.equal(lid, 0, "Upper shell changed under scroll");
  assert.ok(
    entries.every((s) => s.lid !== null),
    "Cutaway buffer changed dimensions",
  );
  assert.equal(metrics.scales.length, 1);
  assert.equal(metrics.reallocations, 0);
  assert.ok(metrics.maxCalls < 100 && metrics.returnedIdentical && metrics.sameAtRest);
  for (const entry of entries) {
    assert.equal(entry.index, Math.round(entry.depth * 100));
    assert.equal(entry.weight, 1);
  }
  for (let i = 1; i < entries.length; i++) {
    if (entries[i].index === entries[i - 1].index)
      assert.equal(entries[i].moving, 0, "Static interior changed");
  }
}

async function drag(page, amount = 0.18) {
  const area = await page.locator(".n-art").boundingBox();
  const x = area.x + area.width * 0.5,
    y = area.y + area.height * 0.48;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + area.width * amount, y - 6, { steps: 7 });
  await page.mouse.up();
  await wait(page);
}
async function interactions(page, result) {
  await goTo(page, 0.503);
  const name = result.kind;
  const original = await capture(page, name + "-mid");
  await page.screenshot({ path: output + "/" + name + ".png" });
  const slider = input(page);
  await slider.focus();
  await slider.press("Home");
  await wait(page, "Cutaway", 3);
  const low = await capture(page, name + "-three");
  await slider.press("End");
  await wait(page, "Cutaway", 97);
  const high = await capture(page, name + "-ninety-seven");
  await slider.press("ArrowLeft");
  await wait(page, "Cutaway", 96);
  await manual(page, 50);
  assert.equal(await capture(page, name + "-back"), original);
  await drag(page);
  const side = await snapshot(page);
  assert.ok(side.frame.solid && side.frame.weight === 0 && side.maximum < 100);
  const rotated = await capture(page, name + "-orbit");
  assert.notEqual(rotated, original);
  await manual(page, 76);
  assert.notEqual(await capture(page, name + "-orbit76"), rotated);
  await manual(page, 50);
  const restore = page.getByRole("button", { name: "Reset camera", exact: true }).first();
  await restore.click();
  await wait(page, "Cutaway", 50);
  assert.equal(await capture(page, name + "-reset"), original);
  const style = page.getByRole("combobox", { name: "Cut style" });
  await style.selectOption("straight");
  await page.waitForFunction(() => window.__heltron().sectionFilm.style === "straight");
  await wait(page);
  const parallel = await snapshot(page);
  assert.ok(!parallel.frame.solid && parallel.frame.weight === 0);
  await manual(page, 42);
  assert.notEqual(await capture(page, name + "-parallel"), original);
  await style.selectOption("stepped");
  await wait(page, "Cutaway", 42);
  await manual(page, 50);
  await wait(page, "Cutaway", 50);
  assert.equal(await capture(page, name + "-step"), original);
  result.interactions = { side, parallel, manual: [3, 97, 96, 50, 76, 50, 42, 50], resetIdentical: true };
  result.fixedHashes = { 3: low, 50: original, 97: high };
}

async function compareDecoders(page, result) {
  // Both paths must agree on every visible pixel, including alpha edges.
  // Disable WebCodecs only in a fresh document after testing the real path.
  const { decode, width } = result.start.frame;
  if (width !== 1152 || decode === "bitmap") return;
  assert.match(decode, /^(BGRA|RGBA)$/);
  await page.addInitScript(() => {
    Object.defineProperty(window, "ImageDecoder", { value: undefined });
  });
  await page.goto(base + "/experience?audit=1&software=webgl&decode=bitmap#view-Cutaway", { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await wait(page, "Cutaway", 50);
  const info = await snapshot(page);
  assert.equal(info.frame.decode, "bitmap");
  assert.equal(info.frame.url, result.start.frame.url);
  const hashes = {};
  for (const depth of [50, 3, 97]) {
    if (depth !== 50) await manual(page, depth);
    await wait(page, "Cutaway", depth);
    hashes[depth] = await capture(page, "bitmap-" + depth);
  }
  assert.deepEqual(hashes, result.fixedHashes);
  result.bitmapHashes = hashes;
  console.log("Same complete stage at 3%, 50% and 97% using", decode, "and ImageBitmap");
}

async function resources(page, result) {
  const first = await snapshot(page);
  await page.evaluate(() => {
    const gl = document.querySelector(".n-art canvas").getContext("webgl2");
    window.loss = gl.getExtension("WEBGL_lose_context");
    window.loss.loseContext();
  });
  await page.waitForFunction(() => window.__heltron?.().lost);
  await page.evaluate(() => window.loss.restoreContext());
  await page.waitForFunction(() => window.__heltron?.().restores > 0);
  await wait(page, "Cutaway", 50);
  const revived = await snapshot(page);
  assert.ok(
    revived.restores === first.restores + 1 && revived.frame.status === "ready" && revived.frame.orbit,
  );
  const restored = await capture(page, result.kind + "-restore");
  assert.equal(
    restored,
    hash(
      await sharp(output + "/" + result.kind + "-mid.png")
        .removeAlpha()
        .raw()
        .toBuffer(),
    ),
  );
  const records = [];
  for (let i = 0; i < 4; i++) {
    await goTo(page, 0.446);
    const clear = await snapshot(page);
    assert.equal(clear.frame.status, "idle");
    assert.equal(clear.frame.allocation + clear.frame.indexBytes, 0);
    assert.equal(clear.frame.orbit, false);
    await goTo(page, 0.503);
    await wait(page, "Cutaway", 50);
    await drag(page, 0.04);
    const orbit = await snapshot(page);
    assert.ok(orbit.frame.solid);
    await page.getByRole("button", { name: "Reset camera", exact: true }).first().click();
    await wait(page, "Cutaway", 50);
    const replay = await snapshot(page);
    for (const s of [clear, orbit, replay]) assert.ok(s.maximum < 100);
    const counts = (s) => [s.geometry, s.textures, s.programs, s.frame.allocation, s.frame.indexBytes];
    records.push({ clear: counts(clear), orbit: counts(orbit), replay: counts(replay) });
  }
  result.resources = { revived, records };
  for (const record of records.slice(2))
    assert.deepEqual(record, records[1], "Resource leak across section revisits");
}

// Hold both network responses. Supersede the chosen model before the first
// byte arrives, then release the obsolete requests. No old frame can win.
async function loading() {
  const page = await browser.newPage({ viewport: { width: 1190, height: 509 } });
  page.setDefaultTimeout(software ? 90000 : 45000);
  const requests = [];
  const { promise, resolve: release } = Promise.withResolvers();
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") report.errors.push(msg.text().slice(0, 300));
  });
  try {
    await page.addInitScript(savedReplacement);
    await page.addInitScript(() => {
      if (navigator.connection) Object.defineProperty(navigator.connection, "saveData", { value: true });
    });
    await page.route("**/sections/*", async (route) => {
      const address = new URL(route.request().url()).pathname.split("/").at(-1);
      if (/\.(glb|bin)$/.test(address)) {
        requests.push(address);
        if (address.includes("compact100")) await promise;
      }
      await route.continue();
    });
    await page.goto(base + "/experience?audit=1&software=webgl#view-Studio", { waitUntil: "load" });
    await wait(page, "Studio");
    assert.deepEqual(requests, []);
    // The 12 s asset deadline begins in X-ray. A full settle on a CPU
    // rasterizer can consume that interval before we even click the tab.
    // Observe cancellation and supersession immediately on a cold stop.
    if (!software) await goTo(page, 0.473);
    await page.getByRole("button", { name: "Cutaway", exact: true }).click();
    await page.waitForFunction(() => {
      const s = window.__heltron();
      return (
        s.appliedOptical === "Cutaway" &&
        !s.ready &&
        s.sectionFilm.status === "fetching" &&
        document.querySelector(".n-section-still img")?.naturalWidth
      );
    });
    await capture(page, "pending");
    await page.getByRole("combobox", { name: "Model to inspect" }).selectOption("PULSE1600");
    await wait(page, "Cutaway", 50, "pulse1600");
    const prior = await capture(page, "replaced");
    release();
    await page.evaluate(async () => {
      for (let n = 0; n < 10; n++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    await wait(page, "Cutaway", 50, "pulse1600");
    const current = await snapshot(page);
    assert.equal(await capture(page, "confirmed"), prior);
    assert.equal(current.frame.url, "/sections/pulse1600-lite.bin");
    assert.deepEqual([...requests].sort(), [
      "compact100-lite.bin",
      "pulse1600-lite.bin",
      "section_compact100.glb",
      "section_pulse1600.glb",
    ]);
    assert.equal(current.over, 0);
    report.loading = { requests, current };
  } finally {
    release();
    await page.close();
  }
}

// The smaller GLB often beats the frame stream to a cold browser. Never
// replace the static poster with the live orbit geometry for a few frames.
// That would also allocate a motion history texture in a Still session.
async function meshFirst() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(software ? 90000 : 45000);
  const { promise, resolve: release } = Promise.withResolvers();
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") report.errors.push(e.text().slice(0, 300));
  });
  try {
    await page.addInitScript(followSystemMotion);
    await page.route("**/sections/*.bin*", async (route) => {
      await promise;
      await route.continue();
    });
    await page.goto(base + "/experience?audit=1&software=webgl#view-Studio", { waitUntil: "load" });
    await wait(page, "Studio");
    const before = await snapshot(page);
    await page.getByRole("button", { name: "Cutaway", exact: true }).click();
    await page.waitForFunction(() => {
      const s = window.__heltron?.();
      return (
        s?.appliedOptical === "Cutaway" &&
        s.sectionFilm.orbit &&
        s.sectionFilm.status === "fetching" &&
        !s.motor
      );
    });
    const pending = await snapshot(page);
    console.log(
      "Early orbit asset",
      pending.frame.status,
      "solid",
      pending.frame.solid,
      "GPU textures",
      before.textures,
      pending.textures,
    );
    assert.equal(pending.frame.solid, false, "GLB took the place of the still before the frames loaded");
    await page.waitForFunction(
      () => !window.__heltron().ready && document.querySelector(".n-section-still img")?.naturalWidth,
    );
    assert.equal(pending.textures, before.textures);
    await capture(page, "mesh-first");
    release();
    await wait(page, "Cutaway", 50);
    const fixed = await snapshot(page);
    assert.equal(fixed.frame.weight, 1);
    assert.equal(fixed.frame.solid, false);
    await drag(page);
    const orbit = await snapshot(page);
    assert.ok(orbit.frame.solid && orbit.maximum < 100);
    await page.getByRole("button", { name: "Reset camera", exact: true }).first().click();
    await wait(page, "Cutaway", 50);
    assert.equal((await snapshot(page)).frame.weight, 1);
    await goTo(page, 0.446);
    await wait(page, "Studio");
    const returned = await snapshot(page);
    assert.equal(returned.frame.status, "idle");
    assert.equal(returned.textures, before.textures, "Held a history texture after returning to Studio");
    report.meshFirst = { before, pending, fixed, orbit, returned };
  } finally {
    release();
    await page.close();
  }
}

// A large native scroll can leave the Studio before React applies the next
// optical tab. Look at every actual draw, including the first after a jump.
async function crossChapter() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(software ? 120000 : 45000);
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") report.errors.push(e.text().slice(0, 300));
  });
  try {
    await page.addInitScript(() => {
      const next = window.requestAnimationFrame;
      let last = -1;
      window.cutFrames = [];
      window.requestAnimationFrame = (cb) =>
        next.call(window, (t) => {
          cb(t);
          const s = window.__heltron?.();
          if (!s?.ready || s.frames === last) return;
          last = s.frames;
          if (s.appliedOptical === "Cutaway")
            window.cutFrames.push([last, s.native, s.sectionFilm.status, s.drawCalls, s.sectionFilm.weight]);
        });
    });
    await page.goto(base + "/experience?audit=1&software=webgl#view-Studio", { waitUntil: "load" });
    await wait(page, "Studio");
    const visits = [];
    for (const pos of [0.503, 0.65, 0.5, 0.35, 0.5, 0.65]) {
      await goTo(page, pos);
      visits.push(await snapshot(page));
    }
    const frames = await page.evaluate(() => window.cutFrames);
    const stale = frames.filter(([, n, status]) => status === "idle" || n < 0.487 || n >= 0.519);
    console.log(
      "Chapter crossings",
      frames.length,
      "Cutaway draws,",
      stale.length,
      "stale",
      stale.slice(0, 4),
    );
    assert.ok(frames.length >= 3);
    assert.deepEqual(stale, [], "Stale cuts on exit");
    assert.ok(
      frames.every(([, , status, calls, weight]) => status === "ready" && calls <= 3 && weight === 1),
    );
    report.crossings = { visits, draws: frames.length, stale: stale.length };
  } finally {
    await page.close();
  }
}

async function inspect() {
  if (preview && process.argv.includes("--travel")) return crossChapter();
  if (!compact && !checkOld) {
    await meshFirst();
    await loading();
    if (!preview || !process.argv.includes("--loading")) await crossChapter();
  }
  if (preview && process.argv.includes("--loading")) return;
  for (const [kind, w, h, dpr] of [
    ["reported", 1190, 509, 1],
    ["compact", 609, 509, 1.6],
    ["desktop", 1440, 900, 1],
    ["mobile", 390, 844, 2],
    ["still", 1190, 509, 1],
    ["efficient", 1190, 509, 1],
  ]) {
    if (preview && process.argv.includes("--models")) continue;
    const { page, result } = await newView(kind, w, h, dpr);
    try {
      if (["reported", "compact", "desktop"].includes(kind)) await motion(page, result);
      if (checkOld) continue;
      if (kind === "reported" || kind === "desktop") {
        await interactions(page, result);
        if (kind === "reported") await resources(page, result);
        if (kind === "desktop") await compareDecoders(page, result);
      } else {
        await capture(page, kind + "-start");
        if (kind === "still") {
          await goTo(page, 0.493);
          const fixed = await snapshot(page);
          // Reduced motion skips camera easing, but the user can still
          // scrub a section. 49.3% maps to 31.875% depth (frame 32).
          assert.equal(fixed.frame.frame, 32);
          assert.ok(Math.abs(fixed.depth - 0.31875) < 0.001);
        }
        if (kind === "efficient") assert.match(result.start.frame.url, /-lite\.bin$/);
        if (kind === "mobile") {
          await page.screenshot({ path: output + "/" + kind + ".png" });
          await input(page).tap({ position: { x: 19, y: 12 } });
          await wait(page);
          assert.notEqual((await snapshot(page)).frame.frame, 50);
        }
        await manual(page, 72);
        await wait(page, "Cutaway", 72);
        await capture(page, kind + "-72");
      }
    } catch (e) {
      console.error(kind, await snapshot(page).catch(() => undefined));
      throw e;
    } finally {
      await page.close();
    }
    if (compact && kind === "reported") break;
  }
  if (checkOld || compact) return;
  for (const model of ["pulse1600", "tall200", "jumbo220"]) {
    const { page, result } = await newView(model, 1440, 900, 1, model);
    try {
      // The deep link already displays 50 despite sub-pixel scroll rounding.
      // Move away first, so each sample requires a genuine input change.
      for (const n of [3, 25, 50, 75, 97]) {
        await manual(page, n);
        await capture(page, model + "-" + n);
      }
      await drag(page);
      result.rotated = await snapshot(page);
      assert.ok(result.rotated.frame.solid && result.rotated.maximum < 100);
      await capture(page, model + "-orbit");
      console.log(model, result.start.frame.url, result.start.frame.transfer);
    } finally {
      await page.close();
    }
  }
  for (const fail of ["bin", "glb", "all"]) {
    const { page, result } = await newView("partial-" + fail, 1190, 509, 1, "compact100", fail);
    try {
      const s = result.start.frame;
      assert.equal(s.status, fail === "glb" ? "ready" : "live");
      assert.equal(s.orbit, fail === "bin");
      await manual(page, 61);
      await drag(page);
      result.fallback = await snapshot(page);
      assert.ok(result.fallback.maximum < 100);
      assert.ok(result.fallback.draw > 2);
      await capture(page, "partial-" + fail);
    } finally {
      await page.close();
    }
  }
  const { page, result } = await newView("switch", 1190, 509, 1);
  try {
    const select = page.getByRole("combobox", { name: "Model to inspect" });
    await select.selectOption("PULSE1600");
    await wait(page, "Cutaway", 50, "pulse1600");
    assert.equal((await snapshot(page)).frame.status, "ready");
    await select.selectOption("catalog");
    await select.selectOption("NPS-T1500");
    await select.selectOption("catalog");
    await wait(page, "Cutaway", 50, "compact100");
    result.restored = await snapshot(page);
    assert.equal(result.start.frame.url, result.restored.frame.url);
    assert.ok(!result.restored.frame.solid && result.restored.frame.weight === 1);
  } finally {
    await page.close();
  }
}
try {
  await inspect();
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await browser.close();
  await writeFile(output + "/results.json", JSON.stringify(report, null, 2) + "\n");
  console.log("Profiles", report.profiles.length, "errors", report.errors.length, "passed", report.passed);
}
