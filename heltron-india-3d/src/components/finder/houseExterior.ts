import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import motion from "../../../public/finder/entrance/entrance-motion.json";
import { disposeObject } from "./surface";

export const doorPosition = new T.Vector3(1.78, 1.17, 2.71);
export const roomEye = new T.Vector3(0.96, 1.62, 2.06);
export const roomAim = new T.Vector3(-1.43, 1.69, -1.1);

// Blender samples metres in the same space as the garden GLB.
function motionAt(u: number, channel: number) {
  const t = T.MathUtils.clamp(u, 0, 1) * (motion.length - 1);
  const i = Math.floor(t);
  return T.MathUtils.lerp(motion[i][channel], motion[Math.min(i + 1, motion.length - 1)][channel], t - i);
}
const yAxis = new T.Vector3(0, 1, 0);

export function frameEntrance(
  u: number,
  portrait: boolean,
  yaw: number,
  pitch: number,
  eye: T.Vector3,
  aim: T.Vector3,
) {
  eye.set(motionAt(u, 0), motionAt(u, 1), motionAt(u, 2));
  aim.set(motionAt(u, 3), motionAt(u, 4), motionAt(u, 5));
  if (portrait) {
    const weight = 1 - T.MathUtils.smoothstep(u, .06, .63);
    aim.x += 2.54 * weight;
    aim.y -= .39 * weight;
  }
  // Garden look-around turns the visitor's head. It never lifts them off the ground.
  const weight = 1 - T.MathUtils.smoothstep(u, 0.08, 0.72);
  aim.sub(eye).applyAxisAngle(yAxis, yaw * weight);
  aim.y += pitch * weight * aim.length();
  aim.add(eye);
}

