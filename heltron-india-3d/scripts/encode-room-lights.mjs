// Lighting maps share the baked mesh UVs; encode without resizing or recoloring.
import sharp from "sharp";
for (const state of ["mains", "lamp"]) {
  await sharp(`public/finder/room-${state}.jpg`).webp({ quality: 90, effort: 6 }).toFile(`public/finder/room-${state}.webp`);
}
