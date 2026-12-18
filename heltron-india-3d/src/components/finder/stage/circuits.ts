import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { downlights, type CeilingLed } from "../fixtures";
import type { ApplianceId } from "../sizing";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Metres in the exported lounge. These points belong to the physical
// appliance leads, the active tracer and the camera's points of interest.
export const junction = {
  laptop: v(-0.273, 0.509, 0.719),
  tableEdge: v(-0.767, 0.508, 0.826),
  floor: v(-0.942, 0.101, 0.815),
  rug: v(-1.958, 0.101, -0.321),
  socket: v(-3.26, 0.315, -1.018),
  lampSocket: v(-3.26, 0.315, -1.115),
  router: v(-2.967, 0.653, -0.524),
  tv: v(-3.262, 1.845, -0.426),
  lamp: v(-2.416, 1.488, -1.467),
  foot: v(-2.416, 0.157, -1.467),
  fan: v(-0.08, 2.604, -0.27),
  left: v(-3.318, 2.924, -0.72),
  branch: v(-0.08, 2.924, -0.72),
  right: v(3.325, 2.924, -0.72),
  inverter: v(3.325, 1.355, -0.72),
};
const j = junction;
const feeders: Record<ApplianceId, THREE.Vector3[]> = {
  "ceiling-fan": [j.fan, v(-0.08, 2.924, -0.27), j.branch],
  "led-bulb-9w": [
    j.lamp,
    j.foot,
    v(-2.416, 0.144, -1.254),
    v(-2.421, 0.056, -1.18),
    v(-2.567, 0.056, -1.09),
    v(-2.98, 0.056, -1.128),
    v(-3.214, 0.056, -1.115),
    j.lampSocket,
  ],
  "smart-tv": [j.tv, v(-3.318, 1.845, -0.478), v(-3.318, 1.845, -0.72)],
  // Exit beside the antennas, *above* the 610 mm console top and outside
  // the TV's -0.435 m edge. A vertical run at z=-0.4 is behind the display.
  "wifi-router": [
    j.router,
    v(-2.968, 0.65, -0.592),
    v(-3.064, 0.628, -0.651),
    v(-3.288, 0.628, -0.651),
    v(-3.318, 0.721, -0.651),
    v(-3.318, 0.786, -0.72),
  ],
  // Take the charger out of the left socket, past the books, over the
  // rounded lip (497.5 mm), then across the 80.5 mm rug beside the cabinet.
  laptop: [
    j.laptop,
    v(-0.315, 0.509, 0.725),
    v(-0.407, 0.509, 0.792),
    j.tableEdge,
    v(-0.842, 0.488, 0.849),
    v(-0.884, 0.199, 0.828),
    j.floor,
    v(-1.237, 0.101, 0.591),
    j.rug,
    v(-2.035, 0.059, -0.414),
    v(-2.375, 0.059, -0.781),
    v(-2.652, 0.059, -0.942),
    v(-3.186, 0.059, -1.018),
    j.socket,
  ],
};
const riser = [v(-3.318, 0.371, -1.064), v(-3.318, 1.845, -1.064), v(-3.318, 1.845, -0.72)];
const supply = [j.right, j.inverter, v(3.218, 1.31, -0.72), v(3.217, 1.194, -0.72)];

function rounded(points: THREE.Vector3[]) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let start = points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const c = points[i],
      before = c.distanceTo(points[i - 1]),
      after = c.distanceTo(points[i + 1]);
    const radius = Math.min(0.054, before * 0.35, after * 0.35);
    const a = c.clone().lerp(points[i - 1], radius / before);
    const b = c.clone().lerp(points[i + 1], radius / after);
    path.add(new THREE.LineCurve3(start, a));
    path.add(new THREE.QuadraticBezierCurve3(a, c, b));
    start = b;
  }
  path.add(new THREE.LineCurve3(start, points[points.length - 1]));
  return path;
}

type Circuit = ApplianceId | CeilingLed;

