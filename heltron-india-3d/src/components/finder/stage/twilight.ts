import * as THREE from "three";

/** High, fine cloud bands over the original CC0 foothills panorama.
 * Coordinates are directions, so clouds stay at infinity during the dolly. */
export function twilightDome(sky: THREE.Texture) {
  const material = new THREE.MeshBasicMaterial({
    map: sky,
    side: THREE.BackSide,
    color: new THREE.Color(0.324, 0.495, 0.818),
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 rayWS;\n" +
      shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `
      #include <worldpos_vertex>
      rayWS=(modelMatrix*vec4(transformed,1.)).xyz;
    `,
      );
    shader.fragmentShader =
      `
      varying vec3 rayWS;
      float hash12(vec2 p) {
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float baseNoise(vec2 point) {
        vec2 i=floor(point),f=fract(point);
        f=f*f*(3.-2.*f);
        return mix(mix(hash12(i), hash12(i+vec2(1.,0.)),f.x),
                   mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);
      }
      float cirrus(vec2 p) {
        mat2 warp=mat2(.846,-.405,.405,.846);
        float n=0.,strength=.54;
        for(int i=0;i<5;i++){
          n+=baseNoise(p)*strength;
          p=warp*p*2.37+1.745;
          strength*=.49;
        }
        return n;
      }
    ` +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
          vec2 band=vec2(vMapUv.x, clamp(.5+(vMapUv.y-.5)*(16./3.),.003,.997));
          diffuseColor *= texture2D(map, band);
        `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 v=normalize(rayWS-cameraPosition);
      vec2 xy=v.xz/max(.145,v.y+.157);
      vec2 p=vec2(xy.x+xy.y*.23,xy.y*2.62);
      float humidity=smoothstep(.23,.84,cirrus(p*2.27+.72));
      float cloud=smoothstep(.047,.20,v.y)*humidity;
      vec3 tint=mix(vec3(.453,.355,.363),vec3(.22,.29,.51),smoothstep(.07,.33,v.y));
      float high=smoothstep(.23,.69,v.y);
      outgoingLight=mix(outgoingLight, vec3(.048,.084,.187),high);
      outgoingLight=mix(outgoingLight,tint,.48*cloud);
      outgoingLight*=1.-cloud*.14;
      #include <opaque_fragment>
    `,
        );
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(66, 40, 24), material);
  dome.name = "Blue_hour";
  dome.rotation.y = 0.9;
  dome.scale.x = -1;
  // Draw last among opaque surfaces to skip all occluded fragments.
  dome.renderOrder = 8;
  sky.flipY = true;
  sky.wrapS = THREE.RepeatWrapping;
  sky.needsUpdate = true;
  return dome;
}
