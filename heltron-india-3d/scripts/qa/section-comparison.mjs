// Record the same wheel gestures against two *local* production builds.
// Rendered browser frames are kept at their original scale and cadence.
// The saved comparison is a review asset, never downloaded by the website.
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import sharp from "sharp";
import { launch, base, nvidia, rendererName, savedReplacement } from "./browser.mjs";

const before = process.env.SECTION_CONTROL || "http://127.0.0.1:3101";
const reference = process.env.SECTION_SITE || ".work/pre-sequence/site";
const out = "artifacts/sections",
  cache = ".work/sequence/comparison";
const viewport = { width: 1440, height: 900 };
const hash = (b) => createHash("sha256").update(b).digest("hex");
const inputs = [];
for (const [start, sign] of [
  [0.7, 1],
  [2.85, -1],
  [5, -1],
  [7.15, 1],
]) {
  for (let n = 0; n < 4; n++) inputs.push({ time: start + n * 0.36, dy: sign * 120 });
}
const duration = 9.7;
const errors = [];
async function capture(name, url, path) {
  const dir = cache + "/" + name;
  await mkdir(dir, { recursive: true });
  const build = (await readFile(path + "/.next/BUILD_ID", "utf8")).trim();
  const route = name === "after" ? "/experience" : "/";
  const sha = hash(new Uint8Array(await (await fetch(url + route)).arrayBuffer()));
  assert.equal(sha, hash(await readFile(path + "/.next/server/app/" + (name === "after" ? "experience" : "index") + ".html")));
  const browser = await launch([
    "--enable-gpu",
    "--use-angle=gl",
    ...(nvidia ? ["--force-high-performance-gpu"] : []),
  ]);
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    await page.addInitScript(savedReplacement);
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 300));
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url + route + "?audit=1#view-Cutaway", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const rect = await page.locator(".n-art").boundingBox();
    const clip = {
      x: Math.floor(rect.x + rect.width / 2) - 384,
      y: Math.floor(rect.y + rect.height / 2) - 360,
      width: 768,
      height: 720,
    };
    assert.ok(rect.width >= clip.width && rect.height >= clip.height);
    await page.mouse.move(Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2));
    await page.waitForFunction(
      () => {
        const s = window.__heltron?.();
        return (
          s?.ready &&
          s.settled &&
          !s.motor &&
          !s.pending.length &&
          s.appliedOptical === "Cutaway" &&
          s.model === "compact100"
        );
      },
      null,
      { timeout: 60000 },
    );
    const gpu = await rendererName(page);
    const sample = () =>
      page.evaluate(() => {
        const s = window.__heltron();
        return {
          y: scrollY,
          mode: s.appliedOptical,
          depth: Math.round(s.slice * 100),
          frame: s.sectionFilm?.frame,
          calls: s.drawCalls,
        };
      });
    const mid = await sample();
    assert.equal(mid.depth, 50);
    await page.screenshot({ path: dir + "/mid.png", clip });
    const cdp = await page.context().newCDPSession(page);
    const frames = [],
      pending = [],
      progress = [];
    const record = ({ sessionId, data, metadata }) => {
      pending.push(cdp.send("Page.screencastFrameAck", { sessionId }).catch((e) => errors.push(e.message)));
      const file = String(frames.length).padStart(5, "0") + ".jpg";
      frames.push({ file, t: metadata.timestamp });
      pending.push(writeFile(dir + "/" + file, Buffer.from(data, "base64")));
    };
    cdp.on("Page.screencastFrame", record);
    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 99,
      maxWidth: viewport.width,
      maxHeight: viewport.height,
      everyNthFrame: 1,
    });
    await delay(450);
    const t0 = Date.now() / 1000;
    const until = async (t) => {
      const ms = (t0 + t) * 1000 - Date.now();
      if (ms > 0) await delay(ms);
    };
    let target = mid.y;
    for (const event of inputs) {
      await until(event.time);
      target += event.dy;
      const actuated = Date.now() / 1000 - t0;
      await page.mouse.wheel(0, event.dy);
      await until(event.time + 0.282);
      const sampleAt = await sample();
      assert.equal(sampleAt.y, target);
      assert.equal(sampleAt.mode, "Cutaway");
      assert.ok(sampleAt.calls < 100);
      if (name === "after") assert.equal(sampleAt.frame, sampleAt.depth);
      progress.push({ ...event, actuated, ...sampleAt });
    }
    await until(duration + 0.1);
    await cdp.send("Page.stopScreencast");
    cdp.off("Page.screencastFrame", record);
    await Promise.all(pending);
    assert.equal((await sample()).depth, 50);
    assert.equal(target, mid.y);
    const list = frames
      .sort((a, b) => a.t - b.t)
      .filter((f) => f.t < t0 + duration)
      .map((f) => ({ file: f.file, t: Math.max(0, f.t - t0) }));
    while (list.length > 1 && list[1].t === 0) list.shift();
    assert.ok(list.length > 45 && list[0].t < 0.4);
    list[0].t = 0;
    const first = await sharp(dir + "/" + list[0].file).metadata();
    assert.deepEqual([first.width, first.height], [viewport.width, viewport.height]);
    const line = (f) => "file '" + f.file + "'\noption framerate 1000\n";
    const lines = list
      .map((f, i) => line(f) + "duration " + Math.max(0.001, (list[i + 1]?.t ?? duration) - f.t).toFixed(5))
      .join("\n");
    await writeFile(dir + "/list.txt", lines + "\n" + line(list.at(-1)));
    const result = { build, sha, gpu, viewport, clip, mid, frames: list.length, progress };
    await writeFile(dir + "/run.json", JSON.stringify(result, null, 2) + "\n");
    console.log(name, build, gpu, list.length + " frames", progress.map((x) => x.depth).join(" "));
    return result;
  } finally {
    await browser.close();
  }
}
await mkdir(out, { recursive: true });
const comparison = {};
for (const [name, url, root] of [
  ["before", before, reference],
  ["after", base, "."],
]) {
  comparison[name] = process.argv.includes("--encode")
    ? JSON.parse(await readFile(cache + "/" + name + "/run.json", "utf8"))
    : await capture(name, url, root);
}
assert.deepEqual(errors, []);
assert.deepEqual(comparison.before.clip, comparison.after.clip);
assert.deepEqual(
  comparison.before.progress.map((e) => e.y),
  comparison.after.progress.map((e) => e.y),
);
assert.notEqual(comparison.before.build, comparison.after.build);
assert.equal(comparison.after.build, (await readFile(".next/BUILD_ID", "utf8")).trim());
const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="84"><rect width="1536" height="84" fill="#080b10"/><g font-family="Lato, sans-serif" fill="#F5F7FA" font-size="26" font-weight="700"><text x="40" y="52">Previous cutaway</text><text x="808" y="52">Blender frames</text></g><g fill="#adbacb" font-family="monospace" font-size="17" text-anchor="end" letter-spacing="1.8"><text x="728" y="50">HTB-100TT</text><text x="1496" y="50">HTB-100TT</text></g><path stroke="#344253" d="M0 83.5H1536M767.5 24V60"/><path stroke="#DF041A" stroke-width="3" d="M808 82H918"/></svg>',
);
const head = cache + "/header.png";
await sharp(svg).png().toFile(head);
await sharp({ create: { width: 1536, height: 804, channels: 3, background: "#080b10" } })
  .composite([
    { input: head, top: 0, left: 0 },
    { input: cache + "/before/mid.png", left: 0, top: 84 },
    { input: cache + "/after/mid.png", left: 768, top: 84 },
  ])
  .png()
  .toFile(out + "/comparison.png");
