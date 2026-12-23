import * as THREE from "three";
import { find } from "./gpu";
import type { Target } from "./response";
import type { Residence } from "./residence";
import type { Companion, Tubular } from "./hardware";
import { downlights, isDownlight } from "../fixtures";

type Region = {
  id: Target;
  root: THREE.Object3D;
  meshes: THREE.Mesh[];
  center: THREE.Vector3;
  proxy?: THREE.Box3;
  reach: number;
};

// Cache mesh lists and local anchors for each live asset. They follow the
// hinge, fan, raised cover, orbit, model swaps and separation automatically.
function region(id: Target, root: THREE.Object3D, reach = 0, proxy?: THREE.Box3): Region {
  const meshes: THREE.Mesh[] = [];
  const box = new THREE.Box3(),
    tmp = new THREE.Box3();
  root.updateWorldMatrix(true, true);
  root.traverse((m) => {
    if (!(m instanceof THREE.Mesh) || m.userData.stencil) return;
    const src = m instanceof THREE.InstancedMesh ? m : m.geometry;
    if (!src.boundingBox) src.computeBoundingBox();
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    box.union(tmp.copy(src.boundingBox!).applyMatrix4(m.matrixWorld));
    meshes.push(m);
  });
  const center = root.worldToLocal(box.getCenter(new THREE.Vector3()));
  if (proxy) proxy.getCenter(center);
  return { id, root, meshes, center, reach, proxy };
}
function houseRegions(h: Residence) {
  // The router body and lamp stem belong to the baked lounge atlas, while
  // their indicator and diffuser are separate. Use the real object envelopes.
  const router = new THREE.Box3(
    new THREE.Vector3(-0.333, -0.039, -0.132),
    new THREE.Vector3(0.006, 0.038, 0.132),
  );
  const network = find(h.group, "Router");
  const antennas = [-0.08, 0.08].map((z): Region => {
    const center = new THREE.Vector3(-0.301, 0.15, z);
    return {
      id: "wifi-router",
      root: network,
      meshes: [],
      center,
      reach: 0,
      proxy: new THREE.Box3().setFromCenterAndSize(center, new THREE.Vector3(0.063, 0.277, 0.021)),
    };
  });
  const lamp = new THREE.Box3(
    new THREE.Vector3(-0.036, -1.58, -0.036),
    new THREE.Vector3(0.036, -0.19, 0.036),
  );
  const shade = region("led-bulb-9w", find(h.group, "Lamp"), 16);
  shade.proxy = lamp;
  const fan = region("ceiling-fan", find(h.group, "CeilingFan"), 18);
  fan.center.setScalar(0);
  const door = region("door", h.door);
  const trim = new THREE.Vector3(0.142, 0.035, 0.142);
  const lamps = downlights.map(({ id, x, y, z }): Region => {
    const center = h.group.worldToLocal(new THREE.Vector3(x, y, z));
    return {
      id,
      root: h.group,
      center,
      meshes: [],
      reach: 18,
      proxy: new THREE.Box3().setFromCenterAndSize(center, trim),
    };
  });
  return {
    door: [door],
    room: [
      fan,
      shade,
      region("smart-tv", find(h.group, "Television")),
      region("wifi-router", network, 22, router),
      ...antennas,
      region("laptop", find(h.group, "Laptop"), 20),
      ...lamps,
    ],
    // The LCD borders the key on small screens. Its surface is inert even
    // where it falls inside the extra reach allowed for the switch.
    key: [region("inverter", h.key, 24), region(null, find(h.group, "Backup_display"))],
  };
}
function packRegions(model: Tubular) {
  const body = region("battery", model.group);
  body.center.set(0, model.h * 0.44, 0.094);
  const layers = model.parts.map((part, i) => region(i, part, 14));
  // Pin the collector's accessible centre to its middle link. The overall
  // bounding box centre is in the air between the two tall terminals.
  const bars = layers[5];
  const link = find(bars.root, "Intercell_links");
  new THREE.Box3().setFromObject(link).getCenter(bars.center);
  bars.root.worldToLocal(bars.center);
  return { body: [body], layers };
}

