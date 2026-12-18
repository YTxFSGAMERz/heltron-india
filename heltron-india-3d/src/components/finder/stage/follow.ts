import * as THREE from "three";
import type { ApplianceId } from "../sizing";
import { downlights, isDownlight, type CeilingLed } from "../fixtures";
import { junction as j } from "./circuits";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const loungeExit = v(1.93, 1.48, 0.965);
export const loungeLook = v(-1.575, 1.292, -0.868);
export const shelfEye = v(2.07, 1.1, -0.22);
export const pedestalTarget = v(3.07, 0.92, -0.72);

type Shot = [progress: number, eye: THREE.Vector3, subject: THREE.Vector3];

// Index the distance travelled at every bend. The eye and its subject travel
// different distances but must reach the same junction on the same scroll
// pixel. Interpolate arc lengths with monotone tangents, so changes of speed
// are continuous and reversing the wheel retraces exactly the same route.
function timedPath(shots: Shot[], index: 1 | 2) {
  const curve = new THREE.CatmullRomCurve3(shots.map((shot) => shot[index]));
  curve.arcLengthDivisions = (shots.length - 1) * 64;
  const distances = curve.getLengths();
  const knots = shots.map((_, i) => distances[i * 64] / curve.getLength());
  const speeds = knots.map((d, i) => {
    if (!i || i === shots.length - 1) return 0;
    const before = (d - knots[i - 1]) / (shots[i][0] - shots[i - 1][0]);
    const after = (knots[i + 1] - d) / (shots[i + 1][0] - shots[i][0]);
    return (2 * before * after) / (before + after || 1);
  });
  return (i: number, t: number, width: number, out: THREE.Vector3) => {
    const smooth = t * t * (3 - 2 * t);
    const slope = t * (1 - t) * width * ((1 - t) * speeds[i] - t * speeds[i + 1]);
    curve.getPointAt(
      THREE.MathUtils.clamp(THREE.MathUtils.lerp(knots[i], knots[i + 1], smooth) + slope, 0, 1),
      out,
    );
  };
}

// The feeder routes join the same roof conduit, utility panel and shelf.
// Keep the camera on the room side of the wire, including above the fan.
const wall: Shot[] = [
  [0.335, v(-1.89, 1.866, 0.239), j.left],
  [0.345, v(-1.21, 2.129, 0.406), v(-1.68, 2.924, -0.72)],
];
const descent: Shot[] = [
  [0.37, v(1.66, 2.023, 0.142), j.right],
  [0.376, v(2.093, 1.634, -0.084), v(3.325, 1.948, -0.72)],
  [0.381, v(2.14, 1.298, -0.175), j.inverter],
  [0.387, shelfEye, pedestalTarget],
];
const trunk: Shot[] = [
  [0.354, v(-0.38, 2.22, 0.407), v(0.208, 2.924, -0.72)],
  [0.363, v(0.691, 2.17, 0.285), v(2.297, 2.924, -0.72)],
];
function track(vertical: number, horizontal: number, ...shots: Shot[]) {
  shots.push(...descent);
  const eyePath = timedPath(shots, 1),
    subjectPath = timedPath(shots, 2);
  return {
    vertical,
    horizontal,
    sample(p: number, eye: THREE.Vector3, aim: THREE.Vector3) {
      let i = 0;
      while (i < shots.length - 2 && p > shots[i + 1][0]) i++;
      const width = shots[i + 1][0] - shots[i][0];
      const t = THREE.MathUtils.clamp((p - shots[i][0]) / width, 0, 1);
      eyePath(i, t, width, eye);
      subjectPath(i, t, width, aim);
    },
  };
}

