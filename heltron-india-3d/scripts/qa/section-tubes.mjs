// The user's screenshots showed the copper-coloured verticals changing
// phase as the section moved. Measure that pattern separately from the lid.
// For each bay and pair of consecutive exposures, compare the gradient on
// already exposed tube edges at offsets -1, 0 and +1. The vertical reveal
// itself has to move, so exclude the advancing membrane (pale or grey).
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { sectionIndex } from "../../src/components/finder/stage/sectionIndex.ts";

const root = "artifacts/sections/";
const results = {
  method:
    "Reconstruct the delivered WebP samples with the runtime tile index. For each cell compare horizontal brightness gradients at offsets −1, 0 and +1 px on orange edges in adjacent frames. Use the central 70% of the bay width, 10–87% of its height and at least 64 high-contrast samples in a pair. Require a vertical segment that is already orange at the sample and 3 pixels above and below it to exclude the moving shoulder. Controls shift the next pattern one pixel left and right. This test covers visible tube spacing. Light and shade change as the cover moves, so raw brightness differences are reported separately.",
  models: {},
};
const hash = (b) => createHash("sha256").update(b).digest("hex");
const orange = (a, i) => a[i] > 60 && a[i] - a[i + 1] > 27 && a[i + 1] - a[i + 2] > 8;
const light = (a, i) => a[i] + 2 * a[i + 1] + a[i + 2];
const gradient = (a, i) => light(a, i + 4) - light(a, i - 4);
function measure(prev, now, size, w) {
  const left = Math.max(w[0][0], w[2][0]),
    right = Math.min(w[1][0], w[3][0]);
  const top = Math.max(w[0][1], w[1][1]),
    bottom = Math.min(w[2][1], w[3][1]);
  const xmin = Math.ceil((left + (right - left) * 0.15) * size),
    xmax = Math.floor((right - (right - left) * 0.15) * size);
  const ymin = Math.ceil((top + (bottom - top) * 0.1) * size),
    ymax = Math.floor((bottom - (bottom - top) * 0.13) * size);
  let n = 0,
    identical = 0;
  const distances = [0, 0, 0, 0, 0];
  let lumaDifference = 0;
  for (let y = ymin; y < ymax; y++) {
    for (let x = xmin; x < xmax; x++) {
      const i = (x + y * size) * 4;
      if (!orange(prev, i) || !orange(now, i) || !orange(prev, i - 4) || !orange(prev, i + 4)) continue;
      // In the very first sliver of orange the diagonal lower edge of the
      // moving cover crosses this pixel. Require an existing vertical run,
      // away from the boundary, before testing for horizontal displacement.
      if (!orange(prev, i - 12 * size) || !orange(prev, i + 12 * size)) continue;
      // Revealing the electrode changes its illumination. A brightness
      // shift over a sloping edge can look like horizontal movement in a
      // raw-pixel comparison. Measure the edge direction and strength.
      const a = gradient(prev, i);
      if (Math.abs(a) < 60) continue;
      n++;
      for (let j = 0; j < 5; j++) distances[j] += Math.abs(a - gradient(now, i + (j - 2) * 4));
      lumaDifference += Math.abs(light(prev, i) - light(now, i));
      if (prev[i] === now[i] && prev[i + 1] === now[i + 1] && prev[i + 2] === now[i + 2]) identical++;
    }
  }
  if (n < 64) return;
  const match = (offset) =>
    distances[offset] < distances[offset - 1] && distances[offset] < distances[offset + 1];
  // Check the same three candidates after shifting the new image one
  // pixel both ways. No resampling or interpolation in these controls.
  return {
    n,
    identical,
    stable: match(2),
    detected: distances[2] < Math.min(distances[0], distances[1], distances[3], distances[4]),
    distances: distances.slice(1, 4),
    lumaDifference,
  };
}
async function check(key, camera, variant) {
  const file = key + { 1152: "", 768: "-small", 576: "-lite" }[variant.width] + ".bin";
  const bytes = await readFile("public/sections/" + file);
  assert.equal(hash(bytes), variant.hash);
  const index = sectionIndex(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
  const { size, width, table } = index;
  const image = await sharp(bytes.subarray(index.image)).ensureAlpha().raw().toBuffer();
  const front = Buffer.alloc(4 * size * size),
    prev = Buffer.alloc(front.length);
  const old = new Uint16Array(table.length);
  const totals = {
    file,
    sha256: variant.hash,
    pairs: 0,
    bays: Array(6).fill(0),
    samples: 0,
    unchanged: 0,
    lumaDifference: 0,
    errors: [],
    missedControls: [],
    distance: [0, 0, 0],
  };
  for (let frame = 3; frame <= 97; frame++) {
    index.seek(frame);
    for (let j = 0; j < table.length; j++) {
      const t = table[j];
      if (t === old[j]) continue;
      old[j] = t;
      const at = 4 * ((t % 128) * 16 + Math.floor(t / 128) * 8 * width);
      const out = 4 * ((j % (size / 16)) * 16 + Math.floor(j / (size / 16)) * 8 * size);
      for (let y = 0; y < 8; y++)
        image.copy(front, out + 4 * y * size, at + 4 * y * width, at + 4 * y * width + 64);
    }
    if (frame > 3)
      for (const [cell, w] of camera.windows.entries()) {
        const r = measure(prev, front, size, w);
        if (!r) continue;
        totals.pairs++;
        totals.bays[cell]++;
        totals.samples += r.n;
        totals.unchanged += r.identical;
        totals.lumaDifference += r.lumaDifference;
        if (!r.stable) totals.errors.push([frame, cell + 1, r.distances]);
        if (!r.detected) totals.missedControls.push([frame, cell + 1, r.distances]);
        for (let j = 0; j < 3; j++) totals.distance[j] += r.distances[j];
      }
    front.copy(prev);
  }
  totals.meanLumaDifference = +(totals.lumaDifference / (4 * totals.samples)).toFixed(4);
  totals.meanGradientDifference = totals.distance.map((d) => +(d / (4 * totals.samples)).toFixed(4));
  totals.identicalRGBPercent = +((100 * totals.unchanged) / totals.samples).toFixed(3);
  console.log(
    file,
    totals.pairs,
    "bay pairs",
    totals.errors.length,
    "shifts",
    totals.missedControls.length,
    "missed controls",
    totals.identicalRGBPercent + "% RGB unchanged",
    totals.meanLumaDifference,
  );
  return totals;
}
for (const key of ["compact100", "pulse1600", "tall200", "jumbo220"]) {
  const { camera, variants } = JSON.parse(await readFile(root + key + ".json", "utf8"));
  results.models[key] = [];
  for (const variant of variants) results.models[key].push(await check(key, camera, variant));
}
for (const r of Object.values(results.models).flat()) {
  assert.ok(
    r.bays.every((n) => n > 15),
    "Each bay must have enough visible tube edges for comparison",
  );
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.missedControls, []);
}
await writeFile(root + "tube-alignment.json", JSON.stringify(results, null, 2) + "\n");
