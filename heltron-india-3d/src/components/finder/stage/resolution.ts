import type { GraphicsQuality } from "../graphicsQuality";

// Keep the backing store small enough for mobile tilers. High honours an
// explicit user choice. Automatic trades detail only for sustained GPU load.
export function displayScale(dpr: number, quality: GraphicsQuality, limited: boolean) {
  return Math.min(dpr || 1, quality === "efficient" ? 1.1 : quality === "auto" && limited ? 1.25 : 1.75);
}

const budget = 16.6;

// Ignore isolated uploads, a long gap between interactions and presentation
// cadence on a 30 Hz compositor. A 60 Hz rAF interval is already 16.67 ms
// even if the scene only took 3 ms to draw. GPU timings arrive asynchronously.
export function resolutionMeter() {
  let limited = false;
  let frames = 0,
    missed = 0,
    samples = 0,
    expensive = 0,
    spare = 0;
  function clear() {
    frames = missed = samples = expensive = spare = 0;
  }
  function reset() {
    clear();
    limited = false;
  }
  function sample(ms: number, gpuMs: number, full: number) {
    if (!ms || ms > 240) {
      clear();
      return false;
    }
    frames++;
    // When the extension is unavailable, count actual missed v-syncs,
    // allowing normal frame pacing and timestamp quantisation.
    if (ms > 21) missed++;
    if (gpuMs > 0) {
      samples++;
      if (gpuMs > budget) expensive++;
      // Allow for the extra pixels before switching back up. The gap between
      // these thresholds prevents the canvas resizing every few frames.
      if (gpuMs * (full / 1.25) ** 2 < 13.8) spare++;
    }
    if (frames < (limited ? 72 : 24)) return false;
    const measured = samples >= 4;
    const change = limited
      ? measured
        ? spare >= samples * 0.84
        : missed <= 1
      : measured
        ? expensive >= samples * 0.5
        : missed >= 9;
    clear();
    if (change) limited = !limited;
    return change;
  }
  return {
    reset,
    clear,
    sample,
    get limited() {
      return limited;
    },
  };
}
