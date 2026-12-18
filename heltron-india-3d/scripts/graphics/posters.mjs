// All fallback shots are proofs from the same geometry and cameras as the live scene.
import { mkdir, readdir } from "node:fs/promises";
import sharp from "sharp";
const dir = "public/experience/";
const selection = new Set(process.argv.slice(2).map((name) => name + ".png"));
await mkdir(dir, { recursive: true });
for (const file of await readdir("artifacts/blender/")) {
  if (!file.endsWith(".png")) continue;
  if (selection.size && !selection.has(file)) continue;
  const hero = file === "garden.png";
  await sharp("artifacts/blender/" + file)
    .resize({ width: 1320, height: 1350, fit: "inside", withoutEnlargement: true })
    .webp({ quality: hero ? 88 : 85, effort: 5, alphaQuality: 96 })
    .toFile(dir + file.replace(".png", ".webp"));
}
// Keep the horizon in detail. The ground is below the garden; high cloud
// cover is generated from viewing direction. A 3/16 band uses < 2 MiB
// including mip levels, versus 10.67 MiB for a full 2K panorama.
await sharp("public/finder/entrance/dusk-sky.webp")
  .resize(2048, 1024)
  .extract({ left: 0, top: 416, width: 2048, height: 192 })
  .webp({ quality: 92, effort: 5 })
  .toFile(dir + "foothills.webp");
