import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { studioProbe } from "./studioProbe";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { fetchDedupedBuffer, withV2Version } from "./v2Preloader";

// Reuse this canvas on client-side route changes. No WebGL or renderer
// initialization occurs until the interactive stage actually mounts.
let persistent: THREE.WebGLRenderer | undefined;
export function attach(host: HTMLElement) {
  if (!persistent) {
    const canvas = document.createElement("canvas");
    // Chromium's multisampled default framebuffer on desktop Linux can
    // lose whole draws on an NVIDIA PRIME adapter. Choose the AA path
    // before the only context is created, without probing the GPU model.
    const ua = navigator.userAgent;
    const useFXAA = /Linux/.test(ua) && !/Android/.test(ua) && /Chrom(?:e|ium)\//.test(ua);
    const options = {
      antialias: !useFXAA,
      alpha: true,
      stencil: true,
      powerPreference: "high-performance",
    } as const;
    const context = canvas.getContext("webgl2", options) as WebGL2RenderingContext | null;
    if (!context || !context.getContextAttributes()?.stencil)
      throw new DOMException("WebGL 2 or stencil unavailable", "NotSupportedError");
    persistent = new THREE.WebGLRenderer({ canvas, context, ...options });
    canvas.setAttribute("aria-hidden", "true");
    persistent.outputColorSpace = THREE.SRGBColorSpace;
    persistent.toneMapping = THREE.NeutralToneMapping;
    persistent.localClippingEnabled = true;
    persistent.info.autoReset = false;
    persistent.shadowMap.enabled = true;
    persistent.shadowMap.autoUpdate = false;
    persistent.shadowMap.type = THREE.PCFShadowMap;
    persistent.setClearColor(0, 0);
  }
  host.appendChild(persistent.domElement);
  return persistent;
}

// Drop the driver allocations for an invisible model without unlinking
// its materials. Geometry attributes remain available for the return trip.
export function releaseBuffers(group: THREE.Group) {
  const geometry = new Set<THREE.BufferGeometry>();
  group.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Points || node instanceof THREE.Line)
      geometry.add(node.geometry);
    if (node instanceof THREE.InstancedMesh) node.dispose();
  });
  for (const buffer of geometry) buffer.dispose();
  // A reversal can cancel an upload after decode but before first use.
  for (const { maps } of recovery.get(group)?.sources ?? []) {
    const image = maps[0].image;
    if (image instanceof ImageBitmap) image.close();
  }
}

export function disposeTree(tree: THREE.Object3D) {
  const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
  tree.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line)) return;
    resources.add(obj.geometry);
    const mats: THREE.Material[] = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (resources.has(mat)) continue;
      resources.add(mat);
      for (const map of Object.values(mat)) if (map instanceof THREE.Texture) resources.add(map);
    }
    if (obj instanceof THREE.InstancedMesh) obj.dispose();
  });
  for (const item of resources) {
    item.dispose();
    if (
      item instanceof THREE.Texture &&
      typeof ImageBitmap !== "undefined" &&
      item.image instanceof ImageBitmap
    )
      item.image.close();
  }
  tree.removeFromParent();
}
// The retained source for a static GPU map is its small embedded WebP.
// Catalog labels and garden surfaces are rebound while their model is
// active. Only close these when the entire model is parked.
// Several UV bindings can share the same source and must recover together.
type SavedSource = { maps: THREE.Texture[]; webp: Blob };
const recovery = new WeakMap<THREE.Group, { sources: SavedSource[]; decoding?: Promise<void[]> }>();

async function retainSources({ scene, parser }: GLTF, comparison: boolean) {
  if (typeof ImageBitmap === "undefined" || typeof createImageBitmap !== "function") return;
  const textures = new Set<THREE.Texture>();
  const reusable = new Set<THREE.Texture>();
  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const mat = node.material as THREE.MeshStandardMaterial;
    if (mat.aoMap) textures.add(mat.aoMap);
    if (mat.normalMap) textures.add(mat.normalMap);
    for (const map of [mat.map, mat.emissiveMap]) {
      if (!map) continue;
      textures.add(map);
      if (!comparison && map.name !== "lounge-mains") reusable.add(map);
    }
  });
  const sources: SavedSource[] = [];
  for (const image of parser.json.images ?? []) {
    if (image.bufferView === undefined || image.mimeType !== "image/webp") continue;
    const maps = [...textures].filter((texture) => texture.name === image.name);
    if (!maps.length || !(maps[0].image instanceof ImageBitmap)) continue;
    if (maps.some((map) => map.source !== maps[0].source || map.onUpdate)) continue;
    const bytes = await parser.getDependency("bufferView", image.bufferView);
    sources.push({ maps, webp: new Blob([bytes], { type: image.mimeType }) });
    if (!maps.some((map) => reusable.has(map))) {
      for (const map of maps) map.onUpdate = releaseBitmap;
    }
  }
  if (sources.length) recovery.set(scene, { sources });
}

