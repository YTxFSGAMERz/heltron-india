import * as T from "three";
import take from "../../../public/finder/entrance/flow/take.json";

type FrameCamera = (entry: number, eye: T.Vector3, aim: T.Vector3) => void;

// Display the sampled Flow camera in world coordinates so a head turn still turns the view.
export function createApproachFilm(root: T.Group, frameCamera: FrameCamera, invalidate: () => void) {
  const lens = new T.PerspectiveCamera(53, 1.6, 0.03, 180);
  const aim = new T.Vector3();
  const uniforms = {
    sheet: { value: null as T.Texture | null },
    tile: { value: new T.Vector2() },
    opacity: { value: 1 },
    lamp: { value: 0 },
    lampUV: { value: new T.Vector2() },
  };
  const material = new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms,
    vertexShader: `varying vec2 pos;
      void main(){ pos=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D sheet; uniform vec2 tile,lampUV;
      uniform float opacity,lamp; varying vec2 pos;
      void main(){
        vec2 uv=(tile+clamp(pos,vec2(.00053,.00084),vec2(.99947,.99916)))*.5;
        vec3 color=texture2D(sheet,uv).rgb;
        vec2 d=(pos-lampUV)*vec2(1.6,1.);
        color+=lamp*exp(-dot(d,d)*1050.)*vec3(.46,.22,.055)*(color+.18);
        gl_FragColor=vec4(color,opacity);
        #include <colorspace_fragment>
      }`,
  });
  const panel = new T.Mesh(new T.PlaneGeometry(1, 1), material);
  panel.name = "Flow approach photographic projection";
  panel.renderOrder = 27;
  panel.visible = false;
  root.add(panel);
  const sheets = new Map<number, T.Texture>();
  const loading = new Set<number>();
  const failed = new Set<number>();
  const loader = new T.TextureLoader();
  let current = 0, previous = 0, lampOn = false, disposed = false;
  function loadSheet(index: number) {
    if (index < 0 || index >= Math.ceil(take.frames / 4) || sheets.has(index) ||
        loading.has(index) || failed.has(index) || loading.size >= 2) return;
    loading.add(index);
    loader.load(`/finder/entrance/flow/take-${index}.webp`, map => {
      loading.delete(index);
      if (disposed) { map.dispose(); return; }
      map.colorSpace = T.SRGBColorSpace;
      map.generateMipmaps = false;
      map.minFilter = T.LinearFilter;
      sheets.set(index, map);
      draw();
      invalidate();
    }, undefined, () => {
      loading.delete(index);
      failed.add(index);
      if (!disposed) { draw(); invalidate(); }
    });
  }
  function draw() {
    panel.visible = false;
    panel.userData.pending = false;
    if (current > .51) return;
    const u = T.MathUtils.clamp(current / .5, 0, 1);
    const index = Math.round(u * (take.frames - 1));
    const page = Math.floor(index / 4);
    for (const [key, map] of sheets) {
      if (Math.abs(key - page) > 2) { map.dispose(); sheets.delete(key); }
    }
    loadSheet(page);
    loadSheet(page + (current < previous ? -1 : 1));
    const map = sheets.get(page);
    panel.userData.pending = !map && !failed.has(page);
    if (!map) return;
    const entry = .5 * index / (take.frames - 1);
    frameCamera(entry, lens.position, aim);
    lens.lookAt(aim);
    const distance = T.MathUtils.lerp(11, 6, u);
    const height = 2 * distance * Math.tan(T.MathUtils.degToRad(T.MathUtils.lerp(53, 64, entry)) / 2);
    panel.position.copy(lens.position);
    panel.quaternion.copy(lens.quaternion);
    panel.translateZ(-distance);
    panel.scale.set(height * 1.6, height, 1);
    panel.visible = true;
    uniforms.sheet.value = map;
    uniforms.tile.value.set(index % 2, 1 - Math.floor(index % 4 / 2));
    uniforms.lamp.value = Number(lampOn);
    uniforms.lampUV.value.set(T.MathUtils.lerp(.464,.335,u), T.MathUtils.lerp(.453,.510,u));
    uniforms.opacity.value = T.MathUtils.smoothstep(u,0,.05) * (1-T.MathUtils.smoothstep(u,.95,1));
  }
  material.addEventListener("dispose", () => {
    disposed = true;
    for (const map of sheets.values()) map.dispose();
    sheets.clear();
  });
  return (entry: number, light: boolean) => {
    if (entry !== current) previous = current;
    current = entry; lampOn = light;
    draw();
  };
}