const movie = out + "/comparison.mp4";
const args = ["before", "after"].flatMap((n) => [
  "-f",
  "concat",
  "-safe",
  "0",
  "-i",
  cache + "/" + n + "/list.txt",
]);
const { x, y, width, height } = comparison.after.clip;
const crop = "fps=30,format=yuv444p,crop=" + [width, height, x, y].join(":") + ",setsar=1";
const filter =
  "[0:v]" +
  crop +
  "[left];[1:v]" +
  crop +
  "[right];[left][right]hstack=shortest=1[views];[2:v]fps=30,format=yuv444p,setsar=1[head];[head][views]vstack=shortest=1,format=yuv420p[out]";
execFileSync("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  ...args,
  "-loop",
  "1",
  "-i",
  head,
  "-filter_complex",
  filter,
  "-map",
  "[out]",
  "-an",
  "-t",
  String(duration),
  "-c:v",
  nvidia ? "h264_nvenc" : "libx264",
  ...(nvidia
    ? ["-preset", "p6", "-tune", "hq", "-rc", "vbr", "-b:v", "0", "-cq", "14"]
    : ["-preset", "medium", "-crf", "14"]),
  "-movflags",
  "+faststart",
  movie,
]);
const probe = JSON.parse(
  execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "stream=width,height,nb_frames,r_frame_rate:format=duration,size",
      "-of",
      "json",
      movie,
    ],
    { encoding: "utf8" },
  ),
);
assert.deepEqual([probe.streams[0].width, probe.streams[0].height], [1536, 804]);
assert.ok(Math.abs(Number(probe.format.duration) - duration) < 0.08);
await writeFile(
  out + "/comparison.json",
  JSON.stringify(
    {
      description:
        "Native browser captures at 1440 × 900 on the same desktop adapter. Both builds receive the same 16 wheel steps. Central 768 × 720 crops at native resolution with a separate header. Capture timings are preserved in the 30 fps review copy.",
      ...comparison,
      probe,
      errors,
    },
    null,
    2,
  ) + "\n",
);
console.log("PASS", movie, probe.format);
