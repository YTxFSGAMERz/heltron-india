import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { clamp, chapterAt, type SceneState } from "../journey";
import { bay, inRoom, loungeAim } from "./residence";
import { loungeExit, loungeLook, pedestalTarget, shelfEye, trackFor } from "./follow";
import { circuitId } from "../energyState";
import { sectionTilt, sectionYaw } from "./sectionProjection";

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ease = (x: number, lo: number, hi: number) => THREE.MathUtils.smoothstep(x, lo, hi);
const spline = (...p: THREE.Vector3[]) => {
  const c = new THREE.CatmullRomCurve3(p, false, "centripetal");
  c.arcLengthDivisions = 420;
  c.updateArcLengths();
  return c;
};
const garden = spline(
  vec(-3.86, 1.53, 11.75),
  vec(-2.06, 1.58, 9.1),
  vec(-0.32, 1.61, 7.36),
  vec(0.66, 1.615, 5.09),
  vec(0.96, 1.6, 3.01),
  inRoom,
);
const entrance = spline(
  vec(-1.95, 2.24, 0.25),
  vec(-0.69, 1.69, 0.05),
  vec(0.72, 1.55, 0.03),
  vec(0.66, 1.44, -0.1),
  vec(-0.34, 1.34, -1.06),
  loungeAim,
);
const serviceEye = vec(1.47, 1.37, 0.33),
  serviceAim = vec(3.09, 1.01, -0.7);
// A continuous standing-height arc carries real parallax through the
// full planner span. Motion is a function of position, even at a constant
// wheel speed where the smaller transient coast reaches equilibrium.
const lounge = spline(inRoom, vec(1.49, 1.578, 1.927), vec(1.826, 1.532, 1.43), loungeExit);
const gaze = spline(loungeAim, vec(-1.52, 1.325, -1.035), vec(-1.546, 1.303, -0.966), loungeLook);
// The return move starts on the same shelf that the studio grew out of.
// Keep the eye above the table and turn towards the sofa as we step back.
const homeward = spline(shelfEye, serviceEye, vec(1.28, 1.55, 1.05), inRoom);
const roomPan = spline(pedestalTarget, serviceAim, vec(2.6, 1.12, -1.09), vec(0.92, 1.26, -1.82), loungeAim);
const fallback = { center: bay.clone().add(vec(0, 0.206, 0)), radius: 0.347 };

function horizontalFov(deg: number, aspect: number) {
  return (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(deg * 0.5)) / aspect) * 180) / Math.PI;
}
type Bounds = { center: THREE.Vector3; radius: number };
const localDir = (v: THREE.Vector3, yaw: number, tilt: number) =>
  v.set(-Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt));

