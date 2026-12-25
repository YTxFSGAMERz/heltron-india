import * as THREE from "three";
import { sectionIndex } from "./sectionIndex";
import { sectionOrbit } from "./sectionOrbit";
import { readPlate, sectionProjection } from "./sectionProjection";
import { fetchDedupedBuffer } from "./v2Preloader";

// The atlas holds actual Cycles pixels in display space, including the
// transparent silhouette. Resolve coverage in source coordinates *before*
// alpha blending. Filtering in atlas coordinates would bleed unrelated tiles
// into each other. No FXAA, tone mapping or second, sharper pass at rest.
const vertex = `
  uniform vec2 fit;
  varying vec2 point;
  void main(){
    point=vec2(uv.x,1.-uv.y);
    gl_Position=vec4(position.xy*fit,0.,1.);
  }`;
const fragment =
  readPlate +
  `
  uniform float weight, light;
  varying vec2 point;
  void main(){
    vec2 size=clamp(fwidth(point*resolution),vec2(1.),vec2(5.));
    if(any(greaterThan(abs(point-.5),vec2(.47))))discard;
    vec4 color=readPlate(point,size);
    float highlight=exp(-68.*pow(abs(point.x-.5-light*.39+.16*(point.y-.5)),2.));
    gl_FragColor=vec4(color.rgb*(1.+.058*highlight),weight*color.a);
  }`;

type SectionIndex = ReturnType<typeof sectionIndex>;

// On a large atlas the browser can synchronously convert an entire bitmap
// inside texSubImage2D. Copy the decoder's packed bytes unchanged. The two
// shaders can read BGRA as cheaply as RGBA, including partially covered edges.
async function packedImage(data: Uint8Array<ArrayBuffer>, index: SectionIndex, signal: AbortSignal) {
  if (index.size <= 768 || typeof ImageDecoder === "undefined") return;
  let decoder: ImageDecoder | undefined;
  try {
    decoder = new ImageDecoder({ type: "image/webp", colorSpaceConversion: "none", data });
    const { image } = await decoder.decode();
    try {
      const { width, height } = index;
      if (
        signal.aborted ||
        image.displayWidth !== width ||
        image.displayHeight !== height ||
        (image.format !== "RGBA" && image.format !== "BGRA")
      )
        return;
      const raw = new Uint8Array(width * height * 4);
      const [plane] = await image.copyTo(raw);
      if (signal.aborted || plane.offset || plane.stride !== width * 4) return;
      const pixels = new THREE.DataTexture(raw, width, height);
      return { pixels, bgra: image.format === "BGRA" };
    } finally {
      image.close();
    }
  } catch {
    // A browser can offer WebCodecs without supporting packed WebP.
  } finally {
    decoder?.close();
  }
}

