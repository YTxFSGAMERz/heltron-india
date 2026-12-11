export const doorway = 0.16;
export const insideTime = (t: number) =>
  Math.max(0, (t - doorway) / (1 - doorway));
export const onTrack = (inside: number) => doorway + inside * (1 - doorway);
export const bound = (t: number) => Math.max(0, Math.min(1, t));
export function gentle(t: number) {
  const u = bound(t);
  return u * u * (3 - 2 * u);
}
export function stillPose(t: number) {
  if (t < doorway) return 0;
  const s = insideTime(t);
  return onTrack(
    s < 0.19
      ? 0
      : s < 0.485
        ? 0.32
        : s < 0.67
          ? 0.59
          : s < 0.852
            ? 0.779
            : 0.97,
  );
}
