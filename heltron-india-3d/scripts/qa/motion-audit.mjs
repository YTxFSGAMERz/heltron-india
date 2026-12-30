/* Run against a production server. All assertions use DOM, actual draw and
 * memory counters and physical scene bounds. Pass --hardware only to profile
 * a local hardware renderer separately from the reproducible software run. */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { launch, base, goTo, chromeArgs, followSystemMotion, nvidia, rendererName } from "./browser.mjs";
import { documentChecks, startVitals, measure } from "./document.mjs";
import { contact } from "./contact-sheet.mjs";
import { interactions, fallback } from "./interactions.mjs";

const inputs = new Set(process.argv.slice(2));
const gpu = nvidia || inputs.has("--hardware");
const out = nvidia
  ? ".work/nvidia-audit"
  : gpu
    ? ".work/hardware-audit"
    : inputs.has("--trial")
      ? ".work/shader-trial"
      : "artifacts/motion-audit";
const profiles = [
  ["desktop", 1440, 900, false],
  ["mobile", 390, 844, false],
  ["desktop-reduced", 1440, 900, true],
  ["mobile-reduced", 390, 844, true],
];
const points = [
  ["00", "Arrival", 0],
  ["10", "Doorway", 0.1],
  ["20", "Living room", 0.2],
  ["35", "Conduit", 0.35],
  ["39", "Inverter", 0.39],
  ["45", "Studio", 0.446],
  ["50", "Cutaway scan", 0.5],
  ["65", "Anatomy", 0.65],
  ["75", "1999", 0.745],
  ["80", "Tubular", 0.8],
  ["81", "Scale comparison", 0.81],
  ["83", "Magic Eye", 0.8333],
  ["87", "Vision 2027", 0.8795],
  ["91", "Back to the lounge", 0.911],
  ["95", "Report", 0.95],
];
// The software lane exercises a browser with its own scroll animation off.
// On SwiftShader a keyboard scroll can otherwise be dropped between two
// multi-second stencil frames. Native wheel, key and touch events still
// drive the page. Both hardware passes use normal compositor animation.
const extra = gpu ? ["--use-angle=gl", "--enable-gpu"] : ["--disable-smooth-scrolling"];
if (nvidia) extra.push("--force-high-performance-gpu");
const browser = await launch(extra);
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  args: chromeArgs(extra),
  profiles: {},
  errors: [],
};
const failures = report.errors;
await mkdir(out, { recursive: true });
const save = async () => writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
function check(ok, name, detail) {
  if (ok) return;
  const error = [name, detail];
  failures.push(error);
  console.log("FAILED", name, JSON.stringify(detail)?.slice(0, 620));
}
function observe(page, name) {
  page.on("pageerror", (error) => check(false, name + " page error", error.stack || error.message));
  page.on("console", (m) => {
    if (m.type() === "error") check(false, name + " console", m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) check(false, name + " network " + r.status(), r.url());
  });
}
async function profile([name, width, height, reduced]) {
  const small = width < 761;
  const mobile = small ? { hasTouch: true, isMobile: true } : {};
  const page = await browser.newPage({
    viewport: { width, height },
    ...mobile,
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
    locale: "en-IN",
  });
  page.setDefaultTimeout(120000);
  observe(page, name);
  await page.addInitScript(startVitals);
  if (reduced) await page.addInitScript(followSystemMotion);
  const rows = (report.profiles[name] = { width, height, reduced, shots: [], memory: [] });
  const shots = rows.shots;
  await mkdir(out + "/" + name, { recursive: true });
  let renderer;
  const settle = async () =>
    page.waitForFunction(
      () => {
        const a = window.__heltron?.();
        return a?.ready && a.settled && !a.pending.length;
      },
      null,
      { polling: 130 },
    );
  const shot = async (id, title) => {
    await settle();
    const key = name + " " + id,
      path = name + "/" + id + ".png";
    const m = await page.evaluate(measure);
    const r = m.render;
    check(
      !r.errors && r.ready && r.revision === "187" && m.canvas === 1 && m.stages === 1,
      key + " live stage",
      r,
    );
    check(!m.overlaps.length, key + " projected text collision", m.overlaps);
    check(!m.outside.length, key + " copy out of bounds", m.outside);
    check(!m.textCollisions.length, key + " text collision", m.textCollisions);
    check(m.overflow === 0, key + " horizontal overflow", m.overflow);
    check(r.drawCalls > 0 && r.maxCalls < 100, key + " draw calls", [r.drawCalls, r.maxCalls]);
    check(m.cls < 0.05, key + " CLS", m.cls);
    if (r.model !== "dusk_home_stage") {
      const box = r.geometryBounds;
      check(
        !!box &&
          !box.inside &&
          box.ndc[0][0] >= -1 &&
          box.ndc[0][1] >= -1 &&
          box.ndc[1][0] <= 1 &&
          box.ndc[1][1] <= 1,
        key + " framing",
        box,
      );
    }
    check(
      Math.abs(r.width - m.art.width) < 1 && Math.abs(r.height - m.art.height) < 1,
      key + " stale WebGL viewport",
      [r.width, r.height, m.art.width, m.art.height],
    );
    if (reduced && id === "00") {
      const before = r.frames;
      // Wait for an actual paint on slow CPU rasterizers. The timed
      // performance probes are separate from this functional assertion.
      await page.waitForFunction((n) => window.__heltron().frames > n, before, { timeout: 10000 });
      const after = await page.evaluate(() => window.__heltron());
      check(
        after.frames > before && after.p === 0 && after.camera.every((n, i) => n === r.camera[i]),
        key + " gentle ambient motion, fixed camera",
        after.camera,
      );
    } else if (reduced) {
      // Rotor, ions, electricity and light still tell the story at reduced
      // speed. Check the actual camera and lens, including during a live shot.
      const rest = await page.evaluate(async () => {
        const started = performance.now();
        for (let n = 0; n < 5; n++) await new Promise((resolve) => requestAnimationFrame(resolve));
        const s = window.__heltron();
        return { frames: s.frames, lens: s.lens, camera: s.camera, elapsed: performance.now() - started };
      });
      m.idleFrames = rest.frames - r.frames;
      check(
        rest.camera.every((n, i) => n === r.camera[i]) &&
          rest.lens === 1 &&
          m.idleFrames <= 2 + rest.elapsed / 60,
        key + " reduced camera moved or exceeded ambient frame budget",
        rest,
      );
    }
    check(m.markerCount === 0, key + " floating button", m.markerCount);
    if (id === "00") check(!!r.targets.door, key + " physical door", r.targets);
    if (id === "20") {
      const devices = ["ceiling-fan", "led-bulb-9w", "smart-tv", "wifi-router", "laptop"];
      const fittings = [1, 2, 4, 5, 7].map((n) => "ceiling-led-" + n);
      const expected = [...devices, ...fittings];
      check(
        Object.keys(r.targets).every(
          (id) => devices.includes(id) || /^ceiling-led-(?:[1-9]|1[0-2])$/.test(id),
        ) && expected.every((id) => Number.isFinite(r.targets[id]?.x) && Number.isFinite(r.targets[id]?.y)),
        key + " appliances and individual downlights",
        r.targets,
      );
    }
    if (id === "10" && !reduced) check(r.door > 1.1, key + " hinge did not open", r.door);
    if (id === "83")
      check(r.model === "auto_smf" && !!r.targets.lens, key + " optical hydrometer", r.targets);
    if (id === "87")
      check(r.model === "smart_lifepo4" && !!r.targets.bus, key + " balancing cells", r.targets);
    await page.screenshot({ path: out + "/" + path, timeout: 120000 });
    shots.push({ ...m, name: title, path });
    console.log(key, r.model, r.drawCalls + " calls", r.geometry + "/" + r.textures, m.cls.toFixed(5));
  };
  const setRange = async (label, n) => {
    await page.getByRole("slider", { name: label }).evaluate((el, val) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, n);
  };
  try {
    await page.goto(base + "/experience?audit=1&software=webgl", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await settle();
    await page.evaluate(() => {
      window.__firstCanvas = document.querySelector("canvas");
    });
    renderer = await rendererName(page);
    rows.renderer = renderer;
    if (!gpu) check(/SwiftShader/i.test(renderer), name + " software renderer", renderer);
    else check(!/SwiftShader|llvmpipe/i.test(renderer), name + " local GPU", renderer);
    if (nvidia) console.log(name, renderer);
    for (const [id, title, p] of points) {
      const physical = ["00", "10", "20", "35", "50", "65", "80", "95"].includes(id);
      await goTo(page, p, physical);
      await shot(id, id + "%   " + title);
      if (id === "83" || id === "87") {
        const automotive = id === "83";
        const command = page.locator(automotive ? "[data-cover]" : "[data-board]");
        for (const on of [true, false]) {
          await command.click();
          await page.waitForFunction(
            ([auto, value]) => {
              const s = window.__heltron();
              return s.settled && (auto ? s.cover === Number(value) : s.board === value);
            },
            [automotive, on],
          );
          if (on)
            await shot(automotive ? "straps" : "controller", automotive ? "Cast straps" : "4S controller");
        }
      }
      if (id === "50") {
        check(
          (await page.evaluate(() => window.__heltron().optical)) === "Cutaway",
          name + " automatic cutaway",
          id,
        );
        for (const mode of ["X-ray", "Cutaway", "Thermal", "Studio"]) {
          await page.getByRole("button", { name: mode, exact: true }).click();
          await page.waitForFunction((label) => window.__heltron().optical === label, mode);
          if (mode === "Cutaway") {
            await setRange("Section depth", 62);
            await page.waitForFunction(() => Math.abs(window.__heltron().slice - 0.62) < 0.001);
          }
          if (mode !== "Studio") await shot(mode.toLowerCase(), mode);
        }
      }
      if (id === "65") {
        check(
          (await page.locator(".n-parts button:visible").count()) === 7 &&
            !(await page.locator(".n-part-name").isVisible()),
          name + " seven accessible layers with no permanent captions",
          id,
        );
        for (const pct of [0, 50, 100]) {
          await setRange("Layer separation", pct);
          await page.waitForFunction((v) => Math.abs(window.__heltron().spread * 100 - v) < 0.01, pct, {
            polling: 120,
          });
          await shot("layers-" + pct, "Separation   " + pct + "%");
        }
      }
    }
    rows.initialVitals = await page.evaluate(() => window.__metrics());
    // Time spent encoding screenshots can exceed the idle eviction period
    // on a CPU renderer. Compare identical loaded poses after each direction.
    // Separately retain and bound the turning points, where idle models can
    // have been released by design.
    const getMemory = () =>
      page.evaluate(() => {
        const { geometry, textures, programs, maxCalls, historyTexture, parked } = window.__heltron();
        return {
          geometry,
          parked,
          textures,
          // A precise manual view can use a single history buffer that a
          // moving checkpoint deliberately releases. Account for it by name.
          historyTexture,
          programs,
          maxCalls,
          sameCanvas: window.__firstCanvas === document.querySelector("canvas"),
        };
      });
    const idleEnd = async () => {
      // Screenshots can land either side of the idle cutoff. Measure a
      // real idle endpoint on every pass, including on the faster GPUs.
      await page.waitForFunction(() => {
        const state = window.__heltron();
        return state.settled && state.ready && !state.pending.length && state.parked.length === 3;
      }, null, { timeout: 65000, polling: 250 });
      return getMemory();
    };
    // On slow renderers screenshot encoding can park the entire residence.
    // Exercise the same garden, room, wire and bay on both forward passes
    // so the first reference includes every mesh used on the return.
    const forward = [0.2, 0.35, 0.393, 0.5, 0.65, 0.8, 0.81, 0.8333, 0.8795, 0.911, 0.95];
    await goTo(page, 0);
    for (const point of forward) await goTo(page, point);
    rows.turnarounds = [await idleEnd()];
    const sampleWarm = async () => {
      // Upload every visible set, including the plates and the utility
      // bay. Merely visiting the two companions leaves the tubular model
      // partially cold when returning after a long pause.
      for (const p of [0.2, 0.35, 0.393, 0.664, 0.8333, 0.875]) await goTo(page, p);
      await page.waitForFunction(() => window.__heltron().preparing === 0);
      const sample = await getMemory();
      check(sample.parked.length === 0, name + " incomplete warm-up", sample);
      rows.memory.push(sample);
    };
    await sampleWarm();
    await goTo(page, 0.95);
    // The garden owns meshes and maps that are deliberately released
    // indoors. Revisit each endpoint with the exhibits warm, then compare
    // it with the same view instead of budgeting it as a product shot.
    rows.warmEnds = [await getMemory()];
    const back = [0.911, 0.8795, 0.8333, 0.81, 0.8, 0.65, 0.5, 0.35, 0.2, 0];
    for (let pass = 0; pass < 2; pass++) {
      const sequence = pass ? forward : back;
      for (const point of sequence) await goTo(page, point);
      rows.turnarounds.push(await idleEnd());
      await sampleWarm();
      await goTo(page, pass ? 0.95 : 0);
      rows.warmEnds.push(await getMemory());
    }
    const a = rows.memory[0];
    check(
      rows.turnarounds.every((end, i) => {
        const warm = rows.warmEnds[i];
        return (
          end.geometry < warm.geometry &&
          end.historyTexture <= 1 &&
          warm.historyTexture <= 1 &&
          end.textures - end.historyTexture < warm.textures - warm.historyTexture &&
          warm.parked.length === 0 &&
          end.parked.length === 3 &&
          end.programs <= a.programs &&
          warm.programs <= a.programs &&
          end.sameCanvas && warm.sameCanvas &&
          end.maxCalls < 100 && warm.maxCalls < 100
        );
      }) &&
        rows.turnarounds[2].geometry === rows.turnarounds[0].geometry &&
        rows.turnarounds[2].textures === rows.turnarounds[0].textures &&
        rows.warmEnds[2].geometry === rows.warmEnds[0].geometry &&
        rows.warmEnds[2].textures === rows.warmEnds[0].textures,
      name + " growth at journey turnarounds",
      [rows.turnarounds, rows.warmEnds],
    );
    check(
      rows.memory.every(
        (b) =>
          b.geometry === a.geometry && b.textures === a.textures && b.programs === a.programs && b.sameCanvas,
      ),
      name + " unstable memory",
      rows.memory,
    );
    check(
      rows.memory.every((b) => b.maxCalls < 100),
      name + " transition draw calls",
      rows.memory,
    );
    rows.vitals = await page.evaluate(() => window.__metrics());
    check(rows.vitals.cls < 0.05, name + " cumulative layout shift", rows.vitals.shifts);
    await contact(out, name, shots, small);
    await save();
  } catch (error) {
    const state = await page.evaluate(() => window.__heltron?.()).catch(() => null);
    check(false, name + " aborted", [error.stack, state]);
    await page.screenshot({ path: out + "/" + name + "/failure.png", timeout: 6000 }).catch(() => {});
  } finally {
    await page.close();
  }
}
try {
  report.document = await documentChecks(browser);
  if (!inputs.has("--interactions")) {
    const custom = profiles.filter(([key]) => inputs.has("--" + key));
    for (const p of custom.length ? custom : profiles) {
      await profile(p);
      await save();
    }
  }
  if (!inputs.has("--views-only")) {
    for (const isMobile of [false, true]) {
      try {
        const index = isMobile ? "touch" : "mouse";
        report[index] = await interactions(browser, isMobile, out, observe);
        console.log(index, "PASS");
      } catch (e) {
        check(false, isMobile ? "touch" : "mouse", e.stack);
      }
    }
    try {
      report.fallback = await fallback(out, observe);
    } catch (e) {
      check(false, "fallback", e.stack);
    }
  }
  await save();
  assert.deepEqual(failures, []);
  console.log("PASS", Object.keys(report.profiles), out);
} finally {
  await save();
  await browser.close();
}
