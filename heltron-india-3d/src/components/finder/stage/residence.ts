import * as THREE from "three";
import * as surfaces from "./houseMaterials";
import { response, type Target } from "./response";
import { twilightDome } from "./twilight";
import { type SceneState, clamp } from "../journey";
import { circuitId, isLiveFixture, isPowered } from "../energyState";
import { circuitGeometry } from "./circuits";
import { isDownlight, ceilingById, downlights } from "../fixtures";
import { find, physical, disposeTree } from "./gpu";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const bay = v(3.087, 0.4866, -0.72);
export const inRoom = v(1.13, 1.6, 2.23);
export const loungeAim = v(-1.48, 1.31, -1.1);
function tracer(parent: THREE.Group) {
  const uniforms = {
    seconds: { value: 0 },
    strength: { value: 0 },
    rate: { value: 0 },
    preview: { value: 0 },
  };
  const line = `
    varying vec3 arc;
    uniform float seconds, strength, rate, preview;
    float intensity() {
      return strength + preview * (1. - smoothstep(.66, 1.52, arc.z));
    }`;
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    // An opaque cyan centre and a dark grazing edge remain legible on the
    // lit plaster. An additive-only core disappears against a warm wall.
    vertexShader: `
      varying vec3 arc;
      void main() {
        vec4 eye=modelViewMatrix*vec4(position,1.);
        arc=vec3(uv.x,max(0.,dot(normalize(normalMatrix*normal),normalize(-eye.xyz))),uv.y);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      ${line}
      void main() {
        float t=fract(arc.x-seconds*rate);
        float pulse=exp(-8.*t) + .4*exp(-50.*(1.-t));
        float center=smoothstep(.18,.92,arc.y);
        vec3 jacket=mix(vec3(.012,.19,.33),vec3(.0,.82,1.),center);
        vec3 light=mix(jacket, vec3(.53,1.,1.),clamp(pulse+.14*center,0.,1.));
        gl_FragColor=vec4(light,intensity());
      }`,
  });
  const { cords, trim, line: geometry, select } = circuitGeometry();
  parent.add(cords, trim);
  const tube = new THREE.Mesh(geometry, material);
  tube.name = "Trace";
  tube.renderOrder = 12;
  // Reuse the tube's indexed geometry. Only the second, wider silhouette
  // adds radiance around the pulse. The visible core stays at conduit size.
  const halo = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 arc;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position+.054*normal,1.);
        arc=vec3(uv.x,max(0.,dot(normalize(normalMatrix*normal),normalize(-eye.xyz))),uv.y);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      ${line}
      void main(){
        float t=fract(arc.x-seconds*rate);
        float value=.19+.57*exp(-6.6*t);
        float blend=arc.y*arc.y;
        gl_FragColor=vec4(.105,.727,1.,intensity()*blend*blend*value);
      }`,
  });
  const pool = new THREE.Mesh(tube.geometry, halo);
  pool.name = "Conduit_light";
  pool.renderOrder = 11;
  parent.add(tube, pool);
  return {
    uniforms,
    set(
      state: SceneState,
      pos: number,
      seconds: number,
      relay: number,
      hover: Target,
      dt: number,
      loop: boolean,
    ) {
      const active = pos >= 0.28 && pos < 0.417;
      const room = pos >= 0.12 && pos < 0.28;
      const switching = relay > 0.01 && room;
      const shown =
        (active || switching) && !!state.energy.quantities[state.energy.follow] && isPowered(state.output);
      // Light the first stretch of an existing cord on hover. The previews
      // share the trace meshes, and never energise the rest of the conduit.
      const preview = uniforms.preview;
      const selected =
        room && !switching && !state.bayView && isPowered(state.output) && isLiveFixture(state.energy, hover)
          ? hover
          : null;
      const target = selected ? 0.72 : 0;
      if (selected && select(selected)) preview.value = 0;
      preview.value =
        !room || switching || !isPowered(state.output) || state.reduce
          ? target
          : THREE.MathUtils.damp(preview.value, target, 18, dt);
      if (Math.abs(preview.value - target) < 0.002) preview.value = target;
      tube.visible = pool.visible = shown || preview.value > 0;
      if (shown) select(circuitId(state.energy));
      uniforms.seconds.value = state.reduce ? seconds * 0.32 : switching ? -seconds : seconds;
      uniforms.strength.value = !shown
        ? 0
        : state.reduce
          ? 1
          : switching
            ? relay
            : clamp((pos - 0.28) * 90) * clamp((0.417 - pos) * 54);
      uniforms.rate.value = loop ? 1.5 : 0.9 + Math.min(1.7, state.match.dc * 0.027);
      return preview.value !== target;
    },
    dispose() {
      tube.removeFromParent();
      pool.removeFromParent();
      halo.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}

/** A low-resolution local reflection for the glass, drawn once from the
 * threshold after loading and refreshed after a graphics context reset. */
function glazingProbe(
  outside: THREE.Object3D,
  sky: THREE.Object3D,
  efficient: boolean,
  breeze: { value: number },
) {
  outside.traverse((o) => o.layers.enable(1));
  sky.layers.enable(1);
  const target = new THREE.WebGLRenderTarget(efficient ? 224 : 448, efficient ? 126 : 252, {
    depthBuffer: true,
    stencilBuffer: false,
  });
  target.texture.name = "Glass garden probe";
  const probe = new THREE.PerspectiveCamera(70.5, 16 / 9, 0.05, 90);
  // The arrival path leaves open lawn in front of the glass. Use the grove
  // already in this model as the far-side canopy in the reflection, without
  // instancing a second tree line behind the camera on every frame.
  probe.position.set(0, 1.48, 2.612);
  probe.lookAt(0, 1.48, -9.5);
  probe.layers.set(1);
  // The glass capture uses a different output colour space from the
  // screen. Its programs are used only once per context. Give them their
  // own material lifetime while sharing the actual geometry and maps.
  const originals = new Map<THREE.Mesh, THREE.Material>();
  const reflections = new Map<THREE.Material, THREE.Material>();
  function useCaptureMaterials() {
    outside.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh) || Array.isArray(mesh.material)) return;
      const source = mesh.material as THREE.Material;
      let copy = reflections.get(source);
      if (!copy) {
        copy = source.clone();
        copy.onBeforeCompile = source.onBeforeCompile;
        copy.customProgramCacheKey = source.customProgramCacheKey;
        reflections.set(source, copy);
      }
      originals.set(mesh, source);
      mesh.material = copy;
    });
  }
  function restoreMaterials() {
    for (const [mesh, material] of originals) mesh.material = material;
    originals.clear();
  }
  function disposeCapture() {
    for (const material of reflections.values()) material.dispose();
    reflections.clear();
  }
  let dirty = true;
  return {
    texture: target.texture,
    invalidate() {
      disposeCapture();
      dirty = true;
    },
    prepare(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
      for (const light of scene.children) if (light instanceof THREE.Light) light.layers.enable(1);
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      try {
        useCaptureMaterials();
        // The sky is a sibling of the garden. Both have a different
        // output colour space in the reflection target than on screen.
        return Promise.all([
          renderer.compileAsync(outside, probe, scene),
          renderer.compileAsync(sky, probe, scene),
        ]);
      } finally {
        restoreMaterials();
        // Restore synchronously. No other draw may see the probe target.
        renderer.setRenderTarget(previous);
      }
    },
    paint(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
      if (!dirty || !outside.visible) return;
      dirty = false;
      for (let i = 0; i < scene.children.length; i++) {
        const o = scene.children[i];
        if (o instanceof THREE.Light) o.layers.enable(1);
      }
      // Always capture the same base canopy, independent of the frame
      // on which the driver finished linking or recovered the context.
      // The moving leaves and glass ripple use the live clock afterwards.
      const previous = renderer.getRenderTarget();
      const phase = breeze.value;
      const shadow = renderer.shadowMap.needsUpdate;
      try {
        useCaptureMaterials();
        breeze.value = 0;
        renderer.shadowMap.needsUpdate = false;
        renderer.setRenderTarget(target);
        renderer.render(scene, probe);
      } finally {
        renderer.setRenderTarget(previous);
        renderer.shadowMap.needsUpdate = shadow;
        breeze.value = phase;
        restoreMaterials();
        disposeCapture();
      }
    },
    dispose() {
      disposeCapture();
      target.dispose();
    },
  };
}

/** The height of each curved lead follows the actual selected SKU. */
function connections(group: THREE.Group, uniforms: ReturnType<typeof tracer>["uniforms"]) {
  const cables = new THREE.Group();
  cables.name = "Inverter_leads";
  cables.position.set(bay.x, 1.04, bay.z);
  for (const direction of [-1, 1]) {
    const line = new THREE.CatmullRomCurve3([
      v(0.075, 0, direction * 0.158),
      v(0.075, -0.033, direction * 0.158),
      v(0.034, -0.073, direction * 0.202),
      v(-0.029, -0.091, direction * 0.218),
      v(-0.047, -0.122, direction * 0.218),
      v(-0.047, -0.156, direction * 0.218),
    ]);
    const geometry = new THREE.TubeGeometry(line, 27, 0.0063, 10, false);
    const shell = new THREE.MeshStandardMaterial({
      color: direction < 0 ? 0xae2631 : 0x252834,
      roughness: 0.54,
    });
    // Carry the pulse along the same two physical leads as their endpoints move.
    shell.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader =
        "varying float runAlong;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nrunAlong=uv.x;");
      shader.fragmentShader =
        "varying float runAlong;uniform float seconds,strength,rate;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          float jump=fract(runAlong*.72-seconds*rate+.24);
          float surface=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
          float activeLine=(.047+1.17*exp(-11.*jump)+.32*exp(-55.*(1.-jump)))*strength;
          outgoingLight*=.46+.54*surface;
          outgoingLight+=vec3(.13,.81,1.)*activeLine*surface+.053*pow(1.-surface,3.);
          #include <opaque_fragment>
        `,
        );
    };
    const lead = new THREE.Mesh(geometry, shell);
    lead.name = direction < 0 ? "Positive_lead" : "Negative_lead";
    cables.add(lead);
  }
  group.add(cables);
  return cables;
}

