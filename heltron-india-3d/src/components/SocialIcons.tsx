import { createLucideIcon } from "lucide-react";

// Social brand outlines retained after Lucide removed its brand icon exports.
export const Facebook = createLucideIcon("Facebook", [
  ["path", { d: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z", key: "facebook" }],
] as any);
export const Instagram = createLucideIcon("Instagram", [
  ["rect", { width: 20, height: 20, x: 2, y: 2, rx: 5, ry: 5, key: "frame" }],
  ["path", { d: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z", key: "lens" }],
  ["line", { x1: 17.5, x2: 17.51, y1: 6.5, y2: 6.5, key: "dot" }],
 ] as any);
export const Linkedin = createLucideIcon("Linkedin", [
  ["path", { d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z", key: "letters" }],
  ["rect", { width: 4, height: 12, x: 2, y: 9, key: "bar" }],
  ["circle", { cx: 4, cy: 4, r: 2, key: "dot" }],
 ] as any);
export const Youtube = createLucideIcon("Youtube", [
  ["path", { d: "M22 12s0-3.5-.5-5.1a2.8 2.8 0 0 0-2-2C17.9 4.5 12 4.5 12 4.5s-5.9 0-7.5.4a2.8 2.8 0 0 0-2 2C2 8.5 2 12 2 12s0 3.5.5 5.1a2.8 2.8 0 0 0 2 2c1.6.4 7.5.4 7.5.4s5.9 0 7.5-.4a2.8 2.8 0 0 0 2-2C22 15.5 22 12 22 12z", key: "frame" }],
  ["path", { d: "m10 15 5-3-5-3z", key: "play" }],
 ] as any);
