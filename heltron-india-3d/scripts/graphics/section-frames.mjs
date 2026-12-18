// Cycles PNGs -> seekable, stationary section plates. Each changed 16x8 block
// is stored once, in scan order, in one ordinary WebP. The tiny change list
// describes 95 independent frame addresses. No CSS scaling between exposures,
// per-frame requests, video keyframe seeking or large decoded frame array.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";

const W = 16,
  H = 8,
  atlasWidth = 2048;
const name = (i) => String(i).padStart(3, "0") + ".png";
const hash = (data) => createHash("sha256").update(data).digest("hex");
const raw = (n) => ({ width: n, height: n, channels: 4 });
const line = (pt, a, b) => a[1] + ((b[1] - a[1]) * (pt - a[0])) / (b[0] - a[0]);

// Use the first exposure of the entire case, right down to every edge
// pixel. No denoiser, light bounce or quantizer can move the silhouette.
function aperture(size, windows) {
  const mask = new Uint8Array(size * size);
  const xMin = windows[0],
    xMax = windows.at(-1);
  for (let j = 0; j < size; j++) {
    const y = (j + 0.5) / size;
    const left = line(y, [xMin[0][1], xMin[0][0]], [xMin[2][1], xMin[2][0]]);
    const right = line(y, [xMax[1][1], xMax[1][0]], [xMax[3][1], xMax[3][0]]);
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) / size;
      if (x < left - 0.004 || x > right + 0.004) continue;
      if (y >= line(x, xMin[0], xMax[1]) && y <= line(x, xMin[2], xMax[3])) mask[j * size + i] = 1;
    }
  }
  return mask;
}

// Decide whether a tile contains motion. Isolated Monte Carlo noise should
// not invalidate the stationary portions of the electrodes. Compare against
// the last *stored* block, so even small real changes cannot accumulate.
function changed(previous, frame, start, stride, first) {
  let energy = 0;
  for (let j = 0; j < H; j++) {
    const row = start + stride * j;
    for (let p = row; p < row + 4 * W; p += 4) {
      if (first) {
        if (frame[p + 3]) return true;
      } else {
        const r = previous[p] - frame[p],
          g = previous[p + 1] - frame[p + 1],
          b = previous[p + 2] - frame[p + 2];
        energy += r * r + 2 * g * g + b * b;
        if (energy > 4 * W * H * 3.5 * 3.5) return true;
      }
    }
  }
  return false;
}

export async function packFrames(dir, output, size, indices) {
  const meta = JSON.parse(await readFile(dir + "/camera.json", "utf8"));
  assert.equal(size % W, 0);
  assert.ok(size <= meta.size);
  const mask = aperture(size, meta.windows);
  const count = size * size * 4;
  const canvas = Buffer.alloc(count);
  const changes = [];
  const reports = [];
  const colCount = atlasWidth / W;
  const atlas = Buffer.alloc(W * H * 4 * 65536);
  let tileCount = 1;
  let still;
  for (const index of indices) {
    const first = index === 3;
    const file = await readFile(dir + "/" + name(index));
    const png = sharp(file, { failOn: "warning" });
    const desc = await png.metadata();
    assert.equal(desc.width, meta.size, name(index));
    assert.equal(desc.height, meta.size, name(index));
    const pixels = await png.resize(size, size, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer();
    if (first) still = pixels;
    else {
      for (let i = 0; i < mask.length; i++) {
        const k = i * 4;
        if (!mask[i]) {
          pixels[k] = still[k];
          pixels[k + 1] = still[k + 1];
          pixels[k + 2] = still[k + 2];
          pixels[k + 3] = still[k + 3];
        } else if (pixels[k + 3] !== 255) throw Error("Render border inside plate at " + index);
      }
    }
    const start = tileCount;
    let tile = 0;
    for (let y = 0; y < size; y += H)
      for (let x = 0; x < size; x += W, tile++) {
        const src = 4 * (y * size + x);
        if (!changed(canvas, pixels, src, size * 4, first)) continue;
        assert.ok(tileCount < 65535, "Use smaller plates");
        const dst = ((tileCount % colCount) * W + Math.floor(tileCount / colCount) * H * atlasWidth) * 4;
        for (let j = 0; j < H; j++) {
          const offset = src + 4 * size * j;
          pixels.copy(canvas, offset, offset, offset + 4 * W);
          pixels.copy(atlas, dst + 4 * atlasWidth * j, offset, offset + 4 * W);
        }
        tileCount++;
        changes.push(tile);
      }
    changes.push(65535);
    reports.push({ index, tiles: tileCount - start, source: hash(file) });
  }
  const atlasHeight = H * Math.ceil(tileCount / colCount);
  const image = await sharp(atlas.subarray(0, atlasWidth * atlasHeight * 4), {
    raw: { width: atlasWidth, height: atlasHeight, channels: 4 },
  })
    .webp({ quality: 95, effort: 5, smartSubsample: true, alphaQuality: 100 })
    .toBuffer();
  const header = Buffer.alloc(16 + changes.length * 2);
  header.write("HFS1", 0, "ascii");
  header.writeUInt16LE(size, 4);
  header.writeUInt16LE(indices.length, 6);
  header.writeUInt16LE(atlasWidth, 8);
  header.writeUInt16LE(atlasHeight, 10);
  header.writeUInt32LE(header.length, 12);
  changes.forEach((cell, idx) => header.writeUInt16LE(cell, 16 + idx * 2));
  const bytes = Buffer.concat([header, image]);
  await writeFile(output, bytes);
  const info = {
    sku: meta.sku,
    model: meta.model,
    blender: meta.blender,
    device: meta.device,
    samples: meta.samples,
    rendered: meta.size,
    width: size,
    atlasWidth,
    atlasHeight,
    tileCount,
    frames: indices.length,
    bytes: bytes.length,
    hash: hash(bytes),
    atlasBytes: atlasWidth * atlasHeight * 4,
    addressBytes: (size / W) * (size / H) * 2,
    reports,
  };
  const { reports: _, ...summary } = info;
  console.log(summary);
  return info;
}

export async function verifyFrames(file, meta, folder, compressionLevel = 2) {
  const data = await readFile(file);
  assert.equal(hash(data), meta.hash);
  const start = data.readUInt32LE(12);
  const size = data.readUInt16LE(4);
  const width = data.readUInt16LE(8);
  const image = await sharp(data.subarray(start)).ensureAlpha().raw().toBuffer();
  const buffer = Buffer.alloc(4 * size * size);
  const distinct = new Set();
  await mkdir(folder, { recursive: true });
  let offset = 16,
    tile = 1;
  for (const { index } of meta.reports) {
    while (true) {
      assert.ok(offset < start);
      const n = data.readUInt16LE(offset);
      offset += 2;
      if (n === 65535) break;
      const src = ((tile % (width / W)) * W + Math.floor(tile / (width / W)) * width * H) * 4;
      const dest = ((n % (size / W)) * W + Math.floor(n / (size / W)) * size * H) * 4;
      for (let y = 0; y < H; y++)
        image.copy(buffer, dest + y * size * 4, src + y * width * 4, src + y * width * 4 + W * 4);
      tile++;
    }
    distinct.add(hash(buffer));
    await sharp(buffer, { raw: raw(size) })
      .png({ compressionLevel })
      .toFile(folder + "/" + name(index));
  }
  assert.equal(tile, meta.tileCount);
  assert.equal(offset, start);
  assert.equal(distinct.size, meta.frames);
  return [...distinct];
}
