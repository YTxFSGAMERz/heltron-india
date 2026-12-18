// Exercise display controls, decoder retirement and loss of GPU resources.
// Use only in an isolated Playwright context. All faults are local to a page.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { base, goTo, launch, nvidia, rendererName } from "./browser.mjs";
import { ledger } from "./graphics-memory.mjs";

const root = process.env.QUALITY_OUT || "artifacts/graphics/quality/" + (nvidia ? "nvidia" : "host");
const browser = await launch([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const report = { build, browser: browser.version(), tests: {}, errors: [] };
const webGLTrace = () => {
  const s = window.__heltron();
  const c = document.querySelector("canvas");
  return {
    active: s.active,
    model: s.model,
    dpr: s.dpr,
    canvas: [c.width, c.height],
    css: [s.width, s.height],
    refinement: s.refinement,
    aa: s.antialias,
    activeLoop: s.motor,
    frames: s.frames,
    calls: s.maxCalls,
    count: document.querySelectorAll("canvas").length,
    reallocations: s.reallocations,
    ready: s.ready,
    restores: s.restores,
    errors: s.errors,
  };
};
// Real canvas capture at its composited size. Keep the displayed CSS vignette.
async function capture(page, name) {
  const rect = await page.locator(".n-art").boundingBox();
  return page.screenshot({ path: root + "/" + name + ".png", scale: "device", clip: rect });
}
async function delta(first, second) {
  const [a, b] = await Promise.all([first, second].map((p) => sharp(p).removeAlpha().raw().toBuffer()));
  assert.equal(a.length, b.length);
  let sum = 0,
    changed = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    sum += d;
    if (d > 12) changed++;
  }
  return { mean: +(sum / a.length).toFixed(4), percentOver12: +((changed * 100) / a.length).toFixed(3) };
}
const stop = async (page) =>
  page.waitForFunction(() => {
    const s = window.__heltron?.();
    return s?.ready && s.settled && s.pending.length === 0 && !s.motor;
  });
async function article(mode) {
  const page = await browser.newPage({ viewport: { width: 609, height: 509 }, deviceScaleFactor: 1.6 });
  page.setDefaultTimeout(40000);
  const test = (report.tests[mode] = { requests: [], states: {}, peakWorkers: 0, workers: 0 });
  let workers = 0;
  page.on("worker", (w) => {
    if (!w.url().startsWith("blob:")) return;
    test.workers++;
    test.peakWorkers = Math.max(test.peakWorkers, ++workers);
    w.on("close", () => workers--);
  });
  page.on("pageerror", (e) => report.errors.push([mode, e.message]));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push([mode, m.text()]);
  });
  page.on("request", (r) => {
    const { pathname } = new URL(r.url());
    if (pathname.endsWith(".glb") || pathname.startsWith("/basis/")) test.requests.push(pathname);
  });
  if (mode === "portable") {
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype,
        orig = gl.getExtension;
      gl.getExtension = function (name) {
        if (/compressed_texture|texture_compression_bptc/i.test(name)) return null;
        return orig.call(this, name);
      };
    });
  } else if (mode === "interrupted") {
    // A 200 response with a truncated payload exercises real parse failure
    // and fallback without a network error from the test's own route.
    await page.route("**/gpu/models/dusk_home_stage.glb", (r) =>
      r.fulfill({ status: 200, body: "glTF", contentType: "model/gltf-binary" }),
    );
  }
  const record = async (label) => {
    const result = (test.states[label] = await page.evaluate(webGLTrace));
    assert.equal(result.count, 1);
    assert.ok(result.calls > 0 && result.calls < 100);
    assert.ok(result.ready && !result.errors);
    console.log(mode, label, result.canvas.join("×"), result.dpr, result.refinement, result.calls);
    return result;
  };
  try {
    await page.goto(base + "/?audit=1", { waitUntil: "load" });
    await goTo(page, 0);
    test.renderer = await rendererName(page);
    assert.doesNotMatch(test.renderer, /SwiftShader|llvmpipe/i);
    assert.equal((await record("home")).model, "dusk_home_stage");
    await goTo(page, 0.2);
    await capture(page, mode + "-lounge");
    await goTo(page, 0.446);
    await stop(page);
    const start = await record("studio");
    assert.equal(start.model, "pulse1600");
    assert.ok(Math.abs(start.dpr - 1.6) < 0.001);
    assert.equal(start.activeLoop, false);
    if (start.aa === "FXAA") assert.equal(start.refinement, 9);
    const still = await capture(page, mode + "-studio");
    await page.waitForTimeout(540);
    test.pendingWorkers = workers;
    assert.equal(workers, 0, "A Basis worker stayed resident after the last upload");
    if (mode !== "native") {
      assert.ok(
        test.requests.includes("/models/dusk_home_stage.glb") &&
          test.requests.includes("/models/pulse1600.glb"),
      );
      if (mode === "portable") {
        assert.equal(test.workers, 0);
        assert.ok(test.requests.every((v) => !v.includes("/gpu/") && !v.includes("/basis/")));
      } else assert.ok(test.requests.includes("/gpu/models/dusk_home_stage.glb"));
      return;
    }
    assert.ok(test.workers > 0);
    assert.equal(test.peakWorkers, 1);
    assert.equal(test.requests.filter((path) => path.startsWith("/basis/")).length, 2);
    assert.ok(
      test.requests.includes("/basis/basis_transcoder.wasm") &&
        test.requests.includes("/gpu/models/pulse1600.glb"),
    );
    assert.ok(test.requests.every((path) => !path.startsWith("/models/")));
    // A late label response must replace every sample, even on a static view.
    const gate = Promise.withResolvers();
    await page.route("**/models/labels/NPS-T1500.webp", async (r) => {
      await gate.promise;
      await r.continue();
    });
    const model = page.getByRole("combobox", { name: "Model to inspect" });
    const request = page.waitForRequest("**/models/labels/NPS-T1500.webp");
    await model.selectOption("NPS-T1500");
    await request;
    await stop(page);
    const before = await record("labelPending");
    const pending = await capture(page, "awaiting-artwork");
    test.pending = await delta(still, pending);
    assert.ok(test.pending.mean < 0.6, "Stock artwork disappeared before its replacement arrived");
    gate.resolve();
    await page.waitForFunction((frame) => window.__heltron().frames > frame, before.frames);
    await stop(page);
    const label = await capture(page, "nps");
    test.updated = await delta(still, label);
    // The two labels share the same red field, badges and capacity. Only
    // the two lines of type on the left identify the 150 Ah variant.
    const nameplate = (image) =>
      sharp(image).extract({ left: 84, top: 320, width: 113, height: 60 }).png().toBuffer();
    test.nameplate = await delta(await nameplate(pending), await nameplate(label));
    assert.ok(
      test.nameplate.mean > 4 && test.nameplate.percentOver12 > 7,
      "The printed product name did not update",
    );
    assert.ok(test.updated.percentOver12 < 2, "Unrelated surfaces changed with the printed artwork");
    await model.selectOption("catalog");
    await stop(page);
    test.catalog = await delta(still, await capture(page, "catalog-restored"));
    assert.ok(test.catalog.mean < 0.6, "Stock decal was not restored");
    const requestsBefore = test.requests.length;
    await page.evaluate(() => {
      window.__contextControl = document
        .querySelector("canvas")
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context");
      window.__contextControl.loseContext();
    });
    await page.waitForFunction(() => window.__heltron().lost);
    await page.waitForTimeout(200);
    await page.evaluate(() => window.__contextControl.restoreContext());
    await page.waitForFunction(() => window.__heltron().restores === 1);
    await stop(page);
    await record("restored");
    test.context = await delta(still, await capture(page, "context-restored"));
    assert.ok(test.context.mean < 0.75, "The restored surfaces changed");
    assert.equal(test.requests.length, requestsBefore, "Restoring a context fetched assets");
    // Use the public settings panel. A static product must settle without
    // waiting for another wheel event or changing the page position.
    for (const [label, scale] of [
      ["Efficient", 1.1],
      ["High", 1.6],
      ["Automatic", 1.6],
    ]) {
      await page.getByRole("button", { name: "Display settings" }).click();
      await page
        .getByRole("group", { name: "Graphics quality" })
        .getByRole("button", { name: label, exact: true })
        .click();
      await page.keyboard.press("Escape");
      await page.waitForFunction((scale) => Math.abs(window.__heltron().dpr - scale) < 0.001, scale);
      await stop(page);
      const info = await record(label);
      assert.equal(info.active, 3);
      if (info.aa === "FXAA") assert.equal(info.refinement, label === "Efficient" ? 0 : 9);
      await capture(page, label);
    }
    // The contact shadow must begin at the cap and end at the uncut rear.
    // Read the actual plane transform and floor shader, not a copy of the UI slider.
    await goTo(page, 0.503);
    const style = page.getByRole("combobox", { name: "Cut style" });
    assert.equal(await style.inputValue(), "stepped");
    await style.selectOption("straight");
    await page.waitForFunction(() => window.__heltron().sectionFilm.style === "straight");
    const section = page.getByRole("slider", { name: "Section depth" });
    test.sections = [];
    for (const percent of [3, 50, 97]) {
      await section.evaluate((el, value) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, percent);
      await page.waitForFunction((value) => Math.abs(window.__heltron().slice * 100 - value) < 0.01, percent);
      await stop(page);
      const { center, radius, cap } = await page.evaluate(() => window.__heltron().footprint);
      assert.ok(Math.abs(center - radius + cap) < 0.00001, "Shadow does not meet the cut");
      assert.ok(Math.abs(center + radius - 0.0945) < 0.00008, "Rear edge moved");
      assert.ok(radius > 0 && (!test.sections.length || radius < test.sections.at(-1).radius));
      test.sections.push({ percent, center, radius, cap });
      await capture(page, "section-" + percent);
    }
    await goTo(page, 0.65);
    await page.waitForFunction(
      () => window.__heltron().refinement >= 10 || window.__heltron().antialias === "MSAA",
    );
    await record("layers");
    await capture(page, "layers");
    // Exercise a high-density display without changing the CSS layout.
    const session = await page.context().newCDPSession(page);
    await goTo(page, 0.446);
    for (const scale of [2, 1, 1.6]) {
      const expected = Math.min(scale, 1.75);
      await session.send("Emulation.setDeviceMetricsOverride", {
        width: 609,
        height: 509,
        deviceScaleFactor: scale,
        mobile: false,
      });
      // CDP updates devicePixelRatio silently without a window resize or a
      // resolution media event. Re-enter the stationary product as a user.
      await page.mouse.move(440, 247);
      await page.mouse.move(85, 240);
      await page.waitForFunction((d) => Math.abs(window.__heltron().dpr - d) < 0.001, expected);
      await stop(page);
      const info = await record("density-" + scale);
      assert.deepEqual(info.css, start.css);
      assert.deepEqual(
        info.canvas,
        start.css.map((n) => Math.floor(n * expected)),
      );
    }
    // A desktop at twice the display density would need over 12 MiB for
    // one extra full-frame colour texture. Observe real allocations across
    // the limit, including the return to a smaller canvas. Install the
    // ledger after context recovery to count only the new display buffers.
    await page.evaluate(ledger);
    test.displays = [];
    for (const [name, width, height, scale] of [
      ["uhd", 1920, 1080, 2],
      ["hd", 1920, 1080, 1],
      ["uhd-return", 1920, 1080, 2],
      ["compact-return", 609, 509, 1.6],
    ]) {
      await session.send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: scale,
        mobile: false,
      });
      await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height]);
      await goTo(page, 0.446);
      await page.mouse.move(Math.round(width * 0.72), Math.round(height * 0.48));
      await page.mouse.move(85, 240);
      const expected = Math.min(scale, 1.75);
      await page.waitForFunction((d) => Math.abs(window.__heltron().dpr - d) < 0.001, expected);
      await stop(page);
      const info = await record(name);
      assert.equal(info.active, 3);
      assert.deepEqual(
        info.canvas,
        info.css.map((n) => Math.floor(n * expected)),
      );
      const [w, h] = info.canvas;
      const frames = await page.evaluate(() =>
        window.graphicsLedger().maps.filter(([, , , m, f]) => m === 1 && f === WebGL2RenderingContext.RGBA8),
      );
      const frameSize = w * h * 4;
      const refined = info.aa === "FXAA" && frameSize <= 6 * 1024 * 1024;
      assert.equal(info.refinement, refined ? 9 : 0);
      assert.equal(frames.length, info.aa === "FXAA" ? (refined ? 2 : 1) : 0);
      for (const allocation of frames) assert.deepEqual(allocation.slice(0, 3), [frameSize, w, h]);
      test.displays.push({ name, width, height, scale, frames, extraHistoryBytes: refined ? frameSize : 0 });
      if (name === "uhd" || name === "hd") {
        const { data } = await session.send("Page.captureScreenshot", { format: "png", fromSurface: true });
        const image = Buffer.from(data, "base64");
        const meta = await sharp(image).metadata();
        assert.deepEqual([meta.width, meta.height], [width * scale, height * scale]);
        await writeFile(root + "/" + name + ".png", image);
      }
    }
    assert.deepEqual(test.displays[0].frames, test.displays[2].frames);
    assert.deepEqual(test.states["compact-return"].canvas, start.canvas);
  } finally {
    await page.close();
  }
}
await mkdir(root, { recursive: true });
try {
  for (const mode of ["native", "portable", "interrupted"]) await article(mode);
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(root + "/results.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
console.log("PASS", build, root);
