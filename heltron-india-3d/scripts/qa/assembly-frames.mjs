// The same seven visible nodes and draw count can yield different pixels
// on successive GPU submissions. Check the browser-composited image too.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { base, followSystemMotion, launch, nvidia, rendererName, readTrack } from "./browser.mjs";

const viewport = { width: 390, height: 844 };
const crop = { left: 122, top: 83, width: 150, height: 331 };
const runs = [
  ["Studio", [0.446, 0.65]],
  ["All optics", [0.473, 0.503, 0.534, 0.446, 0.65]],
];
const cycles = 40;
const name = "assembly-frames" + (nvidia ? "-nvidia" : "");
const directory = process.env.ASSEMBLY_OUT || "artifacts/audit";
await mkdir(directory, { recursive: true });
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const browser = await launch([
  "--enable-gpu",
  "--use-angle=gl",
  ...(nvidia ? ["--force-high-performance-gpu"] : []),
]);
const report = { build, browser: browser.version(), viewport, crop, cycles, runs: [], errors: [] };
const tiles = [];
const hashes = new Set();
let reference;

// Fixed camera, DPR and C20 model. Count the dark lid, metallic highlights,
// pale plate surfaces, blue electrolyte, casing and printed red label
// separately. Checking only the outer silhouette misses a floating decal.
function measure(pixels) {
  const bands = [0, 24, 53, 113, 166, 215, 258, crop.height];
  const areas = [];
  let label = 0;
  let maxDelta = 0;
  for (let b = 0; b < 7; b++) {
    const start = bands[b] * crop.width * 3;
    const end = bands[b + 1] * crop.width * 3;
    let area = 0,
      difference = 0;
    for (let i = start; i < end; i += 3) {
      const r = pixels[i],
        g = pixels[i + 1],
        blue = pixels[i + 2];
      if (b === 6 && r - g > 60) label++;
      const present = b === 0 ? blue < 28 : b === 5 ? blue - r > 48 && g - r > 40 : r > 65 && g > 64;
      if (present) area++;
      // Count coverage on every pixel. In the three ion paths, compare
      // static material separately from the animated cyan particles. The
      // lid, straps, shell and printed label are always compared in full.
      if (reference) {
        const particle =
          b >= 2 &&
          b <= 5 &&
          ((blue - r > 45 && g - r > 36 && blue >= g) ||
            (reference[i + 2] - reference[i] > 45 &&
              reference[i + 1] - reference[i] > 36 &&
              reference[i + 2] >= reference[i + 1]));
        if (!particle) for (let c = i; c < i + 3; c++) difference += Math.abs(pixels[c] - reference[c]);
      }
    }
    areas.push(area);
    maxDelta = Math.max(maxDelta, difference / (end - start));
  }
  const minimum = [135, 175, 2050, 1900, 1400, 400, 2000];
  return {
    areas,
    label,
    maxDelta: +maxDelta.toFixed(3),
    valid: areas.every((n, i) => n >= minimum[i]) && label > 480 && maxDelta < 5,
  };
}

async function visit(sequence) {
  for (const [position, top] of sequence) {
    scrollTo({ top, behavior: "instant" });
    const limit = performance.now() + 15000;
    for (;;) {
      await new Promise(requestAnimationFrame);
      const s = window.__heltron();
      if (s.ready && s.settled && !s.pending.length && Math.abs(s.native - position) < 0.0001) break;
      if (performance.now() > limit) throw Error("Unsettled assembly at " + position);
    }
  }
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  const { antialias, active, spread, drawCalls, dpr, motor, model } = window.__heltron();
  return { antialias, active, spread, drawCalls, dpr, motor, model };
}

try {
  for (const [label, sequence] of runs) {
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor: 1,
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
      locale: "en-IN",
    });
    page.on("pageerror", (e) => report.errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push(m.text());
    });
    await page.addInitScript(followSystemMotion);
    await page.goto(base + "/experience?audit=1#nps-exterior", { waitUntil: "load" });
    await page.waitForFunction(() => window.__heltron?.()?.ready && window.__heltron().active === 3);
    const run = { label, sequence, renderer: await rendererName(page), frames: [] };
    const track = await readTrack(page);
    const stops = sequence.map((p) => [p, track.at(p)]);
    report.runs.push(run);
    for (let i = 0; i < cycles; i++) {
      const status = await page.evaluate(visit, stops);
      assert.equal(status.active, 4);
      assert.equal(status.model, "pulse1600");
      assert.equal(status.dpr, 1);
      assert.equal(status.spread, 1);
      // The ion stream is live between the stationary layers.
      assert.equal(status.motor, true);
      assert.ok(status.drawCalls > 0 && status.drawCalls < 100);
      const png = await page.screenshot();
      const pixels = await sharp(png).extract(crop).removeAlpha().raw().toBuffer();
      const hash = createHash("sha256").update(pixels).digest("hex");
      hashes.add(hash);
      const sample = measure(pixels);
      // A broken first frame must never become the reference.
      if (sample.valid) reference ??= pixels;
      run.frames.push({ ...status, hash, ...sample });
      if (!sample.valid) {
        if (!report.errors.length) await writeFile(directory + "/" + name + "-failure.png", png);
        report.errors.push(label + " frame " + (i + 1) + " lost visible detail");
      }
      if (i % 10 === 0 || i === cycles - 1) {
        const input = await sharp(png).extract(crop).png().toBuffer();
        tiles.push({
          input,
          left: (tiles.length % 5) * crop.width,
          top: Math.floor(tiles.length / 5) * crop.height,
        });
      }
    }
    console.log(
      label,
      run.renderer,
      run.frames[0].antialias,
      run.frames.filter((f) => f.valid).length,
      "of",
      cycles,
    );
    await page.close();
  }
  await sharp({
    create: { width: crop.width * 5, height: crop.height * 2, channels: 3, background: "#080b10" },
  })
    .composite(tiles)
    .png()
    .toFile(directory + "/" + name + ".png");
  report.distinctCrops = hashes.size;
  console.log(hashes.size, "distinct crops across", cycles * runs.length, "assembly views");
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(directory + "/" + name + ".json", JSON.stringify(report, null, 2) + "\n");
}
