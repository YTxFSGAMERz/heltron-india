import * as THREE from "three";
import type { Device } from "../journey";

export type Target = Device | number | null;

// One set of uniforms per interactive surface. Shared uniforms allow the
// original materials, including their map transforms and AO, to stay resident.
export function response() {
  const strength = new THREE.Vector2(1, 0);
  const uniform = { value: strength };
  function bind(material: THREE.MeshStandardMaterial, warm = false) {
    const compile = material.onBeforeCompile.bind(material);
    const program = material.customProgramCacheKey();
    material.customProgramCacheKey = () => program + (warm ? "-amber" : "-ice");
    material.onBeforeCompile = (shader, renderer) => {
      compile(shader, renderer);
      shader.uniforms.reaction = uniform;
      // A screen-space coverage ramp keeps nested meshes correctly depth
      // tested while dissolving them. The highlight follows the surface.
      shader.fragmentShader =
        "uniform vec2 reaction;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          if (reaction.x < 1.) {
            float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
            if (grain >= reaction.x) discard;
          }
          if (reaction.y > .0) {
            float edgeLight = pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
            vec3 accent = ${warm ? "vec3(1.,.66,.26)" : "vec3(.24,.78,1.)"};
            outgoingLight += reaction.y * (.15*outgoingLight+accent*(.055+.28*edgeLight));
          }
          #include <opaque_fragment>
        `,
        );
    };
  }
  function advance(over: boolean, dt: number, snap: boolean) {
    const target = +over;
    strength.y =
      snap || Math.abs(target - strength.y) < 0.002
        ? target
        : THREE.MathUtils.damp(strength.y, target, over ? 21 : 12, dt);
    return strength.y !== target;
  }
  return { bind, advance, strength };
}
export type Response = ReturnType<typeof response>;
