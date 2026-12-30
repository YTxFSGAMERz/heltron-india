// Compare two complete, isolated graphics.mjs runs. Keep this evidence out
// of the website. The local viewer references actual unmodified screenshots.
import { readFile, writeFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";

const root = "artifacts/graphics";
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const html = await readFile(".next/server/app/experience.html");
const documentHash = createHash("sha256").update(html).digest("hex");
const read = async (file) => JSON.parse(await readFile(root + "/" + file, "utf8"));
const arg = (key, fallback) => {
  const value = process.argv.find((p) => p.startsWith("--" + key + "="))?.split("=")[1] || fallback;
  assert.match(value, /^[a-zA-Z0-9_-]+$/);
  return value;
};
const baseline = arg("baseline", "control");
const updated = arg("updated", "final");
const single = process.argv.some((v) => v === "--host-graphics" || v === "--host-only");
const gpuNames = single ? ["host"] : ["nvidia", "host"];
const devices = ["compact", "desktop", "phone"];
const med = (values) => {
  const sorted = values.slice().sort((x, y) => x - y);
  assert.ok(sorted.length === 3 && sorted.every(Number.isFinite));
  return sorted[1];
};
const round = (n) => Math.round(n * 100) / 100;
const mib = (n) => round(n / 1048576);
const report = {
  build,
  documentHash,
  baseline,
  updated,
  previousBuild: null,
  units: "MiB unless indicated",
  method:
    "Median of three fresh Chromium sessions per GPU and viewport. Measured in QA after garbage collection. PSS includes shared pages proportionately. The combined figure sums renderer, GPU and browser processes within each session before taking the median. GL allocations exclude the default canvas, caches and driver overhead. GL, PSS and JavaScript readings overlap and cannot be added.",
  adapters: {},
};

function summarize(group, key) {
  const series = group.map((s) => s.views[key]);
  const reduce = (getter) => mib(med(series.map(getter)));
  const samples = series.map((s) => s.pss.renderer);
  return {
    canvas: [med(series.map((s) => s.canvas[0])), med(series.map((s) => s.canvas[1]))],
    dpr: round(med(series.map((s) => s.dpr))),
    maxCalls: Math.max(...series.map((s) => s.maxCalls)),
    rendererPSS: reduce((s) => s.pss.renderer),
    rendererRange: [mib(Math.min(...samples)), mib(Math.max(...samples))],
    gpuProcessPSS: reduce((s) => s.pss.gpu),
    browserPSS: reduce((s) => s.pss.browser),
    combinedPSS: reduce((s) => s.pss.browser + s.pss.gpu + s.pss.renderer),
    usedHeap: reduce((s) => s.heap.usedSize),
    backingStorage: reduce((s) => s.heap.backingStorageSize),
    webgl: reduce((s) => s.ledger.all),
    textures: reduce((s) => s.ledger.textures),
    buffers: reduce((s) => s.ledger.buffers),
    renderbuffers: reduce((s) => s.ledger.renderbuffers),
  };
}
for (const adapter of gpuNames) {
  const [control, current] = await Promise.all(
    [baseline, updated].map((t) => read(t + "/" + adapter + "/profile.json")),
  );
  report.previousBuild ??= control.build;
  assert.equal(report.previousBuild, control.build);
  assert.notEqual(current.build, control.build);
  assert.equal(current.build, build);
  assert.equal(current.documentHash, documentHash);
  assert.deepEqual(current.flags, control.flags);
  for (const run of [control, current]) {
    assert.deepEqual(run.errors, []);
    assert.equal(run.samples.length, 9);
    for (const sample of run.samples) {
      assert.equal(sample.gpu, control.samples[0].gpu);
      assert.doesNotMatch(sample.gpu, /SwiftShader|llvmpipe/i);
      assert.equal(Object.keys(sample.views).length, 16);
      for (const [view, s] of Object.entries(sample.views)) {
        assert.ok(s.maxCalls < 100 && s.drawCalls > 0);
        if (s.ledger) {
          assert.deepEqual(s.ledger.unknown, []);
          assert.ok(s.pss.renderer > 0 && s.pss.browser > 0 && s.pss.gpu > 0);
          assert.equal(s.ledger.all, s.ledger.buffers + s.ledger.textures + s.ledger.renderbuffers);
        }
        if (sample.trial === 1) {
          const path =
            root +
            "/" +
            (run === current ? updated : baseline) +
            "/" +
            adapter +
            "/" +
            sample.name +
            "/" +
            view +
            ".png";
          assert.ok((await stat(path)).size > 3000, path);
          const info = await sharp(path).metadata();
          assert.ok(
            Math.abs(info.width - sample.width * sample.deviceScaleFactor) < 1.1 &&
              Math.abs(info.height - sample.height * sample.deviceScaleFactor) < 1.1,
          );
        }
      }
    }
  }
  const adapterReport = (report.adapters[adapter] = { gpu: current.samples[0].gpu, devices: {} });
  const timing = process.argv.includes("--with-timing")
    ? await read("scroll/independent-refresh/" + adapter + ".json")
    : null;
  if (timing) {
    assert.equal(timing.build, build);
    assert.equal(timing.passed, true);
    assert.deepEqual(timing.errors, []);
    assert.ok(timing.flags.includes("--disable-features=BatterySaverModeFollowsSystemPowerSaver"));
    assert.ok(
      !timing.flags.includes("--disable-gpu-vsync") && !timing.flags.includes("--disable-frame-rate-limit"),
    );
  }
  for (const id of devices) {
    const [before, after] = [control, current].map((c) => c.samples.filter((s) => s.name === id));
    const { width, height, deviceScaleFactor } = before[0];
    for (const group of [before, after]) {
      assert.deepEqual(
        group.map((s) => s.trial),
        [1, 2, 3],
      );
      for (const s of group)
        assert.deepEqual([s.width, s.height, s.deviceScaleFactor], [width, height, deviceScaleFactor]);
    }
    const device = (adapterReport.devices[id] = { width, height, deviceScaleFactor, holds: {}, frames: {} });
    if (timing) {
      const sample = timing.samples.find((s) => s.width === width);
      assert.deepEqual([sample.height, sample.deviceScaleFactor], [height, deviceScaleFactor]);
      assert.deepEqual(
        sample.visits.map((v) => v.build),
        [report.previousBuild, build],
      );
      device.roomFPS = sample.visits.map(({ renderer, passes }) => {
        assert.equal(renderer, adapterReport.gpu);
        assert.equal(passes.length, 2);
        const draws = passes.reduce((n, p) => n + p.draws, 0);
        const duration = passes.reduce((n, p) => n + p.elapsedMs, 0);
        assert.ok(draws > 0 && duration > 0);
        return Math.round((10000 * draws) / duration) / 10;
      });
    }
    for (const view of Object.keys(before[0].views)) {
      const start = before[0].views[view],
        end = after[0].views[view];
      assert.ok(
        start.rect.every((n, i) => Math.abs(n - end.rect[i]) < 1),
        id + " " + view + " layout changed",
      );
      device.frames[view] = { rect: end.rect, before: start.canvas, after: end.canvas };
    }
    for (const key of ["dusk", "home", "studio", "return"]) {
      const a = summarize(before, key),
        b = summarize(after, key);
      const info = (device.holds[key] = {
        before: a,
        after: b,
        webglReductionPercent: round(100 * (1 - b.webgl / a.webgl)),
        rendererReductionPercent: round(100 * (1 - b.rendererPSS / a.rendererPSS)),
        combinedReductionPercent: round(100 * (1 - b.combinedPSS / a.combinedPSS)),
        pixelIncreasePercent: round(100 * ((b.canvas[0] * b.canvas[1]) / (a.canvas[0] * a.canvas[1]) - 1)),
      });
      assert.ok(info.webglReductionPercent > 0, "Larger GL allocation " + id + " " + key);
      if (key === "return") {
        assert.ok(b.rendererPSS < a.rendererPSS, "Renderer PSS rose on " + adapter + " " + id);
        assert.ok(info.webglReductionPercent > 45 && info.pixelIncreasePercent >= 0, "Graphics regression");
        console.log(
          adapter,
          id,
          "renderer PSS",
          a.rendererPSS,
          "→",
          b.rendererPSS,
          "GL",
          a.webgl,
          "→",
          b.webgl,
          "MiB",
          "pixels +" + info.pixelIncreasePercent + "%",
        );
      }
    }
  }
}

// Use equally sized native crops throughout. The full browser frames remain
// available separately in the viewer. No filters or retouching are applied.
const pairs = [
  ["dusk", "Dusk entrance", 145, 315],
  ["home", "Living room", 110, 425],
  ["inverter", "Inverter and backup", 65, 506],
  ["studio", "Studio", 153, 356],
];
const size = 434,
  margin = 28,
  gap = 14,
  sheetWidth = margin * 2 + size * 2 + gap;
const layers = [];
function caption(text, left, top, px, fill = "#f5f7fa", weight = 500) {
  const width = sheetWidth - left;
  const image =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    (px + 12) +
    '"><text x="0" y="' +
    px +
    '" font-family="DejaVu Sans" font-size="' +
    px +
    '" font-weight="' +
    weight +
    '" fill="' +
    fill +
    '">' +
    text +
    "</text></svg>";
  layers.push({ left, top, input: Buffer.from(image) });
}
caption("HELTRON", margin, 20, 25, "#f5f7fa", 700);
const featured = gpuNames[0];
const deviceName = report.adapters[featured].gpu;
const gpuLabel = deviceName.match(/RTX 3050|Radeon 660M/i)?.[0] ?? "WebGL";
caption(`609 × 509    /    ${gpuLabel}    /    1.6× display`, sheetWidth - 420, 27, 16, "#a8b2c1");
caption("Before", margin, 70, 22, "#c0cada");
caption("Updated", margin + size + gap, 70, 22, "#ffffff", 700);
let top = 107;
for (const [id, label, offset, height] of pairs) {
  const preset = report.adapters[featured].devices.compact;
  const [x, y, w, h] = preset.frames[id].rect;
  assert.equal(w, 272);
  assert.equal(h, 415);
  for (const [i, tag] of [baseline, updated].entries()) {
    const [cw, ch] = i ? preset.frames[id].after : preset.frames[id].before;
    const left = margin + i * (size + gap);
    const crop = await sharp(root + "/" + tag + "/" + featured + "/compact/" + id + ".png")
      .extract({ left: Math.ceil(x * 1.6), top: Math.round(y * 1.6) + offset, width: size, height })
      .png()
      .toBuffer();
    layers.push({ left, top, input: crop });
    caption(label + "    /    " + cw + " × " + ch + " canvas", left, top + height + 7, 15, "#afbbca");
  }
  top += height + 48;
}
await sharp({ create: { width: sheetWidth, height: top, channels: 3, background: "#0b1017" } })
  .composite(layers)
  .png({ compressionLevel: 9 })
  .toFile(root + "/comparison.png");
const template = await readFile("scripts/qa/graphics-review.html", "utf8");
await writeFile(root + "/comparison.json", JSON.stringify(report, null, 2) + "\n");
await writeFile(
  root + "/index.html",
  template.replace("/*DATA*/", JSON.stringify(report).replaceAll("<", "\\u003c")),
);
console.log(
  "Verified",
  gpuNames.length * 18,
  "browser sessions and",
  gpuNames.length * 96,
  "screenshots for",
  build,
  gpuNames,
);
