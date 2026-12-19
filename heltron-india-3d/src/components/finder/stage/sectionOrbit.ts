import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { disposeTree } from "./gpu";
import { fetchDedupedBuffer, getPreloadedBuffer } from "./v2Preloader";
import { bay } from "./residence";

const shapes = ["membrane", "lip", "negative", "uprights", "edge", "rungs"] as const;

// glTF compression can change a template's origin and scale. Start with the
// decoded matrices rather than assuming that all arrays are pure translations.
function movingGroup(group: THREE.Group, role: (typeof shapes)[number]) {
  const mesh = group.getObjectByName("Step_" + role);
  if (!(mesh instanceof THREE.InstancedMesh) || mesh.count !== (role === "rungs" ? 78 : 6))
    throw Error("Incomplete section " + role);
  const source = Array.from({ length: mesh.count }, (_, index) => {
    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(index, matrix);
    return matrix;
  });
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return { role, mesh, source };
}

function sectionAssembly(group: THREE.Group) {
  group.position.copy(bay);
  group.rotation.y = -Math.PI * 0.5;
  group.visible = false;
  const moving = shapes.map((role) => movingGroup(group, role));
  const low = 0.031;
  const height = group.getObjectByName("01_PPCP_Container")?.userData.heightMm * 0.001;
  const length = height - 0.165;
  if (!(length > 0)) throw Error("Missing section dimensions");
  const transform = new THREE.Matrix4();
  let previous = -1;
  const tuned = new Set<THREE.MeshStandardMaterial>();
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    if (tuned.has(material)) return;
    tuned.add(material);
    material.aoMapIntensity = 0.45;
    if (material.metalness > 0.5) {
      material.metalness = Math.min(material.metalness, 0.76);
      material.roughness = Math.max(material.roughness, 0.34);
    }
    if (material.name === "Polymer • graphite") {
      material.color.setHex(0x424955);
      material.emissive.setHex(0x14181f);
    }
    if (material.name === "Cut PPCP") {
      material.color.multiplyScalar(0.79);
      material.aoMapIntensity = 0.18;
    }
    if (material.name === "Negative active mass") material.color.setHex(0x556575);
    if (material.name === "Positive material section") material.color.setHex(0x9b4d2a);
    if (material.name === "Pad print") {
      material.polygonOffset = true;
      material.polygonOffsetFactor = material.polygonOffsetUnits = -2;
    }
    material.forceSinglePass = true;
    if (material.map) material.map.anisotropy = 4;
  });
  function pose(frame: number) {
    if (previous === frame) return;
    previous = frame;
    const depth = (frame - 3) / 94;
    // Match section() in render_section.py. Hide rungs above the sill,
    // rather than compressing them into ever-denser, flickering stripes.
    for (let i = 0; i < moving.length; i++) {
      const { role, mesh, source } = moving[i];
      let count = 0;
      for (let cell = 0; cell < 6; cell++) {
        const level = 1 - 1.275 * depth + (cell - 2.5) * 0.099;
        if (role === "rungs") {
          for (let row = 0; row < 13; row++) {
            if ((row * length) / 12 > length * level - 0.0008) break;
            mesh.setMatrixAt(count++, source[cell * 13 + row]);
          }
          continue;
        }
        const ratio = THREE.MathUtils.clamp(
          level + (role === "membrane" || role === "lip" ? 0.195 : 0),
          0,
          1,
        );
        if (!ratio) continue;
        if (role === "lip" || role === "edge") transform.makeTranslation(0, low + length * ratio, 0);
        else transform.makeScale(1, ratio, 1).setPosition(0, low, 0);
        mesh.setMatrixAt(count++, transform.multiply(source[cell]));
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, height, pose, dispose: () => disposeTree(group) };
}

export async function sectionOrbit(name: string, signal: AbortSignal) {
  const path = "/sections/section_" + name + ".glb";
  const data = getPreloadedBuffer(path) ?? (await fetchDedupedBuffer(path, signal));
  if (signal.aborted) return;
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.slice(0), "");
  if (signal.aborted) {
    disposeTree(scene);
    return;
  }
  try {
    return sectionAssembly(scene);
  } catch (error) {
    disposeTree(scene);
    throw error;
  }
}