// A small monochrome decal for the actual 5 × 14 array of physical keys.
// No image download or additional draw pass is needed for the legends.
function keyLegends() {
  const decal = document.createElement("canvas");
  decal.width = 512;
  decal.height = 192;
  const pen = decal.getContext("2d")!;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillStyle = "#fff";
  const rows = [
    "esc 1 2 3 4 5 6 7 8 9 0 - + ←",
    "⇥ Q W E R T Y U I O P [ ] |",
    "⇪ A S D F G H J K L : ' ↵ ↵",
    "⇧ Z X C V B N M , . / ⇧ ↑ −",
    "fn ctrl alt ◆ _ _ _ _ _ _ ◆ ← ↓ →",
  ];
  for (const [i, row] of rows.entries()) {
    for (const [k, key] of row.split(" ").entries()) {
      if (key === "_") continue;
      pen.font = key.length > 1 ? "bold 11px sans-serif" : "600 19px sans-serif";
      pen.fillText(key, ((k + 0.5) * 512) / 14, ((i + 0.5) * 192) / 5);
    }
  }
  const texture = new THREE.CanvasTexture(decal);
  texture.flipY = false;
  texture.anisotropy = 4;
  return texture;
}

export function residence(group: THREE.Group, twilight: THREE.Texture, efficient = false) {
  const glassDoor = find(group, "Hinged_glass_door");
  const fan = find(group, "CeilingFan");
  // Sweep the actual 75 cm rotor through every heading. The network lamps
  // flicker independently, including when the appliance count stays fixed.
  const rotor = new THREE.Box3(v(-0.85, 2.49, -1.04), v(0.69, 2.63, 0.5));
  const activity = new THREE.Box3().setFromObject(physical(group, "Network_LEDs"));
  // Include the soft spill along the wall and both leads to the terminals.
  const conduit = new THREE.Box3(v(3.1, 1.31, -1.1), v(3.48, 3.02, -0.34));
  const leads = new THREE.Box3(v(bay.x - 0.069, 0.8, bay.z - 0.234), v(bay.x + 0.098, 1.056, bay.z + 0.234));
  const outside = find(group, "Garden");
  const trace = tracer(group);
  const lcd = physical(group, "Backup_display").material;
  const lamp = physical(group, "Linen_diffuser").material;
  const television = physical(group, "TV_display").material;
  const screen = physical(group, "Laptop_display");
  const laptop = (screen.material = screen.material.clone());
  const link = physical(group, "Network_LEDs").material;
  const keyboard = physical(group, "Keyboard");
  keyboard.material = keyboard.material.clone();
  const legends = keyLegends();
  const downlight = physical(group, "Bay__Linen_light").material;
  const gallery = physical(group, "Garden_study").material;
  const lightField = physical(group, "LivingRoom").material;
  const side = physical(group, "Bay__Sidelight").material;
  const curtain = physical(group, "Bay__Lit_curtain").material;
  const ground = physical(group, "Garden__Lawn").material;
  // The export shares brass and champagne with the conduit and garden.
  // Isolate the parts that catch the pointer so the room stays still.
  const doorHandle = physical(group, "Door__Champagne");
  doorHandle.material = doorHandle.material.clone();
  const hub = physical(group, "Fan_hub");
  hub.material = hub.material.clone();
  const windowGlass = physical(group, "Door__Glass").material;
  const timber = physical(group, "Bay__Timber").material;
  const limestone = physical(group, "Bay__Limestone").material;
  // glTF Transform merges equal base materials. Keep the same texture
  // backing while giving each physical surface its own light response.
  const patioPath = physical(group, "Garden__Stone");
  patioPath.material = patioPath.material.clone();
  const ceilingBoards = physical(group, "Bay__Soffit");
  ceilingBoards.material = ceilingBoards.material.clone();
  const fence = physical(group, "Garden__Timber");
  fence.material = fence.material.clone();
  const yardLights = physical(group, "Garden__Linen_light");
  yardLights.material = yardLights.material.clone();
  windowGlass.depthWrite = false;
  windowGlass.side = THREE.DoubleSide;
  const sky = twilightDome(twilight);
  group.add(sky);
  const breeze = { value: 0 };
  const reflection = glazingProbe(outside, sky, efficient, breeze);
  // The room still uses some garden materials (including timber). Only
  // release geometry and maps owned exclusively by the exterior. Three
  // will re-upload them on the return trip without re-parsing the house.
  const roomMaps = new Set<THREE.Texture>();
  const exteriorMeshes = new Set<THREE.Mesh>();
  const exteriorBuffers = new Set<THREE.BufferGeometry>();
  const exteriorMaps = new Set<THREE.Texture>();
  outside.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    exteriorMeshes.add(node);
    exteriorBuffers.add(node.geometry);
    if (node.material.map) exteriorMaps.add(node.material.map);
  });
  group.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || exteriorMeshes.has(node)) return;
    exteriorBuffers.delete(node.geometry);
    const mat = node.material as THREE.MeshStandardMaterial;
    if (mat.map) exteriorMaps.delete(mat.map);
    for (const map of [mat.map, mat.emissiveMap, mat.normalMap, mat.aoMap])
      if (map) roomMaps.add(map);
  });
  let gardenResident = true;
  function gardenStorage(position: number, renderer: THREE.WebGLRenderer) {
    if (position < 0.101) gardenResident = true;
    else if (gardenResident && position > 0.29) {
      gardenResident = false;
      for (const geometry of exteriorBuffers) geometry.dispose();
      for (const map of exteriorMaps) map.dispose();
    } else if (!gardenResident && position < 0.17) {
      gardenResident = true;
      for (const map of exteriorMaps) renderer.initTexture(map);
    }
  }
  const wires = connections(group, trace.uniforms);
  const u = {
    grid: { value: 1 },
    supplyLight: { value: 0 },
    lamps: { value: 1 },
    ceiling: { value: 1 },
    televisionOn: { value: 1 },
    watts: { value: 208 },
    windowAmount: { value: 1 },
    dusk: { value: twilight },
    gardenMirror: { value: reflection.texture },
    current: trace.uniforms.strength,
    wave: { value: 0 },
    pulse: { value: 0 },
    breeze,
    oak: { value: timber.map },
    rotor: { value: 0 },
    selectedLight: { value: new THREE.Vector3() },
  };
  const shade = (m: THREE.MeshStandardMaterial, key: string, code: string, index?: number) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      if (index !== undefined) s.uniforms.finishIndex = { value: index };
      s.vertexShader =
        "varying vec3 locationWS;\n" +
        s.vertexShader.replace(
          "#include <worldpos_vertex>",
          `#include <worldpos_vertex>
        vec4 vertexWS=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          vertexWS=instanceMatrix*vertexWS;
        #endif
        locationWS=(modelMatrix*vertexWS).xyz;`,
        );
      if (key === "leaves" || key === "grassTips") {
        s.vertexShader =
          "uniform float breeze;\n" +
          s.vertexShader.replace(
            "#include <project_vertex>",
            `
          #include <project_vertex>
          vec4 worldBlade=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            worldBlade=instanceMatrix*worldBlade;
          #endif
          vec3 plant=(modelMatrix*worldBlade).xyz;
          float wind=sin(plant.x*.84+plant.z*.57+breeze)*.59+sin(breeze*2.+plant.y*1.48)*.35;
          float flutter=sin(plant.x*9.3-plant.y*8.2+breeze*3.);
          mvPosition.xy+=vec2(wind*.052+flutter*.011,wind*.012)*step(0.,breeze);
          gl_Position=projectionMatrix*mvPosition;
        `,
          );
      }
      if (key === "keyboard") s.uniforms.legends = { value: legends };
      // Do not re-light the room's baked diffuse transport with a studio
      // cube map. Keep the normal inputs for the grazing highlights and
      // the scanned hide. Foliage needs just a broad two-sided sky light.
      if (key === "lounge" || key === "leather" || key === "leaves" || key === "grassTips") {
        const diffuse =
          key === "lounge" || key === "leather"
            ? "vec3 outgoingLight = totalEmissiveRadiance;"
            : "vec3 outgoingLight = diffuseColor.rgb * (.18 + .34 * abs(inverseTransformDirection(normal,viewMatrix).y));";
        s.fragmentShader = s.fragmentShader.replace(
          /#include <lights_physical_fragment>[\s\S]*?(?=#include <opaque_fragment>)/,
          diffuse + "\n",
        );
      }
      s.fragmentShader =
        (index === undefined ? "" : "uniform int finishIndex;\n") +
        surfaces.prelude +
        (key === "keyboard" ? "uniform sampler2D legends;\n" : "") +
        (key === "wattage" ? surfaces.readoutFunctions : key === "lounge" ? surfaces.rearWindow : "") +
        s.fragmentShader.replace("#include <opaque_fragment>", code + "\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "heltron-home-" + key;
  };
  // Share a program only across surfaces with the same vertex and lighting
  // inputs. The selector is uniform for the draw, including derivatives used
  // to filter the grain, so each mesh retains its own finish and texture.
  function shadeSet(key: string, parts: [string, ...THREE.MeshStandardMaterial[]][]) {
    const code = parts.map(([formula], i) =>
      (i ? "else " : "") + "if (finishIndex == " + i + ") {" + formula + "}"
    ).join("\n");
    parts.forEach(([, ...materials], i) => {
      for (const material of materials) shade(material, key, code, i);
    });
  }
  const panelling = physical(group, "Utility_panel");
  const cabinet = physical(group, "Inverter_cabinet");
  const bezel = physical(group, "Control_bezel");
  bezel.material = bezel.material.clone();
  bezel.material.roughness = 0.23;
  const keyButton = physical(group, "Power_key");
  keyButton.material = keyButton.material.clone();
  shade(keyButton.material, "powerKey", surfaces.inverterKey);
  const plinth = physical(group, "Plinth_cap");
  panelling.material = panelling.material.clone();
  plinth.material = plinth.material.clone();
  shadeSet("inverter", [
    [surfaces.serviceWood, panelling.material],
    [surfaces.cabinet, cabinet.material],
    [surfaces.smokedGlass, bezel.material],
    [surfaces.utilityShelf, plinth.material],
  ]);
  shade(windowGlass, "window", surfaces.glass);
  shadeSet("garden", [
    [surfaces.grass, ground],
    [surfaces.pathStone, patioPath.material],
    [surfaces.fence, fence.material],
  ]);
  const tips = physical(group, "Fine_grasses").material;
  tips.color.multiplyScalar(0.44);
  shade(tips, "grassTips", surfaces.grass);
  shade(physical(group, "Orchard_leaf").material, "fallen", surfaces.grass);
  shade(lamp, "lampshade", surfaces.shadeLinen);
  shade(physical(group, "Three_walnut_blades").material, "rotor", surfaces.bladeWood);
  shade(link, "network", surfaces.network);
  shade(keyboard.material, "keyboard", surfaces.keyboard);
  shade(lcd, "wattage", surfaces.display);
  const gardenMats = new Set<THREE.MeshStandardMaterial>();
  outside.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.material.name.startsWith("tree_") || gardenMats.has(o.material))
      return;
    const leaf = o.material.name.includes("leaves");
    gardenMats.add(o.material);
    o.material.color.multiplyScalar(leaf ? 0.87 : 0.88);
    shade(o.material, leaf ? "leaves" : "bark", leaf ? surfaces.foliage : surfaces.bark);
    if (leaf) {
      o.material.alphaTest = 0.32;
      o.material.alphaToCoverage = true;
    }
  });
  const sill = physical(group, "Bay__Limewash").material;
  sill.color.multiplyScalar(0.71);
  const reveal = physical(group, "Bay__Reveal").material;
  reveal.color.multiplyScalar(0.63);
  shadeSet("facade", [
    [surfaces.limewash, sill],
    [surfaces.thresholdLight, reveal, downlight],
    [surfaces.curtainGlow, curtain],
  ]);
  shade(physical(group, "Liriope").material, "planting", surfaces.sprigs);
  if (lightField.emissiveMap) lightField.emissiveMap.anisotropy = 4;
  shade(lightField, "lounge", surfaces.lounge);
  const upholstery = group.getObjectByName("Tufted_hide");
  if (upholstery instanceof THREE.Mesh) {
    const leather = upholstery.material as THREE.MeshStandardMaterial;
    if (leather.emissiveMap) leather.emissiveMap.anisotropy = 4;
    shade(leather, "leather", surfaces.leather);
  }
  shadeSet("cladding", [
    [surfaces.soffit, ceilingBoards.material],
    [surfaces.joinery, timber],
    [surfaces.patio, limestone],
  ]);
  // The shelf stays put as the architectural lighting falls away around it.
  const dissolve = { value: 0 };
  const hoverSurfaces = [
    ["door", doorHandle.material],
    ["ceiling-fan", hub.material],
    ["ceiling-fan", physical(group, "Three_walnut_blades").material],
    ["led-bulb-9w", lamp],
    ["smart-tv", television],
    ["wifi-router", link],
    ["laptop", laptop],
    ["inverter", keyButton.material],
  ] as const;
  const reactions = hoverSurfaces.map(([name, mat]) => {
    const effect = response();
    effect.bind(mat, name === "door" || name === "led-bulb-9w" || name === "ceiling-fan");
    return { name, effect };
  });
  const released = keyButton.position.x;
  let pressedAt = -10;
  const seen = new Set<THREE.Material>();
  group.traverse((obj) => {
    if (
      !(obj instanceof THREE.Mesh) ||
      seen.has(obj.material) ||
      !(obj.material instanceof THREE.MeshStandardMaterial)
    )
      return;
    const material = obj.material;
    seen.add(material);
    const old = material.onBeforeCompile.bind(material);
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => "room-dissolve-" + key;
    material.onBeforeCompile = (shader, renderer) => {
      old(shader, renderer);
      shader.uniforms.roomDissolve = dissolve;
      shader.fragmentShader =
        "uniform float roomDissolve;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        float amount = smoothstep(0.,1.,roomDissolve);
        if(amount>.99 && noise < (amount-.99)*100.) discard;
        outgoingLight = mix(outgoingLight,vec3(.042,.047,.058),amount);
        #include <opaque_fragment>
      `,
        );
    };
  });
  let spin = 0,
    init = false,
    animating = false,
    relayAt = -100;
  let supply: SceneState["output"] = "mains";
  const red = new THREE.Color(0xf66b44),
    mint = new THREE.Color(0x45f8ca);
  const lampOff = new THREE.Color(0x8b7966),
    lampOn = new THREE.Color(0xffedc9);
  const routerOn = new THREE.Color(0x39f698);
  const tvOn = new THREE.Color(0.2, 0.2, 0.2);
  function update(
    s: SceneState,
    pos: number,
    door: number,
    power: number,
    seconds: number,
    dt: number,
    exposure: number,
    installedHeight: number,
    hover: Target,
    loop = false,
  ) {
    dissolve.value = exposure;
    const q = s.energy.quantities;
    const lamps = isLiveFixture(s.energy, "led-bulb-9w") ? 1 : 0;
    // The GLB has one shared emitter for all recessed lights.
    const ceiling = isLiveFixture(s.energy, downlights[0].id) ? 1 : 0;
    // A single lamp comes on first. The second circuit settles shortly
    // after the relay closes. In reduced motion all switches are immediate.
    const snap = s.reduce || !init || power === 0;
    u.lamps.value = snap ? lamps : THREE.MathUtils.damp(u.lamps.value, lamps, 18, dt);
    u.ceiling.value = snap ? ceiling : THREE.MathUtils.damp(u.ceiling.value, ceiling, 13, dt);
    const leds = power * u.lamps.value;
    u.watts.value = s.match.watts;
    wires.visible = exposure < 0.995;
    leads.min.y = bay.y + installedHeight - 0.035;
    wires.scale.y = (1.04 - bay.y - installedHeight + 0.014) / 0.156;
    wires.scale.z = installedHeight < 0.35 ? 0.964 : 1;
    init = true;
    const welcome = s.reduce ? 0 : reactions[0].effect.strength.y * 0.047;
    glassDoor.rotation.y = door * 1.52 + (1 - door) * welcome;
    const outdoors = pos < 0.101;
    outside.visible = outdoors;
    sky.visible = outdoors;
    const target = q["ceiling-fan"] && power > 0.2 ? (s.energy.fan === "bldc" ? 8.7 : 7.8) : 0;
    if ((pos === 0 || loop) && target) {
      // A four-second repeat, with precisely five turns of the exterior
      // fan. Match the first frame to the already-playing poster clock.
      spin = s.reduce ? Math.PI / 2 : Math.PI * 2.5;
      fan.rotation.y = (seconds * spin) % (Math.PI * 2);
    } else {
      spin = s.reduce
        ? target
          ? Math.PI * 0.5
          : 0
        : THREE.MathUtils.damp(spin, target, target ? 2 : 1.65, dt);
      fan.rotation.y = (fan.rotation.y + dt * spin) % (2 * Math.PI);
    }
    u.grid.value = power;
    u.rotor.value = fan.rotation.y;
    const lightPoint = u.selectedLight.value;
    const spot = isDownlight(hover) ? ceilingById.get(hover) : undefined;
    if (spot) {
      lightPoint.x = spot.x;
      lightPoint.y = spot.z;
    }
    const emphasis = spot ? 1 : 0;
    lightPoint.z = snap ? emphasis : THREE.MathUtils.damp(lightPoint.z, emphasis, 15, dt);
    animating =
      Math.abs(lightPoint.z - emphasis) > 0.002 ||
      Math.abs(u.lamps.value - lamps) + Math.abs(u.ceiling.value - ceiling) > 0.001 ||
      (!target && spin > 0.005);
    u.windowAmount.value = 1 - door * 0.86;
    lamp.color.copy(lampOff).lerp(lampOn, leds);
    lamp.emissiveIntensity = leds * 2.18;
    downlight.emissiveIntensity = power * u.ceiling.value * 3.4;
    yardLights.material.emissiveIntensity = power * 3.6;
    curtain.emissiveIntensity = power * 1.16;
    side.emissiveIntensity = power * 1.42;
    gallery.emissiveIntensity = (0.06 + 0.67 * power) * (0.76 + 0.24 * leds);
    const tv = q["smart-tv"] ? power : 0,
      pc = q.laptop ? power : 0;
    u.televisionOn.value = tv;
    television.color.copy(tvOn).multiplyScalar(tv * 0.23);
    television.emissiveIntensity = tv * 1.24;
    laptop.color.copy(tvOn).multiplyScalar(pc * 0.23);
    laptop.emissiveIntensity = pc * 1.24;
    link.color.copy(routerOn).multiplyScalar(q["wifi-router"] ? power : 0);
    link.emissiveIntensity = q["wifi-router"] ? power * 1.46 : 0;
    for (let i = 0; i < reactions.length; i++) {
      const r = reactions[i];
      if (r.effect.advance(r.name === hover, dt, s.reduce)) animating = true;
      if (r.name === "wifi-router") link.emissiveIntensity += r.effect.strength.y * 2.5 * power;
    }
    if ((supply === "off") !== (s.output === "off")) pressedAt = seconds;
    const down = s.reduce ? 1 : clamp((seconds - pressedAt) / 0.21);
    keyButton.position.x = released + 0.005 * Math.sin(Math.PI * down);
    if (down < 1) animating = true;
    u.supplyLight.value =
      s.output === "off" ? -2 : s.output === "blackout" ? -1 : s.output === "battery" ? 1 : 0;
    lcd.emissive.copy(s.output === "blackout" ? red : mint);
    lcd.emissiveIntensity = s.output === "off" ? 0 : s.output === "battery" ? 1.65 : 0.55;
    if (!s.reduce && !isPowered(supply) && s.output === "battery") relayAt = seconds;
    if (s.output === "off") relayAt = -100;
    supply = s.output;
    const age = seconds - relayAt;
    const relay = s.reduce || supply !== "battery" ? 0 : clamp(age * 8) * clamp((1.8 - age) * 1.8);
    u.breeze.value = s.reduce && !outdoors ? -1 : seconds * (Math.PI / 2);
    u.pulse.value = relay;
    if (trace.set(s, pos, seconds, relay, hover, dt, loop)) animating = true;
    u.wave.value = trace.uniforms.rate.value * trace.uniforms.seconds.value;
    if (!s.reduce && age < 1.8) animating = true;
  }
  return {
    group,
    update,
    gardenStorage,
    maps: roomMaps,
    rotor,
    activity,
    conduit,
    leads,
    reflection,
    door: glassDoor,
    handle: doorHandle,
    key: keyButton,
    get keyDepth() {
      return keyButton.position.x - released;
    },
    get changing() {
      return animating;
    },
    dispose() {
      reflection.dispose();
      legends.dispose();
      trace.dispose();
      disposeTree(group);
    },
  };
}
export type Residence = ReturnType<typeof residence>;