function releaseBitmap(map: THREE.Texture) {
  const image = map.image as ImageBitmap;
  queueMicrotask(() => image.close());
}

export function restoreSources(scene: THREE.Group) {
  const saved = recovery.get(scene);
  if (!saved) return;
  if (saved.decoding) return saved.decoding;
  const uploads = saved.sources.map(async ({ maps, webp }) => {
    if (!(maps[0].image instanceof ImageBitmap) || maps[0].image.width) return;
    const image = await createImageBitmap(webp, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    if (!scene.parent) return image.close();
    maps[0].image = image;
    for (const map of maps) map.needsUpdate = true;
  });
  saved.decoding = Promise.all(uploads).finally(() => {
    saved.decoding = undefined;
  });
  return saved.decoding;
}
export function loaders(renderer: THREE.WebGLRenderer, initialHouse?: Promise<ArrayBuffer>) {
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const inflight = new Map<string, Promise<GLTF>>();
  async function read(name: string): Promise<GLTF> {
    const existing = inflight.get(name);
    if (existing) return existing;
    const path = "/models/" + name + ".glb";
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const source = name === "dusk_home_stage" ? initialHouse : undefined;
    if (source) initialHouse = undefined;
    const task = (source ?? fetchDedupedBuffer(path)).then((buf) => loader.parseAsync(buf, ""));
    inflight.set(name, task);
    try {
      return await task;
    } finally {
      inflight.delete(name);
    }
  }
  const images = new THREE.TextureLoader();
  return {
    get compressed() {
      return false;
    },
    async model(name: string) {
      const gltf = await read(name);
      await retainSources(gltf, name === "smart_lifepo4" || name === "auto_smf");
      const { scene } = gltf;
      scene.name = name;
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        // Avoid duplicate transparent back-face passes on small-screen hardware.
        o.material.forceSinglePass = true;
        // glTF occlusion is a single red channel. Keep every texel and
        // mip level, including the UV set chosen by the exporter. Never
        // reinterpret a shared, packed metallic/roughness or colour map.
        const ao = o.material.aoMap as THREE.Texture | null;
        if (
          ao &&
          ao !== o.material.map &&
          ao !== o.material.metalnessMap &&
          ao !== o.material.roughnessMap &&
          ao.colorSpace === THREE.NoColorSpace &&
          ao.type === THREE.UnsignedByteType &&
          ao.format === THREE.RGBAFormat
        ) {
          ao.format = THREE.RedFormat;
          ao.unpackAlignment = 1;
        }
        if (o.material.map) o.material.map.anisotropy = anisotropy;
        if (o instanceof THREE.InstancedMesh) o.computeBoundingSphere();
      });
      return scene;
    },
    async image(path: string) {
      const t = await images.loadAsync(withV2Version(path));
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.anisotropy = anisotropy;
      return t;
    },
    dispose() {},
  };
}
export type Loaders = ReturnType<typeof loaders>;
export type Physical = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
export const physical = (root: THREE.Object3D, name: string) => {
  const obj = root.getObjectByName(name);
  if (!(obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial))
    throw Error("Missing assembly part " + name);
  return obj as Physical;
};
export const find = (root: THREE.Object3D, name: string) => {
  const obj = root.getObjectByName(name);
  if (!obj) throw Error("Missing assembly " + name);
  return obj;
};
// A PMREM has one fixed set of studio cards. Upload its six filtered
// roughness levels once, instead of rendering and convolving another room
// on the visitor's GPU. The lights and the rotation are still fully live.
async function loadProbe(signal: AbortSignal) {
  const response = await fetch(withV2Version("/experience/studio-r187.bin"), { signal });
  if (!response.ok || !response.body) throw new Error("Studio probe unavailable");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const pixels = new Uint16Array(await new Response(stream).arrayBuffer());
  if (pixels.length !== 524160) throw new Error("Invalid studio probe size");
  let start = 0;
  const faces = Array.from({ length: 6 }, () => {
    const mipmaps = [];
    for (let size = 128; size >= 4; size /= 2) {
      const end = start + 4 * size * size;
      mipmaps.push({ data: pixels.subarray(start, end), width: size, height: size });
      start = end;
    }
    return { width: 128, height: 128, mipmaps };
  });
  // The face-mipmap layout supports uncompressed RGBA as its default.
  const texture = new THREE.CompressedCubeTexture(faces, undefined, THREE.HalfFloatType);
  texture.name = "Heltron studio PMREM";
  texture.isPMREMTexture = true;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function studioLight(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  let env: THREE.WebGLRenderTarget | undefined;
  let probe: THREE.CompressedCubeTexture | undefined;
  let disposed = false;
  const pending = new AbortController();
  const key = new THREE.DirectionalLight(0xfff2e6, 2.1);
  key.position.set(-1.53, 5.15, -1.56);
  key.target.position.set(3.08, 0.7, -0.72);
  key.castShadow = true;
  // A single tubular pack occupies a fraction of the old 2.9 m shadow
  // volume. Tighten the volume as it closes. The resulting 512 map has
  // finer contact detail at the pedestal with a quarter of the pixels.
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, {
    near: 0.15,
    far: 17,
    left: -0.48,
    right: 0.48,
    top: 0.48,
    bottom: -0.48,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00013;
  key.shadow.normalBias = 0.0006;
  key.shadow.radius = 2;
  const bounce = new THREE.HemisphereLight(0xd7e7ff, 0xe8d6c5, 0.64);
  const rim = new THREE.DirectionalLight(0xb8d8ff, 1.32);
  rim.target = key.target;
  rim.position.set(5.65, 2.95, 0.5);
  scene.add(key, key.target, bounce, rim);
  function refresh() {
    if (disposed || renderer.getContext().isContextLost()) return;
    if (probe) {
      // Retain one small CPU copy for context restoration.
      env?.dispose();
      env = undefined;
      probe.needsUpdate = true;
      scene.environment = probe;
      renderer.initTexture(probe);
    } else {
      env?.dispose();
      env = studioProbe(renderer);
      scene.environment = env.texture;
    }
    scene.environmentRotation.y = -0.53;
    renderer.shadowMap.needsUpdate = true;
  }
  const timeout = window.setTimeout(() => pending.abort(), 4500);
  const ready = loadProbe(pending.signal)
    .then((texture) => {
      if (disposed) texture.dispose();
      else probe = texture;
    })
    .catch(() => {
      /* Generate the same lighting locally on older browsers. */
    })
    .finally(() => {
      clearTimeout(timeout);
      refresh();
    });
  function blend(
    studio: number,
    power: number,
    parallax: THREE.Vector2,
    drift: number,
    spread: number,
    sweep: number,
  ) {
    const frustum = key.shadow.camera;
    const extent = 0.48 + 1.46 * spread;
    if (extent !== frustum.right) {
      frustum.right = frustum.top = extent;
      frustum.left = frustum.bottom = -extent;
      frustum.updateProjectionMatrix();
    }
    // Shift the existing softbox reflection across bevels and brushed metal
    // without an environment capture, extra render pass or new shadow.
    scene.environmentRotation.y = -0.53 + studio * (0.16 * parallax.x + 0.48 * sweep);
    scene.environmentRotation.x = studio * (0.05 * parallax.y - 0.085 * drift);
    rim.position.x = 5.65 + studio * (0.65 * parallax.x + 1.65 * sweep);
    rim.position.y = 2.95 - studio * (0.35 * parallax.y - 0.38 * drift);
    scene.environmentIntensity = 0.23 + studio * 0.47;
    bounce.intensity = 0.18 + 0.23 * power - 0.05 * studio;
    rim.intensity = 0.24 + 0.96 * studio;
    key.intensity = 0.38 + 0.36 * power + 0.83 * studio;
    renderer.toneMappingExposure = 1.025 - studio * 0.18;
  }
  return {
    ready,
    refresh,
    blend,
    dispose() {
      disposed = true;
      clearTimeout(timeout);
      pending.abort();
      probe?.dispose();
      scene.environment = null;
      env?.dispose();
      key.shadow.dispose();
      scene.remove(key, key.target, rim, bounce);
    },
  };
}
