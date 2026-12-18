import * as THREE from "three";
import { bay } from "./residence";

// Shared by the fixed shot, the orbit rig and the projector. Blender looks
// down +Y, whereas the WebGL pedestal is rotated -90 degrees about Y.
export const sectionYaw = 0.512,
  sectionTilt = 0.282;

// The atlas stores actual Cycles pixels in display space, including the
// transparent silhouette. Resolve coverage in source coordinates before
// blending. Filtering in atlas coordinates would bleed unrelated tiles.
export const readPlate = `
  uniform sampler2D pixels;
  uniform bool bgra;
  uniform highp usampler2D addresses;
  uniform float resolution;
  vec4 platePixel(ivec2 p){
    const ivec2 cell=ivec2(16,8);
    int tile=int(texelFetch(addresses,p/cell,0).r);
    ivec2 at=ivec2(tile%128,tile/128)*cell+p%cell;
    vec4 color=texelFetch(pixels,at,0);
    return vec4(color.rgb*color.a,color.a);
  }
  vec4 readPlate(vec2 point,vec2 size){
    vec2 centre=point*resolution;
    vec2 low=centre-.5*size,high=centre+.5*size;
    ivec2 first=ivec2(floor(low)),last=ivec2(ceil(high));
    vec4 total=vec4(0.);
    for(int y=first.y;y<last.y;y++){
      float row=min(high.y,float(y+1))-max(low.y,float(y));
      for(int x=first.x;x<last.x;x++){
        float col=min(high.x,float(x+1))-max(low.x,float(x));
        total+=platePixel(ivec2(x,y))*(col*row);
      }
    }
    vec3 rgb=bgra ? total.bgr : total.rgb;
    return vec4(rgb/max(total.a,.00001),total.a/(size.x*size.y));
  }`;

// Project the captured light back onto the moving solids close to the
// original view. The depth test rejects hidden surfaces, so a newly exposed
// wall or rear panel retains its own PBR material and reflections.
const project = `
  if(plateAmount>0.) {
    vec3 fixedPoint = platePosition.xyz/platePosition.w*.5+.5;
    vec2 uvPlate = vec2(fixedPoint.x,1.-fixedPoint.y);
    vec2 footprint = clamp(fwidth(uvPlate*resolution),vec2(1.),vec2(3.));
    float depth = texture2D(plateDepth,fixedPoint.xy).r;
    float error = fixedPoint.z-depth;
    float slope = min(fwidth(fixedPoint.z),.002);
    float coverage = 1.-smoothstep(.00035+slope,.0015+slope,error);
    if(coverage>0. && all(lessThan(abs(uvPlate-.5),vec2(.47)))){
      vec4 lit=readPlate(uvPlate,footprint);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,lit.rgb,plateAmount*coverage*lit.a);
    }
  }`;

export function sectionProjection(
  group: THREE.Group,
  height: number,
  pixels: THREE.Texture,
  addresses: THREE.DataTexture,
  size: number,
  bgra: boolean,
) {
  const aim = bay.clone();
  aim.y += height * 0.5;
  const radius = Math.hypot(0.2525, 0.095, height * 0.5);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.32, 3);
  const ray = new THREE.Vector3(
    -Math.cos(sectionYaw) * Math.cos(sectionTilt),
    Math.sin(sectionTilt),
    Math.sin(sectionYaw) * Math.cos(sectionTilt),
  );
  camera.position.copy(aim).addScaledVector(ray, (radius * 1.045) / Math.sin(Math.PI / 10));
  camera.lookAt(aim);
  camera.layers.set(2);
  camera.updateMatrixWorld();
  const fixedView = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const side = size > 800 ? 704 : size > 640 ? 512 : 384;
  const target = new THREE.WebGLRenderTarget(side, side, {
    format: THREE.RedFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthTexture: new THREE.DepthTexture(side, side, THREE.UnsignedShortType),
  });
  const mask = new THREE.MeshDepthMaterial({ colorWrite: false });
  const direction = new THREE.Vector3();
  const uniforms = {
    fixedLens: { value: new THREE.Matrix4() },
    pixels: { value: pixels },
    bgra: { value: bgra },
    addresses: { value: addresses },
    resolution: { value: size },
    plateDepth: { value: target.depthTexture },
  };
  const shell = { value: 0 },
    plates = { value: 0 };
  group.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.layers.enable(2);
    const material: THREE.MeshStandardMaterial = node.material;
    // Keep the diffuse light on the front plate packs for longer. The
    // glossy shell and lid need their view-dependent reflections sooner.
    const front = /section|gauntlet|active mass|alloy|envelope/i.test(material.name);
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.uniforms.plateAmount = front ? plates : shell;
      shader.vertexShader =
        "uniform mat4 fixedLens; varying vec4 platePosition;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nplatePosition=fixedLens*mvPosition;",
        );
      shader.fragmentShader =
        "uniform sampler2D plateDepth; uniform float plateAmount; varying vec4 platePosition;\n" +
        readPlate +
        "\n" +
        shader.fragmentShader.replace(
          "#include <colorspace_fragment>",
          "#include <colorspace_fragment>\n" + project,
        );
    };
    material.needsUpdate = true;
  });
  let captured = -1;
  return {
    update(renderer: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.PerspectiveCamera, frame: number) {
      uniforms.fixedLens.value.multiplyMatrices(fixedView, eye.matrixWorld);
      const angle = direction.copy(eye.position).normalize().dot(ray);
      plates.value = THREE.MathUtils.smoothstep(angle, 0.57, 0.9998);
      shell.value = THREE.MathUtils.smoothstep(angle, 0.93, 0.9998);
      // The source camera is fixed. One depth pass per different plate
      // position suffices even through a complete 360 degree orbit.
      if (captured === frame || !plates.value) return;
      const previous = scene.overrideMaterial;
      const destination = renderer.getRenderTarget();
      const shadow = renderer.shadowMap.needsUpdate;
      scene.overrideMaterial = mask;
      renderer.shadowMap.needsUpdate = false;
      renderer.setRenderTarget(target);
      try {
        renderer.render(scene, camera);
        captured = frame;
      } finally {
        scene.overrideMaterial = previous;
        renderer.shadowMap.needsUpdate = shadow;
        renderer.setRenderTarget(destination);
      }
    },
    get allocation() {
      return captured < 0 ? 0 : side * side * 3;
    },
    dispose() {
      target.dispose();
      mask.dispose();
    },
  };
}
