// Generate the opening directly from the live, Blender-built residence.
// Only geometry and light move. The camera never leaves the lawn.
import sharp from "sharp";
import { launch, base, goTo, rendererName } from "../qa/browser.mjs";
import { mkdir, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
const output = "public/experience/";
const fps = 24;
try {
  for (const [variant, width, height, pixels] of [
    ["wide", 1440, 900, 1152],
    ["cinema", 1912, 929, 1440],
    ["portrait", 390, 844, 636],
  ]) {
    const frames = ".work/arrival/" + variant;
    await mkdir(frames, { recursive: true });
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1.75,
      isMobile: variant === "portrait",
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.goto(base + "/experience?audit=1&capture=1");
    await goTo(page, 0);
    const probe = await page.evaluate(() => window.__heltron());
    console.log(await rendererName(page), variant, probe.width, probe.height, probe.dpr);
    if (probe.model !== "dusk_home_stage" || probe.dpr !== 1.75)
      throw Error("Missing full resolution residence");
    const dest = output + "arrival-" + variant;
    for (let frame = 0; frame < fps * 4; frame++) {
      const uri = await page.evaluate((t) => window.__heltronFrame(t), frame / fps);
      const png = Buffer.from(uri.split(",")[1], "base64");
      const bitmap = sharp(png).flatten({ background: "#080b10" });

      await bitmap
        .resize(pixels, Math.round((pixels * probe.height) / probe.width / 2) * 2, { fit: "fill" })
        .png({ compressionLevel: 1 })
        .toFile(frames + "/" + String(frame).padStart(3, "0") + ".png");
    }
    if (errors.length) throw new Error(errors[0]);
    await sharp(frames + "/000.png")
      .avif({ quality: variant === "portrait" ? 43 : 52, effort: 6, chromaSubsampling: "4:2:0" })
      .toFile(dest + ".avif");
    const widthOut = { wide: 960, cinema: 1216, portrait: 560 }[variant];
    execFileSync("ffmpeg", [
      "-nostdin",
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      String(fps),
      "-i",
      frames + "/%03d.png",
      "-frames:v",
      String(fps * 4),
      "-an",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-g",
      String(fps * 4),
      "-vf",
      "scale=" + widthOut + ":-2:flags=lanczos",
      "-crf",
      "27",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      dest + ".mp4",
    ]);
    // Only requested if autoplay or the platform media decoder fails.
    const thumb = variant === "portrait" ? 406 : 736;
    execFileSync("ffmpeg", [
      "-nostdin",
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      "24",
      "-i",
      frames + "/%03d.png",
      "-vf",
      "fps=10,scale=" + thumb + ":-2:flags=lanczos",
      "-an",
      "-c:v",
      "libwebp_anim",
      "-lossless",
      "0",
      "-quality",
      "63",
      "-loop",
      "0",
      "-pix_fmt",
      "yuv420p",
      dest + ".webp",
    ]);
    console.log(dest, (await stat(dest + ".avif")).size, (await stat(dest + ".mp4")).size);
    await page.close();
  }
} finally {
  await browser.close();
}
