import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
export const base = (process.env.HELTRON_URL || "http://127.0.0.1:3100").replace(/\/$/, "");
export const nvidia = process.argv.includes("--nvidia");
// Scope PRIME offload to the test browser. The visitor's graphics settings
// and the independent CPU-only SwiftShader checks must remain untouched.
export async function graphicsEnvironment() {
  if (!nvidia || process.platform !== "linux") return undefined;
  const cache = resolve(".work/tmp/nvCache");
  await mkdir(cache, { recursive: true });
  return {
    ...process.env,
    __NV_PRIME_RENDER_OFFLOAD: "1",
    __GLX_VENDOR_LIBRARY_NAME: "nvidia",
    __VK_LAYER_NV_optimus: "NVIDIA_only",
    __GL_SHADER_DISK_CACHE_PATH: cache,
    XDG_CACHE_HOME: cache,
  };
}

export async function rendererName(page) {
  const name = await page.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  });
  if (nvidia) assert.match(name, /NVIDIA/i, "Expected an NVIDIA WebGL renderer, received " + name);
  return name;
}
// Seed an obsolete preference. The OS now owns motion automatically.
// Old households must be able to revisit without clearing local storage.
export function followSystemMotion() {
  localStorage.setItem("heltron-motion", "system");
}
// An existing household on backup. Only used in isolated test browser contexts.
export function savedReplacement() {
  if (!localStorage.getItem("heltron-home-energy-v2"))
    localStorage.setItem(
      "heltron-home-energy-v2",
      JSON.stringify({
        version: 2,
        supply: "battery",
        fan: "bldc",
        quantities: { "ceiling-fan": 1, "led-bulb-9w": 2, "smart-tv": 1, "wifi-router": 1, laptop: 1 },
        hours: 1,
        buyer: "replacement",
        inverter: "unknown",
      }),
    );
}
export function chromeArgs(extra = []) {
  // Keep a hardware run unambiguous, even in its saved command line.
  const software =
    extra.includes("--enable-gpu") || extra.includes("--disable-webgl")
      ? []
      : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  return [
    "--use-gl=angle",
    ...software,
    // Chrome's Linux VA-API decoder can crash the AMD GPU process in
    // headless mode. Keep hardware WebGL and isolate video decoding.
    ...(process.platform === "linux" && !nvidia && extra.includes("--enable-gpu")
      ? ["--disable-accelerated-video-decode"]
      : []),
    "--disable-dev-shm-usage",
    "--disable-background-networking",
    ...extra,
  ];
}
export async function launch(extra = [], { headless = true } = {}) {
  await mkdir(".work/tmp", { recursive: true });
  // Chromium uses a UNIX-domain socket under TMPDIR and has a 108 byte limit.
  process.env.TMPDIR = existsSync("/proc/self/cwd/.work/tmp")
    ? "/proc/self/cwd/.work/tmp"
    : resolve(".work/tmp");
  const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";
  return chromium.launch({
    headless,
    executablePath: existsSync(chrome) ? chrome : undefined,
    chromiumSandbox: process.getuid?.() !== 0,
    env: extra.includes("--enable-gpu") ? await graphicsEnvironment() : undefined,
    args: chromeArgs(extra),
  });
}
// Independent expectations shared by the interaction tests and recordings.
export const expectedStops = [
  0,
  0.08,
  0.178,
  0.3,
  0.363,
  0.393,
  0.446,
  0.473,
  0.503,
  0.534,
  0.664,
  0.742,
  0.74 + 0.14 / 3,
  0.74 + 0.28 / 3,
  0.8795,
  1,
];

// Compare the same story poses, including when profiling a pre-Cutaway
// control build. Keep actual scrollbar percentages separate for the eight
// required motion captures and never issue scrolling commands from the app.
export async function readTrack(page) {
  const [total, extra] = await page.evaluate(() => [
    document.documentElement.scrollHeight - innerHeight,
    parseFloat(getComputedStyle(document.querySelector("#experience")).getPropertyValue("--scan-extra")) || 0,
  ]);
  const run = total - extra;
  assert.ok(run > 0);
  const start = 0.487 * run;
  const span = 0.032 * run + extra;
  const clamp = (p) => Math.max(0, Math.min(1, p));
  const at = (p) => Math.round(p * run + extra * clamp((p - 0.487) / 0.032));
  const position = (y) => (y - extra * clamp((y - start) / span)) / run;
  return { total, run, at, position };
}
export async function goTo(page, fraction, physical = false) {
  const track = await readTrack(page);
  const top = physical ? Math.round(fraction * track.total) : track.at(fraction);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), top);
  await page.waitForFunction(
    ([n, top]) => {
      const s = window.__heltron?.();
      return (
        s &&
        Math.abs(scrollY - top) < 0.6 &&
        Math.abs(s.native - n) * (document.documentElement.scrollHeight - innerHeight) < 0.6 &&
        s.ready &&
        s.settled &&
        s.pending.length === 0
      );
    },
    [track.position(top), top],
    { timeout: 120000, polling: 120 },
  );
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
}
