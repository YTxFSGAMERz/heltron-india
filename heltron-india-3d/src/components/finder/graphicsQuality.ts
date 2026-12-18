export type GraphicsQuality = "auto" | "high" | "efficient";
export const qualityKey = "heltron-graphics-quality";
export const qualityEvent = "heltron-graphics-change";
export type MotionMode = "animated" | "system" | "still";
const motionKey = "heltron-motion";
export function readMotion(): MotionMode {
  try {
    const saved = localStorage.getItem(motionKey);
    if (saved === "system" || saved === "still") return saved;
  } catch {}
  return "animated";
}
export function chooseMotion(mode: MotionMode) {
  try {
    localStorage.setItem(motionKey, mode);
  } catch {}
}
export function readQuality(): GraphicsQuality {
  try {
    const saved = localStorage.getItem(qualityKey);
    if (saved === "high" || saved === "efficient") return saved;
  } catch {}
  return "auto";
}
export function chooseQuality(quality: GraphicsQuality) {
  try {
    localStorage.setItem(qualityKey, quality);
  } catch {}
  window.dispatchEvent(new CustomEvent(qualityEvent, { detail: quality }));
}
