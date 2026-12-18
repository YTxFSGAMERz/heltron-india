import * as THREE from "three";
import type { Response, Target } from "./response";
import type { SceneState } from "../journey";

const smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;

// The same clock drives framing and coverage. A new destination snapshots the
// image on screen, even if a wheel event interrupted a previous transition.
export function inspection(parts: THREE.Object3D[], effects: Response[]) {
  const full = new THREE.Sphere();
  const from = new THREE.Sphere();
  const bounds = new THREE.Sphere();
  const target = new THREE.Sphere();
  // Capture the individual envelopes before the stencil pass adds meshes.
  const boxes = parts.map((part) => new THREE.Box3().setFromObject(part));
  const centers = boxes.map((box) => box.getBoundingSphere(new THREE.Sphere()));
  const startAlpha = new Float32Array(parts.length);
  let selected: number | null = null,
    elapsed = 0,
    duration = 0,
    moving = false,
    switching = false;
  function pose(
    state: SceneState,
    lab: boolean,
    hover: Target,
    dt: number,
    spread: number,
    seeThrough: boolean,
  ) {
    const focus = lab ? state.focus : null;
    if (focus !== selected) {
      from.copy(bounds);
      for (let i = 0; i < parts.length; i++) startAlpha[i] = parts[i].visible ? effects[i].strength.x : 0;
      // Another layer can be two metres outside the current close-up.
      // Pull back to a common frame before handing off between details.
      switching =
        focus !== null &&
        from.radius > 0 &&
        (from.radius < full.radius * 0.95 || from.center.distanceToSquared(full.center) > 0.0025);
      selected = focus;
      elapsed = 0;
      duration = focus === null ? 0.55 : switching ? 0.86 : 0.65;
    }
    const instant = state.reduce || !lab || from.radius <= 0;
    elapsed = instant ? duration : Math.min(duration, elapsed + dt);
    const inMotion = elapsed < duration;
    const u = inMotion ? elapsed / duration : 1;
    if (focus === null) target.copy(full);
    else {
      target.copy(centers[focus]);
      // The pedestal rotates -90° about Y. The translations are local to
      // the assembly, the measured envelopes are in world space.
      const shift = parts[focus].position;
      target.center.y += shift.y;
      target.center.z += shift.x;
    }

    let fadeIn = 1,
      fadeOut = 1;
    bounds.copy(target);
    if (inMotion) {
      let t = 0;
      if (focus === null) {
        t = smooth(u, 0, 0.66);
        fadeIn = fadeOut = smooth(u, 0.63, 1);
      } else if (switching) {
        const out = smooth(u, 0, 0.36);
        bounds.center.lerpVectors(from.center, full.center, out);
        bounds.radius = mix(from.radius, full.radius, out);
        fadeIn = smooth(u, 0.35, 0.52);
        fadeOut = smooth(u, 0.48, 0.65);
        t = smooth(u, 0.64, 1);
      } else {
        // A small initial push, then clear the neighbouring layers before
        // crossing their envelope on the way to the close-up.
        t = 0.018 * smooth(u, 0, 0.42) + 0.982 * smooth(u, 0.385, 1);
        fadeIn = fadeOut = smooth(elapsed, 0, 0.28);
      }
      if (!switching || focus === null) bounds.copy(from);
      bounds.center.lerp(target.center, t);
      bounds.radius = mix(bounds.radius, target.radius, t);
    }
    moving = inMotion;
    for (let i = 0; i < parts.length; i++) {
      const shell = i === 0 || i === 5 || i === 6;
      const visible = focus === null ? seeThrough || spread > 0.0001 || shell : focus === i;
      const param = effects[i];
      const alpha = inMotion ? mix(startAlpha[i], +visible, visible ? fadeIn : fadeOut) : +visible;
      param.strength.x = alpha;
      parts[i].visible = alpha > 0.001;
      if (param.advance((lab && hover === i) || (hover === "battery" && i === 0), dt, state.reduce))
        moving = true;
    }
    return bounds;
  }
  return {
    pose,
    full,
    centers,
    boxes,
    get changing() {
      return moving;
    },
    get travelling() {
      return elapsed < duration;
    },
    get holding() {
      return selected !== null || elapsed < duration * 0.66;
    },
    get progress() {
      return duration ? elapsed / duration : 1;
    },
  };
}
