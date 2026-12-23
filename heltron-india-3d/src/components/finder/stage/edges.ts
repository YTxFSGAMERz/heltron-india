import * as THREE from "three";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

// Symmetric, sub-pixel offsets in sixteenths of a device pixel. The first
// four and the full eight each have a zero centroid. Never move a mesh or
// the actual camera used for picking.
const grid = [-7, -1, 1, -7, 7, 1, -1, 7, -5, 3, 3, 5, 5, -3, -3, -5] as const;

// A held camera can see a moving fan, a blinking LED or a flow of ions.
// Resolve the still surroundings once and shade only the live area on
// subsequent frames. Work in drawing-buffer pixels, with the GL origin.
function liveWindows(renderer: THREE.WebGLRenderer, viewport: THREE.Vector4) {
  const a = new THREE.Vector4(),
    b = new THREE.Vector4(),
    pixel = new THREE.Vector3();
  const scissor = new THREE.Vector4();
  let area = 1;
  function project(box: THREE.Box3 | undefined, rect: THREE.Vector4, camera: THREE.PerspectiveCamera) {
    rect.set(viewport.z, viewport.w, 0, 0);
    if (!box) return;
    const { min, max } = box;
    for (let i = 0; i < 8; i++) {
      pixel.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).project(camera);
      if (pixel.z > 1 || pixel.z < -1) {
        rect.set(0, 0, viewport.z, viewport.w);
        return;
      }
      const x = (pixel.x * 0.5 + 0.5) * viewport.z;
      const y = (pixel.y * 0.5 + 0.5) * viewport.w;
      rect.x = Math.min(rect.x, Math.floor(x) - 10);
      rect.y = Math.min(rect.y, Math.floor(y) - 10);
      rect.z = Math.max(rect.z, Math.ceil(x) + 10);
      rect.w = Math.max(rect.w, Math.ceil(y) + 10);
    }
    if (rect.z <= 0 || rect.w <= 0 || rect.x >= viewport.z || rect.y >= viewport.w)
      rect.set(viewport.z, viewport.w, 0, 0);
  }
  return {
    a,
    b,
    get area() {
      return area;
    },
    measure(camera: THREE.PerspectiveCamera, first: THREE.Box3, second?: THREE.Box3) {
      project(first, a, camera);
      project(second, b, camera);
      // Supply the FXAA endpoint search with real neighbourhood samples at
      // the boundary. A missing or near-clipped window uses the full view.
      const left = Math.max(0, Math.min(a.x, b.x) - 12);
      const bottom = Math.max(0, Math.min(a.y, b.y) - 12);
      const w = Math.min(viewport.z, Math.max(a.z, b.z) + 12) - left;
      const h = Math.min(viewport.w, Math.max(a.w, b.w) + 12) - bottom;
      area = w > 0 && h > 0 ? (w * h) / (viewport.z * viewport.w) : 1;
      scissor.set(left, bottom, w, h).multiplyScalar(1 / renderer.getPixelRatio());
    },
    begin() {
      if (area >= 1) return;
      renderer.setScissor(scissor);
      renderer.setScissorTest(true);
    },
    end() {
      if (area < 1) renderer.setScissorTest(false);
    },
  };
}

