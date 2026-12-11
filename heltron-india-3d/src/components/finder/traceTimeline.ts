import { bound, gentle } from "./storyTimeline";

// These stops share the homepage's native scroll coordinate.
export const traceLength = 0.59;
export const inverterStop = 0.32 / traceLength;
export const atStop = (position: number, stop: number) =>
  Math.abs(position - stop) < 0.004;
export const tracePosition = (local: number) => bound(local / traceLength);
export type TraceDirection = 1 | -1;
export function traceSegment(position: number) {
  if (atStop(position, 0)) return "device";
  if (atStop(position, 1)) return "battery";
  if (atStop(position, inverterStop)) return "inverter";
  return position < inverterStop ? "ac" : "dc";
}
// Cross the inverter face between its AC output and DC input during the hold.
export const throughInverter = (position: number) =>
  gentle((position - inverterStop + 0.045) / 0.075);
export function cablePosition(position: number) {
  // Leave a readable hold at each piece of equipment, traversing the actual wire between holds.
  return position <= inverterStop
    ? gentle((position - 0.035) / (inverterStop - 0.085))
    : gentle((position - inverterStop - 0.035) / (1 - inverterStop - 0.09));
}