// OrbitControls drives a unit-radius boom. No DOM is connected: the browser
// owns wheel, page navigation and vertical touch. The parent anchor is the
// only owner of world translation. Orbit and the scroll spline never compete.
export function cameraRig(scene: THREE.Scene, editing: (active: boolean) => void) {
  const anchor = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.012, 106);
  anchor.add(camera);
  scene.add(anchor);
  const arm = new THREE.PerspectiveCamera();
  arm.position.z = 1;
  const orbit = new OrbitControls(arm);
  orbit.enablePan = orbit.enableZoom = false;
  orbit.minPolarAngle = 0.07;
  orbit.maxPolarAngle = Math.PI - 0.07;
  orbit.enableDamping = true;
  const eye = vec(0, 0, 0),
    aim = vec(0, 0, 0),
    direction = vec(0, 0, 0),
    base = vec(0, 0, 0);
  const parallax = new THREE.Vector2(),
    goal = new THREE.Vector2();
  const release = new THREE.Quaternion(),
    identity = new THREE.Quaternion();
  let inspecting = false,
    handoff = 0,
    panBay = 0,
    boardAngle = 0,
    idle = 0;
  let positionReady = false,
    lastSection = -1;
  let orbitReady = false;
  let impulse = 0,
    drift = 0;
  const horizontal = new THREE.Vector3();
  const vertical = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const center = vec(0, 0, 0);
  const priorEye = new THREE.Vector3(),
    priorAim = new THREE.Vector3();
  const switchEye = new THREE.Vector3(),
    switchAim = new THREE.Vector3();
  let priorCircuit: ReturnType<typeof circuitId> | undefined,
    priorFov = 0,
    switchFov = 0,
    switchTime = 1;
  function reset(immediate = false) {
    idle = 0;
    if (inspecting) {
      inspecting = false;
      editing(false);
      handoff = immediate ? 0 : 1;
    }
    if (immediate) handoff = 0;
  }
  function rotate(yaw: number, pitch: number, reduce: boolean) {
    if (!orbitReady) return;
    if (!inspecting) {
      orbit.enableDamping = false;
      orbit.update();
      arm.position.copy(camera.position).normalize();
      orbit.update();
      inspecting = true;
      editing(true);
      handoff = 0;
    }
    orbit.enableDamping = !reduce;
    orbit.dampingFactor = 0.21;
    if (yaw) orbit.rotateLeft(yaw);
    if (pitch) orbit.rotateUp(pitch);
    idle = reduce ? 0 : 1.2;
  }
  function look(x: number, y: number) {
    goal.set(x, y);
  }
  function coast(delta: number) {
    // Only the view carries momentum. A deep link or a long jump has no kick.
    impulse = Math.abs(delta) > 0.038 ? 0 : THREE.MathUtils.clamp(impulse + delta * 28, -0.95, 0.95);
  }
  function resize(width: number, height: number) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  function move(
    s: SceneState,
    p: number,
    section: number,
    phase: number,
    dt: number,
    measure: Bounds | undefined,
    sectionLocked = false,
    glide = 0,
    liftOfEye = 0,
  ) {
    const aspect = camera.aspect;
    const quick = s.reduce || !positionReady || Math.abs(chapterAt(p) - lastSection) > 1;
    const frame = measure ?? fallback;
    const approaching = section < 2;
    const studio = section >= 3 && section < 6;
    const interior = section < 3 || section === 6;
    const finish = section === 6;
    orbitReady = studio;
    if (!orbitReady) reset(s.reduce || !finish || p >= 0.911);
    let fov = 40;
    const targetBay = section === 1 && s.bayView ? 1 : 0;
    panBay = quick ? targetBay : THREE.MathUtils.damp(panBay, targetBay, 7, dt);
    const targetBoard = ((section === 5 && phase === 3) || (finish && p < 0.902)) && s.boardView ? 1 : 0;
    boardAngle =
      quick || (!targetBoard && section !== 5)
        ? targetBoard
        : THREE.MathUtils.damp(boardAngle, targetBoard, 7, dt);
    if (quick || section !== 2) switchTime = 1;
    if (interior) {
      // Start walking on the first notch, then meet the original doorway
      // trajectory before crossing the threshold.
      const t = finish
        ? 1
        : THREE.MathUtils.lerp(ease(p, 0, 0.165), ease(p, 0.026, 0.125), ease(p, 0.04, 0.09));
      garden.getPointAt(t, eye);
      entrance.getPointAt(t, aim);
      const exteriorFov = THREE.MathUtils.clamp(horizontalFov(76, aspect), 47, 96);
      const roomFov = THREE.MathUtils.clamp(horizontalFov(97.7, aspect), 69, 100);
      fov = THREE.MathUtils.lerp(exteriorFov, roomFov, ease(t, 0.51, 1));
      if (!finish && p >= 0.12 && approaching) {
        const along = clamp((p - 0.12) / 0.16);
        const blend = ease(p, 0.12, 0.126);
        eye.lerp(lounge.getPointAt(along, base), blend);
        aim.lerp(gaze.getPointAt(along, base), blend);
      }
      if (!approaching && !finish) {
        const circuit = circuitId(s.energy);
        const selected = trackFor(circuit);
        const close = ease(p, 0.28, 0.3);
        selected.sample(p, eye, aim);
        eye.lerp(loungeExit, 1 - close);
        aim.lerp(loungeLook, 1 - close);
        const detailFov = Math.max(selected.vertical, horizontalFov(selected.horizontal, aspect));
        fov = THREE.MathUtils.lerp(roomFov, Math.min(detailFov, 98), close);
        fov = THREE.MathUtils.lerp(fov, Math.max(61, horizontalFov(48, aspect)), ease(p, 0.302, 0.333));
        fov = THREE.MathUtils.lerp(fov, Math.max(54, horizontalFov(47, aspect)), ease(p, 0.368, 0.387));
        // Switching circuits in the close-up starts from the last displayed
        // pose, even if another pick is made while that move is in progress.
        if (lastSection === 2 && priorCircuit !== circuit && p < 0.37 && !quick) {
          switchEye.copy(priorEye);
          switchAim.copy(priorAim);
          switchFov = priorFov;
          switchTime = 0;
        }
        if (switchTime < 1 && !quick) {
          switchTime = Math.min(1, switchTime + dt / 0.56);
          const amount = 1 - ease(switchTime, 0, 1);
          eye.lerp(switchEye, amount);
          aim.lerp(switchAim, amount);
          fov = THREE.MathUtils.lerp(fov, switchFov, amount);
        }
        priorEye.copy(eye);
        priorAim.copy(aim);
        priorFov = fov;
        priorCircuit = circuit;
      }
      if (finish && p < 0.924) {
        const turn = ease(p, 0.907, 0.924);
        homeward.getPointAt(turn, eye);
        roomPan.getPointAt(turn, aim);
        fov = THREE.MathUtils.lerp(Math.max(58, horizontalFov(47, aspect)), roomFov, turn);
      }
      if (panBay > 0.00001) {
        eye.lerp(serviceEye, panBay);
        aim.lerp(serviceAim, panBay);
        fov = THREE.MathUtils.lerp(fov, 48, panBay);
      }
    }
    const lift = finish ? 1 - ease(p, 0.896, 0.909) : ease(p, 0.391, 0.445);
    if (studio || lift > 0) {
      let vFov = 36;
      const halfV = THREE.MathUtils.degToRad(vFov * 0.5);
      const halfH = Math.atan(Math.tan(halfV) * aspect);
      const limit = Math.min(halfV, halfH);
      let targetDistance = (frame.radius / Math.sin(limit)) * 1.045;
      // The inspection rig already interpolates the complete physical
      // envelope. Following that sphere exactly makes reversals continuous.
      center.copy(frame.center);
      let yaw = 0.59 - 0.23 * ease(p, 0.43, 0.55),
        tilt = 0.27;
      if (section === 3) {
        // Lift above the collector bars, then lower the eye to look through
        // the plates. A mode boundary must never snap the camera.
        const bars = ease(p, 0.446, 0.475) - ease(p, 0.475, 0.497);
        const sectionView = ease(p, 0.476, 0.501) - ease(p, 0.51, 0.54);
        yaw += 0.09 * bars + 0.045 * sectionView;
        tilt += 0.14 * bars - 0.087 * sectionView;
        // Match the fixed Cycles camera, including portrait's horizontal
        // aperture. Keep parallax on the approach and after the last plate.
        const fixed = sectionLocked ? 1 : ease(p, 0.472, 0.487) * (1 - ease(p, 0.519, 0.533));
        yaw = THREE.MathUtils.lerp(yaw, sectionYaw, fixed);
        tilt = THREE.MathUtils.lerp(tilt, sectionTilt, fixed);
        if (aspect < 1) {
          vFov = THREE.MathUtils.lerp(vFov, horizontalFov(36, aspect), fixed);
          targetDistance = THREE.MathUtils.lerp(
            targetDistance,
            (frame.radius / Math.sin(halfV)) * 1.045,
            fixed,
          );
        }
      }
      if (section === 4 || section === 5 || finish) {
        const open = ease(p, 0.56, 0.613),
          closed = ease(p, 0.712, 0.74);
        yaw = 0.36 - 0.13 * open + 0.24 * ease(p, 0.606, 0.66) - 0.07 * closed;
        tilt = 0.27 - 0.06 * open + 0.03 * closed;
        if (section === 5 || finish) {
          const smf = ease(p, 0.8, 0.82),
            lithium = ease(p, 0.8466, 0.8666),
            back = ease(p, 0.88, 0.896);
          yaw += -0.05 * smf - 0.88 * lithium + 1.12 * back - 2.29 * boardAngle * lithium * (1 - back);
          tilt += 0.395 * smf - 0.091 * lithium - 0.274 * back - 0.38 * boardAngle * lithium * (1 - back);
        }
      }
      // A small arc reveals the thickness of the case and busbars. Fade
      // it out before the fixed Cycles projection or a manual inspection.
      const freedom = 1 - ease(p, 0.472, 0.487) * (1 - ease(p, 0.519, 0.533));
      localDir(direction, yaw + 0.142 * glide * freedom, tilt + 0.064 * liftOfEye * freedom);
      if (inspecting) {
        orbit.enableDamping = !s.reduce;
        orbit.dampingFactor = 1 - Math.exp(-14 * dt);
        orbit.update(dt);
        idle = Math.max(0, idle - dt);
        direction.copy(arm.position).normalize();
      } else if (handoff > 0 && !s.reduce) {
        release.setFromUnitVectors(direction, arm.position);
        handoff = THREE.MathUtils.damp(handoff, 0, 9, dt);
        if (handoff < 0.0002) handoff = 0;
        else {
          release.slerp(identity, 1 - handoff);
          direction.applyQuaternion(release);
        }
      }
      const distance = targetDistance;
      base.copy(center).addScaledVector(direction, distance);
      if (section === 2 || lift < 1) {
        if (section === 3) {
          eye.copy(shelfEye);
          aim.copy(pedestalTarget);
          fov = Math.max(54, horizontalFov(47, aspect));
        }
        eye.lerp(base, lift);
        aim.lerp(center, lift);
        fov = THREE.MathUtils.lerp(fov, vFov, lift);
      } else {
        eye.copy(base);
        aim.copy(center);
        fov = vFov;
      }
    }
    const pointer = !sectionLocked && !s.reduce && !inspecting && handoff === 0;
    if (pointer) {
      parallax.lerp(goal, 1 - Math.exp(-8.5 * dt));
      drift = THREE.MathUtils.damp(drift, impulse, 12, dt);
      impulse = THREE.MathUtils.damp(impulse, 0, 5.8, dt);
      if (Math.abs(drift) + Math.abs(impulse) < 0.0005) drift = impulse = 0;
    } else {
      if (sectionLocked || s.reduce || parallax.lengthSq() < 0.000002) parallax.setScalar(0);
      else parallax.multiplyScalar(Math.exp(-10 * dt));
      drift = impulse = 0;
    }
    if (pointer) {
      // Shift along the current sight line's local axes so that the movement
      // is perceptible even where the camera turns 90° towards the inverter.
      direction.subVectors(eye, aim);
      const range = direction.length();
      horizontal.crossVectors(worldUp, direction).normalize();
      vertical.crossVectors(direction, horizontal).normalize();
      const gardenWeight = finish ? 0 : 1 - ease(p, 0.035, 0.092);
      const homeGain = Math.min(0.12 + 0.18 * gardenWeight, range * 0.052);
      const swing = THREE.MathUtils.lerp(homeGain, range * 0.07, lift);
      const slide = swing * parallax.x + homeGain * (1 - lift) * glide;
      const rise =
        -swing * 0.54 * parallax.y + drift * swing * 0.34 + homeGain * (1 - lift) * 0.34 * liftOfEye;
      eye.addScaledVector(horizontal, slide).addScaledVector(vertical, rise);
      // Let the viewer look slightly past the point of interest indoors.
      // Keep products centered on their bounding sphere in the lab.
      aim
        .addScaledVector(horizontal, slide * 0.29 * (1 - lift))
        .addScaledVector(vertical, rise * 0.29 * (1 - lift));
      // A small push continues through the reading holds. Bound it in
      // metres indoors and within the 4.5% framing margin in the studio.
      const push = THREE.MathUtils.lerp(Math.min(0.085, 0.32 / range), 0.032, lift);
      eye.addScaledVector(direction, -push * (drift + (1 - lift) * 0.36 * liftOfEye));
    }
    anchor.position.copy(aim);
    camera.position.subVectors(eye, aim);
    anchor.updateMatrixWorld();
    camera.lookAt(aim);
    if (Math.abs(camera.fov - fov) > 0.0001) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    positionReady = true;
    lastSection = section;
    return (
      !s.reduce &&
      (idle > 0 ||
        switchTime < 1 ||
        handoff > 0.0002 ||
        Math.abs(panBay - targetBay) > 0.0001 ||
        Math.abs(boardAngle - targetBoard) > 0.0001 ||
        drift !== 0 ||
        impulse !== 0 ||
        (pointer ? parallax.distanceToSquared(goal) : parallax.lengthSq()) > 0.000002)
    );
  }
  return {
    camera,
    move,
    rotate,
    reset,
    look,
    coast,
    parallax,
    get orbiting() {
      return inspecting || handoff > 0.01;
    },
    get drift() {
      return drift;
    },
    resize,
    dispose() {
      // A disconnected control owns no events and dispose() requires a DOM node.
      if (orbit.domElement) orbit.dispose();
      anchor.removeFromParent();
    },
  };
}