// Preserve the premultiplied, display-referred colour already written to the
// canvas. Keep film grain, text and seams out of the edge search when possible.
const resolve = /* glsl */ `
  vec2 uv = gl_FragCoord.xy * resolution.xy;
  bool quiet = (regionMode == 1 || regionMode == 2) && !covers(activeA) && !covers(activeB);
  if (regionMode == 2 && quiet) {
    gl_FragColor = texture2D(history, uv);
    return;
  }
  vec4 raw = Sample(tDiffuse, uv);
  vec4 n = Sample(tDiffuse, uv + vec2(0., resolution.y));
  vec4 e = Sample(tDiffuse, uv + vec2(resolution.x, 0.));
  vec4 s = Sample(tDiffuse, uv - vec2(0., resolution.y));
  vec4 w = Sample(tDiffuse, uv - vec2(resolution.x, 0.));
  vec4 lo = min(raw, min(min(n, s), min(e, w)));
  vec4 hi = max(raw, max(max(n, s), max(e, w)));
  vec3 range = hi.rgb - lo.rgb;
  float contrast = max(range.r, max(range.g, range.b));

  // Slight local contrast for wood, fine printing and edge bevels. Clamp
  // every channel to the actual neighbours, including at the alpha boundary.
  vec3 high = raw.rgb - .25 * (n.rgb + e.rgb + s.rgb + w.rgb);
  float detail = .32 * smoothstep(.008,.085,contrast) * (1.-smoothstep(.22,.62,contrast));
  // FXAA's weighted luminance range cannot exceed the largest RGB range
  // above. Skip the second neighbourhood search on low-contrast surfaces.
  vec4 colour = blendWeight == 0. && contrast >= _ContrastThreshold
    ? ApplyFXAA(tDiffuse,resolution.xy,uv) : raw;
  colour.rgb = clamp(colour.rgb + high * detail, lo.rgb, hi.rgb);
  if (blendWeight > 0.) {
    vec4 prev = texture2D(history, uv);
    // The fan, current and foliage can move within a stationary frame.
    // Reject old colours as soon as they leave the local footprint.
    if (live && !quiet) prev = clamp(prev, lo - .008, hi + .008);
    colour = mix(colour,prev,blendWeight);
  } else if (regionMode == 3) {
    // Wind and a travelling pulse can cross the whole view. Keep the
    // detailed still as a guide and switch immediately to a fresh spatial
    // sample wherever the current surface no longer matches that guide.
    vec4 guide = texture2D(history, uv);
    vec4 delta = abs(guide - colour);
    float change = max(max(delta.r,delta.g),max(delta.b,delta.a));
    colour = mix(guide,colour,smoothstep(.012,.084,change));
  }
  gl_FragColor = colour;
`;