// Keep one centre, two basis vectors and a radius per cable ring. Retaining
// seventeen full TubeGeometries also keeps all their duplicate indices,
// frame vectors and the many cached CurvePath length tables alive.
const sides = 10;
const pitch = sides + 1;
function ringTable(id: Circuit, points: THREE.Vector3[]) {
  const path = rounded([...points, ...supply]);
  const length = path.getLength();
  const segments = Math.ceil(length * 32);
  const axes = path.computeFrenetFrames(segments, false);
  const samples = new Float32Array((segments + 1) * 10);
  const point = new THREE.Vector3();
  const box = new THREE.Box3();
  for (let i = 0; i <= segments; i++) {
    const offset = i * 10;
    const metres = (i / segments) * length;
    path.getPointAt(i / segments, point);
    box.expandByPoint(point);
    point.toArray(samples, offset);
    axes.normals[i].toArray(samples, offset + 3);
    axes.binormals[i].toArray(samples, offset + 6);
    // Wrap the fan's 28 mm downrod and narrow the near-field charger lead.
    samples[offset + 9] =
      0.018 +
      (id === "ceiling-fan"
        ? 0.015 * (1 - THREE.MathUtils.smoothstep(metres, 0.34, 0.46))
        : id === "laptop" || id === "wifi-router"
          ? -0.009 * (1 - THREE.MathUtils.smoothstep(metres, 0.12, 0.92))
          : 0);
  }
  box.expandByScalar(0.034);
  return { samples, segments, length, box, sphere: box.getBoundingSphere(new THREE.Sphere()) };
}

// Only the active circuit needs expanded vertices. Both glow passes share
// its typed arrays and index buffer. Changing circuit never allocates a mesh.
function sharedTrace(routes: Map<Circuit, ReturnType<typeof ringTable>>) {
  let longest = 0;
  for (const route of routes.values()) longest = Math.max(longest, route.segments);
  const line = new THREE.BufferGeometry();
  const indices = new Uint16Array(longest * sides * 6);
  let at = 0;
  for (let i = 0; i < longest; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * pitch + j,
        b = a + pitch;
      indices[at++] = a;
      indices[at++] = b;
      indices[at++] = a + 1;
      indices[at++] = b;
      indices[at++] = b + 1;
      indices[at++] = a + 1;
    }
  }
  line.setIndex(new THREE.BufferAttribute(indices, 1));
  const attribute = (size: number) =>
    new THREE.BufferAttribute(new Float32Array((longest + 1) * pitch * size), size).setUsage(
      THREE.DynamicDrawUsage,
    );
  const position = attribute(3),
    normal = attribute(3),
    uv = attribute(2);
  line.setAttribute("position", position);
  line.setAttribute("normal", normal);
  line.setAttribute("uv", uv);
  const x = new Float32Array(pitch),
    y = new Float32Array(pitch);
  for (let i = 0; i < pitch; i++) {
    const t = (i / sides) * Math.PI * 2;
    x[i] = -Math.cos(t);
    y[i] = Math.sin(t);
  }
  let active: Circuit | undefined;
  function select(id: Circuit) {
    if (id === active) return false;
    const { samples, segments, length, box, sphere } = routes.get(id)!;
    for (let i = 0; i <= segments; i++) {
      const s = i * 10,
        radius = samples[s + 9],
        metres = (i / segments) * length;
      for (let j = 0; j < pitch; j++) {
        const v = i * pitch + j;
        const nx = x[j] * samples[s + 3] + y[j] * samples[s + 6];
        const ny = x[j] * samples[s + 4] + y[j] * samples[s + 7];
        const nz = x[j] * samples[s + 5] + y[j] * samples[s + 8];
        normal.setXYZ(v, nx, ny, nz);
        position.setXYZ(
          v,
          samples[s] + radius * nx,
          samples[s + 1] + radius * ny,
          samples[s + 2] + radius * nz,
        );
        // Metres keep pulses in phase with spill on the soffit. The second
        // coordinate masks the preview independently of full circuit length.
        uv.setXY(v, (metres - length) * 0.66 + 5.52, metres);
      }
    }
    position.needsUpdate = normal.needsUpdate = uv.needsUpdate = true;
    line.setDrawRange(0, segments * sides * 6);
    line.boundingBox = box;
    line.boundingSphere = sphere;
    active = id;
    return true;
  }
  select("ceiling-fan");
  return { line, select };
}

