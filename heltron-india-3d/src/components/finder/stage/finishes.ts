import type * as THREE from "three";

type Shader = Parameters<THREE.MeshStandardMaterial["onBeforeCompile"]>[0];

// The lighting studio, the counter by the inverter and the inspection
// close-ups use the same surfaces. Coordinates are measured in metres,
// before the moving assembly's translation. Instance spacing does not
// stretch the weave, and no additional texture is needed for these details.
const prelude = /* glsl */ `
  varying vec3 stockPoint;
  float micrograin(vec3 p) {
    vec3 cell = fract(floor(p)*vec3(.1031,.1030,.0973));
    cell += dot(cell,cell.yxz + 33.33);
    vec3 footprint = fwidth(p);
    return (fract((cell.x+cell.y)*cell.z)-.5)
      *(1.-smoothstep(.5,2.,max(footprint.x,max(footprint.y,footprint.z))));
  }
  float fluting(float t) {
    float w = fwidth(t);
    return cos(t*6.2831853)*(1.-smoothstep(.17,.51,w));
  }
`;
const finish = {
  // Tiny stipple in injection-moulded plastic, directional highlights
  // on the lid and a cooler return from the shadow side of the sweep.
  shell: `
    float grain = micrograin(stockPoint*1180.);
    vec3 n = inverseTransformDirection(normal,viewMatrix);
    float edge = clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    vec3 shade = mix(vec3(.725,.794,.866),vec3(1.),smoothstep(-.58,.91,-n.x+n.y*.5));
    float rebate = smoothstep(-.16,-.046,stockPoint.y);
    outgoingLight *= shade*(.822+rebate*.178+grain*.064);
    outgoingLight += vec3(.036,.058,.089)*edge*edge;
  `,
  lid: `
    float edge = clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    float frost = micrograin(stockPoint*690.);
    outgoingLight *= vec3(.87,.91,1.)*(1.+frost*.095);
    outgoingLight += vec3(.018,.029,.045)*edge*edge;
  `,
  metal: `
    float roll = fluting(dot(stockPoint,vec3(162.,512.,38.)));
    float grain = micrograin(stockPoint*1270.);
    outgoingLight *= (1.+roll*.041+grain*.10);
  `,
  membrane: `
    // Fine raised ribs in the porous wrap. Their footprint falls back
    // to the paper colour when the ribs are too small to resolve.
    float ridge = fluting(stockPoint.z*255.);
    float grain = micrograin(stockPoint*874.);
    float wrap = abs(inverseTransformDirection(normal,viewMatrix).x);
    float lip=smoothstep(.052,.13,abs(stockPoint.y));
    outgoingLight *= (.834+grain*.105+.15*ridge*wrap+.124*lip)*vec3(.90,.963,1.);
    outgoingLight += vec3(.012,.041,.084)*lip*(1.-wrap);
  `,
  woven: `
    float warp = fluting((stockPoint.y+stockPoint.z)*355.);
    float weft = fluting((stockPoint.y-stockPoint.z)*355.);
    float thread = .16*warp*weft+.08*(warp+weft);
    float rim = 1.-abs(dot(normal,normalize(vViewPosition)));
    float fill=.885+.115*smoothstep(-.135,.094,stockPoint.y);
    float fibre=.10*micrograin(stockPoint*1390.);
    outgoingLight *= (.88+thread+.11*rim+fibre)*vec3(.98,.945,.871)*fill;
  `,
  electrolyte: `
    float edge = clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    vec3 n = inverseTransformDirection(normal,viewMatrix);
    float base=smoothstep(-.143,.03,stockPoint.y);
    outgoingLight *= vec3(.64,.99,1.04)*(.55+.61*base);
    outgoingLight += vec3(.06,.29,.36)*(edge*edge+.38*abs(n.y));
    diffuseColor.a = min(.45,diffuseColor.a + .18*edge*edge+.045*abs(n.y));
  `,
  lens: `
    // The transparent cap is under 2 cm across. Reconstruct the dome
    // normal for the tiny glint without another refractive render pass.
    vec2 local=stockPoint.zx*107.;
    float radius=length(local);
    vec3 v=normalize((vec4(normalize(vViewPosition),0.)*viewMatrix).xyz);
    vec3 n=normalize(vec3(local.y*.73,.91-.47*radius,local.x*.73));
    vec3 r=reflect(-v,n);
    float glint=pow(max(0.,dot(r,normalize(vec3(.28,.91,-.24)))),14.);
    float rim=pow(1.-max(0.,dot(v,n)),3.);
    outgoingLight=vec3(.125,.217,.348)*(.41+.87*rim)+vec3(.95,.99,1.)*glint;
    diffuseColor.a=clamp(.105+.58*glint+.62*rim,.105,.85);
  `,
  reading: `
    float ring=length(stockPoint.xz)*108.;
    float inner=1.-smoothstep(.28,.87,ring);
    outgoingLight*=.195+.81*inner;
  `,
  wrap: `
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    float recess=smoothstep(-.095,.016,stockPoint.y);
    outgoingLight*=.62+.36*recess+.045*micrograin(stockPoint*1280.);
    outgoingLight+=vec3(.018,.036,.058)*edge;
  `,
  substrate: `
    float local=fluting(stockPoint.x*360.)*fluting(stockPoint.y*360.);
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    outgoingLight*=.84+.057*local+.08*micrograin(stockPoint*1450.);
    outgoingLight+=vec3(.028,.051,.063)*edge;
  `,
  foil: `
    // Glancing reflection on the laminated label. Neutral light on the
    // printed face preserves the HELTRON red and the fine black rating.
    float edge = clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    outgoingLight *= vec3(.967,.983,1.);
    outgoingLight += vec3(.045,.053,.066)*edge*edge;
  `,
};
function stock(name: string): keyof typeof finish | undefined {
  if (name === "Printed_foil") return "foil";
  if (name === "Hydrometer_lens") return "lens";
  if (name === "Hydrometer_reading") return "reading";
  if (name === "Insulated cell wrap") return "wrap";
  if (name.includes("FR-4")) return "substrate";
  if (name.includes("PPCP")) return "shell";
  if (/graphite|charcoal|Polymer • top/i.test(name)) return "lid";
  if (/Lead •|Brass •|Copper •|Collector alloy|Nickel •|Aluminium •/.test(name)) return "metal";
  if (name.includes("PE separator")) return "membrane";
  if (name.includes("Gauntlet")) return "woven";
  if (name.includes("Electrolyte")) return "electrolyte";
}
// All opaque finishes have the same inputs. A uniform selects the original
// formula once per draw, keeping derivatives uniform within every fragment
// group. Keep optical layers and the printed foil on their own programs.
const opaque = ["metal", "shell", "lid", "woven", "membrane", "wrap", "reading", "substrate"] as const;
const shared = opaque.map((key, i) =>
  (i ? "else " : "") + "if (stockFinish == " + i + ") {" + finish[key] + "}"
).join("\n");

