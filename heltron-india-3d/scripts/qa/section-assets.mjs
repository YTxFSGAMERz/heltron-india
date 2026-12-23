// Check the delivered bytes with the browser's sparse decoder, independently
// of the build-time PNG reconstruction. No Blender cache is needed.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";
import catalog from "../../src/config/catalog.json" with { type: "json" };
import windows from "../../src/config/sectionWindows.json" with { type: "json" };
import { sectionIndex } from "../../src/components/finder/stage/sectionIndex.ts";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const read = async (path) => JSON.parse(await readFile(path, "utf8"));
const proof = "artifacts/sections";
await mkdir(proof, { recursive: true });
const baseline = await read("artifacts/audit/models.json");
const published = process.argv.includes("--published");
const compressed = published ? null : await read("artifacts/audit/gpu/models.json");
const release = published ? await read("scripts/qa/section-release.json") : null;
// On a checkout the raw Cycles frames and private export logs are absent.
// Verify the *delivered* collections against their pre-change hashes and
// the six regenerated Blender film gates. Preserve the full source-PNG
// cross-check below for the asset builder.
if (published) {
  assert.equal(Object.keys(release.files).length, 24);
  for (const [name, expected] of Object.entries(release.files)) {
    const bytes = await readFile("public/sections/" + name);
    assert.equal(bytes.length, expected.bytes);
    assert.equal(hash(bytes), expected.sha256, name);
  }
}
async function publishedPack(key, sku) {
  const variants = [];
  for (const [suffix, width] of [
    ["", 1152],
    ["-small", 768],
    ["-lite", 576],
  ]) {
    const file = key + suffix + ".bin";
    const { bytes, sha256 } = release.files[file];
    const data = await readFile("public/sections/" + file);
    const header = data.readUInt32LE(12);
    let tiles = 0,
      tileCount = 1;
    const reports = [];
    for (let i = 16; i < header; i += 2) {
      if (data.readUInt16LE(i) !== 65535) {
        tiles++;
        continue;
      }
      reports.push({ index: 3 + reports.length, tiles });
      tileCount += tiles;
      tiles = 0;
    }
    assert.equal(reports.length, 95);
    variants.push({
      model: key,
      sku,
      width,
      reports,
      tileCount,
      bytes,
      hash: sha256,
      addressBytes: (width / 16) * (width / 8) * 2,
      atlasBytes: 2048 * data.readUInt16LE(10) * 4,
    });
  }
  return { camera: release.cameras[key], variants };
}
const all = Object.entries(catalog.engineering).filter(([, meta]) => meta.model);
const subset = process.argv.slice(2).filter((key) => key !== "--published");
assert.ok(
  subset.every((key) => all.some(([, s]) => s.model === key)),
  "Unknown section",
);
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const result = {};

async function orbit(key) {
  const file = "public/sections/section_" + key + ".glb";
  const log = execFileSync(resolve("node_modules/.bin/gltf-transform"), ["inspect", file], {
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" },
    maxBuffer: 4 * 1024 * 1024,
  });
  await writeFile(proof + "/" + key + "-inspect.txt", log);
  const bytes = await readFile(file);
  const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)));
  for (const ext of ["EXT_meshopt_compression", "EXT_mesh_gpu_instancing", "EXT_texture_webp"]) {
    assert.ok(log.includes(ext) && json.extensionsUsed.includes(ext), ext);
  }
  const root = (await io.read(file)).getRoot();
  const names = root.listNodes().map((x) => x.getName());
  const assemblies = [
    "01_PPCP_Container",
    "02_Lid_And_6_Ceramic_Floats",
    "03_Electrolyte_Volume",
    "04_Positive_Spines_And_Gauntlets",
    "05_PE_Envelope_Separators",
    "06_Negative_Flat_Plates",
    "07_Collector_Bars_And_Terminals",
  ];
  for (const a of assemblies) {
    const part = root.listNodes()[names.indexOf(a)];
    assert.ok(part?.listChildren().length, a);
  }
  const instances = {};
  for (const node of root.listNodes()) {
    const batch = node.getExtension("EXT_mesh_gpu_instancing");
    if (batch) instances[node.getName()] = batch.listAttributes()[0].getCount();
    for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
      assert.ok(!primitive.getAttribute("COLOR_0"));
      const attr = primitive.getAttribute("NORMAL");
      assert.ok(attr);
      const n = [];
      for (let j = 0; j < attr.getCount(); j++) {
        attr.getElement(j, n);
        assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.06, "Unit normal");
      }
    }
  }
  for (const shape of ["membrane", "lip", "negative", "uprights", "edge", "rungs"]) {
    assert.ok(names.includes("Section_" + shape));
    assert.equal(instances["Step_" + shape], shape === "rungs" ? 78 : 6);
  }
  for (const name of ["Oxide section", "Spine tips", "Weave crowns"]) assert.equal(instances[name], 48);
  assert.ok(root.listMaterials().some((m) => m.getOcclusionTexture()));
  let texBytes = 0;
  for (const tex of root.listTextures()) {
    let { width, height } = await sharp(tex.getImage()).metadata();
    for (;;) {
      texBytes += width * height * 4;
      if (width === 1 && height === 1) break;
      width = Math.max(1, width >> 1);
      height = Math.max(1, height >> 1);
    }
  }
  const geoBytes = json.bufferViews.reduce(
    (s, v) => s + (v.extensions?.EXT_meshopt_compression ? v.byteLength : 0),
    0,
  );
  const instanceBytes = Object.values(instances).reduce((n, a) => n + 64 * a, 0);
  return {
    bytes: bytes.length,
    sha256: hash(bytes),
    assemblies,
    instances,
    geoBytes,
    instanceBytes,
    texBytes,
    gpuBytes: geoBytes + texBytes + instanceBytes,
  };
}