export function circuitGeometry() {
  const leads: THREE.BufferGeometry[] = [];
  const routes = new Map<Circuit, ReturnType<typeof ringTable>>();
  for (const id of Object.keys(feeders) as ApplianceId[]) {
    const points = feeders[id].slice();
    if (id === "laptop" || id === "led-bulb-9w") points.push(...riser);
    if (id === "wifi-router") points.push(riser[2]);
    if (id !== "ceiling-fan") {
      // The brass runs are already in the GLB. Only draw the short cords
      // once, with a shared graphite jacket visible even on mains power.
      const wire = rounded(
        id === "laptop" ? feeders[id] : id === "led-bulb-9w" ? feeders[id].slice(1) : points,
      );
      leads.push(new THREE.TubeGeometry(wire, Math.ceil(wire.getLength() * 40), 0.006, 7));
      points.push(j.left);
    }
    routes.set(id, ringTable(id, points));
  }
  for (const { id, x, z } of downlights) {
    routes.set(id, ringTable(id, [v(x, 2.924, z), v(x, 2.924, -0.72)]));
  }
  const copperEnd = leads.reduce((sum, geometry) => sum + geometry.getAttribute("position").count, 0);
  // Socket plugs, strain reliefs and the two charger connectors share the
  // cable draw. The second material includes all twelve spun ceiling trims.
  for (const socket of [j.lampSocket, j.socket]) {
    leads.push(new THREE.BoxGeometry(0.054, 0.057, 0.044).translate(-3.303, socket.y, socket.z));
    leads.push(
      new THREE.CylinderGeometry(0.013, 0.009, 0.029, 12)
        .rotateZ(Math.PI / 2)
        .translate(-3.269, socket.y, socket.z),
    );
  }
  leads.push(new THREE.BoxGeometry(0.031, 0.014, 0.021).translate(-0.289, 0.508, 0.72));
  leads.push(
    new THREE.CylinderGeometry(0.01, 0.013, 0.037, 12)
      .rotateX(Math.PI / 2)
      .translate(j.router.x, j.router.y, -0.544),
  );
  const fittings: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(0.018, 0.147, 0.214).translate(-3.334, 0.317, -1.066),
  ];
  const profile = [
    [0.035, 0.004],
    [0.037, -0.003],
    [0.045, -0.009],
    [0.053, -0.0095],
    [0.057, -0.005],
    [0.064, -0.005],
    [0.069, -0.002],
    [0.069, 0.01],
  ];
  const rings = profile.map(([r, y]) => new THREE.Vector2(r, y));
  for (const { x, y, z } of downlights) fittings.push(new THREE.LatheGeometry(rings, 40).translate(x, y, z));
  const trim = new THREE.Mesh(
    mergeGeometries(fittings),
    new THREE.MeshStandardMaterial({
      color: 0xcabbaa,
      metalness: 0.46,
      roughness: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  trim.name = "Light_fittings";
  const cords = new THREE.Mesh(
    mergeGeometries(leads),
    new THREE.MeshStandardMaterial({
      color: 0x242431,
      roughness: 0.76,
    }),
  );
  cords.name = "Appliance_leads";
  // Past the console, a 12 mm cord can be narrower than one display pixel.
  // Cover at least one sample between bends without changing the close-up,
  // connector shape, hit surfaces or the path of the electrical trace.
  const jacket = new Uint8Array(cords.geometry.getAttribute("position").count);
  jacket.fill(1, 0, copperEnd);
  cords.geometry.setAttribute("jacket", new THREE.BufferAttribute(jacket, 1));
  const viewport = new THREE.Vector4();
  const height = { value: 1 };
  cords.onBeforeRender = (renderer) => {
    height.value = renderer.getCurrentViewport(viewport).w;
  };
  cords.material.customProgramCacheKey = () => "jacket-coverage";
  cords.material.onBeforeCompile = (shader) => {
    shader.uniforms.viewHeight = height;
    shader.vertexShader =
      "uniform float viewHeight; attribute float jacket;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
        #include <project_vertex>
        float minRadius = 1.48 * -mvPosition.z / max(1.,viewHeight * projectionMatrix[1][1]);
        float extra = clamp(minRadius - .006, 0., .008) * jacket;
        mvPosition.xyz += normalize(normalMatrix * normal) * extra;
        gl_Position = projectionMatrix * mvPosition;
        `,
      );
  };
  for (const piece of [...leads, ...fittings]) piece.dispose();
  return { cords, trim, ...sharedTrace(routes) };
}
