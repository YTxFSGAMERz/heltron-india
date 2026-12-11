import * as THREE from "three";

export function createSurface(host: HTMLDivElement, alpha = true) {
  const renderer = new THREE.WebGLRenderer({
    alpha,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0, 0);
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  let visible = false,
    disposed = false,
    raf = 0,
    previous = 0;
  let renderFrame: (dt: number) => boolean = () => false;
  let resizeScene: (width: number, height: number) => void = () => {};
  function frame(now: number) {
    raf = 0;
    if (disposed || !visible || document.hidden) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    if (renderFrame(dt)) invalidate();
  }
  function invalidate() {
    if (!raf && !disposed && visible && !document.hidden)
      raf = requestAnimationFrame(frame);
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    resizeScene(w, h);
    invalidate();
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    previous = 0;
    invalidate();
  });
  const sizeObserver = new ResizeObserver(resize);
  function visibility() {
    previous = 0;
    invalidate();
  }
  observer.observe(host);
  sizeObserver.observe(host);
  document.addEventListener("visibilitychange", visibility);
  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    sizeObserver.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    disposeObject(scene);
    renderer.dispose();
    renderer.domElement.remove();
  }
  return {
    renderer,
    scene,
    invalidate,
    dispose,
    start(draw: typeof renderFrame, onResize: typeof resizeScene) {
      renderFrame = draw;
      resizeScene = onResize;
      resize();
    },
  };
}
export function disposeObject(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>(),
    textures = new Set<THREE.Texture>();
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry.dispose();
    for (const mat of Array.isArray(obj.material)
      ? obj.material
      : [obj.material])
      materials.add(mat);
  });
  for (const mat of materials) {
    for (const value of Object.values(mat))
      if (value instanceof THREE.Texture) textures.add(value);
    mat.dispose();
  }
  for (const tex of textures) tex.dispose();
}