export function finishHardware(material: THREE.MeshStandardMaterial) {
  const kind = stock(material.name);
  if (!kind) return;
  const compile = material.onBeforeCompile.bind(material);
  const key = material.customProgramCacheKey();
  const slot = opaque.findIndex((key) => key === kind);
  material.customProgramCacheKey = () => key + "-" + (slot === -1 ? kind : "opaque");
  material.onBeforeCompile = (shader: Shader, renderer) => {
    compile(shader, renderer);
    shader.vertexShader =
      "varying vec3 stockPoint;\n" +
      shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `
      #include <worldpos_vertex>
      vec3 localStock = transformed;
      #ifdef USE_INSTANCING
        localStock = mat3(instanceMatrix) * localStock;
      #endif
      stockPoint = mat3(modelMatrix) * localStock;
      `,
      );
    if (kind === "foil") {
      // A small, derivative-based mip bias preserves thin letter strokes
      // when seen at an angle. Magnification still uses the native label.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
           vec2 uv = vMapUv;
           diffuseColor *= textureGrad(map,uv,dFdx(uv)*.68,dFdy(uv)*.68);
         #endif`,
      );
    }
    if (slot !== -1) shader.uniforms.stockFinish = { value: slot };
    shader.fragmentShader =
      (slot === -1 ? "" : "uniform int stockFinish;\n") + prelude +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        (slot === -1 ? finish[kind] : shared) + "\n#include <opaque_fragment>",
      );
  };
}
