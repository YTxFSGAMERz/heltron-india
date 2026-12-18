// The recessed fittings in scripts/blender/architecture.py share one GLB
// mesh with upstairs lights and a step strip. Keep a separate pick point
// for each actual lounge fitting in the same metre-based coordinate system.
export type CeilingLed = `ceiling-led-${number}`;
export const downlights = [-2.85, -0.9, 1.2, 2.85].flatMap((x, col) =>
  [-1.8, 0.03, 2.45].map((z, row) => ({
    id: `ceiling-led-${1 + col * 3 + row}` as CeilingLed,
    x,
    y: row === 2 ? 2.94 : 2.946,
    z,
  })),
);
export const ceilingById = new Map(downlights.map((light) => [light.id, light]));
export function isDownlight(id: unknown): id is CeilingLed {
  return typeof id === "string" && ceilingById.has(id as CeilingLed);
}
