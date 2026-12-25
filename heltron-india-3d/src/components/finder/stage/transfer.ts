import * as THREE from "three";
import { changeovers, comparisonHalf as half } from "../journey";
import type { Companion, Tubular } from "./hardware";
import { response, type Response } from "./response";
import { finishHardware } from "./finishes";

// The samples share a bench, a camera and a physical metre. A fine inspection
// line compares their actual outlines. No screen captures, extra render
// targets or secondary camera. Program uniforms belong to individual GLBs.
export function inspectionLine(group: THREE.Group, effects?: Response[], feature?: Response) {
  const plane = new THREE.Vector4(0, 0, 100, 1);
  const clip = { value: plane };
  // The companion models can use the same linked programs as the main
  // battery. A static surface stays fully visible with zero hover strength.
  const fixed = response();
  const materials = new Set<THREE.MeshStandardMaterial>();
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || !(mesh.material instanceof THREE.MeshStandardMaterial)) return;
    if (materials.has(mesh.material)) return;
    materials.add(mesh.material);
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.comparisonPlane = clip;
      shader.fragmentShader =
        "uniform vec4 comparisonPlane;\n" +
        shader.fragmentShader
          .replace(
            "#include <clipping_planes_fragment>",
            `
          #include <clipping_planes_fragment>
          float edgeDistance = dot(comparisonPlane.xy,gl_FragCoord.xy)+comparisonPlane.z;
          if(edgeDistance<0.) discard;
         `,
          )
          .replace(
            "#include <dithering_fragment>",
            `
          #include <dithering_fragment>
          float distancePx=edgeDistance/comparisonPlane.w;
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.67,.94,1.0),
           .8*(1.-smoothstep(.3,1.3,distancePx))+.2*(1.-smoothstep(0.,6.,distancePx)));
         `,
          );
    };
    finishHardware(mesh.material);
    const subject = /^(Optical_glass|Lens_bezel|Optical_reading|Busbar_[123]|Balance_tracks|Shunts)$/.test(mesh.name);
    const highlight = effects?.[mesh.userData.index] ?? (subject && feature ? feature : fixed);
    highlight.bind(mesh.material);
  });
  return plane;
}
type Bounds = { center: THREE.Vector3; radius: number };
const smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;
// Centers correspond to the printed ticks on the physical timeline, followed
// by a final comparison between the concept and this home's actual battery.
export { changeovers };
const approach = 0.01;
function rest(plane: THREE.Vector4) {
  plane.set(0, 0, 100, 1);
}
export function comparisonRail() {
  // The boundary is always vertical on the packs. A horizontal slice would
  // suggest that the top of one model attaches to the bottom of another.
  const axis = new THREE.Vector3();
  const divider = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: { axis: { value: axis } },
      vertexShader: `
      uniform vec3 axis;
      varying vec2 local;
      void main(){
        local=position.xy;
        gl_Position=vec4(axis.x+position.x*axis.y,position.y*.86,0.,1.);
      }`,
      fragmentShader: `
      uniform vec3 axis;
      varying vec2 local;
      void main(){
        float d=abs(local.x)*11.;
        float core=1.-smoothstep(.2,1.05,d);
        float fade=1.-smoothstep(.48,1.,abs(local.y));
        gl_FragColor=vec4(mix(vec3(.1,.66,.88),vec3(.92,.99,1.),core),
                         (.22*exp(-.38*d)+.72*core)*fade*axis.z);
      }`,
    }),
  );
  divider.name = "Gauge";
  divider.renderOrder = 20;
  divider.frustumCulled = false;
  divider.visible = false;
  const bounds: Bounds = { center: new THREE.Vector3(), radius: 0 };
  const common = new THREE.Vector3();
  let pivot = 0;
  let distance = 0;
  let crossing = false;
  const motion = {
    divider,
    dispose() {
      divider.geometry.dispose();
      divider.material.dispose();
    },
    get preparingPack() {
      return pivot !== 1 && Math.abs(distance) < approach;
    },
    first: 0,
    second: 0,
    third: 0,
    get comparing() {
      return crossing;
    },
    get automotive() {
      return motion.first > 0 && motion.second < 1;
    },
    get lithium() {
      return motion.second > 0 && motion.third < 1;
    },
    get tubular() {
      return motion.first < 1 || motion.third > 0;
    },
    update(p: number, reduce: boolean) {
      motion.first = reduce
        ? +(p >= changeovers[0])
        : smooth(p, changeovers[0] - half, changeovers[0] + half);
      motion.second = reduce
        ? +(p >= changeovers[1])
        : smooth(p, changeovers[1] - half, changeovers[1] + half);
      motion.third = reduce
        ? +(p >= changeovers[2])
        : smooth(p, changeovers[2] - half, changeovers[2] + half);
      pivot = p < 0.833 ? 0 : p < 0.873 ? 1 : 2;
      distance = reduce ? 1 : p - changeovers[pivot];
      // Test exactly the same endpoints used by smoothstep and compositionAt.
      // Subtracting a decimal pivot first can leave the line on a complete pack.
      crossing = !reduce && p > changeovers[pivot] - half && p < changeovers[pivot] + half;
    },
    frame(
      primary: Bounds | undefined,
      pack: Tubular | undefined,
      auto: Companion | undefined,
      smart: Companion | undefined,
      width: number,
      dpr: number,
    ) {
      divider.visible = false;
      if (pack) rest(pack.line);
      if (auto) rest(auto.line);
      if (smart) rest(smart.line);
      if (Math.abs(distance) >= approach) return primary;
      const from = pivot === 0 ? pack : pivot === 1 ? auto : smart;
      const to = pivot === 0 ? auto : pivot === 1 ? smart : pack;
      if (!from || !to) return primary;
      if (crossing) {
        const t = pivot === 0 ? motion.first : pivot === 1 ? motion.second : motion.third;
        const x = (1 - t) * width * dpr;
        from.line.set(-1, 0, x, dpr);
        to.line.set(1, 0, -x, dpr);
        divider.visible = true;
        axis.set(1 - 2 * t, 22 / width, smooth(Math.min(t, 1 - t), 0.1, 0.35));
      }
      // Smallest enclosing sphere of both assemblies. Move into it before
      // revealing the second shell, then approach the new sample.
      const a = from.bounds,
        b = to.bounds;
      const delta = a.center.distanceTo(b.center);
      const combined = Math.max(a.radius, b.radius, (delta + a.radius + b.radius) * 0.5);
      common.copy(a.center).lerp(b.center, delta > 1e-8 ? Math.min(1, (combined - a.radius) / delta) : 0);
      const view = distance < 0 ? a : b;
      const blend = 1 - smooth(Math.abs(distance), half, approach);
      bounds.center.copy(view.center).lerp(common, blend);
      bounds.radius = mix(view.radius, combined, blend);
      return bounds;
    },
  };
  return motion;
}
