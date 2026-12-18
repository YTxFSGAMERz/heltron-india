import sharp from "sharp";
import { readFile } from "node:fs/promises";

export async function contact(out, mode, shots, small) {
  const columns = small ? 4 : 3;
  const tileW = small ? 390 : 720,
    tileH = small ? 844 : 450;
  const margin = 20,
    label = 47;
  const rows = Math.ceil(shots.length / columns);
  const w = columns * (tileW + margin) + margin,
    h = rows * (tileH + margin + label) + margin;
  const layers = [];
  const data = await readFile(
    "node_modules/@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2",
    "base64",
  );
  for (const [i, s] of shots.entries()) {
    const x = margin + (i % columns) * (tileW + margin),
      y = margin + Math.floor(i / columns) * (tileH + label + margin);
    const input = await sharp(out + "/" + s.path)
      .resize(tileW, tileH, { fit: "contain" })
      .png()
      .toBuffer();
    const caption = s.name.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        tileW +
        '" height="' +
        label +
        '"><style>@font-face{font-family:RB;src:url(data:font/woff2;base64,' +
        data +
        ')}</style><text font-family="RB,sans-serif" font-size="18" x="0" y="30" fill="#f4f6fa">' +
        caption +
        '</text><text font-family="monospace" x="' +
        (tileW - 10) +
        '" y="30" fill="#9fb5cb" text-anchor="end" font-size="14">' +
        s.render.drawCalls +
        " draws</text></svg>",
    );
    layers.push({ input, left: x, top: y + label }, { input: svg, left: x, top: y });
  }
  await sharp({ create: { width: w, height: h, channels: 3, background: "#161d26" } })
    .composite(layers)
    .jpeg({ quality: 93, mozjpeg: true })
    .toFile(out + "/" + mode + "-contact.jpg");
}
