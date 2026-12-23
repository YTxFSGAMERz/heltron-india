import * as THREE from "three";
import { layers, type SceneState, clamp } from "../journey";
import { find, physical, disposeTree, type Loaders } from "./gpu";
import { optics } from "./optics";
import { inspectionLine } from "./transfer";
import { bay } from "./residence";
import { response, type Target } from "./response";
import { inspection } from "./inspection";

const rise = [0, 0.36, 0.697, 1.028, 1.365, 1.444, 1.59];
const shift = [-0.19, -0.11, -0.04, 0.04, 0.1, 0.16, 0.19];

function seat(root: THREE.Group) {
  root.position.copy(bay);
  root.rotation.y = -Math.PI * 0.5;
  root.visible = false;
}
export function floorShadow() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.24),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { weight: { value: 1 }, footprint: { value: new THREE.Vector2(0.061, 0.202) } },
      vertexShader: `
      varying vec2 local;
      void main(){local=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      varying vec2 local;
      uniform float weight;
      uniform vec2 footprint;
      void main(){
        vec2 q=local-.5;
        vec2 d=max(vec2(0.),abs(q)-footprint);
        float nearField = exp(-1730.*dot(d,d));
        vec2 soft = max(vec2(0.),abs(q-vec2(.026,-.02))-footprint*.77);
        float penumbra = exp(-dot(soft*vec2(147.,96.),soft));
        float shadow = min(.98,.66*penumbra+.44*nearField);
        // Fall the strip box off across the physical studio floor. The
        // footprint sits on the same plane, so it follows an orbit exactly.
        vec2 spot=q-vec2(.055,.038);
        float wash=exp(-dot(spot*vec2(14.,11.),spot));
        wash*=1.-smoothstep(.34,.492,max(abs(q.x),abs(q.y)));
        float bounce=wash*.32*(1.-shadow);
        float opacity=shadow+bounce;
        vec3 tint=(vec3(.012,.019,.029)*shadow+vec3(.32,.385,.465)*bounce)/max(.001,opacity);
        gl_FragColor=vec4(tint,weight*opacity);
      }`,
    }),
  );
  mesh.name = "Contact";
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.copy(bay);
  mesh.position.y -= 0.001;
  return mesh;
}
// One interleaved ion population. The GPU evaluates the trajectory even on a
// high-DPR display, avoiding BufferAttribute churn and per-particle CPU work.
function ions(root: THREE.Group, h: number) {
  const count = 420;
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seed[3 * i] = ((i % 6) - 2.5) * 0.08 + Math.sin(i * 4.68) * 0.025;
    seed[3 * i + 1] = (i * 0.61803398) % 1;
    seed[3 * i + 2] = i % 2 ? 1 : -1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(seed, 3));
  const u = {
    stepPhase: { value: 0 },
    spread: { value: 0 },
    direction: { value: 1 },
    current: { value: 0 },
    h: { value: h },
    density: { value: 1 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      uniform float stepPhase,spread,direction,current,h,density;
      varying vec3 shade;
      void main(){
        float p=fract(position.y+stepPhase);
        p=direction<0.?1.-p:p;
        float pos=step(0.,position.z);
        float y0=.36*spread+.16;
        float y1=mix(.697,1.365,pos)*spread+.16;
        float x0=-.11*spread, x1=mix(-.04,.10,pos)*spread;
        float bend=sin(3.14159265*p);
        vec3 loc=vec3(position.x+mix(x0,x1,p)+.027*bend*position.z,
          mix(y0,y1,p)*(h/.412),.102+bend*.054+.013*sin(position.y*152.));
        vec4 eye=modelViewMatrix*vec4(loc,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=density*clamp((8.+current*.075)/max(.4,-eye.z),3.,9.);
        shade=mix(vec3(.14,.84,1.),vec3(1.,.62,.215),step(direction,0.))*(.38+.62*bend);
      }`,
    fragmentShader: `
      varying vec3 shade;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(shade,.84*exp(-6.*r*r)+.12*(1.-smoothstep(.48,1.,r)));
      }`,
  });
  const cloud = new THREE.Points(g, m);
  cloud.name = "Sulfate_transport";
  cloud.frustumCulled = false;
  cloud.renderOrder = 11;
  root.add(cloud);
  return (state: SceneState, spread: number, dt: number, dpr: number, lab: boolean, phase?: number) => {
    cloud.visible =
      lab && state.focus === null && spread > 0.18 && (state.cycle === "charge" || state.match.dc > 0);
    if (!cloud.visible) return;
    const current = state.match.dc;
    u.density.value = dpr;
    u.direction.value = state.cycle === "charge" ? -1 : 1;
    u.current.value = Math.min(80, current);
    u.stepPhase.value =
      phase ??
      (u.stepPhase.value + dt * (state.reduce ? 0.28 : 1) * (0.12 + 0.94 * Math.min(1, current / 55))) % 1;
    u.spread.value = spread;
  };
}
export function tubularModel(
  group: THREE.Group,
  loader: Loaders,
  invalidate: () => void,
  error: (e: unknown) => void,
) {
  seat(group);
  const parts = layers.map(([id]) => find(group, id));
  const h = Number(parts[0].userData.heightMm) * 0.001;
  const decal = physical(group, "Front_Decal").material;
  const stock = decal.map!;
  stock.anisotropy = 4;
  decal.roughness = 0.44;
  // Occlusion is strongest inside the lip. Limit it on open polymer so
  // the white casing still carries a soft studio reflection at glancing angles.
  const vessel = physical(group, "Moulded_vessel");
  const shell = vessel.material;
  shell.aoMapIntensity = 0.73;
  shell.color.multiplyScalar(0.83);
  physical(group, "Envelope_walls").material.color.multiplyScalar(0.76);
  physical(group, "Woven_gauntlets").material.color.multiplyScalar(0.85);
  group.updateMatrixWorld(true);
  // Measure the closed polymer body before the stencil proxies are attached.
  // The rotation onto the bench puts product depth on X and length on Z.
  const body = new THREE.Box3().setFromObject(vessel);
  const halfDepth = (body.max.x - body.min.x) * 0.5;
  const halfWidth = (body.max.z - body.min.z) * 0.5;
  const effects = parts.map(() => response());
  const inspectionRig = inspection(parts, effects);
  const opticsControl = optics(group, parts, h, halfDepth);
  const flow = ions(group, h);
  const transport = new THREE.Box3();
  let alive = true;
  // Do not switch textures during adaptive-resolution changes.
  let edition = "catalog",
    revision = 0;
  const bounds = inspectionRig.full;
  const center = bounds.center;
  function changeEdition(value: string) {
    if (value === edition) return;
    edition = value;
    const id = ++revision;
    if (decal.map !== stock) decal.map?.dispose();
    decal.map = stock;
    if (value === "catalog") return;
    loader
      .image("/models/labels/" + value + ".webp")
      .then((texture) => {
        if (!alive || revision !== id) {
          texture.dispose();
          return;
        }
        texture.offset.copy(stock.offset);
        texture.repeat.copy(stock.repeat);
        texture.wrapS = stock.wrapS;
        texture.wrapT = stock.wrapT;
        // Keep the CPU bitmap for a later return to the catalog. Only one
        // 2048 × 1024 label needs a GPU allocation at a time.
        stock.dispose();
        decal.map = texture;
        invalidate();
      })
      .catch((cause) => {
        // A missing optional high-resolution map leaves the embedded
        // label intact. A requested study must never silently change SKU.
        if (alive && revision === id && value !== group.name) error(cause);
      });
  }
  function pose(
    state: SceneState,
    spread: number,
    cut: number,
    chapter: number,
    dt: number,
    dpr: number,
    mode: SceneState["optical"] = "Studio",
    hover: Target = null,
    seconds = 0,
    loop = false,
  ) {
    const lab = chapter === 4;
    const scale = h / 0.412;
    // Enclose the swept ion paths in world space, including the lateral
    // bends between electrodes. A different SKU changes their travel height.
    if (lab) {
      transport.min.set(bay.x - 0.175, bay.y + (0.36 * spread + 0.16) * scale, bay.z - 0.253 - 0.11 * spread);
      transport.max.set(bay.x - 0.082, bay.y + (1.365 * spread + 0.16) * scale, bay.z + 0.253 + 0.1 * spread);
    }
    for (let i = 0; i < parts.length; i++)
      parts[i].position.set(shift[i] * spread, rise[i] * scale * spread, 0);
    opticsControl.mode(mode, cut, seconds);
    // The compact WebP is always available. Upgrade the decal only on
    // inspection and only on devices with room for the extra pixels.
    const inspecting = chapter === 3 || lab;
    // The compact label already exceeds the whole canvas on a phone.
    // Use the stable screen size, never an adaptive DPR change during a drag.
    const highDensity =
      window.innerWidth >= 1700 || (window.innerWidth >= 960 && window.devicePixelRatio > 1.25);
    changeEdition(
      !inspecting
        ? "catalog"
        : state.edition !== "catalog"
          ? state.edition
          : state.quality === "auto" && highDensity
            ? group.name
            : "catalog",
    );
    const halfY = (h + rise[6] * scale * spread) * 0.5;
    center.copy(bay);
    center.y += halfY;
    bounds.radius = Math.sqrt((0.2525 + 0.19 * spread) ** 2 + halfY * halfY + 0.095 ** 2);
    const frame = inspectionRig.pose(state, lab, hover, dt, spread, mode !== "Studio");
    flow(state, spread, dt, dpr, lab && !inspectionRig.travelling, loop ? (seconds * 0.5) % 1 : undefined);
    return frame;
  }
  return {
    group,
    line: inspectionLine(group, effects),
    maps: [shell.aoMap, stock] as const,
    releaseLabel() {
      changeEdition("catalog");
    },
    prepareOptics: opticsControl.prepare,
    inspection: inspectionRig,
    transport,
    effects,
    h,
    halfDepth,
    halfWidth,
    parts,
    pose,
    bounds,
    dispose() {
      alive = false;
      if (decal.map !== stock) decal.map?.dispose();
      decal.map = stock;
      opticsControl.dispose();
      disposeTree(group);
    },
  };
}
export type Tubular = ReturnType<typeof tubularModel>;

const lensColors = [new THREE.Color(0x35ec87), new THREE.Color(0x171c21), new THREE.Color(0xe2f1fc)];
export function companion(group: THREE.Group, isAuto: boolean) {
  seat(group);
  const feature = response();
  const maps = new Set<THREE.Texture>();
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.material.map) maps.add(obj.material.map);
    if (obj.material.aoMap) maps.add(obj.material.aoMap);
  });
  const lens = isAuto ? physical(group, "Optical_reading").material : null;
  if (isAuto) {
    const bezel = physical(group, "Lens_bezel");
    bezel.material = bezel.material.clone();
  }
  const lid = isAuto ? find(group, "Double_cover") : null;
  const indicator = isAuto ? find(group, "Magic_Eye") : null;
  const eyeOrigin = indicator?.position.clone();
  const lidOrigin = lid?.position.clone();
  let separation = 0;
  const bars: THREE.MeshStandardMaterial[] = [];
  if (!isAuto)
    for (let i = 1; i <= 3; i++) {
      const bar = physical(group, "Busbar_" + i);
      // Shared copper in the GLB, independently addressable highlights on screen.
      bar.material = bar.material.clone();
      bar.material.emissive.set(0xff9542);
      bars.push(bar.material);
    }
  const shunts = !isAuto ? physical(group, "Shunts").material : null;
  const center = bay.clone();
  center.y += isAuto ? 0.106 : 0.104;
  const bounds = { center, radius: isAuto ? 0.188 : 0.222 };
  const update = (s: SceneState, seconds: number, dt: number, hover: Target) => {
    const reacting = feature.advance(hover === (isAuto ? "lens" : "bus"), dt, s.reduce);
    if (lens && indicator && eyeOrigin && lid && lidOrigin) {
      const target = s.coverOpen ? 1 : 0;
      separation =
        s.reduce || Math.abs(target - separation) < 0.0001
          ? target
          : THREE.MathUtils.damp(separation, target, 10, dt);
      const lift = separation * 0.103,
        offset = separation * 0.142;
      lid.position.copy(lidOrigin);
      indicator.position.copy(eyeOrigin);
      lid.position.y += lift;
      lid.position.z -= offset;
      indicator.position.y += lift;
      indicator.position.z -= offset;
      center.set(bay.x + offset / 2, bay.y + 0.1065 + lift / 2, bay.z);
      bounds.radius = Math.hypot(0.129, 0.1065 + lift / 2, 0.087 + offset / 2);

      lens.color.copy(lensColors[s.eye]);
      lens.emissive.copy(lensColors[s.eye]);
      lens.emissiveIntensity = s.eye === 1 ? 0.01 : 1.04;
      return reacting || separation !== target;
    }
    for (let i = 0; i < bars.length; i++) {
      const phase = seconds * 0.75 - i * 0.23;
      const pulse = clamp((phase - Math.floor(phase) - 0.5) * 2);
      bars[i].emissiveIntensity = s.balance
        ? s.reduce
          ? 0.65
          : Math.pow(Math.sin(pulse * Math.PI), 3) * 1.55 + 0.05
        : 0;
    }
    if (shunts) shunts.emissiveIntensity = s.balance ? 1.8 : 0.01;
    return reacting;
  };
  return {
    group,
    maps,
    line: inspectionLine(group, undefined, feature),
    update,
    bounds,
    indicator,
    get separation() {
      return separation;
    },
    dispose() {
      disposeTree(group);
    },
  };
}
export type Companion = ReturnType<typeof companion>;
