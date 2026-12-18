/** Compare the working folder to the original nested app, not HEAD.
 * Parent Git metadata remains untouched. No file names or hashes from
 * credentials, dependency directories or transient tooling are exported. */
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync, createReadStream } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const dir = "artifacts/audit/";
const load = async (path) => JSON.parse(await readFile(dir + path, "utf8"));
const baseline = await load("baseline.json");
const moved = new Set(await load("archived.json"));
const inventory = dir + "changes.json";
const paths = new Set();
async function visit(folder = "") {
  const files = await readdir(folder || ".", { withFileTypes: true });
  for (const file of files) {
    if (
      [
        ".tools",
        ".work",
        "node_modules",
        ".next",
        ".git",
        ".vercel",
        "out",
        ".DS_Store",
        "__pycache__",
      ].includes(file.name) ||
      /^(\.env|[.].*(secret|key))|\.(?:pem|key|log|tsbuildinfo|pyc|tar\.gz)$/.test(file.name)
    )
      continue;
    const path = join(folder, file.name);
    if (file.isDirectory()) await visit(path);
    else if (file.isFile()) paths.add(path);
  }
}
async function hash(path) {
  const data = createHash("sha256");
  for await (const part of createReadStream(path)) data.update(part);
  return data.digest("hex");
}
await visit();
const unchanged = [],
  modified = [],
  archived = [],
  absent = [],
  added = [],
  evidence = [],
  assets = [];
for (const [path, entry] of Object.entries(baseline)) {
  const copy = "_legacy-backup/v1/" + path;
  if (moved.has(path)) {
    if (!paths.has(copy)) absent.push(path);
    else {
      const sha256 = await hash(copy);
      assert.equal(sha256, entry.sha256, "Archive mismatch " + copy);
      archived.push({ path, to: copy, sha256 });
      paths.delete(copy);
    }
    if (!paths.has(path)) continue;
  }
  if (!paths.has(path)) {
    absent.push(path);
    continue;
  }
  const sha256 = await hash(path);
  if (sha256 === entry.sha256) unchanged.push(path);
  else modified.push({ path, before: entry.sha256, sha256 });
  paths.delete(path);
}
paths.add(inventory);
for (const path of Array.from(paths).sort()) {
  if (path.startsWith("artifacts/")) evidence.push(path);
  else if (path.startsWith("public/") || path.startsWith("design/")) assets.push(path);
  else added.push(path);
}
const [value, archive] = (await readFile(dir + "snapshot.sha256", "utf8")).trim().split(/\s+/);
assert.equal(archive, "_legacy-backup/pre-v2.tar.gz");
const snapshot = {
  path: archive,
  sha256: value,
  status: existsSync(archive) ? "verified" : "local original only",
};
if (existsSync(archive)) assert.equal(await hash(archive), value);
const counts = {
  baseline: Object.keys(baseline).length,
  unchanged: unchanged.length,
  modified: modified.length,
  archived: archived.length,
  added: added.length,
  assets: assets.length,
  evidence: evidence.length,
  missing: absent.length,
};
const report = { counts, snapshot, added, assets, modified, archived, evidence, unchanged, absent };
await writeFile(inventory, JSON.stringify(report, null, 2) + "\n");
console.log(counts, snapshot.status);
assert.deepEqual(absent, []);
assert.equal(archived.length, moved.size);
assert.equal(unchanged.length + modified.length + archived.length, counts.baseline);
