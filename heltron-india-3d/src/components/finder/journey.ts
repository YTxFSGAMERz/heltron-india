import type { HomeEnergy, Output } from "./energyState";
import type { ApplianceId, Match } from "./sizing";
import type { Cycle } from "./cellStudy";
import type { GraphicsQuality } from "./graphicsQuality";
import type { CeilingLed } from "./fixtures";

// A tab selects a point in the same native timeline as wheel, touch and
// keyboard travel. Keep every stop well inside its band for pixel rounding.
export const optical = ["Studio", "X-ray", "Cutaway", "Thermal"] as const;
export type Optical = (typeof optical)[number];
export const studioStops: Record<Optical, number> = {
  Studio: 0.446,
  "X-ray": 0.473,
  Cutaway: 0.503,
  Thermal: 0.534,
};
const sectionIn = 0.487,
  sectionOut = 0.519;
// Eight extra 120 px wheel steps live entirely between X-ray and Thermal.
// Keep the camera, electrical tracing and 1:1 legacy rail in story coordinates.
export const cutawayExtra = 960;
export const sectionProgress = (p: number) => clamp((p - sectionIn) / (sectionOut - sectionIn));
export function storyPosition(y: number, run: number) {
  const start = sectionIn * run;
  const width = (sectionOut - sectionIn) * run + cutawayExtra;
  const passed = clamp((y - start) / width);
  return clamp((y - passed * cutawayExtra) / run);
}
export const opticalAt = (p: number): Optical =>
  p < 0.46 || p >= 0.56 ? "Studio" : p < sectionIn ? "X-ray" : p < sectionOut ? "Cutaway" : "Thermal";
export const sectionDepth = (p: number) => 0.21 + 0.58 * sectionProgress(p);

export const acts = [
  { id: "experience", name: "Dusk", start: 0, end: 0.12, stop: 0 },
  { id: "builder", name: "Home", start: 0.12, end: 0.28, stop: 0.178 },
  { id: "current", name: "Current", start: 0.28, end: 0.42, stop: 0.3 },
  { id: "nps-exterior", name: "Studio", start: 0.42, end: 0.56, stop: studioStops.Studio },
  { id: "inside-nps", name: "Anatomy", start: 0.56, end: 0.74, stop: 0.664 },
  { id: "legacy", name: "Legacy", start: 0.74, end: 0.88, stop: 0.752 },
  { id: "battery-match", name: "Report", start: 0.88, end: 1, stop: 0.947 },
] as const;
export const chapterAt = (p: number) =>
  p < 0.12 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.56 ? 3 : p < 0.74 ? 4 : p < 0.88 ? 5 : 6;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const railProgress = (p: number) => clamp((p - 0.74) / 0.14);
export const phaseAt = (p: number) => Math.round(railProgress(p) * 3);
export const layers = [
  [
    "01_PPCP_Container",
    "Container",
    "A ribbed polypropylene shell supports six isolated bays and contains the electrolyte.",
  ],
  [
    "03_Electrolyte_Volume",
    "Electrolyte",
    "The liquid carries ions through the pores of the separator. Its mass helps slow temperature changes.",
  ],
  [
    "06_Negative_Flat_Plates",
    "Negative plates",
    "A lead grid carries current and supports the sponge lead of a charged negative plate.",
  ],
  [
    "05_PE_Envelope_Separators",
    "Separators",
    "Porous polyethylene keeps opposite plates apart while allowing ions to move through the liquid.",
  ],
  [
    "04_Positive_Spines_And_Gauntlets",
    "Positive tubes",
    "Woven sleeves hold active material against conducting spines that carry current to the collector.",
  ],
  [
    "07_Collector_Bars_And_Terminals",
    "Collector bars",
    "Cast straps join plate groups. Intercell connections put the six cells in series.",
  ],
  [
    "02_Lid_And_6_Ceramic_Floats",
    "Lid & floats",
    "One float per bay indicates liquid level. The sealed rim supports the terminal openings.",
  ],
] as const;
export type Edition = "catalog" | "NPS-T1500" | "PULSE1600";
export const lensStates = [
  ["Green", "The float is visible in this cell."],
  ["Dark", "The float is out of view. Charge may be low."],
  ["Clear", "The electrolyte in this cell may be low."],
] as const;
export type SceneState = {
  energy: HomeEnergy;
  output: Output;
  match: Match;
  bayView: boolean;
  optical: Optical;
  straightCut: boolean;
  slice: number | null;
  spread: number | null;
  focus: number | null;
  cycle: Cycle;
  edition: Edition;
  eye: number;
  balance: boolean;
  coverOpen: boolean;
  boardView: boolean;
  reduce: boolean;
  quality: GraphicsQuality;
};
export type Device = ApplianceId | CeilingLed | "door" | "inverter" | "lens" | "bus" | "battery";
export type Events = {
  select: (name: Device) => void;
  inspect: (index: number) => void;
  ready: (value: boolean) => void;
  fail: (message: string) => void;
  editing: (orbit: boolean) => void;
  progress?: (ratio: number, label: string) => void;
};
export type SceneHandle = {
  enter: () => void;
  approachDevice: () => void;
  update: (state: SceneState) => void;
  scroll: (progress: number) => void;
  rotate: (yaw: number, pitch: number) => void;
  reset: () => void;
  highlight: (index: number | null) => void;
  prime: (x: number, y: number) => void;
  destroy: () => void;
};
