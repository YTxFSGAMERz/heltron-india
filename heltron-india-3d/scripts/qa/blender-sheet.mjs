// Assemble the unchanged Cycles proof frames. These are asset checks, not
// the screenshots of the live, interactive stage in artifacts/graphics.
import sharp from "sharp";

const folder = "artifacts/blender/";
const layouts = [
  [
    ["garden", "Garden"],
    ["threshold", "Doorway"],
    ["lounge", "Lounge"],
  ],
  ...[
    ["compact100", "HTB-100TT"],
    ["pulse1600", "HTB-150TT"],
    ["tall200", "HTB-200TT"],
    ["jumbo220", "HTB-220JT"],
  ].map(([name, sku]) => [
    [name, sku],
    [name + "-separated", sku + "   /   Seven assemblies"],
  ]),
  [
    ["auto_smf", "Automotive SMF"],
    ["smart_lifepo4", "Vision 2027   /   LiFePO4 study"],
  ],
];
const background = "#080b10",
  width = 2000,
  gutter = 30,
  gap = 16;
const frames = [];
function title(name, left, top, size, color = "#f5f7fa") {
  const xml =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    (width - left) +
    '" height="' +
    (size + 14) +
    '"><text x="0" y="' +
    size +
    '" font-family="DejaVu Sans,sans-serif" font-size="' +
    size +
    '" fill="' +
    color +
    '">' +
    name +
    "</text></svg>";
  frames.push({ input: Buffer.from(xml), left, top });
}
title("HELTRON    /    Cycles proofs", gutter, gutter, 40);
let top = 110;
for (const row of layouts) {
  const w = Math.floor((width - 2 * gutter - gap * (row.length - 1)) / row.length);
  const h = Math.round(w * 0.625);
  for (const [i, [key, label]] of row.entries()) {
    const left = gutter + i * (w + gap);
    const input = await sharp(folder + key + ".png")
      .flatten({ background: "#151d26" })
      .resize(w, h, { fit: "contain", background: "#151d26" })
      .png()
      .toBuffer();
    frames.push({ input, left, top });
    title(label, left, top + h + 10, 24, "#c5d6e5");
  }
  top += h + 72;
}
await sharp({ create: { width, height: top, channels: 3, background } })
  .composite(frames)
  .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
  .toFile(folder + "assemblies.jpg");
