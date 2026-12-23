// Freeze the actual r187 PMREMGenerator output. Cubemaps store RGBA16F
// in linear light. Re-run after changing the light cards or updating Three.
import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import ts from "typescript";
import assert from "node:assert/strict";
import { launch, rendererName } from "../qa/browser.mjs";

const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
try {
  const page = await browser.newPage();
  const shader = ts.transpileModule(await readFile("src/components/finder/stage/studioProbe.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  // All imports resolve from the lockfile. No site build or network required.
  await page.route("https://bake.invalid/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/":"/"}}</script><canvas></canvas>',
      });
    assert.ok(path === "/studio.js" || path.startsWith("/build/") || path.startsWith("/examples/"));
    return route.fulfill({
      contentType: "text/javascript",
      body: path === "/studio.js" ? shader : await readFile("node_modules/three" + path),
    });
  });
  await page.goto("https://bake.invalid/");
  const encoded = await page.evaluate(async () => {
    const THREE = await import("three");
    const { studioProbe } = await import("/studio.js");
    const renderer = new THREE.WebGLRenderer({
      canvas: document.querySelector("canvas"),
      alpha: true,
      stencil: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.toneMapping = THREE.NeutralToneMapping;
    const target = studioProbe(renderer);
    const gl = renderer.getContext();
    const mips = target.texture.mipmaps;
    if (mips.map((m) => m.width).join("/") !== "256/128/64/32/16/8")
      throw Error("Review r" + THREE.REVISION + " roughness levels " + mips.map((m) => m.width));
    const encoded = [];
    for (let face = 0; face < 6; face++) {
      for (let i = 0; i < mips.length; i++) {
        const w = mips[i].width;
        // WebGLMaterials mirrors the x axis for uploaded cubemaps.
        renderer.setRenderTarget(target, face < 2 ? 1 - face : face, i);
        const pixels = new Float32Array(w * w * 4);
        gl.readPixels(0, 0, w, w, gl.RGBA, gl.FLOAT, pixels);
        if (gl.getError() !== gl.NO_ERROR || !pixels.some((v) => v > 0))
          throw Error("Missing environment face");
        // r187 clamps live captures to at least 256, even if the site
        // requests 128. Box-filter each original roughness level in linear
        // light, keeping all six. Round four low mantissa bits before gzip.
        const size = w / 2;
        const raw = new Uint16Array(size * size * 4);
        for (let y = 0; y < size; y++)
          for (let x = 0; x < size; x++)
            for (let c = 0; c < 4; c++) {
              const k = (2 * y * w + w - 2 * x - 2) * 4 + c;
              const average = (pixels[k] + pixels[k + 4] + pixels[k + 4 * w] + pixels[k + 4 * w + 4]) / 4;
              raw[(y * size + x) * 4 + c] = (THREE.DataUtils.toHalfFloat(average) + 8) & 0xfff0;
            }
        const bytes = new Uint8Array(raw.buffer);
        let bin = "";
        for (let p = 0; p < bytes.length; p += 8192)
          bin += String.fromCharCode(...bytes.subarray(p, p + 8192));
        encoded.push(btoa(bin));
      }
    }
    renderer.setRenderTarget(null);
    target.dispose();
    renderer.dispose();
    return encoded;
  });
  console.log(await rendererName(page));
  const raw = Buffer.concat(encoded.map((part) => Buffer.from(part, "base64")));
  assert.equal(raw.length, 1048320);
  const packed = gzipSync(raw, { level: 9 });
  console.log(
    encoded.length,
    "face levels",
    raw.byteLength,
    "bytes RGBA16F",
    packed.length,
    "download bytes",
  );
  await writeFile("public/experience/studio-r187.bin", packed);
} finally {
  await browser.close();
}
