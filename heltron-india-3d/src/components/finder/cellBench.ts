import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBattery } from "./batteryScene";
import { createSurface } from "./surface";
import { samples, type Cycle, type Sample } from "./cellStudy";

export function createCellBench(
  host: HTMLDivElement,
  onPick: (id: Sample) => void,
  onFail: () => void,
) {
  const surface = createSurface(host),
    { renderer, scene } = surface;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const env = new RoomEnvironment(),
    generator = new T.PMREMGenerator(renderer),
    map = generator.fromScene(env, 0.04);
  scene.environment = map.texture;
  scene.environmentIntensity = 0.84;
  env.dispose();
  generator.dispose();
  const camera = new T.PerspectiveCamera(36, 1, 0.02, 40);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.enableZoom = true;
  orbit.minDistance = 2.4;
  orbit.maxDistance = 11;
  orbit.minPolarAngle = 0.13;
  orbit.maxPolarAngle = Math.PI * 0.89;
  orbit.target.set(0, 0.19, 0);
  orbit.addEventListener("change", surface.invalidate);
  const cameraDirection = new T.Vector3(2.65, 1.36, 4.5).normalize();
  const lamp = new T.DirectionalLight(0xffebd3, 3);
  lamp.position.set(-3, 5, 4);
  scene.add(lamp);
  const rim = new T.DirectionalLight(0xbdd9ed, 2.2);
  rim.position.set(3, 2, -3);
  scene.add(rim);
  scene.add(new T.HemisphereLight(0xf2e7cf, 0x353532, 1.2));
  const battery = createBattery(scene, surface.invalidate);
  battery.model.visible = false;
  const cell = battery.cell;
  scene.add(cell);
  cell.visible = true;
  cell.position.set(0, 0, 0);
  cell.rotation.set(0, 0, 0);
  const parts = battery.parts;
  parts.sleeves.position.set(-0.76, -0.16, 0);
  parts.active.position.set(-0.76, 0.17, 0);
  parts.spines.position.set(-0.76, 0.38, 0);
  parts.collector.position.set(-0.76, 0.12, 0);
  parts.separator.position.x = 0.03;
  parts.negative.position.x = 0.77;
  // Schematic electron path stays above the electrolyte. Sulfate markers start in the liquid on each side of the separator.
  const wire = new T.CurvePath<T.Vector3>();
  const vertices = [
    [0.88, 0.98, 0.35],
    [0.88, 1.49, 0.35],
    [0.68, 1.63, 0.35],
    [-0.55, 1.63, 0.35],
    [-0.76, 1.48, 0.35],
    [-0.76, 1.22, 0.35],
  ].map(([x, y, z]) => new T.Vector3(x, y, z));
  for (let i = 1; i < vertices.length; i++)
    wire.add(new T.LineCurve3(vertices[i - 1], vertices[i]));
  const path = new T.Mesh(
    new T.TubeGeometry(wire, 58, 0.012, 8, false),
    new T.MeshStandardMaterial({
      color: 0xa49a83,
      metalness: 0.58,
      roughness: 0.39,
    }),
  );
  cell.add(path);
  const carrier = (color: number, r: number, count: number) => {
    const group = new T.Group();
    const geo = new T.SphereGeometry(r, 12, 8),
      mat = new T.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) group.add(new T.Mesh(geo, mat));
    cell.add(group);
    return group;
  };
  const electrons = carrier(0xf9bb6f, 0.034, 5),
    ions = carrier(0x8dcad0, 0.029, 16);
  const meshes: T.Object3D[] = [];
  for (const { id } of samples)
    parts[id].traverse((o) => {
      if (o instanceof T.Mesh) meshes.push(o);
    });
  const ray = new T.Raycaster(),
    uv = new T.Vector2();
  let down = [0, 0],
    cycle: Cycle = "discharge",
    sample: Sample | null = null,
    playing = true,
    clock = 0.19;
  const canvas = renderer.domElement;
  const pointerDown = (e: PointerEvent) => {
    down = [e.clientX, e.clientY];
  };
  const pointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || sample)
      return;
    const r = canvas.getBoundingClientRect();
    uv.set(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    );
    ray.setFromCamera(uv, camera);
    const picked = ray.intersectObjects(meshes, false)[0];
    if (picked) onPick(picked.object.userData.part);
  };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointerup", pointerUp);
  const lost = (e: Event) => {
    e.preventDefault();
    onFail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  function fit() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position
      .copy(orbit.target)
      .addScaledVector(
        cameraDirection,
        (sample ? 3.6 : 4.65) * Math.max(1, 0.92 / camera.aspect),
      );
    orbit.update();
  }
  surface.start((dt) => {
    if (playing && !sample) clock = (clock + dt * 0.34) % 1;
    const sign = cycle === "discharge" ? 1 : -1;
    electrons.children.forEach((o, i) => {
      const t = (i / 5 + clock * sign + 1) % 1;
      wire.getPointAt(t, o.position);
    });
    ions.children.forEach((o, i) => {
      const side = i % 2 ? 1 : -1;
      const t = (i * 0.382 + clock * sign + 1) % 1;
      o.position.set(
        side * (0.14 + 0.61 * t),
        -0.53 + (i % 4) * 0.31 + 0.045 * Math.sin(t * 6.28 + i),
        -0.39 + ((i * 7) % 9) * 0.095,
      );
      o.scale.setScalar(0.48 + 0.52 * Math.sin(Math.PI * t));
    });
    renderer.render(scene, camera);
    return playing && !sample;
  }, fit);
  function reset() {
    orbit.target.set(0, 0.19, 0);
    fit();
    surface.invalidate();
  }
  return {
    update(next: Cycle, part: Sample | null, animate: boolean) {
      cycle = next;
      playing = animate;
      const changed = part !== sample;
      sample = part;
      for (const { id } of samples) {
        parts[id].visible = !part || part === id;
        if (changed && part === id) {
          const bounds = new T.Box3().setFromObject(parts[id], true);
          bounds.getCenter(orbit.target);
        }
      }
      parts.collector.visible =
        path.visible =
        electrons.visible =
        ions.visible =
          !part;
      if (changed) {
        if (!part) reset();
        else fit();
      }
      surface.invalidate();
    },
    rotate(delta: number) {
      camera.position
        .sub(orbit.target)
        .applyAxisAngle(camera.up, delta)
        .add(orbit.target);
      orbit.update();
      surface.invalidate();
    },
    reset,
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
      orbit.dispose();
      map.dispose();
      surface.dispose();
    },
  };
}
