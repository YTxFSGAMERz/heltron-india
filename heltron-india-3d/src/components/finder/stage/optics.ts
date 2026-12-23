import * as THREE from "three";
import type { Optical } from "../journey";
import { bay } from "./residence";
import type { Physical } from "./gpu";

const vertex = `
 varying vec3 normalVS, rayVS;
 varying vec3 cellPosition;
 uniform vec3 origin;
 void main() {
   vec4 v=vec4(position,1.);
   vec3 n=normal;
   #ifdef USE_INSTANCING
     v=instanceMatrix*v;
     n=mat3(instanceMatrix)*n;
   #endif
   vec4 world=modelMatrix*v;
   cellPosition=world.xyz-origin;
   rayVS=-(viewMatrix*world).xyz;
   normalVS=normalize(normalMatrix*n);
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fresnel = `
 varying vec3 normalVS,rayVS,cellPosition;
 uniform vec3 ink;
 uniform float density,h,scan;
 void main() {
   vec3 n=normalize(normalVS);
   float edge=pow(clamp(1.-abs(dot(normalize(rayVS),n)),0.,1.),2.4);
   // Suppress fine striations once the scan pitch falls below two pixels.
   float phase=cellPosition.y*945.;
   float line=pow(.5+.5*cos(phase),10.)*(1.-smoothstep(1.2,3.12,fwidth(phase)));
   float key=.56+.44*max(dot(n,normalize(vec3(-.65,.88,.52))),0.);
   // A soft sweep travels over the physical shell and separators. Fade
   // before the top and bottom wrap so there's no flash between scans.
   float d=abs(cellPosition.y/h-scan);
   float beam=.29*exp(-27.*d)+.36*(1.-smoothstep(.002,.011+fwidth(d),d));
   gl_FragColor=vec4(ink*key+beam*vec3(.33,.65,.72),
                     density*(.018+.283*edge+.009*line+beam*.32));
   #include <colorspace_fragment>
 }`;
const heat = `
 varying vec3 normalVS,rayVS,cellPosition;
 uniform float h,pitch,phase;
 void main() {
   float u=cellPosition.z/pitch;
   float x=fract(u)-.5;
   // Use the six measured bay centres and the top of the fluid volume.
   // This is a qualitative thermal gradient, not a temperature reading.
   float y=(cellPosition.y-.024)/(h-.136);
   float depth=abs(cellPosition.x);
   vec3 n=normalize(normalVS);
   float f=clamp(1.-abs(dot(n,normalize(rayVS))),0.,1.);
   float hot=exp(-6.3*length(vec2((abs(x)-.275)*.29,y-1.035)));
   float core=exp(-.64*abs(u));
   float ends=.23*exp(-5.7*length(vec2(abs(u)-2.72,y-1.15)));
   float t=clamp(.106+.53*smoothstep(.025,1.15,y)+.38*hot+ends-.82*depth+.098*core-.10*x*x,0.,1.);
   // Broad, slow plumes within each bay. Leave the collector hot spots
   // and cold base anchored to the actual geometry.
   float plume=sin(y*8.4-phase+.94*sin(6.28*x+phase)+.62*floor(u));
   t+=.047*plume*smoothstep(.08,.6,y)*(1.-smoothstep(.78,1.,y));
   vec3 c=mix(vec3(.009,.014,.056),vec3(.028,.074,.402),smoothstep(.0,.32,t));
   c=mix(c,vec3(.015,.47,.73),smoothstep(.23,.50,t));
   c=mix(c,vec3(.85,.064,.043),smoothstep(.48,.75,t));
   c=mix(c,vec3(1.,.723,.063),smoothstep(.69,.93,t));
   c=mix(c,vec3(1.,.94,.69),smoothstep(.89,1.,t));
   // A narrow wash along each wall gives the far surface some depth.
   c*=(.91-.40*smoothstep(.34,.507,abs(x)))*(.76+.26*dot(n,normalize(vec3(.6,1.,.7))));
   c+=vec3(.052,.096,.14)*f*f;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`;
function overlay(source: string, height: number, ink: number, density: number, pitch: number) {
  const additive = density > 0;
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: source,
    transparent: additive,
    depthWrite: !additive,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      origin: { value: bay },
      h: { value: height },
      ink: { value: new THREE.Color(ink) },
      density: { value: density },
      pitch: { value: pitch },
      scan: { value: -1 },
      phase: { value: 0 },
    },
  });
}
type Surface = { mesh: Physical; base: THREE.MeshStandardMaterial; index: number };
// The grid inside the negative plate, the spine and the oxide core have
// separate cut faces. Keep their actual instanced outlines in the stencil.
const sectionColors = [
  0xebe5da, 0x28b2c4, 0x53667b, 0xf4e5bb, 0xf1d0a1, 0xb6bfc7, 0x3b495e, 0x9eabb7, 0xb26a43, 0x91a6b9,
];
function sectionOf(name: string, group: number) {
  if (name === "Cast_plate_lattice") return 7;
  if (name === "Oxide_cores") return 8;
  if (name === "HADI_spines") return 9;
  return group;
}
function bevel(material: THREE.MeshBasicMaterial, index: number, height: number, pitch: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.cutScale = { value: new THREE.Vector3(height, pitch, index) };
    shader.vertexShader =
      "varying vec2 facePoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfacePoint=position.xy;",
      );
    shader.fragmentShader =
      "uniform vec3 cutScale; varying vec2 facePoint;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float height = cutScale.x;
      float part = cutScale.z;
      float along = facePoint.y/height+.5;
      float wall = abs(fract(facePoint.x/cutScale.y)-.5);
      float lip = 1.-smoothstep(.0,.049,abs(facePoint.y-.5*height+.09));
      float falloff = .76+.31*along-.47*facePoint.x-.39*lip;
      if (part==1.) {
        float meniscus = exp(-613.*abs(facePoint.y-.5*height+.112));
        outgoingLight *= (.36+.66*along+.7*meniscus)*(1.-.55*smoothstep(.32,.485,wall));
      } else if (part>=2. && part<=5. || part>=7.) {
        outgoingLight *= 1.-.38*smoothstep(.28,.469,wall);
      }
      outgoingLight *= max(.22,falloff);
      #include <opaque_fragment>
      `,
      );
  };
}
/**
 * Winding-count stencil in the physical assembly's coordinate system.
 * Each group has its own counter and cap, so the electrolyte doesn't seal
 * negative space between two adjacent layers. Positive X is into the product.
 */
