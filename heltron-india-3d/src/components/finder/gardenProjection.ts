import * as T from "three";
import approachCamera from "../../../public/finder/entrance/approach-camera.json";
import gardenCamera from "../../../public/finder/entrance/garden-camera.json";

// Reconstruct the photographed surfaces in garden coordinates from the depth of the matching live camera.
// A head turn changes the view matrix. A forward step exposes new geometry at depth discontinuities.
function photographicSurface(root: T.Group, loader: T.TextureLoader, camera: typeof gardenCamera, name: string,
  photograph: string, depthFile: string, renderOrder: number) {
  const photo = loader.load(`/finder/entrance/${photograph}`);
  photo.colorSpace = T.SRGBColorSpace;
  photo.anisotropy = 4;
  const depth = loader.load(`/finder/entrance/${depthFile}`);
  depth.magFilter=depth.minFilter=T.NearestFilter;depth.generateMipmaps=false;
  const uniforms={
    photograph:{value:photo},depthMap:{value:depth},
    sourceWorld:{value:new T.Matrix4().fromArray(camera.world)},
    sourceInverse:{value:new T.Matrix4().fromArray(camera.inverseProjection)},
    reveal:{value:0},amount:{value:1},travel:{value:0},lamp:{value:0},lampUV:{value:new T.Vector2(...camera.lamp as [number,number])}
  };
  const unpack="float readZ(vec2 uv){vec2 v=texture2D(depthMap,uv).rg;return max(.1,(v.r*65280.+v.g*255.)*75./65535.);}";
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,
    vertexShader:`uniform sampler2D depthMap;uniform mat4 sourceWorld,sourceInverse;
      varying vec2 sourceUV;varying float axialDepth;
      ${unpack}
      void main(){sourceUV=uv;axialDepth=readZ(uv);vec4 ray=sourceInverse*vec4(2.*uv-1.,0.,1.);
        vec3 optical=ray.xyz*(-axialDepth/ray.z);
        gl_Position=projectionMatrix*viewMatrix*sourceWorld*vec4(optical,1.);}`,
    fragmentShader:`uniform sampler2D photograph,depthMap;uniform float amount,travel,lamp,reveal;uniform vec2 lampUV;
      varying vec2 sourceUV;varying float axialDepth;
      ${unpack}
      void main(){float z=readZ(sourceUV);
        float stable=1.-smoothstep(.014,.13,abs(z-axialDepth)/max(z,1.));
        vec2 edge=min(sourceUV,1.-sourceUV);
        float frame=mix(1.,smoothstep(.0,.023,min(edge.x,edge.y)),smoothstep(.0,.08,travel));
        // Reveal the live room through the sliding bay, then clear the surrounding facade.
        float distanceToDoor=abs(sourceUV.x-.64);
        float threshold=mix(-.07,.72,reveal);
        float covering=smoothstep(threshold-.055,threshold+.055,distanceToDoor);
        float opacity=amount*covering*frame*mix(1.,stable,smoothstep(.0,.15,travel));
        vec2 d=(sourceUV-lampUV)*vec2(1.6,1.);
        float glow=exp(-dot(d,d)*1050.);
        vec3 col=texture2D(photograph,sourceUV).rgb;
        col+=lamp*glow*vec3(.46,.22,.055)*(col+.18);
        gl_FragColor=vec4(col,opacity);
        #include <colorspace_fragment>
      }`
  });
  const shell=new T.Mesh(new T.PlaneGeometry(2,2,240,150),mat);
  shell.name = name + " photographic projection";
  shell.frustumCulled = false;
  shell.renderOrder = renderOrder;
  root.add(shell);
  mat.addEventListener("dispose", () => { photo.dispose(); depth.dispose(); });
  return (opacity: number, distance: number, lampOn: boolean, reveal = 0) => {
    shell.visible = opacity > 0.001 && !!photo.image && !!depth.image;
    uniforms.reveal.value = reveal;
    uniforms.amount.value = opacity;
    uniforms.travel.value = distance;
    uniforms.lamp.value = Number(lampOn);
  };
}

export function gardenProjection(root: T.Group, loader: T.TextureLoader) {
  const wide = photographicSurface(root, loader, gardenCamera, "Garden", "garden-at-dusk.webp", "garden-depth.png", 25);
  const terrace = photographicSurface(root, loader, approachCamera, "Terrace", "terrace-at-dusk.webp", "approach-depth.png", 26);
  return (entry: number, lampOn: boolean) => {
    const nearDoor = T.MathUtils.smoothstep(entry, 0.20, 0.39);
    const enteringRoom = T.MathUtils.smoothstep(entry, 0.54, 0.79);
    wide(1 - T.MathUtils.smoothstep(entry, 0.28, 0.43), entry, lampOn);
    terrace(enteringRoom < 1 ? nearDoor : 0, Math.abs(entry - 0.5), lampOn, enteringRoom);
  };
}
