// Check the local production preview and byte-range behaviour of its four fallback clips.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const current = (await readFile(".next/BUILD_ID", "utf8")).trim();
const report = { build: current, files: [], errors: [] };
const html = await readFile(".next/server/app/experience.html");
const site = new URL(process.env.HELTRON_URL ?? "http://127.0.0.1:3100/").origin + "/";
const home = await fetch(site + "experience");
assert.equal(home.status, 200);
assert.ok(html.equals(Buffer.from(await home.arrayBuffer())));
report.documentHash = createHash("sha256").update(html).digest("hex");
const files = (await readdir("public/sections")).sort();
assert.equal(files.length, 24);
for (const file of files) {
  const local = await readFile("public/sections/" + file);
  const url = site + "sections/" + file;
  const response = await fetch(url, { headers: { "Accept-Encoding": "identity" } });
  const length = Number(response.headers.get("Content-Length")),
    mime = response.headers.get("Content-Type");
  assert.equal(response.status, 200);
  assert.equal(length, local.byteLength);
  const remote = Buffer.from(await response.arrayBuffer());
  assert.ok(local.equals(remote));
  const row = { file, length, mime, sha256: createHash("sha256").update(local).digest("hex") };
  const etag = response.headers.get("ETag");
  assert.ok(etag, file + " missing revalidation tag");
  {
    const again = await fetch(url, { headers: { "If-None-Match": etag, "Cache-Control": "max-age=0" } });
    row.revalidated = again.status;
    assert.equal(row.revalidated, 304);
    await again.body?.cancel();
  }
  if (file.endsWith(".mp4")) {
    assert.equal(mime, "video/mp4");
    const start = length - 1024;
    const partial = await fetch(url, { headers: { Range: "bytes=" + start + "-" } });
    assert.equal(partial.status, 206);
    assert.ok(local.subarray(start).equals(Buffer.from(await partial.arrayBuffer())));
    row.range = partial.status;
  }
  if (file.endsWith(".glb")) assert.equal(mime, "model/gltf-binary");
  if (file.endsWith(".bin")) assert.equal(mime, "application/octet-stream");
  if (file.endsWith(".webp")) assert.equal(mime, "image/webp");
  report.files.push(row);
}
report.passed = true;
await writeFile("artifacts/sections/served.json", JSON.stringify(report, null, 2) + "\n");
console.log(
  "Production HTML and",
  files.length,
  "section responses match disk. Verified",
  report.files.filter((r) => r.revalidated === 304).length,
  "conditional responses and",
  report.files.filter((r) => r.range === 206).length,
  "video byte ranges.",
);