async function sequence(key, suffix, variant, camera, model) {
  const file = key + suffix + ".bin";
  const data = await readFile("public/sections/" + file);
  assert.equal(variant.hash, hash(data));
  assert.equal(variant.bytes, data.length);
  const ab = data.buffer.slice(data.byteOffset, data.byteOffset + data.length);
  const index = sectionIndex(ab);
  assert.equal(index.size, variant.width);
  assert.equal(index.table.byteLength, variant.addressBytes);
  assert.equal(index.width * index.height * 4, variant.atlasBytes);
  const { data: atlas, info } = await sharp(data.subarray(index.image))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.deepEqual([info.width, info.height], [index.width, index.height]);
  assert.throws(() => sectionIndex(ab.slice(0, index.image - 2)));
  for (const [offset, value] of [
    [0, 1],
    [4, 0],
    [6, 94],
    [12, 123],
    [16, 65535],
    [18, 65534],
  ]) {
    const broken = ab.slice(0);
    new DataView(broken).setUint16(offset, value, true);
    assert.throws(() => sectionIndex(broken));
  }
  for (const indexOutside of [2, 3.5, 98]) assert.throws(() => index.seek(indexOutside));
  const size = index.size;
  const table = index.table;
  const orig = Buffer.alloc(4 * size * size);
  const previous = new Uint16Array(table.length);
  const sums = [],
    frames = new Set();
  let minChange = Infinity,
    maxChange = 0,
    changes = 0;
  const window = camera.windows.flat();
  const minX = Math.floor(((Math.min(...window.map((p) => p[0])) - 0.004) * size) / 16) * 16;
  const maxX = Math.ceil(((Math.max(...window.map((p) => p[0])) + 0.004) * size) / 16) * 16;
  const minY = Math.floor((Math.min(...window.map((p) => p[1])) * size) / 8) * 8;
  const maxY = Math.ceil((Math.max(...window.map((p) => p[1])) * size) / 8) * 8;
  assert.ok(minY > 0.26 * size, "Upper shell should stay visible");
  for (let f = 3; f <= 97; f++) {
    assert.ok(index.seek(f));
    assert.equal(index.seek(f), false);
    sums.push(hash(table));
    let n = 0,
      pixels = 0;
    for (let cell = 0; cell < table.length; cell++) {
      const t = table[cell];
      if (t === previous[cell]) continue;
      previous[cell] = t;
      n++;
      const x = (cell % (size / 16)) * 16,
        y = Math.floor(cell / (size / 16)) * 8;
      if (f !== 3)
        assert.ok(
          x >= minX && x < maxX && y >= minY && y < maxY,
          "Exterior block moved at " + [key, f, x, y],
        );
      assert.ok(t > 0 && t < variant.tileCount);
      const at = 4 * ((t % 128) * 16 + Math.floor(t / 128) * 8 * index.width);
      for (let j = 0; j < 8; j++) {
        const out = 4 * (x + (y + j) * size),
          src = at + 4 * j * index.width;
        if (f !== 3)
          for (let k = 0; k < 64; k += 4) {
            assert.equal(orig[out + k + 3], atlas[src + k + 3], "Silhouette changed");
            if (
              Math.abs(orig[out + k] - atlas[src + k]) +
                Math.abs(orig[out + k + 1] - atlas[src + k + 1]) +
                Math.abs(orig[out + k + 2] - atlas[src + k + 2]) >
              24
            )
              pixels++;
          }
        atlas.copy(orig, out, src, src + 64);
      }
    }
    if (f !== 3) {
      assert.ok(pixels > 0, "Unchanged exposure " + f);
      minChange = Math.min(pixels, minChange);
      maxChange = Math.max(pixels, maxChange);
    }
    const report = variant.reports[f - 3];
    assert.equal(report.tiles, n);
    assert.equal(report.index, f);
    changes += n;
    frames.add(hash(orig));
  }
  assert.equal(changes + 1, variant.tileCount);
  assert.equal(frames.size, 95);
  if (!published) assert.equal(new Set(variant.reports.map((r) => r.source)).size, 95);
  const recheck = (f) => {
    index.seek(f);
    assert.equal(hash(table), sums[f - 3], "Reverse or shuffled seek " + f);
  };
  for (let f = 97; f >= 3; f--) recheck(f);
  for (let j = 0; j < 95; j++) recheck(3 + ((49 * j) % 95));
  const depthBytes = (size > 800 ? 704 : size > 640 ? 512 : 384) ** 2 * 3;
  // The 1152px replay is offline. The public renderer uses only the
  // 576/768px tiers. Account for a resident HD label on *both* tiers.
  const baseBytes = published
    ? suffix
      ? baseline[key].studioBytes
      : 0
    : (suffix === "-lite" ? baseline : compressed)[key].estimatedBytes;
  const atlasBytes = variant.atlasBytes + variant.addressBytes;
  const totalBytes = baseBytes + model.gpuBytes + depthBytes + atlasBytes;
  assert.ok(
    totalBytes <= 25 * 1024 * 1024,
    "Combined geometry and texture budget " + file + " " + totalBytes,
  );
  return {
    file,
    bytes: data.length,
    width: size,
    frames: frames.size,
    randomAndReverse: 190,
    stationaryLidRows: minY,
    silhouetteChanges: 0,
    changedPixels: [minChange, maxChange],
    atlasBytes,
    indexBytes: index.bytes,
    baseBytes,
    depthBytes,
    totalBytes,
  };
}

