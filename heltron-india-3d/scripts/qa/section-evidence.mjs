// Combine the encoder checks and the three browser passes, only when they
// refer to this build and to exactly the files that Chrome selected.
import { readFile, writeFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";

const folder = "artifacts/sections/";
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const read = async (path) => JSON.parse(await readFile(folder + path + ".json", "utf8"));
const hash = (source) => createHash("sha256").update(source).digest("hex");
const models = await read("validation");
const keys = Object.keys(models);
assert.deepEqual(keys, ["compact100", "pulse1600", "tall200", "jumbo220"]);
// Never silently include material from a previous build on a machine
// without PRIME offload. Keep the two-adapter requirement as the default.
const profiles = process.argv.includes("--host-only") ? ["host", "software"] : ["nvidia", "host", "software"];

async function sheet(profile) {
  const title = { nvidia: "GeForce RTX 3050", host: "Radeon", software: "SwiftShader" }[profile];
  const w = 408,
    h = 333,
    gap = 6,
    row = 372;
  const layers = [],
    width = 4 * w + gap * 3 + 48,
    height = 122 + row * 4 + 10;
  const block = (body, left, top, width, height) =>
    layers.push({
      left,
      top,
      input: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          width +
          '" height="' +
          height +
          '" font-family="Lato, sans-serif" fill="#EDF2F9">' +
          body +
          "</svg>",
      ),
    });
  block(
    '<text x="0" y="32" font-size="24" font-weight="bold">HELTRON   /   Inside the cells</text><text x="' +
      (width - 48) +
      '" y="32" text-anchor="end" font-size="17" fill="#9FB2CA">' +
      title +
      '</text><rect width="44" height="3" y="47" fill="#DF041A"/>',
    24,
    14,
    width - 48,
    56,
  );
  for (const [j, label] of ["3%", "50%", "97%", "Live 3D orbit"].entries()) {
    block(
      '<text x="0" y="27" font-size="18" fill="#A7C4D7">' + label + "</text>",
      24 + j * (w + gap),
      69,
      w,
      33,
    );
  }
  for (const [i, key] of keys.entries()) {
    const model = models[key];
    const files =
      i === 0
        ? ["desktop-three", "desktop-mid", "desktop-ninety-seven", "desktop-orbit"]
        : ["3", "50", "97", "orbit"].map((n) => key + "-" + n);
    const from = folder + profile + "/";
    for (const [j, name] of files.entries()) {
      const path = from + name + ".png";
      const input = await sharp(path)
        .resize(w, h, { fit: "contain", background: "#080b10" })
        .png()
        .toBuffer();
      layers.push({ left: 24 + j * (w + gap), top: 112 + row * i, input });
    }
    // The compact drag test starts at the midpoint.
    const label = model.sku + "   ·   Orbit at " + (i ? "97%" : "50%");
    block('<text x="0" y="20" font-size="16">' + label + "</text>", 24, 112 + row * i + h, w, 26);
  }
  await sharp({ create: { width, height, channels: 3, background: "#080b10" } })
    .composite(layers)
    .png()
    .toFile(folder + profile + "/contact.png");
}
const check = async (dir, expected = build) => {
  const doc = await read(dir + "/results");
  assert.equal(doc.build, expected, dir);
  assert.deepEqual(doc.errors, []);
  assert.equal(doc.passed, true);
  return doc;
};
if (process.argv.includes("--sheets")) {
  for (const name of process.argv.slice(3)) {
    await check(name);
    await sheet(name);
  }
  process.exit(0);
}
const comparison = await read("comparison");
assert.equal(comparison.after.build, build);
assert.notEqual(comparison.before.build, build);
assert.deepEqual(comparison.errors, []);
assert.equal(comparison.probe.format.size, String((await stat(folder + "comparison.mp4")).size));
const result = {
  build,
  previousBuild: comparison.before.build,
  passed: false,
  models: {},
  views: {},
  controls: {},
  fallback: [],
};
for (const key of keys) {
  const { sku, variants, flat, model } = models[key];
  const camera = await read(key);
  assert.equal(camera.camera.model, key);
  assert.equal(variants.length, 3);
  for (const [i, v] of variants.entries()) {
    assert.equal(v.frames, 95);
    assert.equal(v.silhouetteChanges, 0);
    assert.equal(v.randomAndReverse, 190);
    assert.ok(v.totalBytes < 25 * 1048576);
    assert.equal(hash(await readFile("public/sections/" + v.file)), camera.variants[i].hash);
  }
  assert.equal(hash(await readFile("public/sections/section_" + key + ".glb")), model.sha256);
  assert.equal(hash(await readFile("public/sections/" + key + ".mp4")), flat.videoSHA);
  assert.equal(hash(await readFile("public/sections/" + key + ".webp")), flat.posterSHA);
  result.models[key] = {
    sku,
    frames: variants[0].frames,
    samples: camera.camera.samples,
    source: camera.camera.size,
    bytes: variants.map((s) => s.bytes),
    orbitBytes: model.bytes,
    stillBytes: flat.posterBytes,
    clipBytes: flat.videoBytes,
    combinedGPU: variants.map((s) => s.totalBytes),
  };
}