// Begin at the appliance, then follow its own lead. The two fields of view
// are lower bounds so the same shot reads on a narrow panel and a wide phone.
const applianceTracks: Record<ApplianceId, ReturnType<typeof track>> = {
  "ceiling-fan": track(
    55,
    59,
    [0.3, v(0.84, 1.562, 0.956), v(-0.08, 2.56, -0.27)],
    [0.315, v(0.39, 1.7, 1.051), j.fan],
    [0.329, v(-0.65, 1.95, 0.956), v(-0.08, 2.75, -0.325)],
    [0.341, v(-1.042, 2.26, 0.687), v(-0.08, 2.87, -0.499)],
    [0.348, v(-0.765, 2.298, 0.468), j.branch],
    ...trunk,
  ),
  "led-bulb-9w": track(
    52,
    42,
    [0.3, v(-1.449, 1.452, -0.715), v(-2.436, 1.554, -1.47)],
    [0.309, v(-1.523, 1.188, -0.531), v(-2.416, 0.91, -1.467)],
    [0.315, v(-1.772, 0.84, -0.51), j.foot],
    [0.322, v(-2.059, 0.828, -0.813), j.lampSocket],
    [0.328, v(-2.042, 1.215, -0.614), v(-3.318, 1.302, -1.064)],
    ...wall,
    ...trunk,
  ),
  "smart-tv": track(
    44,
    51,
    [0.3, v(-1.105, 1.459, 0.685), v(-3.204, 1.51, 0.305)],
    [0.312, v(-1.792, 1.538, 0.103), v(-3.204, 1.665, -0.146)],
    [0.319, v(-2.11, 1.627, -0.153), j.tv],
    [0.326, v(-2.131, 1.712, -0.063), v(-3.318, 2.053, -0.72)],
    ...wall,
    ...trunk,
  ),
  "wifi-router": track(
    39,
    40,
    [0.3, v(-2.208, 0.992, -0.085), v(-3.006, 0.728, -0.428)],
    [0.31, v(-2.241, 1.039, -0.337), v(-3.151, 0.698, -0.588)],
    [0.318, v(-2.255, 1.067, -0.496), v(-3.318, 0.916, -0.72)],
    [0.327, v(-2.177, 1.396, -0.182), v(-3.318, 1.715, -0.72)],
    ...wall,
    ...trunk,
  ),
  laptop: track(
    45,
    53,
    [0.3, v(0.142, 0.944, 1.215), v(-0.235, 0.558, 0.628)],
    [0.305, v(-0.157, 0.976, 1.424), v(-0.562, 0.509, 0.79)],
    [0.31, v(-0.533, 0.913, 1.362), v(-0.922, 0.246, 0.811)],
    [0.316, v(-1.397, 0.946, 0.743), j.rug],
    [0.322, v(-1.912, 0.884, -0.578), j.socket],
    [0.328, v(-2.038, 1.198, -0.57), v(-3.318, 1.319, -1.064)],
    ...wall,
    ...trunk,
  ),
};

// Each fitting joins the same ceiling run at its own X coordinate. Spend
// proportionally more scroll distance on the longer side of each elbow.
const ledTracks = new Map<CeilingLed, ReturnType<typeof track>>();
for (const { id, x, y, z } of downlights) {
  const span = Math.abs(z - j.right.z);
  const turn = 0.317 + (0.043 * span) / (span + j.right.x - x);
  const side = x < -2.5 || z > 2 ? 0.42 : -0.46;
  const near = z > 2 ? -0.46 : 0.46;
  const join = v(x, j.right.y, j.right.z);
  const start = v(x + side, 2.31, z + near);
  const bend = v(x + side, 2.184, j.right.z + 0.746);
  const run = v(1.66, 2.023, 0.142);
  ledTracks.set(
    id,
    track(
      40,
      40,
      [0.3, start, v(x, y, z)],
      [(0.3 + turn) * 0.5, start.clone().lerp(bend, 0.51), v(x, 2.924, (z + join.z) * 0.5)],
      [turn, bend, join],
      [(turn + 0.37) * 0.5, bend.clone().lerp(run, 0.44), join.clone().lerp(j.right, 0.5)],
    ),
  );
}
export function trackFor(id: ApplianceId | CeilingLed) {
  return isDownlight(id) ? ledTracks.get(id)! : applianceTracks[id];
}
