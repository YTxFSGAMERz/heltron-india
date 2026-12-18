import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// A small, silent H.264 crop for browsers without WebGL. Keep the shell
// (including the transparent contour) in the still. Even a codec which
// changes its quantizer at I-frames cannot affect the lid or terminals.
export async function encodeSectionVideo(folder, camera, dest, run) {
  const key = camera.model;
  const poster = folder + "/replay-small/050.png";
  const { width: n } = await sharp(poster).metadata();
  const left = camera.windows[0],
    right = camera.windows.at(-1);
  const points = [left[0], right[1], right[3], left[2]].map(([x, y], i) => [
    x * n + (i === 0 || i === 3 ? -5 : 5),
    y * n + (i < 2 ? -1.5 : 1.5),
  ]);
  const extent = (d) => points.map((p) => p[d]);
  const lo = (d) => Math.floor(Math.min(...extent(d)) / 2) * 2 - 2;
  // A tight crop around the six stacks. Reserve a small decoder surface
  // for software playback and keep the 768px shell at full resolution.
  const span = (d) => Math.ceil((Math.max(...extent(d)) + 2 - lo(d)) / 2) * 2;
  const x = lo(0),
    y = lo(1),
    w = span(0),
    h = span(1);
  const pct = (v) => Number((v * 100).toFixed(4)) + "%";
  const polygon = points.map(([i, j]) => pct((i - x) / w) + " " + pct((j - y) / h)).join(", ");
  await sharp(poster)
    .webp({ quality: 94, alphaQuality: 100, smartSubsample: true, effort: 5 })
    .toFile(dest + "/" + key + ".webp");
  run("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-framerate",
    "24",
    "-start_number",
    "3",
    "-i",
    folder + "/replay-small/%03d.png",
    "-vf",
    "crop=" +
      [w, h, x, y].join(":") +
      ",scale=-2:" +
      Math.min(h, 320) +
      ":flags=lanczos,setsar=1,format=yuv420p",
    "-frames:v",
    "95",
    "-c:v",
    "libx264",
    "-threads",
    "3",
    "-preset",
    "slow",
    "-crf",
    "15",
    "-profile:v",
    "main",
    "-level:v",
    "3.0",
    "-refs",
    "2",
    "-g",
    "12",
    "-bf",
    "0",
    "-sc_threshold",
    "0",
    "-x264-params",
    "slice-max-size=10000",
    "-force_key_frames",
    "3.875",
    "-an",
    "-movflags",
    "+faststart",
    dest + "/" + key + ".mp4",
  ]);
  const config = "src/config/sectionWindows.json";
  let windows = {};
  try {
    windows = JSON.parse(await readFile(config, "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  windows[key] = {
    left: pct(x / n),
    top: pct(y / n),
    width: pct(w / n),
    height: pct(h / n),
    clipPath: "polygon(" + polygon + ")",
  };
  const sorted = Object.fromEntries(
    Object.keys(windows)
      .sort()
      .map((k) => [k, windows[k]]),
  );
  await writeFile(config, JSON.stringify(sorted, null, 2) + "\n");
}
