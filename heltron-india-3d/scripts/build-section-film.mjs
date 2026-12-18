// Production Blender -> frame atlas -> reconstructed, seek-checked review film.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { packFrames, verifyFrames } from "./graphics/section-frames.mjs";
import { encodeSectionVideo } from "./graphics/section-video.mjs";
import catalog from "../src/config/catalog.json" with { type: "json" };

const args = process.argv.slice(2);
const sku = Object.fromEntries(
  Object.entries(catalog.engineering)
    .filter(([, v]) => v.model)
    .map(([key, v]) => [v.model, key]),
);
const selection = args.filter((s) => !s.startsWith("--"));
const names = selection.length ? selection : Object.keys(sku);
if (names.some((k) => !Object.hasOwn(sku, k))) throw Error("Unknown battery model");
const blender =
  process.env.BLENDER_BIN ||
  (existsSync("/snap/blender/current/blender") ? "/snap/blender/current/blender" : "blender");
const work = ".work/sequence";
const proof = "artifacts/sections";
const dest = "public/sections";
const frames = Array.from({ length: 95 }, (_, i) => i + 3);
for (const dir of [work, proof, dest, ".work/tmp"]) await mkdir(dir, { recursive: true });
const env = {
  ...process.env,
  TMPDIR: resolve(".work/tmp"),
  BLENDER_USER_CONFIG: resolve(work, "blender"),
  XDG_CACHE_HOME: resolve(".work/tmp"),
  CUDA_CACHE_PATH: resolve(".work/tmp/nvCache"),
  OPTIX_CACHE_PATH: resolve(".work/tmp/optix"),
  PYTHONHASHSEED: "0",
  PYTHONDONTWRITEBYTECODE: "1",
};
function run(binary, params, extra) {
  const result = spawnSync(binary, params, { env: { ...env, ...extra }, stdio: "inherit" });
  if (result.status !== 0) throw result.error || Error(binary + " failed (" + result.status + ")");
}

const videoOnly = args.includes("--video-only");
if (!args.includes("--pack-only") && !videoOnly) {
  run(process.execPath, ["scripts/build-assets.mjs", "--sections", ...names]);
}
for (const key of names) {
  if (!args.includes("--pack-only") && !videoOnly) {
    const params = [
      "--background",
      "--factory-startup",
      "--disable-autoexec",
      "--python-exit-code",
      "1",
      "--python",
      "scripts/blender/render_section.py",
    ];
    run(blender, params, { HELTRON_SKU: sku[key] });
  }
  const folder = work + "/" + key;
  const camera = JSON.parse(await readFile(folder + "/camera.json", "utf8"));
  assert.equal(camera.model, key);
  assert.equal(camera.sku, sku[key]);
  assert.equal(camera.size, 1536);
  if (videoOnly) {
    await encodeSectionVideo(folder, camera, dest, run);
    continue;
  }
  const result = { camera, variants: [] };
  for (const [suffix, size] of [
    ["", 1152],
    ["-small", 768],
    ["-lite", 576],
  ]) {
    const name = key + suffix + ".bin";
    const file = folder + "/" + name;
    const check = folder + "/replay" + suffix;
    const info = await packFrames(folder, file, size, frames);
    await verifyFrames(file, info, check);
    assert.ok(info.atlasHeight <= 4096);
    assert.ok(info.atlasBytes + info.addressBytes <= (suffix === "-lite" ? 6 : 17) * 1024 * 1024);
    result.variants.push(info);
    if (!suffix) {
      // The review copy uses frames reconstructed from the deployed bytes.
      // The visitor never has to wait for a video decoder to seek backwards.
      run("ffmpeg", [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "color=c=0x131b28:s=1152x1152:r=24",
        "-framerate",
        "24",
        "-start_number",
        "3",
        "-i",
        check + "/%03d.png",
        "-filter_complex",
        "[0:v][1:v]overlay=shortest=1:format=auto,format=yuv420p",
        "-frames:v",
        "95",
        "-c:v",
        "libx264",
        "-threads",
        "4",
        "-preset",
        "medium",
        "-crf",
        "14",
        "-movflags",
        "+faststart",
        proof + "/" + key + ".mp4",
      ]);
    }
    await copyFile(file, dest + "/" + name);
  }
  await encodeSectionVideo(folder, camera, dest, run);
  await writeFile(proof + "/" + key + ".json", JSON.stringify(result, null, 2) + "\n");
}
