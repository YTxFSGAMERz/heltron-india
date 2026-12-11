import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PartId } from "./anatomy";

export const batteryOrigin = new T.Vector3(4.18, 0.53, 2.46);
export const batteryScale = 0.48;
export function fromBattery(x: number, y: number, z: number) {
  return new T.Vector3(x, y, z).multiplyScalar(batteryScale).add(batteryOrigin);
}

// Batch stationary details within each moving part, retaining its picking identity.
function batch(group: T.Group) {
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  for (const child of [...group.children]) {
    if (!(child instanceof T.Mesh) || Array.isArray(child.material)) continue;
    child.updateMatrix();
    const raw = child.geometry as T.BufferGeometry;
    const g = raw.index ? raw.toNonIndexed() : raw.clone();
    g.applyMatrix4(child.matrix);
    if (!batches.has(child.material)) batches.set(child.material, []);
    batches.get(child.material)!.push(g);
    group.remove(child);
    raw.dispose();
  }
  for (const [mat, list] of batches) {
    const merged = mergeGeometries(list)!;
    group.add(new T.Mesh(merged, mat));
    list.forEach((g) => g.dispose());
  }
}

export function createBattery(scene: T.Scene, invalidate: () => void) {
  const model = new T.Group();
  model.name = "NPS-T1500";
  model.position.copy(batteryOrigin);
  model.scale.setScalar(batteryScale);
  scene.add(model);
  const group = (name: string, parent = model) => {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  };
  const casing = group("case"),
    lid = group("lid"),
    fluid = group("fluid");
  const cell = group("lifted-cell"),
    sleeves = group("sleeves", cell),
    spines = group("spines", cell),
    active = group("active", cell);
  const separator = group("separator", cell),
    negative = group("negative", cell),
    collector = group("collector", cell);
  const bays = group("remaining-cells");
  const parts = {
    sleeves,
    active,
    spines,
    separator,
    negative,
    collector,
    fluid,
    lid,
    case: casing,
  };
  function surface(color: number, roughness = 0.52, metalness = 0) {
    return new T.MeshStandardMaterial({ color, roughness, metalness });
  }
  const polymer = surface(0xe9e4d4, 0.4),
    resin = surface(0x202326, 0.32);
  polymer.transparent = true;
  const ceramic = surface(0xebdcc0),
    red = surface(0xc93c32),
    lead = surface(0x8f9a9c, 0.34, 0.78);
  const grid = surface(0x596663, 0.42, 0.65),
    paste = surface(0x3c4441, 0.92);
  const membrane = surface(0xe5debd, 0.76),
    fibre = surface(0xce9e58, 0.83);
  const relief = new T.TextureLoader().load(
    "/finder/cell/electrode-relief.webp",
    invalidate,
  );
  relief.wrapS = relief.wrapT = T.RepeatWrapping;
  relief.repeat.set(2, 6);
  const oxide = surface(0x41302b, 0.91);
  for (const mat of [paste, oxide]) {
    mat.bumpMap = relief;
    mat.bumpScale = 0.012;
    mat.roughnessMap = relief;
    mat.roughness = 0.98;
  }
  // Alternating threads give the moving macro shot a visible woven surface.
  const weave = document.createElement("canvas");
  weave.width = weave.height = 128;
  const paint = weave.getContext("2d")!;
  paint.fillStyle = "#c2a276";
  paint.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 16; row++)
    for (let col = 0; col < 16; col++) {
      const x = col * 8,
        y = row * 8;
      paint.fillStyle = (row + col) % 2 ? "#f4e5c8" : "#d7c09b";
      if ((row + col) % 2) paint.fillRect(x, y + 2, 8, 4);
      else paint.fillRect(x + 2, y, 4, 8);
    }
  const woven = new T.CanvasTexture(weave);
  woven.colorSpace = T.SRGBColorSpace;
  woven.wrapS = woven.wrapT = T.RepeatWrapping;
  woven.repeat.set(2.5, 15);
  fibre.map = woven;
  fibre.bumpMap = woven;
  fibre.bumpScale = 0.012;
  fibre.color.setHex(0xe4dfd1);
  const thread = surface(0xc5a278, 0.76);
  const aqueous = new T.MeshPhysicalMaterial({
    color: 0x7eb8bc,
    transparent: true,
    opacity: 0.13,
    roughness: 0.22,
    depthWrite: false,
  });
  function mesh(
    parent: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material,
    r = 0.014,
  ) {
    return mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  }
  function tube(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: T.Material,
    n = 20,
  ) {
    return mesh(p, new T.CylinderGeometry(r, r, h, n), m, x, y, z);
  }
  box(casing, 0, -1.055, 0, 3.05, 0.15, 1.28, polymer);
  box(casing, 0, 0, -0.6, 3.05, 2.2, 0.09, polymer);
  box(casing, 0, 0, 0.6, 3.05, 2.2, 0.1, polymer);
  for (const side of [-1, 1]) {
    box(casing, side * 1.48, 0, 0, 0.105, 2.2, 1.28, polymer);
    for (let j = 0; j < 7; j++)
      for (const z of [-0.3, 0.3])
        box(
          casing,
          side * 1.54,
          -0.88 + j * 0.286,
          z,
          0.038,
          0.227,
          0.49,
          polymer,
        );
  }
  const label = new T.TextureLoader().load(
    "/finder/nps-front.webp",
    invalidate,
  );
  label.colorSpace = T.SRGBColorSpace;
  const decal = new T.MeshBasicMaterial({
    map: label,
    toneMapped: false,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  mesh(casing, new T.PlaneGeometry(3.035, 2.17), decal, 0, 0, 0.653);
  box(lid, 0, 1.12, 0, 3.13, 0.13, 1.34, ceramic);
  box(lid, 0, 1.235, 0, 3.12, 0.145, 1.32, resin, 0.045);
  box(lid, 0, 1.334, 0, 3.035, 0.085, 1.23, resin, 0.035);
  for (let j = 0; j < 6; j++) {
    const x = -1.13 + j * 0.45;
    tube(lid, x, 1.391, 0, 0.091, 0.04, resin);
    tube(lid, x, 1.453, 0, 0.052, 0.115, ceramic);
    tube(lid, x, 1.516, 0, 0.045, 0.021, red);
  }
  for (const side of [-1, 1]) {
    const x = side * 1.33;
    tube(lid, x, 1.397, 0.28, 0.132, 0.05, side < 0 ? red : resin);
    tube(lid, x, 1.456, 0.28, 0.09, 0.105, lead);
    tube(lid, x, 1.528, 0.28, 0.073, 0.055, lead, 6);
  }
  for (let j = 0; j < 6; j++) {
    const x = -1.17 + j * 0.47;
    if (j !== 3) {
      for (let k = 0; k < 8; k++)
        tube(bays, x, 0.015, -0.44 + k * 0.12, 0.045, 1.72, fibre, 10);
      box(bays, x - 0.11, 0, 0, 0.035, 1.7, 0.97, grid, 0);
      box(bays, x + 0.1, -0.04, 0, 0.032, 1.58, 0.98, membrane, 0);
      box(bays, x, 0.925, 0, 0.12, 0.105, 1.0, lead);
    }
    if (j < 5) box(bays, x + 0.235, -0.01, 0, 0.035, 1.93, 1.1, ceramic, 0);
  }
  // The extracted cell opens into a face-on working diagram as it clears the casing.
  for (let j = 0; j < 8; j++) {
    const z = -0.444 + j * 0.127;
    tube(sleeves, 0, -0.02, z, 0.061, 1.49, fibre, 20);
    for (let k = 0; k < 5; k++)
      tube(sleeves, 0, -0.69 + k * 0.346, z, 0.062, 0.009, thread, 14);
    tube(spines, 0, 0.06, z, 0.026, 1.82, lead, 16);
    tube(active, 0, 0, z, 0.049, 1.48, oxide, 28);
  }
  box(spines, 0, 0.96, 0, 0.079, 0.09, 1.04, lead);
  box(collector, 0, 1.04, 0, 0.17, 0.115, 1.1, lead, 0.02);
  box(collector, 0, 1.17, 0.36, 0.13, 0.22, 0.13, lead);
  box(separator, -0.07, -0.03, 0, 0.031, 1.72, 1.025, membrane, 0);
  for (let i = 0; i < 12; i++)
    box(
      separator,
      -0.09,
      -0.03,
      -0.47 + i * 0.085,
      0.018,
      1.65,
      0.015,
      ceramic,
      0,
    );
  box(negative, 0.11, 0, 0, 0.049, 1.72, 1.0, paste, 0);
  for (let i = 0; i < 10; i++)
    box(negative, 0.143, 0, -0.48 + i * 0.106, 0.025, 1.73, 0.018, grid, 0);
  for (let i = 0; i < 16; i++)
    box(negative, 0.143, -0.835 + i * 0.112, 0, 0.025, 0.018, 1.0, grid, 0);
  box(negative, 0.11, 0.94, 0.35, 0.07, 0.2, 0.12, grid);
  box(fluid, 0, -0.065, 0, 2.9, 1.83, 1.12, aqueous, 0.025);
  // The grid and membrane can be viewed from either side during free orbit.
  for (let i = 0; i < 10; i++)
    box(negative, 0.077, 0, -0.48 + i * 0.106, 0.025, 1.73, 0.018, grid, 0);
  for (let i = 0; i < 16; i++)
    box(negative, 0.077, -0.835 + i * 0.112, 0, 0.025, 0.018, 1.0, grid, 0);
  for (let i = 0; i < 12; i++)
    box(
      separator,
      -0.049,
      -0.03,
      -0.47 + i * 0.085,
      0.015,
      1.65,
      0.015,
      ceramic,
      0,
    );
  Object.values(parts).forEach(batch);
  batch(bays);
  Object.entries(parts).forEach(([id, g]) =>
    g.traverse((o) => {
      o.userData.part = id;
    }),
  );
  model.traverse((item) => {
    if (item instanceof T.Mesh) {
      item.receiveShadow = true;
      item.castShadow =
        item.userData.part !== "fluid" && item.userData.part !== "case";
    }
  });
  const outlineGeometry = new T.BoxGeometry(3.04, 2.19, 1.27);
  const outlineMaterial = new T.LineBasicMaterial({
    color: 0xb4c8c6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const outline = new T.LineSegments(
    new T.EdgesGeometry(outlineGeometry),
    outlineMaterial,
  );
  outlineGeometry.dispose();
  casing.add(outline);
  const rigBounds = new T.Box3();
  const scratch = new T.Vector3();
  const clamp = T.MathUtils.clamp;
  function setPose(reveal: number, lift: number, spread: number) {
    polymer.opacity = 1 - reveal * 0.96;
    polymer.depthWrite = reveal < 0.12;
    outlineMaterial.opacity = reveal * 0.48;
    decal.opacity = 1 - reveal;
    decal.depthWrite = reveal < 0.12;
    fluid.visible = reveal > 0.22;
    fluid.position.set(-spread * 0.14, -spread * 0.26, -spread * 0.12);
    aqueous.opacity = reveal * (0.13 - 0.055 * spread);
    bays.visible = cell.visible = reveal > 0.01;
    lid.position.set(-1.35 * lift, 1.72 * lift, -0.74 * lift);
    cell.position.set(0.24 + 0.57 * lift, 2.1 * lift, 0.38 * lift);
    cell.rotation.y = spread * 1.1;
    sleeves.position.set(0, -0.1 * spread, 0.02 * spread);
    spines.position.set(0, 1.18 * spread, 0);
    active.position.set(0, 0.53 * spread, 0);
    separator.position.set(-0.86 * spread, 0.04 * spread, -0.05 * spread);
    negative.position.set(0.92 * spread, -0.07 * spread, 0.04 * spread);
    collector.position.set(0, 0.96 * spread, -0.34 * spread);
  }
  setPose(0, 0, 0);
  return {
    model,
    parts,
    cell,
    setPose,
    inspectPart(id: PartId | null) {
      for (const [key, object] of Object.entries(parts))
        object.visible = !id || key === id;
      bays.visible = !id;
      if (id === "case") {
        polymer.opacity = 0.87;
        decal.opacity = 0.92;
      } else if (id) {
        polymer.opacity = 0.04;
        decal.opacity = 0;
      } else setPose(1, 1, 1);
      if (id === "fluid") aqueous.opacity = 0.42;
    },
    framePart(id: PartId, target: T.Vector3) {
      model.updateWorldMatrix(true, true);
      rigBounds.setFromObject(parts[id], true);
      rigBounds.getCenter(target);
      return clamp(rigBounds.getSize(scratch).length() * 0.5, 0.2, 1.1);
    },
  };
}
