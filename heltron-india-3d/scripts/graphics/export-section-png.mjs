// Optional offline export. The application never requests these archives.
// Store the PNGs with no zlib compression inside a solid compressed archive:
// xz can then see and deduplicate the identical exterior across all 95 images.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rename, rmdir, stat, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { verifyFrames } from "./section-frames.mjs";

const dir = "artifacts/sections";
const entries = JSON.parse(await readFile(dir + "/validation.json", "utf8"));
const sha = (data) => createHash("sha256").update(data).digest("hex");
const summary = {};
await mkdir(".work/tmp", { recursive: true });
for (const [key, entry] of Object.entries(entries)) {
  const { sku } = entry;
  assert.match(sku, /^HTB-\d{3}[A-Z]{2}$/);
  const { variants } = JSON.parse(await readFile(dir + "/" + key + ".json", "utf8"));
  const large = variants.find((v) => v.width === 1152);
  assert.equal(large.sku, sku);
  assert.deepEqual(
    large.reports.map((f) => f.index),
    Array.from({ length: 95 }, (_, i) => 3 + i),
  );
  const work = await mkdtemp(".work/tmp/frames-");
  const folder = work + "/" + sku;
  const hashes = await verifyFrames("public/sections/" + key + ".bin", large, folder, 0);
  let expanded = 0;
  const list = (await readdir(folder)).sort();
  assert.equal(list.length, 95);
  for (const [i, name] of list.entries()) {
    assert.equal(name, String(i + 3).padStart(3, "0") + ".png");
    const path = folder + "/" + name;
    expanded += (await stat(path)).size;
    const { data, info } = await sharp(path).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [1152, 1152, 4]);
    assert.equal(sha(data), hashes[i]);
  }
  const file = sku + ".tar.xz",
    temp = resolve(work, file);
  const opts = { cwd: work, env: { ...process.env, XZ_OPT: "-T1 -3 --lzma2=dict=8MiB" } };
  execFileSync("tar", ["--sort=name", "--format=ustar", "-cJf", temp, sku], opts);
  execFileSync("tar", ["-dJf", temp], opts);
  const record = {
    file,
    sha256: sha(await readFile(temp)),
    source: large.hash,
    frames: hashes.length,
    size: 1152,
    expanded,
    bytes: (await stat(temp)).size,
  };
  await rename(temp, dir + "/" + file);
  summary[sku] = record;
  // Only the encoder's private, enumerated temporary files are removed.
  for (const name of list) await unlink(folder + "/" + name);
  await rmdir(folder);
  await rmdir(work);
  console.log(
    file,
    record.frames,
    "transparent PNGs",
    record.bytes,
    "bytes archived",
    expanded,
    "bytes expanded",
  );
}
await writeFile(dir + "/exports.json", JSON.stringify(summary, null, 2) + "\n");