export function createExterior(
  scene: T.Scene,
  ready: () => void,
  fail: () => void,
) {
  const root = new T.Group(),
    door = new T.Group();
  root.name = "Glass garden bay";
  door.name = "Sliding glass door";
  root.add(door);
  scene.add(root);
  const surfaces = new Set<T.MeshStandardMaterial>();
  let alive = true,
    failed = false;
  const loading = new T.LoadingManager();
  loading.onLoad = () => {
    if (alive && !failed) ready();
  };
  loading.onError = () => {
    if (alive && !failed) {
      failed = true;
      fail();
    }
  };
  const textures = new T.TextureLoader(loading);
  const kitchen = textures.load("/finder/entrance/kitchen-window.webp");
  kitchen.colorSpace = T.SRGBColorSpace;
  const sky = textures.load("/finder/entrance/dusk-sky.webp");
  function texture(file: string) {
    const map = textures.load("/finder/entrance/" + file + ".webp");
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
    return map;
  }
  const grass = texture("grass"),
    stone = texture("limestone"),
    wood = texture("joinery");
  sky.colorSpace = T.SRGBColorSpace;
  sky.mapping = T.EquirectangularReflectionMapping;
  const backdrop = new T.Mesh(
    new T.SphereGeometry(55, 40, 24),
    new T.MeshBasicMaterial({
      map: sky,
      side: T.BackSide,
      fog: false,
      color: 0x899bc2,
      transparent: true,
      depthWrite: false,
    }),
  );
  // A sphere uses ordinary UVs. The reflection texture on the glass uses equirectangular mapping.
  const panorama = sky.clone();
  panorama.mapping = T.UVMapping;
  panorama.repeat.x = -1;
  panorama.offset.x = 1;
  backdrop.material.map = panorama;
  backdrop.rotation.y = -0.7;
  backdrop.renderOrder = -10;
  root.add(backdrop);
  const manager = new GLTFLoader(loading).setMeshoptDecoder(MeshoptDecoder);
  manager.load("/finder/entrance/garden-bay.glb", ({ scene: model }) => {
    if (!alive) {
      disposeObject(model);
      return;
    }
    const slide: T.Object3D[] = [];
    model.updateMatrixWorld(true);
    const position = new T.Vector3();
    model.traverse((o) => {
      if (o.name.startsWith("Door__")) slide.push(o);
      if (!(o instanceof T.Mesh)) return;
      const mat = o.material as T.MeshStandardMaterial;
      surfaces.add(mat);
      const name = mat.name;
      if (name === "Lit curtain" || name === "Sidelight" || name === "Interior") {
        const uv = new Float32Array(o.geometry.attributes.position.count * 2);
        for (let i = 0; i < uv.length / 2; i++) {
          position.fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld);
          uv[i * 2] = (position.x + 6.97) / 2.18;
          uv[i * 2 + 1] = (position.y - 1.185) / .67;
        }
        o.geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
        mat.emissive.setHex(0xe4ac73);
        mat.emissiveIntensity = .65;
        mat.color.setHex(0xbba488);
        mat.onBeforeCompile = shader => {
          shader.uniforms.kitchenWindow = { value: kitchen };
          shader.vertexShader = "varying vec3 windowPosition; varying vec2 kitchenUV;\n" + shader.vertexShader.replace(
            "#include <project_vertex>", "#include <project_vertex>\nwindowPosition=(modelMatrix*vec4(transformed,1.)).xyz;kitchenUV=uv;");
          shader.fragmentShader = "varying vec3 windowPosition; varying vec2 kitchenUV; uniform sampler2D kitchenWindow;\n" + shader.fragmentShader.replace(
            "#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            if (windowPosition.y < 2.2) {
              vec3 room=texture2D(kitchenWindow,clamp(kitchenUV,0.,1.)).rgb;
              diffuseColor.rgb *= .1; totalEmissiveRadiance=room*1.28;
            } else {
              float pleat=.5+.5*cos(windowPosition.x*39.+.3*sin(windowPosition.y*2.));
              float pool=pow(max(0.,cos((windowPosition.x+3.2)*3.4)),4.)*exp(-2.1*abs(5.44-windowPosition.y));
              totalEmissiveRadiance=vec3(.76,.39,.135)*(.10+.36*pleat+.64*pool);
              diffuseColor.rgb *= .35+.37*pleat;
            }`);
        };
      }
      const stonework = /^(Limestone|Limewash|Stone)$/.test(name);
      const joinery = /^(Timber|Soffit)$/.test(name);
      if (name === "Lawn" || stonework || joinery) {
        mat.map = name === "Lawn" ? grass : stonework ? stone : wood;
        if (name === "Lawn") mat.color.setHex(0xa2b498);
        // Static pools from the lit glazing on the ground and underside of the eave.
        mat.onBeforeCompile = (shader) => {
          shader.vertexShader =
            "varying vec3 gardenPosition;\n" +
            shader.vertexShader.replace(
              "#include <project_vertex>",
              "#include <project_vertex>\ngardenPosition=(modelMatrix*vec4(transformed,1.)).xyz;",
            );
          shader.fragmentShader =
            "varying vec3 gardenPosition;\n" +
            shader.fragmentShader.replace(
              "#include <emissivemap_fragment>",
              `#include <emissivemap_fragment>
            vec2 p=gardenPosition.xz;
            float terrace=exp(-pow(max(0.,abs(p.x)-2.7),2.)*.55-pow(p.y-2.76,2.)*.29);
            float windowPool=exp(-dot((p-vec2(-5.8,2.5))*vec2(.75,.75),(p-vec2(-5.8,2.5))*vec2(.75,.75)));
            float uplight=exp(-pow((p.x+7.72)*4.3/(1.+gardenPosition.y),2.))+exp(-pow((p.x+5.06)*4.3/(1.+gardenPosition.y),2.));
            float wash=uplight*exp(-gardenPosition.y*1.85)*smoothstep(2.1,2.24,p.y)*(1.-smoothstep(2.26,3.9,p.y));
            totalEmissiveRadiance += (diffuseColor.rgb+.028)*vec3(1.,.48,.17)*(terrace*1.42+windowPool*.90+wash*3.8);`,
            );
        };
        const vertices = o.geometry.getAttribute("position"),
          uvs = new Float32Array(vertices.count * 2);
        for (let i = 0; i < vertices.count; i++) {
          position.fromBufferAttribute(vertices, i).applyMatrix4(o.matrixWorld);
          const normal = new T.Vector3()
            .fromBufferAttribute(o.geometry.getAttribute("normal"), i)
            .transformDirection(o.matrixWorld);
          const spacing = name === "Lawn" ? 2.25 : joinery ? 2.8 : 1.32;
          uvs[i * 2] =
            (Math.abs(normal.x) > 0.78 ? position.z : position.x) / spacing;
          uvs[i * 2 + 1] =
            (Math.abs(normal.y) > 0.6 ? position.z : position.y) / spacing;
        }
        o.geometry.setAttribute("uv", new T.BufferAttribute(uvs, 2));
      }
      if (mat.name === "Glass") {
        mat.envMap = sky;
        mat.envMapIntensity = 1.05;
        mat.transparent = true;
        mat.opacity = 0.14;
        mat.depthWrite = false;
        mat.roughness = 0.1;
        mat.metalness = 0.48;
        mat.side = T.DoubleSide;
        o.renderOrder = 2;
      } else {
        if (/Foliage|Leaf underside|Groundcover/.test(mat.name))
          mat.side = T.DoubleSide;
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    root.add(model);
    root.updateMatrixWorld(true);
    for (const mesh of slide) door.attach(mesh);
  });
  manager.load("/finder/entrance/garden-tree.glb", ({ scene: tree }) => {
    if (!alive) {
      disposeObject(tree);
      return;
    }
    const bounds = new T.Box3().setFromObject(tree),
      center = bounds.getCenter(new T.Vector3());
    tree.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        surfaces.add(o.material);
      }
    });
    for (const [x, z, height, angle] of [
      [-3.95, 3.96, 10.2, 0.34],
      [6.3, -3.5, 7.35, 2.1],
      [-8.7, -5, 8.7, -0.8],
      [-11, -8, 8.2, 1.3],
      [9, -9, 9, -1.2],
      [4, -12, 9, 1.63],
      [-1, -14, 7, 0.64],
      [-16, 1, 10, -0.44],
      [10, 7, 9.2, 0.84],
    ]) {
      const instance = tree.clone();
      const scale = height / (bounds.max.y - bounds.min.y);
      const grove = new T.Group();
      grove.position.set(x, -0.125, z);
      grove.rotation.y = angle;
      grove.scale.setScalar(scale);
      instance.position.set(-center.x, -bounds.min.y, -center.z);
      grove.add(instance);
      root.add(grove);
    }
  });
  manager.load("/finder/entrance/border-plants.glb", ({ scene: source }) => {
    if (!alive) {
      disposeObject(source);
      return;
    }
    source.updateMatrixWorld(true);
    const matrix = new T.Object3D();
    let seed = 1709;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    source.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const isGrass =
        o.name.includes("grass") || o.parent?.name.includes("grass");
      const mat = o.material as T.MeshStandardMaterial;
      const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!,
        mid = box.getCenter(new T.Vector3());
      geometry.translate(-mid.x, -box.min.y, -mid.z);
      const height = Math.max(0.01, box.max.y - box.min.y);
      const amount = isGrass ? 850 : 76;
      const plants = new T.InstancedMesh(geometry, mat, amount);
      plants.receiveShadow = true;
      plants.castShadow = !isGrass;
      mat.side = T.DoubleSide;
      mat.roughness = 0.95;
      surfaces.add(mat);
      for (let i = 0; i < amount; i++) {
        let x, z, h;
        if (isGrass) {
          x = -7 + random() * 16;
          z = 4.3 + random() * 9;
          if (Math.abs(x - (3.15 + 0.34 * (z - 4.4))) < 0.87) x -= 1.5;
          h = 0.035 + 0.05 * random();
        } else if (i < 22) {
          x = -8.7 + random() * 4.5;
          z = 2.42 + random() * 1.85;
          h = 0.39 + random() * 0.48;
        } else if (i < 39) {
          x = 4.13 + random() * 1.95;
          z = -2 + random() * 6.8;
          h = 0.53 + random() * 0.72;
        } else {
          x = -16 + random() * 30;
          z = -5.1 - random() * 2.8;
          h = 0.86 + random() * 1.25;
        }
        matrix.position.set(x, -0.126, z);
        matrix.rotation.y = random() * Math.PI * 2;
        matrix.scale.setScalar(h / height);
        matrix.updateMatrix();
        plants.setMatrixAt(i, matrix.matrix);
      }
      root.add(plants);
      o.geometry.dispose();
    });
  });
  let previous = -1;
  return {
    door,
    update(entry: number, fade: number) {
      root.visible = fade < 1;
      door.position.x = motionAt(entry, 6);
      if (sky.image && !panorama.userData.ready) {
        panorama.image = sky.image;
        panorama.needsUpdate = true;
        panorama.userData.ready = true;
      }
      if (fade === previous) return;
      previous = fade;
      backdrop.material.opacity = 1 - fade;
      for (const mat of surfaces) {
        const transparent = mat.name === "Glass" || fade > 0;
        if (mat.transparent !== transparent) {
          mat.transparent = transparent;
          mat.needsUpdate = true;
        }
        mat.opacity = (mat.name === "Glass" ? 0.14 : 1) * (1 - fade);
      }
    },
    dispose() {
      alive = false;
      sky.dispose();
      kitchen.dispose();
    },
  };
}
