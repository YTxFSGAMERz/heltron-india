import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createRoom, roomAnchors } from "./roomScene";
import { createBattery, fromBattery } from "./batteryScene";
import { createSurface } from "./surface";
import type { PartId } from "./anatomy";
import {
  createExterior,
  roomEye,
  roomAim,
  frameEntrance,
  doorPosition,
} from "./houseExterior";
import { doorway, insideTime, stillPose, gentle } from "./storyTimeline";
import { createTraceCamera } from "./traceCamera";
import { inverterStop, tracePosition } from "./traceTimeline";
import { createHomeCircuit, inverterPosition } from "./homeCircuit";
import { appliances, type ApplianceId, type Quantities } from "./sizing";

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const smooth = (a: number, b: number, t: number) =>
  T.MathUtils.smoothstep(t, a, b);
const shot = (position: T.Vector3[], target: T.Vector3[]) => ({
  camera: new T.CatmullRomCurve3(position),
  aim: new T.CatmullRomCurve3(target),
});
const productEye = fromBattery(3.6, 2.35, 6.65),
  terminalEye = fromBattery(-3.35, 2.65, 6.65),
  productAim = fromBattery(0, 0.18, 0);
const crossEye = fromBattery(1.2, 0.99, 3.24),
  crossAim = fromBattery(0.22, 0.26, -0.08);
const explodedEye = fromBattery(4.2, 3.75, 9.9),
  explodedAim = fromBattery(0.05, 1.42, 0);
const followLead = shot(
  [
    roomEye,
    v(1.62, 1.55, 2.06),
    v(1.53, 1.39, 4.85),
    v(3.65, 1.25, 4.7),
    fromBattery(-2.02, 2.15, 2.3),
    productEye,
  ],
  [
    roomAim,
    v(0.4, 0.96, 0.05),
    inverterPosition,
    v(2.15, 0.01, 2.48),
    fromBattery(-1.21, 1.34, 0.27),
    productAim,
  ],
);
const crossShell = shot(
  [productEye, fromBattery(2.65, 1.65, 5.26), crossEye],
  [productAim, fromBattery(0.25, 0.25, 0.31), crossAim],
);
const innerEye = fromBattery(0.105, 0.7, 0.5),
  innerAim = fromBattery(0.24, 0.6, -0.08);
const enterCell = shot(
  [crossEye, fromBattery(0.48, 0.83, 1.55), innerEye],
  [crossAim, fromBattery(0.23, 0.43, 0.04), innerAim],
);
const liftCell = shot(
  [
    innerEye,
    fromBattery(0.52, 1.62, 2.04),
    fromBattery(2.05, 2.87, 5.4),
    explodedEye,
  ],
  [
    innerAim,
    fromBattery(0.27, 1.09, 0.04),
    fromBattery(0.35, 1.45, 0.05),
    explodedAim,
  ],
);

