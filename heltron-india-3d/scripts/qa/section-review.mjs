// Local proof for checking tiny features at a fixed pixel scale. This file and
// its output stay out of the Next app and the visitor's download.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import ts from "typescript";

const dir = "artifacts/sections/";
const validated = JSON.parse(await readFile(dir + "validation.json", "utf8"));
const packs = [];
for (const [id, entry] of Object.entries(validated)) {
  const bytes = await readFile("public/sections/" + id + ".bin");
  const metadata = entry.published ? entry : JSON.parse(await readFile(dir + id + ".json", "utf8"));
  const proof = metadata.variants.find((v) => v.width === 1152);
  assert.equal(bytes.length, entry.variants.find((v) => v.width === 1152).bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), proof.hash);
  // Derive the two presets from the projected second cell in each Blender
  // camera. The lid sits just above the top edge of the inspection window.
  const [a, b, c, d] = metadata.camera.windows[1];
  const top = (a[1] + b[1]) / 2;
  const bottom = (c[1] + d[1]) / 2;
  const x = (a[0] + b[0]) / 2;
  const focus = [x, top + (bottom - top) * 0.34, top - 0.105].map((v) => Math.round(v * 1152));
  packs.push({ name: entry.sku, focus, source: bytes.toString("base64") });
}
assert.equal(packs.length, 4);
const source = await readFile("src/components/finder/stage/sectionIndex.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const font = "node_modules/@fontsource-variable/plus-jakarta-sans/";
const base64 = async (p) => (await readFile(p)).toString("base64");
const template = await readFile("scripts/qa/section-review.html", "utf8");
const content = template
  .replace("FONT_LICENSE", await readFile(font + "LICENSE", "utf8"))
  .replace("FONT_DATA", await base64(font + "files/plus-jakarta-sans-latin-wght-normal.woff2"))
  .replace("LOGO_DATA", await base64("public/finder/heltron-wordmark.png"))
  .replace("/*DECODER*/", () => outputText)
  .replace("FRAME_DATA", () => JSON.stringify(packs));
await writeFile(dir + "inspect.html", content);
console.log(packs.length, "sequences, 380 exposures,", Buffer.byteLength(content), "bytes offline");
