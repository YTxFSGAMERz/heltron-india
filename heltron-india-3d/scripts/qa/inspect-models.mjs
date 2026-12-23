import { execFileSync } from "node:child_process";
import { readFile, mkdir, writeFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import sharp from "sharp";
import { Box3, Vector3, Matrix4, Quaternion } from "three";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import catalog from "../../src/config/catalog.json" with { type: "json" };

const required = [
  "01_PPCP_Container",
  "02_Lid_And_6_Ceramic_Floats",
  "03_Electrolyte_Volume",
  "04_Positive_Spines_And_Gauntlets",
  "05_PE_Envelope_Separators",
  "06_Negative_Flat_Plates",
  "07_Collector_Bars_And_Terminals",
];
const extras = {
  dusk_home_stage: [
    "Hinged_glass_door",
    "Lounge",
    "Tufted_hide",
    "CeilingFan",
    "Lamp",
    "Television",
    "Router",
    "Laptop",
    "Wall_conduit",
    "Inverter",
    "Utility_bay",
    "Garden",
    "Grove",
  ],
  smart_lifepo4: [
    "Prismatic_cells",
    "Copper_busbars",
    "Smart_BMS",
    "Pressure_relief_vents",
    "Compression_frame",
    "FR4_controller",
  ],
  auto_smf: ["Double_cover", "SMF_cell_bank", "Magic_Eye", "Optical_reading", "Cast_On_Strap"],
};
const report = {};
const preview = process.argv.includes("--preview");
const gpu = process.argv.includes("--gpu");
assert.ok(!(gpu && preview), "Check one set of GLBs per invocation");
const dir = preview ? ".work/ktx-preview" : gpu ? "public/gpu/models" : "public/models";
const out = preview ? "artifacts/audit/ktx" : gpu ? "artifacts/audit/gpu" : "artifacts/audit";
await mkdir(out, { recursive: true });
const files = (await readdir(dir)).filter((f) => f.endsWith(".glb")).sort();
const expected = [
  ...Object.keys(extras),
  ...Object.values(catalog.engineering)
    .filter((r) => r.model)
    .map((r) => r.model),
];
assert.deepEqual(files, expected.map((n) => n + ".glb").sort());
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
for (const file of files) {
  const path = dir + "/" + file,
    name = file.slice(0, -4),
    errors = [];
  const log = execFileSync(resolve("node_modules/.bin/gltf-transform"), ["inspect", path], {
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" },
  });
  await writeFile(out + "/" + name + "-inspect.txt", log);
  const b = await readFile(path),
    json = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
  const doc = await io.read(path),
    root = doc.getRoot(),
    nodes = root.listNodes();
  const check = (ok, message) => {
    if (!ok) errors.push(message);
  };
  const find = (n) => nodes.find((q) => q.getName() === n);
  const groups = extras[name] || required;
  for (const group of groups) {
    const n = find(group);
    check(n && (n.getMesh() || n.listChildren().length), "Missing or empty " + group);
  }
  const ext = json.extensionsUsed;
  check(
    ext.includes("EXT_meshopt_compression") && log.includes("EXT_meshopt_compression"),
    "Meshopt missing",
  );
  check(ext.includes("EXT_mesh_gpu_instancing"), "No instance tables");
  const instances = {};
  for (const node of nodes) {
    const batch = node.getExtension("EXT_mesh_gpu_instancing");
    if (batch) instances[node.getName()] = batch.listAttributes()[0].getCount();
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const p of mesh.listPrimitives()) {
      check(!p.getAttribute("COLOR_0"), "Unexpected vertex colors");
      const normal = p.getAttribute("NORMAL");
      check(normal, "Missing normals");
      if (normal) {
        const tmp = [];
        for (let i = 0; i < normal.getCount(); i++) {
          normal.getElement(i, tmp);
          const len = Math.hypot(...tmp);
          if (!(len > 0.94 && len < 1.06)) {
            errors.push("Invalid normal on " + node.getName());
            break;
          }
        }
      }
      const m = p.getMaterial();
      if (m && /polymer|ppcp|gauntlet|fr-4|ceramic|insulating|separator/i.test(m.getName()))
        check(m.getMetallicFactor() === 0, "Metallic polymer " + m.getName());
    }
  }
  const roles = {};
  for (const m of root.listMaterials()) {
    for (const [slot, t] of [
      ["base", m.getBaseColorTexture()],
      ["glow", m.getEmissiveTexture()],
      ["ao", m.getOcclusionTexture()],
      ["metal", m.getMetallicRoughnessTexture()],
      ["normal", m.getNormalTexture()],
    ]) {
      if (t) (roles[t.getName()] ??= []).push(slot);
    }
  }
  check(
    Object.values(roles).some((r) => r.includes("ao")),
    "Self AO missing",
  );
  if (preview || gpu) check(ext.includes("KHR_texture_basisu"), "Missing KTX2");
  else check(ext.includes("EXT_texture_webp"), "Missing WebP");
  const textures = [];
  let textureBytes = 0;
  for (const tex of root.listTextures()) {
    const key = tex.getName(),
      data = tex.getImage(),
      ktx = tex.getMimeType() === "image/ktx2";
    const { width: w, height: h } = ktx
      ? { width: Buffer.from(data).readUInt32LE(20), height: Buffer.from(data).readUInt32LE(24) }
      : await sharp(data).metadata();
    check(w <= 2048 && h <= 2048, "Texture size " + key);
    check(ktx === (preview || gpu), "Unexpected format for " + key);
    if (ktx) {
      const levels = Buffer.from(data).readUInt32LE(40);
      check(levels === Math.floor(Math.log2(Math.max(w, h))) + 1, "Missing mip levels on " + key);
    }
    let size = 0,
      W = w,
      H = h;
    for (;;) {
      size += ktx ? Math.ceil(W / 4) * Math.ceil(H / 4) * 16 : W * H * 4;
      if (W === 1 && H === 1) break;
      W = Math.max(1, W >> 1);
      H = Math.max(1, H >> 1);
    }
    textureBytes += size;
    textures.push({ key, w, h, format: tex.getMimeType(), roles: [...new Set(roles[key])], bytes: size });
  }
  let bufferBytes = json.bufferViews.reduce(
    (s, v) => s + (v.extensions?.EXT_meshopt_compression ? v.byteLength : 0),
    0,
  );
  const matrices = Object.values(instances).reduce((s, n) => s + 64 * n, 0);
  const estimatedBytes = textureBytes + bufferBytes + matrices;
  check(estimatedBytes <= 25_000_000, "Asset exceeds 25 MB");
  let studioBytes = estimatedBytes;
  if (!extras[name] && !preview && !gpu) {
    const label = textures.find((tex) => tex.key === name);
    check(label && label.w >= 1280 && label.h >= 640 && label.w === label.h * 2, "Missing compact sticker");
    const hd = await sharp("public/models/labels/" + name + ".webp").metadata();
    check(hd.format === "webp" && hd.width === 2048 && hd.height === 1024, "Missing full resolution sticker");
    // changeEdition disposes the embedded map before binding its replacement.
    studioBytes = estimatedBytes - label.bytes + Math.ceil((2048 * 1024 * 4 * 4) / 3);
    check(studioBytes <= 25_000_000, "Studio exceeds 25 MB with full resolution sticker");
  }
  if (name === "dusk_home_stage") {
    const atlases = textures.filter((t) => t.key === "lounge-mains");
    const normal = textures.find((t) => t.key === "leather-normal");
    check(atlases.length === 1 && atlases[0].roles.includes("glow"), "Expected one shared lounge atlas");
    if (gpu) check(atlases[0]?.w === 2048 && atlases[0]?.h === 2048, "Missing 2K light field");
    check(normal?.roles.includes("normal"), "Missing leather surface normals");
  }
  // getBounds(root) ignores EXT_mesh_gpu_instancing, including its quantization
  // correction. Apply every instance explicitly, as the GPU vertex stage does.
  const bounds = new Box3();
  for (const node of nodes) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const batch = node.getExtension("EXT_mesh_gpu_instancing");
    const world = new Matrix4().fromArray(node.getWorldMatrix());
    for (const p of mesh.listPrimitives()) {
      const a = p.getAttribute("POSITION");
      const local = new Box3(
        new Vector3().fromArray(a.getMinNormalized([])),
        new Vector3().fromArray(a.getMaxNormalized([])),
      );
      for (let i = 0; i < (batch?.listAttributes()[0].getCount() || 1); i++) {
        const tf = world.clone();
        if (batch)
          tf.multiply(
            new Matrix4().compose(
              new Vector3().fromArray(batch.getAttribute("TRANSLATION")?.getElement(i, []) || [0, 0, 0]),
              new Quaternion().fromArray(batch.getAttribute("ROTATION")?.getElement(i, []) || [0, 0, 0, 1]),
              new Vector3().fromArray(batch.getAttribute("SCALE")?.getElement(i, []) || [1, 1, 1]),
            ),
          );
        bounds.union(local.clone().applyMatrix4(tf));
      }
    }
  }
  const sizeMm = bounds
    .getSize(new Vector3())
    .toArray()
    .map((v) => Math.round(v * 1000));
  if (!extras[name]) {
    check(
      instances.HADI_spines === 384 &&
        instances.Woven_gauntlets === 384 &&
        instances.Six_ceramic_float_seats === 6,
      "Wrong tube/float count",
    );
    for (const [part, idx] of [
      ["HADI_spines", 3],
      ["Envelope_walls", 4],
      ["Sponge_lead_plates", 5],
      ["Six_liquid_bays", 2],
    ]) {
      const n = find(part);
      check(n && n.getParentNode() === find(required[idx]), "Detached " + part);
    }
    if (preview || gpu)
      check(
        textures.some((tex) => tex.w === 2048 && tex.h === 1024),
        "Missing full resolution sticker",
      );
    const dims = Object.values(catalog.engineering).find((x) => x.model === name)?.dimensionsMm;
    if (dims)
      check(
        dims.every((n, i) => Math.abs(sizeMm[[0, 2, 1][i]] - n) < 2),
        "Wrong dimensions " + sizeMm,
      );
  }
  if (name === "smart_lifepo4") check(instances.Aluminum_cells === 4, "Expected four 3.2V cells");
  report[name] = {
    bytes: b.length,
    studioBytes,
    bufferBytes,
    textureBytes,
    matrices,
    estimatedBytes,
    sizeMm,
    groups,
    extensions: ext,
    instances,
    textures,
    errors,
  };
  console.log(
    name,
    b.length,
    "bytes",
    estimatedBytes,
    "estimated resident bytes",
    sizeMm,
    errors.length ? errors : "PASS",
  );
}
await writeFile(out + "/models.json", JSON.stringify(report, null, 2) + "\n");
assert.deepEqual(
  Object.values(report).flatMap((r) => r.errors),
  [],
);