for (const profile of profiles) {
  const doc = await check(profile);
  assert.equal(doc.profiles.length, 13);
  assert.equal(doc.crossings.stale, 0);
  assert.equal(doc.crossings.visits.length, 6);
  assert.ok(doc.crossings.draws >= 3);
  const { before, pending, fixed, orbit, returned } = doc.meshFirst;
  assert.equal(pending.frame.status, "fetching");
  assert.ok(pending.frame.orbit && !pending.frame.solid);
  assert.equal(fixed.frame.weight, 1);
  assert.ok(orbit.frame.solid);
  assert.equal(returned.textures, before.textures);
  const report = {
    renderer: doc.profiles[0].renderer,
    sweeps: {},
    orbitalPeak: orbit.maximum,
    meshFirstTextures: [before.textures, pending.textures, returned.textures],
    crossings: { draws: doc.crossings.draws, stale: doc.crossings.stale },
    profiles: doc.profiles.length,
  };
  for (const p of doc.profiles) {
    const current = p.start;
    assert.equal(current.over, 0);
    assert.equal(current.canvases, 1);
    if (!p.kind.startsWith("partial-")) {
      const delivered = models[current.model].variants.find(
        (s) => "/sections/" + s.file === current.frame.url,
      );
      assert.ok(delivered);
      assert.equal(current.frame.transfer, delivered.bytes);
      assert.equal(current.frame.indexBytes, delivered.indexBytes);
      assert.equal(current.frame.allocation, delivered.atlasBytes);
      assert.equal(current.frame.frame, 50);
      assert.equal(current.frame.weight, 1);
    }
    if (p.kind === "desktop") {
      const format = current.frame.decode;
      assert.match(format, /^(BGRA|RGBA|bitmap)$/);
      assert.deepEqual(Object.keys(p.fixedHashes), ["3", "50", "97"]);
      assert.equal(new Set(Object.values(p.fixedHashes)).size, 3);
      if (format !== "bitmap") assert.deepEqual(p.bitmapHashes, p.fixedHashes);
      report.decoder = { format, compared: !!p.bitmapHashes, hashes: p.fixedHashes };
    }
    const m = p.motion;
    if (m) {
      assert.ok(m.returnedIdentical && m.sameAtRest);
      assert.equal(m.maxLidPixelsChanged, 0);
      assert.ok(m.maxAdjacentInteriorChange > 50);
      assert.equal(m.reallocations, 0);
      assert.equal(m.scales.length, 1);
      const { samples: rows, startFrame } = await read(profile + "/" + p.kind + "-sweep");
      assert.ok(rows[0].id > startFrame && m.opaquePixels > m.lidPixels * 0.1);
      assert.ok(rows.every((r) => r.lid === 0 && r.weight === 1));
      assert.equal(m.samples, rows.length);
      assert.ok(rows.some((s, i) => i && rows[i - 1].index < s.index));
      assert.ok(rows.some((s, i) => i && rows[i - 1].index > s.index));
      report.sweeps[p.kind] = m;
    }
    if (p.resources) {
      const records = p.resources.records;
      assert.equal(records.length, 4);
      assert.ok(records.every((r) => r.clear[3] === 0 && r.clear[4] === 0));
      assert.deepEqual(records.at(-1), records[1]);
      report.memory = records;
      report.restores = p.resources.revived.restores;
    }
    const peak = Math.max(
      current.maximum,
      p.interactions?.side.maximum || 0,
      p.rotated?.maximum || 0,
      p.fallback?.maximum || 0,
    );
    assert.ok(peak < 100);
    report.orbitalPeak = Math.max(report.orbitalPeak, peak);
  }
  if (profile !== "software") {
    const old = await check("control-" + profile, result.previousBuild);
    const screens = old.profiles.filter((s) => s.motion);
    assert.equal(screens.length, 3);
    for (const screen of screens) {
      assert.equal(screen.renderer, report.renderer);
      const shot = report.sweeps[screen.kind];
      assert.equal(screen.motion.wheel, shot.wheel);
      assert.deepEqual(screen.motion.region, shot.region);
    }
    result.controls[profile] = Object.fromEntries(screens.map((r) => [r.kind, r.motion]));
  }
  result.views[profile] = report;
  await sheet(profile);
}
const flat = await check("no-webgl");
assert.equal(flat.profiles.length, 3);
for (const p of flat.profiles) {
  assert.equal(p.returnedIdentical, true);
  assert.ok(p.seek.h <= 320 && p.seek.muted);
  assert.ok(p.files.every((name) => /\.(webp|mp4)$/.test(name)));
}
result.fallback = flat.profiles;
result.passed = true;
await writeFile(folder + "results.json", JSON.stringify(result, null, 2) + "\n");
console.log(
  "Verified",
  build,
  "4 models × 95 frames × 3 sizes,",
  profiles.length * 13,
  "WebGL cases and 3 video fallbacks",
  profiles,
);
for (const [name, p] of Object.entries(result.views)) {
  console.log(
    name,
    p.sweeps.reported.whileMoving,
    "moving frames,",
    p.sweeps.reported.maxLidPixelsChanged,
    "lid pixels changed,",
    p.orbitalPeak,
    "peak calls",
  );
}