for (const [sku, { model: key }] of all) {
  if (subset.length && !subset.includes(key)) continue;
  const meta = published ? await publishedPack(key, sku) : await read(proof + "/" + key + ".json");
  assert.equal(meta.camera.sku, sku);
  assert.equal(meta.camera.windows.length, 6);
  assert.deepEqual([meta.camera.yaw, meta.camera.tilt], [0.512, 0.282]);
  const model = await orbit(key);
  const src = "public/sections/" + key;
  const still = await sharp(src + ".webp").metadata();
  assert.deepEqual([still.width, still.height, still.hasAlpha], [768, 768, true]);
  const fallback = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-count_frames",
        "-show_entries",
        "stream=codec_name,width,height,nb_read_frames,r_frame_rate",
        "-of",
        "json",
        src + ".mp4",
      ],
      { encoding: "utf8" },
    ),
  ).streams;
  assert.equal(fallback.length, 1);
  const clip = fallback[0];
  assert.deepEqual([clip.codec_name, Number(clip.nb_read_frames), clip.r_frame_rate], ["h264", 95, "24/1"]);
  assert.ok(clip.height <= 320);
  const region = windows[key];
  const px = (prop) => Number.parseFloat(region[prop]) * 7.68;
  assert.ok(Math.abs(px("width") / px("height") - clip.width / clip.height) < 0.004);
  assert.match(region.clipPath, /^polygon\(/);
  const webp = await readFile(src + ".webp");
  const mp4 = await readFile(src + ".mp4");
  const flat = {
    ...clip,
    posterBytes: webp.length,
    posterSHA: hash(webp),
    videoBytes: mp4.length,
    videoSHA: hash(mp4),
  };
  const video = published
    ? null
    : JSON.parse(
        execFileSync(
          "ffprobe",
          [
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-count_frames",
            "-show_entries",
            "stream=width,height,nb_read_frames,r_frame_rate",
            "-of",
            "json",
            proof + "/" + key + ".mp4",
          ],
          { encoding: "utf8" },
        ),
      ).streams[0];
  if (!published)
    assert.deepEqual(
      [video.width, video.height, Number(video.nb_read_frames), video.r_frame_rate],
      [meta.variants[0].width, meta.variants[0].width, 95, "24/1"],
    );
  const variants = [];
  for (const [i, suffix] of ["", "-small", "-lite"].entries()) {
    const v = meta.variants[i];
    assert.equal(v.sku, sku);
    assert.equal(v.model, key);
    if (!published)
      assert.deepEqual(
        v.reports.map((r) => r.source),
        meta.variants[0].reports.map((r) => r.source),
      );
    variants.push(await sequence(key, suffix, v, meta.camera, model));
  }
  result[key] = { sku, model, video, flat, variants };
  if (published) {
    result[key].published = true;
    result[key].camera = meta.camera;
    for (const [i, entry] of variants.entries()) entry.hash = meta.variants[i].hash;
  }
  console.log(
    sku,
    model.bytes + " B orbit",
    variants
      .map((v) => v.width + "px × " + v.frames + ", " + (v.totalBytes / 1048576).toFixed(2) + " MiB")
      .join(" | "),
  );
}
if (!subset.length) await writeFile(proof + "/validation.json", JSON.stringify(result, null, 2) + "\n");
