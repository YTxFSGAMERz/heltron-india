// Visit all four catalog assemblies repeatedly in one live browser tab.
// End each pass on the same stationary SKU with the same warm GL programs.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { base, goTo, launch, nvidia, rendererName } from "./browser.mjs";
import { ledger, memory, snapshot } from "./graphics-memory.mjs";

const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const agent = nvidia ? "nvidia" : "host";
const out = "artifacts/graphics/residency";
await mkdir(out, { recursive: true });
const browser = await launch([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
const report = { build, browser: browser.version(), swaps: [], passes: [], errors: [], passed: false };
const sequence = [
  ["Laptop", "tall200", "273 W"],
  ["Add one Laptop", "jumbo220", "338 W"],
  ["1 h", "compact100", "338 W"],
  ["4 h", "jumbo220", "338 W"],
  ["Laptop", "pulse1600", "208 W"],
];

try {
  const page = await browser.newPage({ viewport: { width: 609, height: 509 }, deviceScaleFactor: 1.6 });
  page.setDefaultTimeout(40000);
  const session = await page.context().newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const loads = new Set();
  let workers = 0;
  const decoder = { scripts: 0, modules: 0, batches: 0, peak: 0 };
  report.decoder = decoder;
  page.on("worker", (w) => {
    decoder.batches++;
    decoder.peak = Math.max(decoder.peak, ++workers);
    w.on("close", () => workers--);
  });
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") report.errors.push(e.text());
  });
  page.on("response", (r) => {
    const path = new URL(r.url()).pathname;
    if (path.endsWith(".glb") && r.ok()) loads.add(path);
    if (path === "/basis/basis_transcoder.js") decoder.scripts++;
    if (path === "/basis/basis_transcoder.wasm") decoder.modules++;
  });
  await page.addInitScript(ledger);
  await page.goto(base + "/experience?audit=1", { waitUntil: "load" });
  await goTo(page, 0);
  report.gpu = await rendererName(page);
  assert.doesNotMatch(report.gpu, /SwiftShader|llvmpipe/i);
  if (nvidia) assert.match(report.gpu, /NVIDIA/);
  await page.evaluate(() => (window.initialCanvas = document.querySelector("canvas")));
  for (const at of [0.2, 0.446, 0.47, 0.504, 0.535, 0.65, 0.833, 0.879]) await goTo(page, at);
  for (let cycle = 1; cycle <= 4; cycle++) {
    for (const [name, expected, load] of sequence) {
      await goTo(page, 0.2);
      if (name === "Laptop") await page.locator('[data-device="laptop"] > button').click();
      else await page.locator(".n-planner").getByRole("button", { name, exact: true }).click();
      await page.waitForFunction(
        ([key, watts]) => {
          const s = window.__heltron();
          return (
            s.ready &&
            s.settled &&
            s.packet === key &&
            !s.pending.length &&
            document.querySelector("[data-watts]").textContent === watts
          );
        },
        [expected, load],
      );
      await page.mouse.move(1, 1);
      await goTo(page, 0.446);
      await page.waitForFunction(() => window.__heltron().settled && window.__heltron().motor);
      const log = await page.evaluate(() => {
        const s = window.__heltron(),
          c = document.querySelectorAll("canvas");
        return {
          model: s.model,
          geometries: s.geometry,
          textures: s.textures,
          calls: s.maxCalls,
          canvas: c.length === 1 && c[0] === window.initialCanvas,
          errors: s.errors,
        };
      });
      assert.equal(log.model, expected);
      assert.ok(log.canvas && !log.errors && log.calls > 0 && log.calls < 100);
      report.swaps.push({ cycle, name, load, ...log });
    }
    // Force an actual transfer into the section renderer and back. A retained
    // copy of stencil materials or plate buffers will surface here.
    for (const at of [0.47, 0.504, 0.535, 0.65, 0.446]) await goTo(page, at);
    await page.waitForFunction(() => window.__heltron().settled && window.__heltron().motor);
    await page.waitForTimeout(800);
    const s = await page.evaluate(snapshot);
    const { heap, ledger: gl, pss } = await memory(browserSession, session, page);
    assert.deepEqual(gl.unknown, []);
    assert.ok(workers === 0);
    const held = {
      buffers: gl.buffers,
      textures: gl.textures,
      renderbuffers: gl.renderbuffers,
      all: gl.all,
      geometries: s.geometry,
      textureCount: s.textures,
      programs: s.programs,
      canvas: s.canvas,
      workers,
    };
    report.passes.push({ cycle, held, heap, pss });
    console.log(
      "cycle",
      cycle,
      held.all,
      "WebGL bytes",
      held.geometries,
      "geometries",
      held.textureCount,
      "textures",
      held.programs,
      "programs",
      workers,
      "active decoders",
    );
  }
  const compressed = [...loads].some((url) => url.startsWith("/gpu/models/"));
  const prefix = compressed ? "/gpu/models/" : "/models/";
  report.models = [...loads].filter((url) => url.startsWith(prefix)).sort();
  report.sections = [...loads].filter((url) => !url.startsWith(prefix)).sort();
  assert.equal(report.models.length, 7);
  // The last load in each cycle is the 150 Ah pack. Its separate orbit
  // geometry must leave no allocation behind when returning to Studio.
  assert.deepEqual(report.sections, ["/sections/section_pulse1600.glb"]);
  assert.equal(report.swaps.length, 20);
  if (compressed) assert.ok(decoder.batches > 1, "The decoder did not restart after an idle interval");
  else assert.equal(decoder.batches, 1, "Only the transient graphics probe should run");
  assert.equal(decoder.peak, 1);
  assert.equal(decoder.scripts, Number(compressed));
  assert.equal(decoder.modules, Number(compressed));
  for (const pass of report.passes)
    assert.deepEqual(pass.held, report.passes[0].held, "Retained GL resources changed");
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(out + "/" + agent + ".json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
