// Render the critical frame using the production WebGL camera itself. The
// small still covers the network, decoder and PMREM warm-up at each aspect.
import sharp from "sharp";
import { launch, base, goTo, nvidia, rendererName } from "../qa/browser.mjs";
import { mkdir } from "node:fs/promises";
const browser = await launch(
  nvidia ? ["--enable-gpu", "--use-angle=gl", "--force-high-performance-gpu"] : [],
);
await mkdir("public/experience", { recursive: true });
try {
  for (const [variant, width, height, dpr, quality] of [
    ["wide", 1440, 900, 1.75, 55],
    ["portrait", 390, 844, 1.75, 51],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: width < 761,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(120000);
    await page.addInitScript(() => localStorage.setItem("heltron-graphics-quality", "high"));
    await page.goto(base + "/?audit=1", { waitUntil: "load" });
    await goTo(page, 0);
    console.log(await rendererName(page));
    await page.waitForFunction(() => {
      const s = window.__heltron();
      return (
        s.antialias === "MSAA" || s.refinement >= 9 || s.backingWidth * s.backingHeight * s.dpr ** 2 > 1572864
      );
    });
    const probe = await page.evaluate(() => window.__heltron());
    if (probe.model !== "dusk_home_stage" || probe.dpr !== dpr)
      throw Error("Missing full resolution residence");
    // Apply the vignette once in the browser, never in the still itself.
    await page.addStyleTag({ content: ".n-art:after{display:none!important}" });
    const png = await page.locator(".n-mount").screenshot({ scale: "device" });
    const dest = "public/experience/arrival-" + variant + ".avif";
    // Round fractional CSS pixels away from the edge of the drawing buffer.
    const result = await sharp(png)
      .extract({
        left: 1,
        top: 1,
        width: Math.floor(probe.width * dpr) - 2,
        height: Math.floor(probe.height * dpr) - 2,
      })
      .avif({ quality, effort: 7, chromaSubsampling: "4:2:0" })
      .toFile(dest);
    console.log(variant, result.width, result.height, result.size);
    await page.close();
  }
} finally {
  await browser.close();
}
