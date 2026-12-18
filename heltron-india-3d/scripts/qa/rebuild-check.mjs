// Compare two complete locally packed builds. Blender may reorder vertices
// and triangulate a flat cylinder cap along a different diagonal. Check oriented surfaces,
// local transforms and instance buffers as well as the compressed file hashes.
import { createHash } from "node:crypto";
import { readFile, writeFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";
const prev = process.argv[2];
if (!prev) throw Error("Pass the directory containing the first build of all seven GLBs");
const gpu = process.argv.includes("--gpu");
const current = gpu ? "public/gpu/models" : "public/models";
const hash = (s) => createHash("sha256").update(s).digest("hex");
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
function oriented(primitive, compareSurfaces) {
  const pos = primitive.getAttribute("POSITION").getArray();
  const ids = primitive.getIndices()?.getArray();
  const pt = (i) => {
    const k = (ids ? ids[i] : i) * 3;
    return pos[k] + "," + pos[k + 1] + "," + pos[k + 2];
  };
  const tris = [],
    vertices = new Set(),
    edges = new Map();
  // Merge only horizontal, coplanar faces with the same winding. Opposite
  // directed edges of touching triangles cancel. Every perimeter, vertex,
  // signed area and non-horizontal triangle must still match exactly.
  function edge(plane, a, b) {
    const key = plane + "/" + (a < b ? a + ";" + b : b + ";" + a);
    const value = (edges.get(key) ?? 0) + (a < b ? 1 : -1);
    if (value) edges.set(key, value);
    else edges.delete(key);
  }
  const areas = new Map();
  for (let i = 0, n = ids?.length ?? pos.length / 3; i < n; i += 3) {
    const a = pt(i),
      b = pt(i + 1),
      c = pt(i + 2);
    if (compareSurfaces) {
      vertices.add(a);
      vertices.add(b);
      vertices.add(c);
      const u = (ids ? ids[i] : i) * 3,
        v = (ids ? ids[i + 1] : i + 1) * 3,
        w = (ids ? ids[i + 2] : i + 2) * 3;
      if (pos[u + 1] === pos[v + 1] && pos[v + 1] === pos[w + 1] && Number.isInteger(pos[u])) {
        const area =
          (pos[v] - pos[u]) * (pos[w + 2] - pos[u + 2]) - (pos[w] - pos[u]) * (pos[v + 2] - pos[u + 2]);
        const plane = pos[u + 1] + "/" + Math.sign(area);
        if (area && Number.isSafeInteger(area)) {
          areas.set(plane, (areas.get(plane) ?? 0) + area);
          edge(plane, a, b);
          edge(plane, b, c);
          edge(plane, c, a);
          continue;
        }
      }
    }
    tris.push([a + ";" + b + ";" + c, b + ";" + c + ";" + a, c + ";" + a + ";" + b].sort()[0]);
  }
  return [
    primitive.getMaterial()?.getName(),
    ids?.length ?? pos.length / 3,
    hash(tris.sort().join("|")),
    hash(JSON.stringify([[...vertices].sort(), [...edges].sort(), [...areas].sort()])),
  ];
}
function signature(root, compareSurfaces = false) {
  return root
    .listNodes()
    .map((n) => {
      const ext = n.getExtension("EXT_mesh_gpu_instancing");
      return [
        n.getName(),
        n.getParentNode()?.getName(),
        n.getMatrix(),
        ext
          ?.listSemantics()
          .sort()
          .map((k) => [k, hash(ext.getAttribute(k).getArray())]),
        n
          .getMesh()
          ?.listPrimitives()
          .map((p) => oriented(p, compareSurfaces)),
      ];
    })
    .sort((a, b) => a[0].localeCompare(b[0]));
}
const files = (await readdir(current)).filter((f) => f.endsWith(".glb")).sort();
assert.equal(files.length, 7);
const report = {};
for (const file of files) {
  const a = await readFile(prev + "/" + file),
    b = await readFile(current + "/" + file);
  const r = (report[file] = { before: hash(a), after: hash(b), identical: a.equals(b) });
  if (r.identical) continue;
  assert.ok(!gpu, "GPU pack did not reproduce byte for byte for " + file);
  const [old, now] = await Promise.all([a, b].map(async (bytes) => (await io.readBinary(bytes)).getRoot()));
  const s = signature(old),
    t = signature(now);
  const changed = s.filter((n, i) => JSON.stringify(n) !== JSON.stringify(t[i])).map((n) => n[0]);
  r.nodes = t.length;
  r.differentTriangleLists = changed;
  const s2 = signature(old, true),
    t2 = signature(now, true);
  r.differentSurfaces = s2.filter((n, i) => JSON.stringify(n) !== JSON.stringify(t2[i])).map((n) => n[0]);
  r.texelRMS = {};
  for (const next of now.listTextures()) {
    const original = old.listTextures().find((q) => q.getName() === next.getName());
    const [x, y] = await Promise.all(
      [original, next].map((q) => sharp(q.getImage()).ensureAlpha().raw().toBuffer()),
    );
    assert.equal(x.length, y.length);
    let sum = 0;
    for (let i = 0; i < x.length; i++) sum += (x[i] - y[i]) ** 2;
    r.texelRMS[next.getName()] = Math.sqrt(sum / x.length);
  }
  console.log(file, t.length, s.length, changed, r.texelRMS);
  assert.equal(t.length, s.length);
  assert.deepEqual(r.differentSurfaces, [], "Mesh placement, geometry or instance data changed");
  assert.ok(
    Object.values(r.texelRMS).every((v) => v < 1),
    "More than one RGBA code value RMS difference",
  );
}
await writeFile(
  "artifacts/audit/" + (gpu ? "gpu/" : "") + "rebuild.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  files.length,
  "builds compared,",
  Object.values(report).filter((q) => q.identical).length,
  "identical hashes",
);