export function createStoryScene(
  host: HTMLDivElement,
  frame: HTMLDivElement,
  pins: Partial<Record<ApplianceId, HTMLButtonElement>>,
  initial: Quantities,
  callbacks: {
    ready: () => void;
    fail: () => void;
    pick: (id: PartId) => void;
    appliance: (id: ApplianceId) => void;
    travel: (stop: number) => void;
    traceAdvance: () => void;
  },
) {
  let traceDevice: ApplianceId | null = null;
  const frameTrace = createTraceCamera();
  const surface = createSurface(host);
  const { scene, renderer } = surface;
  const canvas = renderer.domElement;
  const camera = new T.PerspectiveCamera(34, 1, 0.015, 90);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.99;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const env = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const envMap = generator.fromScene(env, 0.04);
  scene.environment = envMap.texture;
  scene.environmentIntensity = 0.58;
  env.dispose();
  generator.dispose();
  scene.fog = new T.FogExp2(0x9b9f98, 0.009);
  const ambient = new T.HemisphereLight(0xe0e6ff, 0x696546, 0.52);
  scene.add(ambient);
  const studioLights: T.DirectionalLight[] = [];
  for (const [x, y, z, color, intensity] of [
    [2, 7, 6, 0xffebd0, 1.7],
    [6, 3, -1, 0xc2d8eb, 1.5],
    [-3, 4, 4, 0xffb28c, 0.7],
  ]) {
    const lamp = new T.DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    lamp.userData.power = intensity;
    studioLights.push(lamp);
    scene.add(lamp);
  }

  let alive = true,
    loaded = false,
    announced = false,
    counts = initial,
    progress = 0,
    dirty = true;
  let motion = true,
    backup = false,
    watts = 0,
    trackProgress = 0,
    exterior = true;
  let contextLost = false;
  function lost(event: Event) {
    event.preventDefault();
    contextLost = true;
    announced = false;
    callbacks.fail();
  }
  function restored() {
    contextLost = false;
    lastPose = -1;
    dirty = true;
    surface.invalidate();
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  let setsReady = 0;
  function setReady() {
    if (++setsReady === 2) {
      loaded = true;
      surface.invalidate();
    }
  }
  const room = createRoom(scene, setReady, callbacks.fail);
  const battery = createBattery(scene, surface.invalidate);
  const softbox = new T.DirectionalLight(0xfff0d5, 1.35);
  softbox.position.copy(fromBattery(-4, 7, 6));
  softbox.target.position.copy(fromBattery(0, 1, 0));
  softbox.castShadow = true;
  const shadowSize = matchMedia("(pointer:coarse)").matches ? 512 : 1024;
  softbox.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(softbox.shadow.camera, {
    left: -2.1,
    right: 2.1,
    top: 2.1,
    bottom: -2.1,
    near: 0.2,
    far: 9,
  });
  softbox.shadow.normalBias = 0.004;
  scene.add(softbox, softbox.target);
  const circuit = createHomeCircuit(scene);
  const house = createExterior(scene, setReady, callbacks.fail);
  const evening = new T.DirectionalLight(0xd1dfff, 0.67);
  evening.position.set(-9, 9, -2);
  evening.castShadow = true;
  evening.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(evening.shadow.camera, {
    left: -10,
    right: 10,
    top: 10,
    bottom: -9,
    near: 0.2,
    far: 32,
  });
  evening.shadow.normalBias = 0.025;
  scene.add(evening);

  const stand = new T.Mesh(
    new T.CylinderGeometry(0.99, 1.02, 0.095, 64),
    new T.MeshStandardMaterial({
      color: 0x303731,
      roughness: 0.6,
      metalness: 0.44,
    }),
  );
  stand.receiveShadow = true;
  stand.position.set(4.18, -0.063, 2.46);
  scene.add(stand);
  const lip = new T.Mesh(
    new T.TorusGeometry(1.008, 0.008, 6, 80),
    new T.MeshStandardMaterial({
      color: 0xb09979,
      roughness: 0.5,
      metalness: 0.6,
    }),
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.copy(stand.position);
  scene.add(lip);

  const orbit = new OrbitControls(camera, canvas);
  orbit.enabled = false;
  orbit.enablePan = false;
  orbit.enableDamping = false;
  orbit.rotateSpeed = 0.74;
  orbit.zoomSpeed = 0.8;
  orbit.minDistance = 0.2;
  orbit.maxDistance = 5;
  canvas.style.touchAction = "pan-y";
  orbit.addEventListener("change", surface.invalidate);
  // Keep the wheel on the native scroll timeline even while dragging is available.
  const wheel = (e: WheelEvent) => e.stopImmediatePropagation();
  canvas.addEventListener("wheel", wheel, { capture: true, passive: true });
  const pointer = new T.Vector2(),
    cast = new T.Raycaster();
  let downX = 0,
    downY = 0,
    multiTouch = false;
  const pressed = new Set<number>();
  let yaw = 0,
    tilt = 0,
    lastX = 0,
    lastY = 0,
    dragged = false;
  function move(e: PointerEvent) {
    if (!exterior || !pressed.has(e.pointerId) || pressed.size !== 1) return;
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) dragged = true;
    if (dragged) {
      yaw = T.MathUtils.clamp(yaw - dx * 0.0028, -0.28, 0.28);
      tilt = T.MathUtils.clamp(tilt + dy * 0.0014, -0.14, 0.14);
      dirty = true;
      surface.invalidate();
    }
    lastX = e.clientX;
    lastY = e.clientY;
  }
  canvas.addEventListener("pointermove", move);
  const down = (e: PointerEvent) => {
    pressed.add(e.pointerId);
    if (pressed.size > 1) multiTouch = true;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    dragged = false;
    if (exterior && e.pointerType === "mouse")
      canvas.setPointerCapture(e.pointerId);
  };
  function up(e: PointerEvent) {
    if (!pressed.has(e.pointerId)) return;
    pressed.delete(e.pointerId);
    const multi = multiTouch;
    if (!pressed.size) multiTouch = false;
    if (
      (mode === "inspection" && !orbit.enabled) ||
      multi ||
      dragged ||
      Math.hypot(e.clientX - downX, e.clientY - downY) > 5
    )
      return;
    const r = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      1 - ((e.clientY - r.top) / r.height) * 2,
    );
    cast.setFromCamera(pointer, camera);
    if (traceDevice) {
      const picked = cast.intersectObjects(
        [circuit.housing, battery.model, ...room.devices],
        true,
      );
      if (picked.some(({ object }) => object.parent?.visible))
        callbacks.traceAdvance();
      return;
    }
    if (exterior) {
      if (cast.intersectObject(house.door, true).length) callbacks.travel(0);
      return;
    }
    if (mode === "story" && progress < 0.94) {
      if (progress < 0.19) {
        const device = cast.intersectObjects(room.devices, false)[0];
        if (device) {
          callbacks.appliance(device.object.userData.appliance);
          return;
        }
      }
      if (
        progress < 0.485 &&
        circuit.housing.parent!.visible &&
        cast.intersectObject(circuit.housing, true).length
      ) {
        callbacks.travel(progress < 0.19 ? 0.32 : 0.59);
        return;
      }
      if (
        battery.model.visible &&
        cast
          .intersectObjects(pickMeshes, false)
          .some(({ object }) => object.parent?.visible)
      ) {
        callbacks.travel(
          progress < 0.485 ? 0.59 : progress < 0.67 ? 0.779 : 0.97,
        );
      }
      return;
    }
    const hit = cast.intersectObjects(pickMeshes, false).find((h) => {
      const part = h.object.userData.part as PartId;
      return (
        battery.parts[part].visible &&
        (mode === "inspection" || (part !== "case" && part !== "fluid"))
      );
    });
    if (hit) callbacks.pick(hit.object.userData.part);
  }
  const cancel = (e: PointerEvent) => {
    pressed.delete(e.pointerId);
    if (!pressed.size) multiTouch = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  const pickMeshes: T.Object3D[] = [];
  Object.values(battery.parts).forEach((g) =>
    g.traverse((o) => {
      if (o instanceof T.Mesh) pickMeshes.push(o);
    }),
  );
  const goalEye = v(0, 0, 0),
    goalAim = v(0, 0, 0),
    aim = v(0, 0, 0),
    tmp = v(0, 0, 0),
    pinVector = v(0, 0, 0);
  const startEye = v(0, 0, 0),
    startAim = v(0, 0, 0),
    inspectEye = v(0, 0, 0),
    inspectAim = v(0, 0, 0);
  let mode: "story" | "inspection" = "story",
    transit = 1,
    flightStarted = 0,
    lastPose = -1;
  let framingWidth = 0,
    framingHeight = 0,
    outerLeft = 0,
    outerTop = 0,
    outerWidth = 0,
    outerHeight = 0;
  let appliedBlend = NaN;
  function readShot() {
    const storyTime = motion ? trackProgress : stillPose(trackProgress);
    const t = insideTime(storyTime);
    let route = followLead,
      position =
        t < 0.3
          ? 0.48 * smooth(0.015, 0.29, t)
          : 0.48 + 0.52 * smooth(0.37, 0.57, t);
    if (t > 0.6) {
      route = crossShell;
      position = smooth(0.6, 0.785, t);
    }
    if (t > 0.78) {
      route = enterCell;
      position = smooth(0.78, 0.834, t);
    }
    if (t > 0.84) {
      route = liftCell;
      position = smooth(0.84, 0.958, t);
    }
    route.camera.getPoint(position, goalEye);
    route.aim.getPoint(position, goalAim);
    const entry = Math.min(1, storyTime / doorway);
    const technical = traceDevice ? 1 : smooth(0.045, 0.29, t);
    if (storyTime <= doorway)
      frameEntrance(entry, outerWidth <= 760, yaw, tilt, goalEye, goalAim);
    if (entry >= 1) {
      yaw = 0;
      tilt = 0;
    }
    house.update(entry, technical);
    battery.model.visible = stand.visible = lip.visible = technical > 0.02;
    evening.visible = technical < 1;
    ambient.intensity = 0.47 + 0.53 * technical;
    scene.environmentIntensity = 0.28 + 0.3 * technical;
    for (const light of studioLights)
      light.intensity = light.userData.power * (0.13 + 0.87 * technical);
    if (
      (appliedBlend !== technical || technical === 0) &&
      outerWidth &&
      outerHeight
    ) {
      const format = outerWidth <= 760 ? 0.64 : 1.6;
      const fov = outerWidth <= 760 ? T.MathUtils.lerp(50,69,smooth(.09,.76,entry)) : T.MathUtils.lerp(53, 64, entry);
      const cover = Math.min(1, (format * outerHeight) / outerWidth);
      const entranceFov = T.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov) / 2) * cover),
      );
      camera.fov = T.MathUtils.lerp(entranceFov, 34, technical);
      camera.setViewOffset(
        T.MathUtils.lerp(outerWidth, framingWidth, technical),
        T.MathUtils.lerp(outerHeight, framingHeight, technical),
        outerLeft * technical,
        outerTop * technical,
        outerWidth,
        outerHeight,
      );
      appliedBlend = technical;
    }
    if (traceDevice) {
      const u = tracePosition(progress);
      const framed = motion
        ? u
        : u < inverterStop / 2
          ? 0
          : u < (1 + inverterStop) / 2
            ? inverterStop
            : 1;
      frameTrace(
        traceDevice,
        framed,
        circuit.routeByDevice[traceDevice],
        circuit.source,
        terminalEye,
        productAim,
        goalEye,
        goalAim,
        circuit.marker.position,
      );
    }
    // Widen portrait compositions from the same target and angle.
    const reference = T.MathUtils.lerp(1.26, 1.03, smooth(0.39, 0.61, t));
    const factor = T.MathUtils.lerp(
      1,
      Math.max(1, reference / camera.aspect),
      technical,
    );
    goalEye.sub(goalAim).multiplyScalar(factor).add(goalAim);
    // During the appliance trace the battery is closed and its shadow is static.
    const batteryPose = T.MathUtils.clamp(t, 0.64, 0.965);
    if (lastPose !== batteryPose) {
      const reveal = smooth(0.64, 0.765, t),
        lift = smooth(0.84, 0.95, t),
        spread = 0.22 * smooth(0.74, 0.821, t) + 0.78 * smooth(0.845, 0.965, t);
      battery.setPose(reveal, lift, spread);

      renderer.shadowMap.needsUpdate = true;
      lastPose = batteryPose;
    }
    return t;
  }
  function flight() {
    startEye.copy(camera.position);
    startAim.copy(aim);
    transit = 0;
    flightStarted = performance.now();
    orbit.enabled = false;
    dirty = true;
    surface.invalidate();
  }
  function inspect(id: PartId) {
    const radius = battery.framePart(id, inspectAim);
    const distance =
      (radius * 1.16) /
      (Math.sin(T.MathUtils.degToRad(camera.fov) / 2) *
        Math.min(1, camera.aspect));
    tmp.copy(camera.position).sub(aim).normalize();
    inspectEye.copy(inspectAim).addScaledVector(tmp, distance);
    battery.inspectPart(id);
    renderer.shadowMap.needsUpdate = true;
    mode = "inspection";
    canvas.style.touchAction = "none";
    flight();
  }
  function resume() {
    if (mode === "story") return;
    battery.inspectPart(null);
    lastPose = -1;
    mode = "story";
    canvas.style.touchAction = "pan-y";
    flight();
  }
  function nudge(turn: number, zoom: number) {
    if (!orbit.enabled) return;
    tmp.copy(camera.position).sub(orbit.target).applyAxisAngle(camera.up, turn);
    tmp.setLength(
      T.MathUtils.clamp(
        tmp.length() * zoom,
        orbit.minDistance,
        orbit.maxDistance,
      ),
    );
    camera.position.copy(orbit.target).add(tmp);
    orbit.update();
    surface.invalidate();
  }
  function fit() {
    const r = frame.getBoundingClientRect(),
      outer = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    framingWidth = r.width;
    framingHeight = r.height;
    outerLeft = outer.left - r.left;
    outerTop = outer.top - r.top;
    outerWidth = outer.width;
    outerHeight = outer.height;
    appliedBlend = NaN;
    dirty = true;
    surface.invalidate();
  }
  const framing = new ResizeObserver(fit);
  framing.observe(frame);
  surface.start((dt) => {
    if (!alive || !loaded || contextLost) return false;

    const t = readShot();
    const roomAnimating = room.update(
      counts,
      traceDevice ? smooth(0.49, 0.59, t) : smooth(0.4, 0.57, t),
      dt,
      motion && t < 0.5 && !exterior,
      backup,
    );
    const flow = circuit.update(
      counts,
      watts,
      backup,
      t,
      dt,
      motion && !exterior,
      traceDevice,
    );
    circuit.housing.parent!.visible &&= !!traceDevice || t > 0.045;
    if (mode === "inspection") {
      goalEye.copy(inspectEye);
      goalAim.copy(inspectAim);
    }
    if (transit < 1) {
      transit = !motion
        ? 1
        : Math.min(1, (performance.now() - flightStarted) / 480);
      const eased = smooth(0, 1, transit);
      camera.position.lerpVectors(startEye, goalEye, eased);
      aim.lerpVectors(startAim, goalAim, eased);
      camera.lookAt(aim);
      if (transit === 1 && mode === "inspection") {
        orbit.target.copy(aim);
        orbit.enabled = true;
        orbit.update();
      }
    } else if (mode === "story") {
      camera.position.copy(goalEye);
      aim.copy(goalAim);
      camera.lookAt(aim);
    } else aim.copy(orbit.target);
    camera.updateMatrixWorld();
    if (traceDevice) {
      circuit.marker.quaternion.copy(camera.quaternion);
      const depth = -pinVector
        .copy(circuit.marker.position)
        .applyMatrix4(camera.matrixWorldInverse).z;
      const visibleHeight = (2 * depth) / camera.projectionMatrix.elements[5];
      // A 12 CSS pixel ring stays legible at the inverter and at the battery terminal.
      circuit.marker.scale.setScalar(
        (12 * visibleHeight) /
          (host.clientHeight * circuit.marker.geometry.parameters.radius),
      );
    }
    if (dirty || transit < 1) {
      if (exterior) {
        pinVector.copy(doorPosition);
        pinVector.x += house.door.position.x;
        pinVector.project(camera);
        frame.parentElement?.style.setProperty(
          "--door-x",
          (pinVector.x + 1) * 50 + "%",
        );
        frame.parentElement?.style.setProperty(
          "--door-y",
          (1 - pinVector.y) * 50 + "%",
        );
      }
      if (t < 0.2)
        for (const { id } of appliances) {
          const button = pins[id];
          if (!button) continue;
          pinVector.copy(roomAnchors[id]).project(camera);
          button.dataset.onScreen = String(
            !exterior &&
              Math.abs(pinVector.x) < 1 &&
              Math.abs(pinVector.y) < 1 &&
              pinVector.z < 1,
          );
          button.style.left = (pinVector.x + 1) * 50 + "%";
          button.style.top = (1 - pinVector.y) * 50 + "%";
        }
      dirty = false;
    }
    renderer.render(scene, camera);
    if (!announced) {
      announced = true;
      callbacks.ready();
    }
    return transit < 1 || flow || roomAnimating;
  }, fit);
  return {
    progress(t: number) {
      trackProgress = t;
      exterior = t < doorway;
      progress = insideTime(t);
      dirty = true;
      surface.invalidate();
    },
    settings(animate: boolean, onBackup: boolean) {
      motion = animate;
      backup = onBackup;
      dirty = true;
      surface.invalidate();
    },
    trace(id: ApplianceId | null) {
      if (traceDevice === id) return;
      traceDevice = id;
      flight();
    },
    counts(q: Quantities) {
      counts = q;
      watts = appliances.reduce((sum, a) => sum + q[a.id] * a.defaultWatts, 0);
      surface.invalidate();
    },
    inspect,
    resume,
    nudge,
    dispose() {
      alive = false;
      framing.disconnect();
      orbit.dispose();
      room.dispose();
      house.dispose();
      canvas.removeEventListener("wheel", wheel, true);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      envMap.dispose();
      surface.dispose();
    },
  };
}