function slicer(root: THREE.Group, parts: Surface[], h: number, pitch: number) {
  // Keep one clipping program per surface. Parking its plane behind the
  // full pack lets the same program draw the uncut and sliced product.
  const cut = new THREE.Plane(new THREE.Vector3(1, 0, 0), 10);
  const planes = [cut];
  const mark = (side: THREE.Side, op: THREE.StencilOp) =>
    new THREE.MeshBasicMaterial({
      depthTest: false,
      depthWrite: false,
      colorWrite: false,
      side,
      stencilWrite: true,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilFail: op,
      stencilZFail: op,
      stencilZPass: op,
      clippingPlanes: planes,
    });
  const back = mark(THREE.BackSide, THREE.IncrementWrapStencilOp);
  const front = mark(THREE.FrontSide, THREE.DecrementWrapStencilOp);
  const caps: THREE.Mesh[] = [];
  const copies: THREE.Mesh[] = [];
  const face = new THREE.PlaneGeometry(0.53, h + 0.022);
  for (let i = 0; i < sectionColors.length; i++) {
    const cap = new THREE.Mesh(
      face,
      new THREE.MeshBasicMaterial({
        color: sectionColors[i],
        side: THREE.DoubleSide,
        stencilWrite: true,
        stencilRef: 0,
        stencilFunc: THREE.NotEqualStencilFunc,
        stencilFail: THREE.ReplaceStencilOp,
        stencilZFail: THREE.ReplaceStencilOp,
        stencilZPass: THREE.ReplaceStencilOp,
        polygonOffset: true,
        // Avoid depth fighting as nested caps fall on exactly the same
        // plane. Their offset is in depth-buffer units, never world metres.
        polygonOffsetUnits: -1 - 2 * i,
        polygonOffsetFactor: 0,
      }),
    );
    bevel(cap.material, i, h, pitch);
    cap.name = "Section_" + i;
    cap.userData.stencil = true;
    cap.position.y = h / 2;
    cap.renderOrder = -450 + i * 3 + 2;
    root.add(cap);
    caps.push(cap);
  }
  for (const { mesh, base, index } of parts) {
    if (mesh.name === "Front_Decal") continue;
    base.clippingPlanes = planes;
    for (const m of [back, front]) {
      // Inherit the original (including the Meshopt quantization transform).
      const proxy =
        mesh instanceof THREE.InstancedMesh ? mesh.clone(false) : new THREE.Mesh(mesh.geometry, m);
      proxy.name = "Winding";
      proxy.material = m;
      proxy.userData.stencil = true;
      proxy.position.setScalar(0);
      proxy.scale.setScalar(1);
      proxy.quaternion.identity();
      proxy.renderOrder = -450 + 3 * sectionOf(mesh.name, index) + (m === back ? 0 : 1);
      proxy.castShadow = proxy.receiveShadow = false;
      mesh.add(proxy);
      copies.push(proxy);
    }
  }
  function show(on: boolean) {
    if (!on) cut.constant = 10;
    for (const m of copies) m.visible = on;
    for (const m of caps) m.visible = on;
  }
  show(false);
  return {
    show,
    move(z: number) {
      cut.constant = -bay.x + z;
      for (let i = 0; i < caps.length; i++) caps[i].position.z = z;
    },
    dispose() {
      for (const m of copies) {
        m.removeFromParent();
        if (m instanceof THREE.InstancedMesh) m.dispose();
      }
      for (const m of caps) {
        m.removeFromParent();
        (m.material as THREE.Material).dispose();
      }
      face.dispose();
      back.dispose();
      front.dispose();
    },
  };
}
export function optics(root: THREE.Group, groups: THREE.Object3D[], h: number, halfDepth: number) {
  const cells = root.getObjectByName("Six_liquid_bays") as THREE.InstancedMesh;
  const matrix = new THREE.Matrix4();
  cells.getMatrixAt(0, matrix);
  const first = new THREE.Vector3().setFromMatrixPosition(matrix);
  cells.getMatrixAt(1, matrix);
  const pitch = first.distanceTo(new THREE.Vector3().setFromMatrixPosition(matrix));
  const ghost = overlay(fresnel, h, 0x67dfff, 0.88, pitch);
  const translucent = overlay(fresnel, h, 0x4098e4, 0.39, pitch);
  const thermal = overlay(heat, h, 0, 0, pitch);
  const surfaces: Surface[] = [];
  const owner = new Map<THREE.MeshStandardMaterial, number>();
  groups.forEach((o, index) =>
    o.traverse((mesh) => {
      if (mesh instanceof THREE.Mesh && mesh.material instanceof THREE.MeshStandardMaterial) {
        // A ceramic material can be present on two independently fading parts.
        if (owner.has(mesh.material) && owner.get(mesh.material) !== index)
          mesh.material = mesh.material.clone();
        owner.set(mesh.material, index);
        mesh.userData.index = index;
        surfaces.push({ mesh: mesh as Physical, base: mesh.material, index });
        mesh.castShadow = mesh.name === "Moulded_vessel" || mesh.name === "Injection_moulded_double_lid";
        mesh.receiveShadow = mesh.name === "Moulded_vessel";
      }
    }),
  );
  // Build the masks once before the first frame. These hidden children can
  // be compiled with the parent meshes while the visitor is still indoors.
  const cutter = slicer(root, surfaces, h, pitch);
  let last: Optical | undefined;
  function mode(type: Optical, section: number, seconds: number) {
    const scan = type === "X-ray" ? 1.15 - (seconds % 4) * 0.325 : -1;
    ghost.uniforms.scan.value = translucent.uniforms.scan.value = scan;
    thermal.uniforms.phase.value = (seconds * Math.PI) / 2;
    const cutting = type === "Cutaway";
    if (cutting) cutter.move((1 - section * 2) * halfDepth);
    if (last === type) return;
    if (cutting !== (last === "Cutaway")) cutter.show(cutting);
    last = type;
    for (let i = 0; i < surfaces.length; i++) {
      const { mesh, index, base } = surfaces[i];
      const plastic = index === 0 || index === 6;
      const decal = mesh.name === "Front_Decal";
      let use: THREE.Material = base;
      mesh.visible = !(decal && type !== "Studio");
      if (type === "X-ray" && (plastic || index === 3 || index === 1)) use = plastic ? ghost : translucent;
      if (type === "Thermal") {
        if (index === 0 || index === 6) use = ghost;
        else if (index === 1 || index === 5) use = thermal;
        else mesh.visible = false;
      }
      mesh.material = use as THREE.MeshStandardMaterial;
    }
  }
  return {
    mode,
    surfaces,
    async prepare(renderer: THREE.WebGLRenderer, camera: THREE.Camera, scene: THREE.Scene) {
      // Compile both instanced and ordinary overlays without temporarily
      // changing any material or visibility flag on the live battery.
      const probes = new THREE.Group();
      const geometry = surfaces[0].mesh.geometry;
      const arrays = [ghost, thermal].map((material) => new THREE.InstancedMesh(geometry, material, 1));
      probes.add(...arrays, new THREE.Mesh(geometry, ghost), new THREE.Mesh(geometry, thermal));
      try {
        await renderer.compileAsync(probes, camera, scene);
      } finally {
        for (const array of arrays) array.dispose();
      }
    },
    dispose() {
      cutter.dispose();
      for (const p of surfaces) p.mesh.material = p.base;
      ghost.dispose();
      translucent.dispose();
      thermal.dispose();
    },
  };
}
