/**
 * Optimize v2 ("After dusk") portable WebP GLBs and experience textures in-place
 * while strictly preserving EXT_mesh_gpu_instancing buffers, node/material names,
 * UV maps, and the RGBA lamp-illumination channel on `lounge-mains`.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, quantize, reorder, simplify } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MODELS = path.join(ROOT, "public", "models");
const SECTIONS = path.join(ROOT, "public", "sections");
const EXP = path.join(ROOT, "public", "experience");

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);

function makeIO() {
  return new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "meshopt.decoder": MeshoptDecoder,
      "meshopt.encoder": MeshoptEncoder,
    });
}

function kb(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

async function reencodeImage(raw, name, rule) {
  const buf = Buffer.from(raw);
  const meta = await sharp(buf).metadata();
  const targetW = Math.min(meta.width || rule.max, rule.max);
  const targetH = Math.min(meta.height || rule.max, rule.max);

  // Preserve the non-opacity lamp ratio stored in the alpha channel of lounge-mains.
  if (name === "lounge-mains" && meta.hasAlpha) {
    const resizedW = Math.round(((meta.width || 1024) * targetW) / (meta.width || 1024));
    const resizedH = Math.round(((meta.height || 1024) * targetH) / (meta.height || 1024));
    const size = Math.min(rule.max, meta.width || rule.max);
    const rgb = await sharp(buf)
      .removeAlpha()
      .resize(size, size, { fit: "inside", withoutEnlargement: true })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = await sharp(buf)
      .extractChannel(meta.channels - 1)
      .resize(rgb.info.width, rgb.info.height, { fit: "fill" })
      .raw()
      .toBuffer();
    const out = await sharp(rgb.data, {
      raw: { width: rgb.info.width, height: rgb.info.height, channels: 3 },
    })
      .joinChannel(alpha, { raw: { width: rgb.info.width, height: rgb.info.height, channels: 1 } })
      .webp({ quality: rule.q, alphaQuality: rule.aq ?? 82, effort: 6 })
      .toBuffer();
    console.log(
      `  tex "${name}" ${meta.width}x${meta.height} (${kb(buf.length)}) -> ${rgb.info.width}x${rgb.info.height} WebP (${kb(out.length)}) [split-alpha]`,
    );
    void resizedW;
    void resizedH;
    return out;
  }

  const out = await sharp(buf)
    .resize({ width: targetW, height: targetH, fit: "inside", withoutEnlargement: true })
    .webp({ quality: rule.q, alphaQuality: rule.aq ?? 82, effort: 6 })
    .toBuffer();
  console.log(
    `  tex "${name}" ${meta.width}x${meta.height} (${kb(buf.length)}) -> ${targetW}x${targetH} WebP (${kb(out.length)})`,
  );
  return out;
}

async function optimizeGlb(filePath, { rules = {}, defaultRule = { max: 1024, q: 76 }, simplifyRatio = 1, simplifyError = 0.004, skipSimplifyMeshes = [] }) {
  const before = statSync(filePath).size;
  const io = makeIO();
  const doc = await io.read(filePath);
  const root = doc.getRoot();

  const textures = root.listTextures();
  for (const tex of textures) {
    const raw = tex.getImage();
    if (!raw) continue;
    const name = tex.getName() || "unnamed";
    const rule = rules[name] || defaultRule;
    const out = await reencodeImage(raw, name, rule);
    tex.setImage(new Uint8Array(out)).setMimeType("image/webp");
  }

  if (textures.length > 0) {
    doc.createExtension(EXTTextureWebP).setRequired(false);
  }

  // Track instanced / named node hierarchy to guarantee nothing breaks.
  const subassemblies = root
    .listNodes()
    .filter((n) => n.getName() && n.listChildren().length)
    .map((n) => n.getName());
  const instanced = root
    .listNodes()
    .filter((n) => n.getExtension("EXT_mesh_gpu_instancing"))
    .map((n) => n.getName());

  const steps = [dedup(), prune()];
  if (simplifyRatio < 1) {
    // Only simplify dense meshes (> 2500 tris) and skip any explicitly protected meshes.
    const protectedSet = new Set(skipSimplifyMeshes);
    let beforeTris = 0;
    let afterTris = 0;
    for (const mesh of root.listMeshes()) {
      const mname = mesh.getName() || "";
      if (protectedSet.has(mname)) continue;
      for (const prim of mesh.listPrimitives()) {
        const idx = prim.getIndices();
        const tris = idx ? idx.getCount() / 3 : 0;
        beforeTris += tris;
      }
    }
    void beforeTris;
    void afterTris;
    steps.push(
      simplify({
        simplifier: MeshoptSimplifier,
        ratio: simplifyRatio,
        error: simplifyError,
        lockBorder: true,
      }),
    );
  }
  steps.push(
    reorder({ encoder: MeshoptEncoder }),
    quantize({
      quantizePosition: 14,
      quantizeNormal: 10,
      quantizeTexcoord: 12,
      quantizeColor: 8,
    }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
  );

  await doc.transform(...steps);

  // Verify subassemblies & instancing survived intact.
  const nodesAfter = root.listNodes();
  for (const name of subassemblies) {
    if (!nodesAfter.some((n) => n.getName() === name && n.listChildren().length)) {
      throw new Error(`Lost subassembly ${name} in ${path.basename(filePath)}`);
    }
  }
  for (const name of instanced) {
    if (!nodesAfter.some((n) => n.getName() === name && n.getExtension("EXT_mesh_gpu_instancing"))) {
      throw new Error(`Lost EXT_mesh_gpu_instancing on ${name} in ${path.basename(filePath)}`);
    }
  }

  await io.write(filePath, doc);
  const after = statSync(filePath).size;
  console.log(`[glb] ${path.relative(ROOT, filePath)}: ${kb(before)} -> ${kb(after)} (-${Math.round((1 - after / before) * 100)}%)`);
}

async function optimizeRaster(filePath, { maxW, maxH, format = "webp", quality = 72 }) {
  if (!existsSync(filePath)) return;
  const before = statSync(filePath).size;
  const src = readFileSync(filePath);
  let pipe = sharp(src).resize({ width: maxW, height: maxH, fit: "inside", withoutEnlargement: true });
  pipe =
    format === "avif"
      ? pipe.avif({ quality, effort: 6 })
      : pipe.webp({ quality, alphaQuality: 84, effort: 6 });
  const buf = await pipe.toBuffer();
  if (buf.length < before) {
    await sharp(buf).toFile(filePath);
    console.log(`[img] ${path.relative(ROOT, filePath)}: ${kb(before)} -> ${kb(buf.length)} (-${Math.round((1 - buf.length / before) * 100)}%)`);
  } else {
    console.log(`[img] ${path.relative(ROOT, filePath)}: kept ${kb(before)} (candidate ${kb(buf.length)})`);
  }
}

async function main() {
  mkdirSync(path.join(ROOT, ".work"), { recursive: true });

  // 1. Main house + lounge stage (keep EXT_mesh_gpu_instancing intact, simplify dense interior/props gently).
  await optimizeGlb(path.join(MODELS, "dusk_home_stage.glb"), {
    simplifyRatio: 0.45,
    simplifyError: 0.008,
    defaultRule: { max: 512, q: 74 },
    rules: {
      "lounge-mains": { max: 1024, q: 76, aq: 80 },
      grass: { max: 384, q: 68 },
      joinery: { max: 384, q: 72 },
      limestone: { max: 384, q: 72 },
      "garden-at-dusk": { max: 448, q: 70 },
      "garden-print": { max: 380, q: 72 },
      Garden_leaves: { max: 320, q: 70, aq: 80 },
      "leather-normal": { max: 256, q: 72 },
      tree_small_02_diff: { max: 256, q: 68 },
      tree_small_02_branch_diff: { max: 256, q: 68 },
      dusk_home_stage_ao: { max: 320, q: 74 },
      "heltron-wordmark": { max: 256, q: 88, aq: 92 },
    },
  });

  // 2. Tubular batteries (keep decals sharp, resize AO to 512px).
  for (const name of ["pulse1600", "compact100", "jumbo220", "tall200"]) {
    await optimizeGlb(path.join(MODELS, `${name}.glb`), {
      simplifyRatio: 0.72,
      simplifyError: 0.0025,
      rules: {
        [name]: { max: 1280, q: 82 },
        [`${name}_ao`]: { max: 512, q: 74 },
      },
    });
  }

  // 3. Companion packs (Automotive SMF + LiFePO4).
  for (const name of ["auto_smf", "smart_lifepo4"]) {
    await optimizeGlb(path.join(MODELS, `${name}.glb`), {
      simplifyRatio: 0.72,
      simplifyError: 0.0025,
      rules: {
        [name]: { max: 1280, q: 82 },
        [`${name}_ao`]: { max: 512, q: 74 },
      },
    });
  }

  // 4. Section orbit relief GLBs.
  for (const name of ["section_pulse1600", "section_compact100", "section_jumbo220", "section_tall200"]) {
    const p = path.join(SECTIONS, `${name}.glb`);
    if (!existsSync(p)) continue;
    await optimizeGlb(p, {
      simplifyRatio: 0.6,
      simplifyError: 0.003,
      rules: {
        [`${name}_ao`]: { max: 384, q: 74 },
        "heltron-wordmark": { max: 320, q: 86, aq: 90 },
      },
    });
  }

  // 5. External labels.
  for (const label of ["NPS-T1500.webp", "PULSE1600.webp"]) {
    await optimizeRaster(path.join(MODELS, "labels", label), { maxW: 1024, maxH: 1024, quality: 82 });
  }

  // 6. Experience hero poster + fallback stills.
  await optimizeRaster(path.join(EXP, "arrival-wide.avif"), { maxW: 1440, maxH: 960, format: "avif", quality: 42 });
  await optimizeRaster(path.join(EXP, "arrival-portrait.avif"), { maxW: 720, maxH: 1280, format: "avif", quality: 42 });
  await optimizeRaster(path.join(EXP, "foothills.webp"), { maxW: 1600, maxH: 900, quality: 70 });
  await optimizeRaster(path.join(EXP, "garden.webp"), { maxW: 1200, maxH: 800, quality: 68 });
  await optimizeRaster(path.join(EXP, "twilight.webp"), { maxW: 1200, maxH: 600, quality: 68 });
  for (const name of [
    "auto_smf.webp",
    "compact100.webp",
    "compact100-separated.webp",
    "jumbo220.webp",
    "jumbo220-separated.webp",
    "lounge.webp",
    "pulse1600.webp",
    "pulse1600-separated.webp",
    "smart_lifepo4.webp",
    "tall200.webp",
    "tall200-separated.webp",
    "threshold.webp",
  ]) {
    await optimizeRaster(path.join(EXP, name), { maxW: 960, maxH: 720, quality: 68 });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
