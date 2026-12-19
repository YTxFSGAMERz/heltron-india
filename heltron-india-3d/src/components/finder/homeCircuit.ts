import * as T from "three";
import { paintInverterDisplay } from "./inverterDisplay";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fromBattery } from "./batteryScene";
import { appliances, type ApplianceId, type Quantities } from "./sizing";

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export const inverterPosition = v(2.3, 0.28, 2.27);

// A conceptual power path. The DC lead terminates at the inverter and each
// appliance has an independent AC branch on its output side.
export function createHomeCircuit(scene: T.Scene) {
  const group = new T.Group();
  scene.add(group);
  const housing = new T.Group();
  housing.position.copy(inverterPosition);
  group.add(housing);
  const material = (color: number) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.48,
      metalness: 0.25,
      transparent: true,
    });
  const steel = material(0x384340),
    trim = material(0x96a59d),
    dark = material(0x151d1c);
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    r = 0,
  ) {
    const g = r
      ? new RoundedBoxGeometry(w, h, d, 2, r)
      : new T.BoxGeometry(w, h, d);
    const m = new T.Mesh(g, mat);
    m.position.set(x, y, z);
    housing.add(m);
  }
  box(0, 0, 0, 0.95, 0.5, 0.48, steel, 0.044);
  box(0, 0.005, 0.248, 0.88, 0.407, 0.02, dark, 0.02);
  for (let col = 0; col < 8; col++)
    box(0.105 + col * 0.039, 0.015, 0.263, 0.016, 0.22, 0.009, trim);
  const panel = document.createElement("canvas");
  panel.width = 256;
  panel.height = 104;
  const ctx = panel.getContext("2d")!;
  const tex = new T.CanvasTexture(panel);
  tex.colorSpace = T.SRGBColorSpace;
  const display = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    toneMapped: false,
  });
  box(-0.19, 0.036, 0.269, 0.42, 0.171, 0.012, display);
  // The inspection camera can see both leads plug in below the screen.
  const socket = (x: number) => {
    box(x, -0.143, 0.267, 0.094, 0.076, 0.037, trim, 0.015);
    box(x, -0.143, 0.292, 0.07, 0.055, 0.045, dark, 0.013);
    return inverterPosition.clone().add(v(x, -0.143, 0.316));
  };
  const dcPort = socket(0.342),
    acPort = socket(-0.342),
    bus = v(1.36, 0.082, 2.55);
  const source = new T.CatmullRomCurve3([
    fromBattery(-1.33, 1.51, 0.28),
    fromBattery(-1.61, 1.54, 0.4),
    v(3.33, 1.12, 2.67),
    v(3.43, 0.09, 2.6),
    v(2.88, 0.075, 2.67),
    dcPort,
  ]);
  const routes: Record<ApplianceId, T.Vector3[]> = {
    laptop: [
      v(-1.8, 0.08, 2.25),
      v(-2.2, 0.09, 1.7),
      v(-2.2, 0.09, -0.7),
      v(-1.9, 0.45, -0.9),
    ],
    "led-bulb-9w": [
      v(-1.96, 0.08, 2.27),
      v(-2.47, 0.09, 1.8),
      v(-2.47, 0.09, -1.22),
      v(-2.44, 0.91, -1.48),
    ],
    "smart-tv": [
      v(-2.82, 0.091, 2.26),
      v(-3.12, 0.12, 1.85),
      v(-3.18, 0.78, 0.39),
      v(-3.18, 1.4, 0.39),
    ],
    "wifi-router": [
      v(-2.78, 0.081, 2.2),
      v(-3.07, 0.09, 1.82),
      v(-3.09, 0.12, -0.28),
      v(-2.99, 0.64, -0.4),
    ],
    "ceiling-fan": [
      v(1.28, 0.082, 1.89),
      v(2.92, 0.09, 1.78),
      v(3.24, 0.1, -2.3),
      v(3.24, 2.85, -2.33),
      v(-0.08, 2.9, -2.28),
      v(-0.08, 2.72, -0.27),
    ],
  };
  function cable(curve: T.CatmullRomCurve3, color: number, r: number) {
    const mat = material(color);
    const line = new T.Mesh(new T.TubeGeometry(curve, 64, r, 6, false), mat);
    group.add(line);
    const dots = new T.InstancedMesh(
      new T.SphereGeometry(r * 2.05, 10, 8),
      new T.MeshBasicMaterial({
        color: 0xffdc95,
        transparent: true,
        toneMapped: false,
      }),
      4,
    );
    dots.frustumCulled = false;
    group.add(dots);
    return { curve, mat, line, dots };
  }
  const input = cable(source, 0x9d4836, 0.027);
  const branches = appliances.map((a) => ({
    id: a.id,
    ...cable(
      new T.CatmullRomCurve3([
        acPort,
        v(1.84, 0.09, 2.65),
        bus,
        ...routes[a.id],
      ]),
      0xb49961,
      0.016,
    ),
  }));
  const routeByDevice = Object.fromEntries(
    branches.map((w) => [w.id, w.curve]),
  ) as Record<ApplianceId, T.CatmullRomCurve3>;
  // This ring is the camera's inspection point. The smaller pulse dots always run from source to load.
  const marker = new T.Mesh(
    new T.TorusGeometry(0.086, 0.009, 8, 40),
    new T.MeshBasicMaterial({
      color: 0xffe4a6,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  const bead = new T.Mesh(
    new T.SphereGeometry(0.021, 12, 8),
    new T.MeshBasicMaterial({
      color: 0xfff2c6,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  marker.renderOrder = 9;
  bead.renderOrder = 10;
  marker.add(bead);
  group.add(marker);
  marker.visible = false;
  let lastLabel = "",
    clock = 0;
  const point = v(0, 0, 0),
    matrix = new T.Matrix4();
  function stream(wire: typeof input, phase: number, alpha: number) {
    wire.dots.visible = alpha > 0.001;
    if (!wire.dots.visible) return;
    wire.dots.material.opacity = alpha;
    for (let i = 0; i < 4; i++) {
      wire.curve.getPointAt((phase + i / 4) % 1, point);
      wire.dots.setMatrixAt(
        i,
        matrix.makeTranslation(point.x, point.y, point.z),
      );
    }
    wire.dots.instanceMatrix.needsUpdate = true;
  }
  return {
    housing,
    source,
    routeByDevice,
    marker,
    update(
      counts: Quantities,
      watts: number,
      backup: boolean,
      t: number,
      dt: number,
      motion: boolean,
      tracing: ApplianceId | null = null,
    ) {
      const fade = tracing ? 1 : 1 - T.MathUtils.smoothstep(t, 0.44, 0.58);
      group.visible = fade > 0.002;
      if (!group.visible) return false;
      const label = backup ? "BACKUP" : "MAINS";
      if (lastLabel !== label + watts) {
        lastLabel = label + watts;
        paintInverterDisplay(ctx, backup, watts);
        tex.needsUpdate = true;
      }
      for (const mat of [steel, trim, dark, display]) mat.opacity = fade;
      if (motion && watts)
        clock = (clock + dt * (0.2 + Math.min(watts, 700) / 1400)) % 1;
      input.mat.opacity = fade * (backup ? 0.95 : 0.38);
      input.mat.emissive.setHex(tracing ? 0xbd5231 : 0x000000);
      marker.visible = !!tracing;
      stream(input, clock, backup && watts ? fade : 0);
      const branchFade = tracing
        ? 1 - T.MathUtils.smoothstep(t, 0.49, 0.59)
        : fade;
      for (const wire of branches) {
        const active = counts[wire.id] > 0;
        wire.line.visible = active && branchFade > 0.002;
        wire.mat.color.setHex(backup ? 0xe29b5d : 0x99b99f);
        const selected = wire.id === tracing;
        wire.mat.emissive.setHex(selected ? 0xffb669 : 0x000000);
        wire.mat.opacity = branchFade * (tracing && !selected ? 0.16 : 0.85);
        const highlightThroughFurniture = selected && t < 0.275;
        wire.mat.depthTest = !highlightThroughFurniture;
        wire.mat.depthWrite = !highlightThroughFurniture;
        wire.line.renderOrder = selected ? 4 : 0;
        wire.dots.material.depthTest = !highlightThroughFurniture;
        wire.dots.renderOrder = selected ? 5 : 0;
        stream(wire, clock, active && (!tracing || selected) ? branchFade : 0);
      }
      return Boolean(watts && motion);
    },
  };
}
