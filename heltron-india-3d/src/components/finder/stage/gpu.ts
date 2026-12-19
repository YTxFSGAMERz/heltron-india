import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { fetchDedupedBuffer, getPreloadedBuffer, withV2Version } from "./v2Preloader";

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
export function loaders(renderer: THREE.WebGLRenderer) {
  // Default to compact WebP GLBs (48-83% smaller on wire than KTX2 and skips
  // the 585 KB Basis WASM transcoder). Opt in to KTX2 only with ?codec=ktx2.
  const wantKtx =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("codec") === "ktx2";
  const extensions = renderer.extensions;
  let compressed =
    wantKtx &&
    (extensions.has("EXT_texture_compression_bptc") ||
      extensions.has("WEBGL_compressed_texture_astc") ||
      extensions.has("WEBGL_compressed_texture_etc") ||
      (extensions.has("WEBGL_compressed_texture_s3tc") && extensions.has("WEBGL_compressed_texture_s3tc_srgb")));
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const inflight = new Map<string, Promise<GLTF>>();
  let transcoder: KTX2Loader | undefined;
  let releaseAfter = 0,
    active = 0,
    closed = false;
  function release() {
    if (active || !transcoder) return;
    if (!closed && compressed) {
      transcoder.workerPool.dispose();
      return;
    }
    if (transcoder.transcoderPending) transcoder.dispose();
    transcoder = undefined;
  }
  async function read(name: string): Promise<GLTF> {
    const existing = inflight.get(name);
    if (existing) return existing;
    const path = "/models/" + name + ".glb";
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const task = (async (): Promise<GLTF> => {
      if (!compressed) {
        const buf = await fetchDedupedBuffer(path);
        return loader.parseAsync(buf.slice(0), "");
      }
      window.clearTimeout(releaseAfter);
      active++;
      try {
        transcoder ??= new KTX2Loader().setTranscoderPath("/basis/").setWorkerLimit(1).detectSupport(renderer);
        loader.setKTX2Loader(transcoder);
        const [request] = await Promise.allSettled([
          loader.loadAsync(withV2Version("/gpu" + path)),
          transcoder.init(),
        ]);
        if (request.status === "rejected") throw request.reason;
        const model = request.value;
        const maps = await model.parser.getDependencies("texture");
        if (maps.some((texture) => !texture)) {
          disposeTree(model.scene);
          throw Error("Incomplete compressed textures for " + name);
        }
        return model;
      } catch (error) {
        if (closed) throw error;
        compressed = false;
        const buf = await fetchDedupedBuffer(path);
        return loader.parseAsync(buf.slice(0), "");
      } finally {
        active--;
        if (!active) {
          if (closed) release();
          else releaseAfter = window.setTimeout(release, 360);
        }
      }
    })();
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
      return compressed;
    },
    async model(name: string) {
      const { scene } = await read(name);
      scene.name = name;
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        // Avoid duplicate transparent back-face passes on small-screen hardware.
        o.material.forceSinglePass = true;
        if (o.material.map) o.material.map.anisotropy = anisotropy;
        if (o instanceof THREE.InstancedMesh) o.computeBoundingSphere();
      });
      return scene;
    },
    async image(path: string) {
      const pre = getPreloadedBuffer(path);
      if (pre) {
        const mime = path.endsWith(".webp") ? "image/webp" : "image/png";
        const url = URL.createObjectURL(new Blob([pre], { type: mime }));
        try {
          const t = await images.loadAsync(url);
          t.colorSpace = THREE.SRGBColorSpace;
          t.flipY = false;
          t.anisotropy = anisotropy;
          return t;
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      const t = await images.loadAsync(withV2Version(path));
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.anisotropy = anisotropy;
      return t;
    },
    dispose() {
      closed = true;
      window.clearTimeout(releaseAfter);
      release();
    },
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
export function studioLight(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  let env: THREE.WebGLRenderTarget | undefined;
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
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    // Cooler, darker studio walls and two long strip boxes. These are
    // convolved once into the existing reflection map and cost no live draws.
    for (const item of room.children) {
      if (item instanceof THREE.Mesh && item.material instanceof THREE.MeshStandardMaterial)
        item.material.color.setRGB(0.34, 0.365, 0.41);
    }
    const strips = new THREE.PlaneGeometry();
    const strip = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      r: number,
      g: number,
      b: number,
    ) => {
      const card = new THREE.Mesh(strips, new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }));
      card.position.set(x, y, z);
      card.scale.set(w, h, 1);
      card.lookAt(0, 3.5, 0);
      room.add(card);
    };
    strip(-9, 4.5, -6, 1.6, 10, 8.1, 7.9, 7.4);
    strip(7, 5.1, 7, 1.9, 10, 4.3, 6.8, 9.4);
    strip(-1.5, 10, 3, 8, 2.2, 3.2, 3.55, 4.25);
    const fresh = pmrem.fromScene(room, 0.035, 0.1, 50, { size: 128 });
    scene.environment = fresh.texture;
    scene.environmentRotation.y = -0.53;
    env?.dispose();
    env = fresh;
    room.dispose();
    pmrem.dispose();
    renderer.shadowMap.needsUpdate = true;
  }
  refresh();
  function blend(studio: number, power: number, parallax: THREE.Vector2, drift: number, spread: number) {
    const frustum = key.shadow.camera;
    const extent = 0.48 + 1.46 * spread;
    if (extent !== frustum.right) {
      frustum.right = frustum.top = extent;
      frustum.left = frustum.bottom = -extent;
      frustum.updateProjectionMatrix();
    }
    scene.environmentRotation.y = -0.53 + studio * 0.16 * parallax.x;
    scene.environmentRotation.x = studio * (0.05 * parallax.y - 0.085 * drift);
    rim.position.x = 5.65 + studio * 0.65 * parallax.x;
    rim.position.y = 2.95 - studio * (0.35 * parallax.y - 0.38 * drift);
    scene.environmentIntensity = 0.23 + studio * 0.47;
    bounce.intensity = 0.18 + 0.23 * power - 0.05 * studio;
    rim.intensity = 0.24 + 0.96 * studio;
    key.intensity = 0.38 + 0.36 * power + 0.83 * studio;
    renderer.toneMappingExposure = 1.025 - studio * 0.18;
  }
  return {
    refresh,
    blend,
    dispose() {
      scene.environment = null;
      env?.dispose();
      key.shadow.dispose();
      scene.remove(key, key.target, rim, bounce);
    },
  };
}