async function decodeAtlas(source: ArrayBuffer, index: SectionIndex, signal: AbortSignal) {
  const encoded = new Uint8Array(source, index.image);
  const native = await packedImage(encoded, index, signal);
  if (native || signal.aborted) return native;
  const data = new Blob([encoded], { type: "image/webp" });
  const image = await createImageBitmap(data, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  if (image.width !== index.width || image.height !== index.height) {
    image.close();
    throw Error("Wrong atlas dimensions");
  }
  const pixels = new THREE.Texture(image);
  pixels.flipY = pixels.generateMipmaps = false;
  pixels.magFilter = pixels.minFilter = THREE.NearestFilter;
  return { pixels, bgra: false };
}

function plate(
  source: ArrayBuffer,
  index: SectionIndex,
  atlas: NonNullable<Awaited<ReturnType<typeof decodeAtlas>>>,
) {
  const { pixels, bgra } = atlas;
  const free = () => {
    if (pixels instanceof THREE.DataTexture) pixels.image.data = null;
    else pixels.image.close();
  };
  pixels.needsUpdate = true;
  // Re-fetch on context recovery. Keep neither 95 decoded images nor a
  // second CPU copy of the atlas after the single GPU upload.
  pixels.onUpdate = free;
  const map = new THREE.DataTexture(
    index.table,
    index.size / 16,
    index.size / 8,
    THREE.RedIntegerFormat,
    THREE.UnsignedShortType,
  );
  map.needsUpdate = true;
  return {
    pixels,
    bgra,
    map,
    index,
    transfer: source.byteLength,
    allocation: index.width * index.height * 4 + index.table.byteLength,
    dispose() {
      pixels.dispose();
      map.dispose();
      free();
    },
  };
}

export function sectionFilm(scene: THREE.Scene, renderer: THREE.WebGLRenderer, wake: () => void) {
  const uniforms = {
    pixels: { value: null as THREE.Texture | null },
    bgra: { value: false },
    addresses: { value: null as THREE.DataTexture | null },
    resolution: { value: 1 },
    weight: { value: 0 },
    light: { value: 0 },
    fit: { value: new THREE.Vector2(1, 1) },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.name = "Cycles section";
  mesh.frustumCulled = false;
  mesh.renderOrder = 10000;
  mesh.visible = false;
  scene.add(mesh);
  let loaded: ReturnType<typeof plate> | undefined;
  let relief: Awaited<ReturnType<typeof sectionOrbit>>;
  let projection: ReturnType<typeof sectionProjection> | undefined;
  let preparingOrbit = false;
  let request: AbortController | undefined;
  let url = "",
    model = "",
    suffix = "";
  let status: "idle" | "fetching" | "ready" | "live" = "idle";
  let timeout = 0;
  let frame = 0,
    amount = 0,
    changing = false,
    active = false;

  // Reversing the trip should not download the same pair a second time.
  // Hold only the last valid compressed sources for a short return visit.
  // Never retain a decoded image, mesh, texture or page table on exit.
  let cachedName = "";
  let cachedVariant = "";
  let frames: ArrayBuffer | undefined;
  let orbitData: ArrayBuffer | undefined;
  let expiry = 0;
  function clearSources() {
    frames = orbitData = undefined;
    cachedName = cachedVariant = "";
  }
  function release(keepSources = false) {
    window.clearTimeout(expiry);
    if (!keepSources) clearSources();
    window.clearTimeout(timeout);
    request?.abort();
    request = undefined;
    loaded?.dispose();
    projection?.dispose();
    projection = undefined;
    relief?.dispose();
    loaded = undefined;
    relief = undefined;
    preparingOrbit = false;
    uniforms.pixels.value = uniforms.addresses.value = null;
    frame = amount = 0;
    mesh.visible = active = changing = false;
    url = model = suffix = "";
    status = "idle";
  }
  async function read(path: string, signal: AbortSignal) {
    try {
      const source = frames ?? (await fetchDedupedBuffer(path, signal));
      if (signal.aborted) return;
      const index = sectionIndex(source);
      const image = await decodeAtlas(source, index, signal);
      if (!image) return;
      // Give input and rendering a chance between a large copy and its upload.
      if (image.pixels instanceof THREE.DataTexture)
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      // Transfer on decode, usually during X-ray. Waiting for the first
      // Cutaway draw makes it pay the entire texture upload as well.
      const next = plate(source, index, image);
      if (signal.aborted) return next.dispose();
      try {
        renderer.initTexture(next.pixels);
      } catch (error) {
        next.dispose();
        throw error;
      }
      frames = source;
      loaded = next;
      uniforms.pixels.value = loaded.pixels;
      uniforms.bgra.value = loaded.bgra;
      uniforms.addresses.value = loaded.map;
      uniforms.resolution.value = index.size;
      status = "ready";
    } catch {
      if (signal.aborted) return;
      // The interactive stencil stays available offline, in a browser
      // without ImageBitmap or after an incomplete asset transfer.
      frames = undefined;
      status = "live";
    }
    wake();
  }
  async function readOrbit(key: string, signal: AbortSignal) {
    const source = orbitData ?? (await fetchDedupedBuffer("/sections/section_" + key + ".glb", signal));
    const mesh = await sectionOrbit(source, signal);
    if (mesh && !signal.aborted) orbitData = source;
    return mesh;
  }
  function prepare(key: string, variant: "" | "-small" | "-lite") {
    if (!key) {
      if (url) {
        release(true);
        expiry = window.setTimeout(clearSources, 60_000);
      }
      return;
    }
    if (key === model && suffix === variant) return;
    release(cachedName === key);
    if (cachedVariant !== variant) frames = undefined;
    cachedName = key;
    cachedVariant = variant;
    const controller = new AbortController();
    request = controller;
    model = key;
    suffix = variant;
    url = "/sections/" + key + variant + ".bin";
    status = "fetching";
    const { signal } = controller;
    // A stalled secondary asset must not block the studio. Preserve the
    // half which did arrive and allow a fresh request on a later visit.
    timeout = window.setTimeout(() => {
      if (signal.aborted || (status !== "fetching" && !preparingOrbit)) return;
      controller.abort();
      if (status === "fetching") status = "live";
      preparingOrbit = false;
      wake();
    }, 12000);
    void read(url, signal).then(() => {
      if (!signal.aborted && !preparingOrbit) window.clearTimeout(timeout);
    });
    preparingOrbit = true;
    void readOrbit(key, signal)
      .then((model) => {
        if (!model) return;
        if (signal.aborted) return model.dispose();
        relief = model;
        scene.add(model.group);
      })
      .catch(() => {
        if (!signal.aborted) orbitData = undefined;
        // The physical stencil remains interactive if the orbit mesh was interrupted.
      })
      .finally(() => {
        if (signal.aborted) return;
        preparingOrbit = false;
        if (status !== "fetching") window.clearTimeout(timeout);
        wake();
      });
  }
  function show(
    cutaway: boolean,
    orbit: boolean,
    depth: number,
    aspect: number,
    dt: number,
    instant: boolean,
    lens: number,
    light: number,
  ) {
    const requested = cutaway && !orbit;
    const target = requested && loaded ? 1 : 0;
    // Cut directly at an optical tab change. Only the handoff between
    // captured and orbit views dissolves. Still mode changes instantly.
    if (instant || !cutaway || !active || (orbit && relief) || (target === 1 && !frame)) amount = target;
    else if (target > amount) amount = Math.min(1, amount + dt / 0.16);
    else if (target < amount) amount = Math.max(0, amount - dt / 0.12);
    active = cutaway;
    changing = amount !== target;
    mesh.visible = amount > 0;
    const index = THREE.MathUtils.clamp(Math.round(depth * 100), 3, 97);
    if (relief) {
      // The orbit mesh is typically smaller than the frame stream. It can
      // arrive first, but it must never flash in front of the fixed camera.
      relief.group.visible = cutaway && amount < 1 && (orbit || status !== "fetching");
      if (relief.group.visible) relief.pose(index);
    }
    if (cutaway && loaded) {
      frame = index;
      if (loaded.index.seek(frame)) loaded.map.needsUpdate = true;
      uniforms.fit.value.set(lens * Math.min(1, 1 / aspect), lens * Math.min(1, aspect));
      uniforms.light.value = light;
      uniforms.weight.value = THREE.MathUtils.smoothstep(amount, 0, 1);
    } else frame = 0;
    return mesh.visible ? uniforms.weight.value : 0;
  }
  return {
    surface: mesh,
    prepare,
    release,
    show,
    illuminate(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
      if (!relief?.group.visible || !loaded || !frame) return;
      projection ??= sectionProjection(
        relief.group,
        relief.height,
        loaded.pixels,
        loaded.map,
        loaded.index.size,
        loaded.bgra,
      );
      projection.update(renderer, scene, camera, frame);
    },
    get changing() {
      return changing;
    },
    get starting() {
      return status === "fetching";
    },
    get seated() {
      return amount === 1 || !!relief?.group.visible;
    },
    get waiting() {
      return active && (status === "fetching" || preparingOrbit);
    },
    snapshot() {
      return {
        status,
        url,
        frame,
        weight: amount,
        width: loaded?.index.size ?? 0,
        decode: loaded
          ? loaded.pixels instanceof THREE.DataTexture
            ? loaded.bgra
              ? "BGRA"
              : "RGBA"
            : "bitmap"
          : null,
        orbit: !!relief,
        solid: !!relief?.group.visible,
        cachedBytes: (frames?.byteLength ?? 0) + (orbitData?.byteLength ?? 0),
        transfer: loaded?.transfer ?? 0,
        allocation: (loaded?.allocation ?? 0) + (projection?.allocation ?? 0),
        indexBytes: loaded?.index.bytes ?? 0,
      };
    },
    dispose() {
      release();
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