// Chrome/Linux uses a single-sampled canvas. During travel use one spatial
// pass. At rest refine edges with successive projected samples, without a
// supersized colour/depth/stencil buffer or a second canvas. Native MSAA
// platforms keep their hardware resolve and allocate neither texture.
export function edgeFilter(renderer: THREE.WebGLRenderer) {
  if (renderer.getContextAttributes().antialias) return;
  const frame = new THREE.FramebufferTexture(1, 1);
  const history = new THREE.FramebufferTexture(1, 1);
  frame.minFilter = frame.magFilter = THREE.LinearFilter;
  const pixel = new THREE.Vector2();
  const viewport = new THREE.Vector4();
  const bounds = new THREE.Vector4();
  const windows = liveWindows(renderer, viewport);
  const regionMode = { value: 0 };
  const amount = { value: 0 },
    live = { value: false },
    previous = { value: frame };
  const material = new THREE.ShaderMaterial({
    name: "StageEdges",
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    toneMapped: false,
    uniforms: {
      tDiffuse: { value: frame },
      resolution: { value: pixel },
      region: { value: bounds },
      activeA: { value: windows.a },
      activeB: { value: windows.b },
      regionMode,
      history: previous,
      blendWeight: amount,
      live,
    },
    vertexShader: FXAAShader.vertexShader,
    // The travelling aperture can occupy just the top left of the buffer.
    fragmentShader:
      `
      uniform vec4 region, activeA, activeB;
      uniform sampler2D history;
      uniform float blendWeight;
      uniform bool live;
      uniform int regionMode;
      bool covers(vec4 r) {
        return all(greaterThanEqual(gl_FragCoord.xy,r.xy)) && all(lessThanEqual(gl_FragCoord.xy,r.zw));
      }
      ` +
      FXAAShader.fragmentShader
        .replace(
          "return texture( tex2D, uv );",
          `
          vec2 p=clamp(uv,region.xy,region.zw);
          vec4 tap=texture(tex2D,p);
          return regionMode==4 ? .5*(tap+texture(history,p)) : tap;
        `,
        )
        .replace("_SubpixelBlending = 1.0", "_SubpixelBlending = 0.5")
        .replace("gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );", resolve),
  });
  const quad = new FullScreenQuad(material);
  let first: THREE.Box3 | undefined, second: THREE.Box3 | undefined;
  let hasHistory = false;
  function saveHistory() {
    renderer.copyFramebufferToTexture(history);
    hasHistory = true;
  }
  let samples = 0,
    x = 0,
    y = 0,
    enabled = false;
  return {
    // The post-process uses its own orthographic camera, independent of
    // all home materials. Link its shader before the very first canvas draw.
    async prepare() {
      // FullScreenQuad draws a triangle with UVs and *no normals*. Three
      // includes normal attributes in the cache key even for identical
      // fragment source, so a regular plane would link again on first draw.
      const quadGeometry = new THREE.PlaneGeometry(2, 2).deleteAttribute("normal");
      try {
        await renderer.compileAsync(
          new THREE.Mesh(quadGeometry, material),
          new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        );
      } finally {
        quadGeometry.dispose();
      }
    },
    get hasHistory() {
      return hasHistory;
    },
    get samples() {
      return samples;
    },
    reset() {
      samples = 0;
      regionMode.value = 0;
    },
    // Still and Efficient do not refine at rest. A drag can still use two
    // simultaneous samples, but the extra buffer is unnecessary afterwards.
    releaseHistory() {
      if (!hasHistory) return;
      samples = 0;
      previous.value = frame;
      history.dispose();
      history.needsUpdate = true;
      hasHistory = false;
    },
    // A single moving grid cannot borrow light from a previous camera
    // pose. Resolve a symmetric pair *within* the current animation frame
    // using the existing textures, with the same edge quality at rest.
    pair(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
      samples = 0;
      regionMode.value = 4;
      previous.value = history;
      amount.value = 0;
      const matrix = camera.projectionMatrix.elements;
      const ox = matrix[8],
        oy = matrix[9];
      matrix[8] = ox - 0.5 / viewport.z;
      matrix[9] = oy - 0.5 / viewport.w;
      renderer.render(scene, camera);
      saveHistory();
      matrix[8] = ox + 0.5 / viewport.z;
      matrix[9] = oy + 0.5 / viewport.w;
      renderer.render(scene, camera);
      renderer.copyFramebufferToTexture(frame);
      matrix[8] = ox;
      matrix[9] = oy;
      quad.render(renderer);
    },
    get activeArea() {
      return regionMode.value === 2 ? windows.area : 1;
    },
    resize() {
      const { width, height } = renderer.domElement;
      samples = 0;
      for (const t of [frame, history]) {
        if (t.image.width === width && t.image.height === height) continue;
        t.dispose();
        if (t === history) hasHistory = false;
        t.image.width = width;
        t.image.height = height;
        t.needsUpdate = true;
      }
      pixel.set(1 / width, 1 / height);
      const v = renderer.getCurrentViewport(viewport);
      bounds.set(
        (v.x + 0.5) * pixel.x,
        (v.y + 0.5) * pixel.y,
        (Math.min(v.x + v.z, width) - 0.5) * pixel.x,
        (Math.min(v.y + v.w, height) - 0.5) * pixel.y,
      );
    },
    begin(
      camera: THREE.PerspectiveCamera,
      stable: boolean,
      restart: boolean,
      animated: boolean,
      primary?: THREE.Box3,
      secondary?: THREE.Box3,
    ) {
      // At most 6 MiB of history. Never accumulate over a camera move, an
      // interaction, a model swap, a resize, reduced motion or efficient mode.
      enabled = stable && frame.image.width * frame.image.height <= 1572864;
      if (restart || !enabled || primary !== first || secondary !== second) samples = 0;
      first = primary;
      second = secondary;
      live.value = animated;
      const selective = enabled && animated && first;
      if (selective && !samples) windows.measure(camera, selective, second);
      regionMode.value = selective ? (samples >= 9 ? 2 : 1) : animated && samples >= 9 ? 3 : 0;
      const matrix = camera.projectionMatrix.elements;
      x = matrix[8];
      y = matrix[9];
      if (regionMode.value === 2) windows.begin();
      else if (samples && samples < 9) {
        const i = ((samples - 1) & 7) * 2;
        matrix[8] += grid[i] / (8 * viewport.z);
        matrix[9] += grid[i + 1] / (8 * viewport.w);
      }
    },
    draw(camera: THREE.PerspectiveCamera) {
      const matrix = camera.projectionMatrix.elements;
      matrix[8] = x;
      matrix[9] = y;
      const resolved = regionMode.value >= 2;
      if (regionMode.value === 2) windows.end();
      const weight = resolved ? 0 : samples / (samples + 1);
      amount.value = live.value ? Math.min(0.875, weight) : weight;
      previous.value = samples ? history : frame;
      renderer.copyFramebufferToTexture(frame);
      quad.render(renderer);
      if (enabled) {
        if (!resolved) saveHistory();
        samples++;
      }
      return enabled && !live.value && samples < 9;
    },
    dispose() {
      quad.dispose();
      material.dispose();
      frame.dispose();
      history.dispose();
    },
  };
}