const empty: Region[] = [];
export function picker(camera: THREE.PerspectiveCamera) {
  const ndc = new THREE.Vector2(),
    projected = new THREE.Vector3();
  const caster = new THREE.Raycaster();
  const inv = new THREE.Matrix4(),
    instance = new THREE.Matrix4(),
    frame = new THREE.Matrix4();
  const local = new THREE.Ray(),
    triRay = new THREE.Ray();
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    point = new THREE.Vector3();
  let distance = Infinity,
    selected: Target = null,
    blade = false;
  let house: Residence | undefined, home: ReturnType<typeof houseRegions> | undefined;
  let pack: Tubular | undefined, assembly: ReturnType<typeof packRegions> | undefined;
  let smf: Companion | undefined, lithium: Companion | undefined;
  let eye: Region[] = empty,
    bus: Region[] = empty,
    board: Region[] = empty;
  let primary = empty,
    secondary = empty,
    occluders = empty;
  let autoCase: Region[] = empty,
    smartCase: Region[] = empty;
  let width = 1,
    height = 1;
  function update(
    act: number,
    era: number,
    p: number,
    bayView: boolean,
    boardView: boolean,
    comparing: boolean,
    h?: Residence,
    battery?: Tubular,
    auto?: Companion,
    smart?: Companion,
  ) {
    if (h !== house) {
      house = h;
      home = h ? houseRegions(h) : undefined;
    }
    if (battery !== pack) {
      pack = battery;
      assembly = pack ? packRegions(pack) : undefined;
    }
    if (!auto && smf) {
      smf = undefined;
      eye = autoCase = empty;
    }
    if (!smart && lithium) {
      lithium = undefined;
      bus = board = smartCase = empty;
    }
    if (auto && auto !== smf) {
      smf = auto;
      eye = [region("lens", find(auto.group, "Optical_glass"), 22)];
      const shell = region(null, auto.group);
      shell.meshes = shell.meshes.filter((m) =>
        /^(Moulding|Double_cover_moulding|Labyrinth_cover)$/.test(m.name),
      );
      autoCase = [shell];
    }
    if (smart && smart !== lithium) {
      lithium = smart;
      bus = [1, 2, 3].map((i) => region("bus", find(smart.group, "Busbar_" + i), 18));
      board = [region("bus", find(smart.group, "Smart_BMS"), 18)];
      const shell = region(null, smart.group);
      shell.meshes = shell.meshes.filter((m) =>
        /^(Insulated_base|Rigid_endplates|Insulated_cell_cases|Aluminum_cells)$/.test(m.name),
      );
      smartCase = [shell];
    }
    primary = secondary = occluders = empty;
    if (act === 0 && home && p < 0.103) primary = home.door;
    if (act === 1 && home) primary = bayView ? home.key : home.room;
    if (act === 2 && home) {
      // Other appliances remain directly pickable while the camera leaves
      // the close-up. The view can still include the fan at the ceiling.
      if (p < 0.357) primary = home.room;
      if (p >= 0.357) primary = home.key;
      if (p >= 0.357 && p <= 0.37) secondary = home.room;
      if (p > 0.37 && assembly) secondary = assembly.body;
    }
    if (act === 3 && assembly) {
      // The room is still in frame for the first part of the studio dissolve.
      if (home && h?.group.visible) {
        primary = home.key;
        secondary = assembly.body;
      } else primary = assembly.body;
    }
    if (act === 4 && assembly) primary = assembly.layers;
    if (act === 5 && !comparing) {
      if (era === 2) {
        primary = eye;
        occluders = autoCase;
      }
      if (era === 3) {
        primary = boardView ? board : bus;
        occluders = smartCase;
      }
    }
  }

  // Raycaster supplies the camera ray. Use the index and position attributes
  // directly after broad-phase rejection so hovering dense instanced arrays
  // doesn't allocate one Intersection, UV and face object per triangle hit.
  function hit(id: Target, matrix: THREE.Matrix4, m?: THREE.Mesh) {
    point.applyMatrix4(matrix);
    const planes = m && !Array.isArray(m.material) ? m.material.clippingPlanes : null;
    if (planes?.length && planes[0].distanceToPoint(point) < 0) return;
    const d = point.distanceToSquared(caster.ray.origin);
    // The fan sweeps past two downlights. A ray through the actual trim
    // should keep picking that fitting as a thin blade passes in front.
    // The solid fan hub and the extra touch radius never get this override.
    const rotor = id === "ceiling-fan" && m?.name === "Three_walnut_blades";
    if (rotor && isDownlight(selected)) return;
    if (d < distance || (blade && isDownlight(id))) {
      distance = d;
      selected = id;
      blade = rotor;
    }
  }
  function triangles(m: THREE.Mesh, id: Target, ray: THREE.Ray, world: THREE.Matrix4) {
    const g = m.geometry,
      index = g.index,
      pos = g.attributes.position;
    const count = index ? index.count : pos.count;
    for (let j = 0; j < count; j += 3) {
      a.fromBufferAttribute(pos, index ? index.getX(j) : j);
      b.fromBufferAttribute(pos, index ? index.getX(j + 1) : j + 1);
      c.fromBufferAttribute(pos, index ? index.getX(j + 2) : j + 2);
      if (ray.intersectTriangle(a, b, c, false, point)) hit(id, world, m);
    }
  }
  function check(list: Region[]) {
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (!r.root.visible || (typeof r.id === "number" && (pack?.effects[r.id].strength.x ?? 0) < 0.32))
        continue;
      if (r.proxy) {
        local.copy(caster.ray).applyMatrix4(inv.copy(r.root.matrixWorld).invert());
        if (local.intersectBox(r.proxy, point)) hit(r.id, r.root.matrixWorld);
      }
      for (let k = 0; k < r.meshes.length; k++) {
        const m = r.meshes[k];
        if (!m.visible || !m.parent?.visible || (!Array.isArray(m.material) && !m.material.visible)) continue;
        local.copy(caster.ray).applyMatrix4(inv.copy(m.matrixWorld).invert());
        if (m instanceof THREE.InstancedMesh) {
          if (!local.intersectsBox(m.boundingBox!)) continue;
          for (let n = 0; n < m.count; n++) {
            m.getMatrixAt(n, instance);
            triRay.copy(local).applyMatrix4(inv.copy(instance).invert());
            if (triRay.intersectsBox(m.geometry.boundingBox!))
              triangles(m, r.id, triRay, frame.multiplyMatrices(m.matrixWorld, instance));
          }
        } else if (local.intersectsBox(m.geometry.boundingBox!)) triangles(m, r.id, local, m.matrixWorld);
      }
    }
  }
  function project(r: Region) {
    projected.copy(r.center).applyMatrix4(r.root.matrixWorld).project(camera);
    projected.x = (projected.x + 1) * 0.5 * width;
    projected.y = (1 - projected.y) * 0.5 * height;
    return (
      projected.z > 0 &&
      projected.z < 1 &&
      projected.x >= 0 &&
      projected.x < width &&
      projected.y >= 0 &&
      projected.y < height
    );
  }
  function pick(x: number, y: number, touch = false): Target {
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    caster.setFromCamera(ndc, camera);
    selected = null;
    blade = false;
    distance = Infinity;
    check(primary);
    check(secondary);
    if (distance < Infinity) {
      // The samples can be turned upside down. Do not operate the lens
      // or the controller by clicking through the back of a solid case.
      if (occluders.length) check(occluders);
      return selected;
    }
    // Give the small physical keys a thumb-sized target. Never substitute
    // an unrelated action (e.g. enter the battery when the wall was hit).
    let nearest = Infinity,
      closest: Region | undefined;
    for (let i = 0; i < primary.length; i++) {
      const r = primary[i];
      if (!r.reach || !r.root.visible || !project(r)) continue;
      if (typeof r.id === "number" && (pack?.effects[r.id].strength.x ?? 0) < 0.32) continue;
      // Keep the small switch usable as the camera settles under a pointer.
      const radius =
        touch || r.id === "inverter"
          ? r.reach
          : r.id === "lens"
            ? 9
            : r.id === "bus"
              ? 6
              : r.id === "wifi-router"
                ? 10
                : r.id === "laptop" || r.id === "ceiling-fan" || r.id === "led-bulb-9w" || isDownlight(r.id)
                  ? 7
                  : r.id === 5
                    ? 4
                    : 0;
      const d = (projected.x - x) ** 2 + (projected.y - y) ** 2;
      if (d < radius * radius && d < nearest) {
        nearest = d;
        selected = r.id;
        closest = r;
      }
    }
    if (closest && occluders.length) {
      // For a near miss, check the sight line to the physical feature,
      // independent of which shell pixel was within thumb reach.
      point.copy(closest.center).applyMatrix4(closest.root.matrixWorld);
      distance = point.distanceToSquared(caster.ray.origin);
      caster.ray.direction.subVectors(point, caster.ray.origin).normalize();
      check(occluders);
    }
    return selected;
  }
  // Available only via the existing opt-in audit snapshot. These are
  // projected centres, never an action dispatcher or an injected click.
  function targets(left: number, top: number) {
    const positions: Record<string, { x: number; y: number }> = {};
    for (const r of [...primary, ...secondary]) {
      if (r.id === null || !r.root.visible || !project(r)) continue;
      const id = typeof r.id === "number" ? "part" + (1 + r.id) : r.id;
      if (!positions[id]) positions[id] = { x: left + projected.x, y: top + projected.y };
    }
    return positions;
  }
  return {
    update,
    pick,
    targets,
    size(w: number, h: number) {
      width = w;
      height = h;
    },
  };
}
