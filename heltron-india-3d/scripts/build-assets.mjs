import { NodeIO, Accessor } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshGPUInstancing, EXTTextureWebP } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { existsSync } from "node:fs";
import { mkdir, copyFile, stat, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
import catalog from "../src/config/catalog.json" with { type: "json" };

const args = process.argv.slice(2);
const source = ".work/raw/";
const sections = args.includes("--sections");
const gpu = args.includes("--gpu");
const verify = args.includes("--verify");
if (verify && (!args.includes("--pack-only") || args.includes("--preview") || args.includes("--ktx")))
  throw Error("Use --verify with --pack-only and either --webp or --gpu");
const dest = sections
  ? "public/sections/"
  : verify
  ? ".work/repack/" + (gpu ? "gpu/" : "webp/")
  : args.includes("--preview")
    ? ".work/ktx-preview/"
    : gpu
      ? "public/gpu/models/"
      : "public/models/";
const scratch = verify ? dest + "staging/" : source;
const known = Object.fromEntries(
  Object.entries(catalog.engineering)
    .filter(([, o]) => o.model)
    .map(([sku, x]) => [x.model, sku]),
);
const assets = sections
  ? Object.keys(known)
  : [...Object.keys(known), "auto_smf", "smart_lifepo4", "dusk_home_stage"];
const selection = args.filter((o) => !o.startsWith("--"));
if (selection.some((k) => !assets.includes(k))) throw Error("Expected asset names " + assets);
for (const dir of [source, scratch, dest, ".work/tmp", "public/basis", "artifacts/blender", ".work/logs"])
  await mkdir(dir, { recursive: true });
const usr = resolve(".tools/ktx/usr");
const env = {
  ...process.env,
  TMPDIR: resolve(".work/tmp"),
  PYTHONDONTWRITEBYTECODE: "1",
  PYTHONHASHSEED: "0",
  BLENDER_USER_CONFIG: resolve(".work/blender"),
  PATH: usr + "/bin:" + resolve("node_modules/.bin") + ":" + process.env.PATH,
  LD_LIBRARY_PATH: usr + "/lib:" + usr + "/lib/x86_64-linux-gnu:" + (process.env.LD_LIBRARY_PATH || ""),
};
const ktx = spawnSync("ktx", ["--version"], { env, encoding: "utf8" });
const version = (ktx.stdout + " " + ktx.stderr).match(/(\d+)\.(\d+)\.\d+/);
const supported =
  ktx.status === 0 &&
  version &&
  (Number(version[1]) > 4 || (Number(version[1]) === 4 && Number(version[2]) >= 4));
const useKTX = supported && (gpu || args.includes("--ktx")) && !args.includes("--webp") && !sections;
if ((gpu || args.includes("--ktx")) && !useKTX)
  throw Error("Install KTX with npm run tools:ktx and omit --webp");
console.log(useKTX ? "Using KTX " + version[0] : "Using portable WebP assets");
if (!verify)
  for (const file of ["README.md", "basis_transcoder.js", "basis_transcoder.wasm"])
    await copyFile("node_modules/three/examples/jsm/libs/basis/" + file, "public/basis/" + file);
function run(bin, params, extra = {}) {
  const r = spawnSync(bin, params, { env: { ...env, ...extra }, stdio: "inherit" });
  if (r.status !== 0) throw r.error || Error(bin + " failed, status " + r.status + " " + (r.signal || ""));
}
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
async function pack(name) {
  const raw = source + name + ".glb";
  const doc = await io.read(raw),
    root = doc.getRoot();
  const ext = doc.createExtension(EXTMeshGPUInstancing).setRequired(true);
  for (const node of root.listNodes()) {
    // A native instance table on the original parent survives scroll explosion.
    const extras = node.getExtras();
    if (!extras.arrays && !extras.instances) continue;
    let shifts = [[0, 0, 0]];
    for (const [n, x, y, z] of JSON.parse(extras.arrays || "[]")) {
      shifts = shifts.flatMap(([a, b, c]) =>
        Array.from({ length: n }, (_, i) => [a + i * x, b + i * y, c + i * z]),
      );
    }
    const attrs = extras.instances ? JSON.parse(extras.instances) : { TRANSLATION: shifts };
    const batch = ext.createInstancedMesh();
    for (const [key, items] of Object.entries(attrs)) {
      const a = doc
        .createAccessor(node.getName() + " " + key)
        .setBuffer(root.listBuffers()[0])
        .setArray(new Float32Array(items.flat()))
        .setType(key === "ROTATION" ? Accessor.Type.VEC4 : Accessor.Type.VEC3);
      batch.setAttribute(key, a);
    }
    node.setExtension("EXT_mesh_gpu_instancing", batch);
    delete extras.arrays;
    delete extras.instances;
    node.setExtras(extras);
  }
  if (ext.listProperties().length === 0) ext.dispose();
  for (const tex of root.listTextures()) {
    const image = tex.getImage();
    if (!image) continue;
    const max = tex.getName().includes("tree_small")
      ? tex.getName().includes("leaves")
        ? 448
        : 256
      : !useKTX && tex.getName() === "leather-normal"
        ? 384
        : 2048;
    let png = sharp(image).resize({ width: max, height: max, fit: "inside", withoutEnlargement: true });
    if (name === "dusk_home_stage" && tex.getName() === "lounge-mains") {
      const { width, height } = await sharp(image).metadata();
      const ratio = await readFile(source + "lounge-lamp.bin");
      if (ratio.length !== width * height) throw Error("Mismatched light bake");
      png = sharp(await png.removeAlpha().png().toBuffer()).joinChannel(ratio, {
        raw: { width, height, channels: 1 },
      });
      // The fourth channel contains illumination data, not opacity. Join
      // the two circuits before reducing the portable atlas, independently
      // of browsers' premultiplied-alpha image paths.
      if (!useKTX && width > 1376) {
        const rgb = await sharp(image).removeAlpha().resize(1376, 1376).png().toBuffer();
        const lamp = await sharp(ratio, { raw: { width, height, channels: 1 } })
          .resize(1376, 1376)
          .extractChannel(0)
          .raw()
          .toBuffer();
        png = sharp(rgb).joinChannel(lamp, { raw: { width: 1376, height: 1376, channels: 1 } });
      }
    }
    if (useKTX) tex.setImage(await png.png().toBuffer()).setMimeType("image/png");
    else
      tex
        .setImage(
          await png
            .webp({ quality: tex.getName().includes("ao") ? 88 : 94, alphaQuality: 94, effort: 5 })
            .toBuffer(),
        )
        .setMimeType("image/webp");
  }
  if (!useKTX && root.listTextures().length) doc.createExtension(EXTTextureWebP).setRequired(true);
  let file = scratch + name + ".arrays.glb";
  await io.write(file, doc);
  if (useKTX && root.listTextures().length) {
    const data = scratch + name + ".data.glb",
      ktxFile = scratch + name + ".ktx.glb";
    run("gltf-transform", [
      "uastc",
      file,
      data,
      // Keep the tiny decal text and the independently lit lounge channels
      // intact. ETC1S handles the repeating architectural colour maps.
      ...(gpu
        ? ["--pattern", name === "dusk_home_stage" ? "{*normal*,*_ao*,lounge-mains*}" : "*"]
        : ["--slots", "{normalTexture,occlusionTexture,metallicRoughnessTexture}"]),
      "--level",
      gpu ? "3" : "2",
      ...(gpu
        ? [
            "--rdo",
            "--rdo-lambda",
            name === "dusk_home_stage" ? "0.84" : "0.48",
            "--rdo-multithreading",
            "false",
          ]
        : []),
      "--zstd",
      "16",
      "--jobs",
      "2",
    ]);
    if (!gpu || name === "dusk_home_stage")
      run("gltf-transform", [
        "etc1s",
        data,
        ktxFile,
        "--slots",
        "{baseColorTexture,emissiveTexture}",
        "--quality",
        gpu ? "250" : "230",
        "--jobs",
        "2",
      ]);
    file = gpu && name !== "dusk_home_stage" ? data : ktxFile;
  }
  const staged = scratch + name + ".packed.glb";
  run("gltf-transform", [
    "optimize",
    file,
    staged,
    "--flatten",
    "false",
    "--join-named",
    "false",
    "--instance",
    "true",
    "--compress",
    "meshopt",
    "--meshopt-level",
    "high",
    "--texture-compress",
    "false",
    "--join",
    "false",
    "--palette",
    "false",
    "--simplify",
    "false",
  ]);
  const result = await io.read(staged);
  const nodes = result.getRoot().listNodes();
  for (const original of root.listNodes().filter((n) => n.getName() && n.listChildren().length)) {
    if (!nodes.some((n) => n.getName() === original.getName() && n.listChildren().length))
      throw Error("Lost subassembly " + original.getName());
  }
  if (
    !result
      .getRoot()
      .listExtensionsUsed()
      .some((e) => e.extensionName === "EXT_meshopt_compression")
  )
    throw Error("Meshopt missing");
  await copyFile(staged, dest + name + ".glb");
  console.log(name, "packed", (await stat(staged)).size, "bytes");
}
if (!args.includes("--pack-only")) run(process.execPath, ["scripts/graphics/render_labels.mjs"]);
const blender =
  process.env.BLENDER_BIN ||
  (existsSync("/snap/blender/current/blender") ? "/snap/blender/current/blender" : "blender");
for (const key of selection.length ? selection : assets) {
  if (!args.includes("--pack-only")) {
    if (key === "dusk_home_stage" && !args.includes("--reuse-lounge")) {
      run(blender, [
        "--background",
        "--factory-startup",
        "--disable-autoexec",
        "--python-exit-code",
        "1",
        "--python",
        "scripts/blender/build_lounge.py",
      ]);
    }
    const script = sections ? "section" : known[key] ? "pulse1600" : key;
    run(
      blender,
      [
        "--background",
        "--factory-startup",
        "--disable-autoexec",
        "--python-exit-code",
        "1",
        "--python",
        "scripts/blender/build_" + script + ".py",
      ],
      { HELTRON_SKU: known[key] || "" },
    );
  }
  await pack(sections ? "section_" + key : key);
}
if (!sections && !args.includes("--pack-only") && !process.env.HELTRON_SKIP_RENDER) await import("./graphics/posters.mjs");
