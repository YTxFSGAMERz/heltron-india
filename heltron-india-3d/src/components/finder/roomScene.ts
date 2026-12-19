import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { disposeObject } from "./surface";
import { appliances, type ApplianceId, type Quantities } from "./sizing";

export const roomAnchors: Record<ApplianceId, THREE.Vector3> = {
  laptop: new THREE.Vector3(-1.9, 0.45, -0.9),
  "ceiling-fan": new THREE.Vector3(-0.08, 2.7, -0.27),
  "led-bulb-9w": new THREE.Vector3(-2.44, 1.72, -1.48),
  "smart-tv": new THREE.Vector3(-3.19, 1.51, 0.4),
  "wifi-router": new THREE.Vector3(-2.94, 0.74, -0.4),
};
// The room mesh has baked furniture. These picking volumes follow its actual devices.
const hitSizes: Record<ApplianceId, [number, number, number]> = {
  laptop: [0.8, 0.3, 0.6],
  "ceiling-fan": [1.61, 0.21, 1.61],
  "led-bulb-9w": [0.61, 0.55, 0.61],
  "smart-tv": [0.19, 1.05, 1.67],
  "wifi-router": [0.48, 0.3, 0.43],
};
export function createRoom(
  scene: THREE.Scene,
  ready: () => void,
  fail: () => void,
) {
  let fan: THREE.Object3D | undefined;
  let baked: THREE.MeshStandardMaterial | undefined;
  let alive = true;
  const filament = { value: 0 };
  let roomRoot: THREE.Object3D | undefined;
  const roomMaterials = new Set<THREE.Material>();
  const pickMaterial = new THREE.MeshBasicMaterial({ visible: false });
  const devices = appliances.map(({ id }) => {
    const obj = new THREE.Mesh(
      new THREE.BoxGeometry(...hitSizes[id]),
      pickMaterial,
    );
    obj.position.copy(roomAnchors[id]);
    obj.userData.appliance = id;
    scene.add(obj);
    return obj;
  });
  // Small emissive overlays sit on the physical screen, indicator and lamp shade.
  function overlay(
    geometry: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    const mat = new THREE.MeshBasicMaterial({ color });
    const obj = new THREE.Mesh(geometry, mat);
    obj.position.set(x, y, z);
    scene.add(obj);
    return obj;
  }
  const screen = overlay(
    new THREE.PlaneGeometry(1.55, 0.875),
    0x608d94,
    -3.203,
    1.51,
    0.39,
  );
  screen.rotation.y = Math.PI / 2;
  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 115;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 115);
    gradient.addColorStop(0, "#8bb3bc");
    gradient.addColorStop(1, "#f4c399");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 200, 115);
    ctx.fillStyle = "#fff0ba";
    ctx.beginPath();
    ctx.arc(145, 30, 11, 0, Math.PI * 2);
    ctx.fill();
    for (const [dy, clr] of [
      [0, "#708f8a"],
      [19, "#425f64"],
    ] as const) {
      ctx.fillStyle = clr;
      ctx.beginPath();
      ctx.moveTo(0, 115);
      for (let x = 0; x <= 200; x += 5)
        ctx.lineTo(
          x,
          65 + dy + Math.sin(x * 0.037 + dy) * 12 + Math.cos(x * 0.085) * 5,
        );
      ctx.lineTo(200, 115);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    screen.material.map = tex;
    screen.material.color.set(0xffffff);
  }
  const light = overlay(
    new THREE.CylinderGeometry(0.202, 0.312, 0.402, 40, 1, true),
    0xffdf92,
    -2.44,
    1.66,
    -1.48,
  );
  light.material.transparent = true;
  light.material.depthWrite = false;
  light.material.toneMapped = false;
  const router = overlay(
    new THREE.SphereGeometry(0.029, 12, 8),
    0x8ff9bf,
    -2.825,
    0.67,
    -0.4,
  );
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = haloCanvas.height = 96;
  const haloCtx = haloCanvas.getContext("2d")!;
  const glow = haloCtx.createRadialGradient(48, 48, 1, 48, 48, 48);
  glow.addColorStop(0, "rgba(255,211,125,.70)");
  glow.addColorStop(0.3, "rgba(255,180,88,.27)");
  glow.addColorStop(1, "rgba(255,158,56,0)");
  haloCtx.fillStyle = glow;
  haloCtx.fillRect(0, 0, 96, 96);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloCanvas),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.scale.set(1.55, 1.55, 1);
  halo.position.copy(light.position);
  halo.position.z += 0.2;
  scene.add(halo);
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
    "/finder/living-room.glb",
    (gltf) => {
      if (!alive) {
        disposeObject(gltf.scene);
        return;
      }
      roomRoot = gltf.scene;
      scene.add(gltf.scene);
      fan = gltf.scene.getObjectByName("CeilingFan");
      gltf.scene.traverse((item) => {
        if (!(item instanceof THREE.Mesh)) return;
        if (item.material.name === "Baked interior") {
          baked = item.material as THREE.MeshStandardMaterial;
          // The base plate contains window light. Add the lamp's local bounce to
          // the original upholstery, wall and floor texels in world coordinates.
          baked.onBeforeCompile = (shader) => {
            shader.uniforms.filament = filament;
            shader.vertexShader =
              "varying vec3 loungePoint;\n" +
              shader.vertexShader.replace(
                "#include <project_vertex>",
                "#include <project_vertex>\nloungePoint=(modelMatrix * vec4(transformed,1.)).xyz;",
              );
            shader.fragmentShader =
              "varying vec3 loungePoint; uniform float filament;\n" +
              shader.fragmentShader.replace(
                "#include <emissivemap_fragment>",
                `#include <emissivemap_fragment>
              vec3 offset = loungePoint - vec3(-2.44,1.62,-1.48);
              float spread = exp(-dot(offset,offset)*0.65);
              float underShade = 1.0 - smoothstep(0.05,0.95,offset.y)*0.7;
              totalEmissiveRadiance += filament * spread * underShade * vec3(2.6,1.04,0.32) * (totalEmissiveRadiance + vec3(0.13));`,
              );
          };
        }
        item.material.transparent = true;
        roomMaterials.add(item.material);
      });
      ready();
    },
    undefined,
    () => {
      if (alive) fail();
    },
  );
  return {
    devices,
    update(
      counts: Quantities,
      studio: number,
      dt: number,
      animate: boolean,
      backup: boolean,
    ) {
      const lamp = !!counts["led-bulb-9w"];
      const target = Number(lamp);
      filament.value = animate
        ? THREE.MathUtils.damp(filament.value, target, 12, dt)
        : target;
      if (Math.abs(filament.value - target) < 0.005) filament.value = target;
      if (roomRoot) roomRoot.visible = studio < 1;
      for (const mat of roomMaterials) mat.opacity = 1 - studio;
      halo.material.opacity = filament.value * (1 - studio) * 0.55;
      halo.visible = filament.value > 0 && studio < 1;
      light.visible = filament.value > 0 && studio < 0.65;
      light.material.opacity = filament.value * 0.82;
      screen.visible = !!counts["smart-tv"] && studio < 0.65;
      router.visible = !!counts["wifi-router"] && studio < 0.65;
      if (baked)
        baked.emissiveIntensity = (backup ? 0.29 : 0.6) * (1 - studio * 0.97);
      if (fan && counts["ceiling-fan"] && animate) fan.rotation.y += dt * 4.4;
      return (
        filament.value !== target || !!(fan && counts["ceiling-fan"] && animate)
      );
    },
    dispose() {
      alive = false;
      halo.material.map?.dispose();
      halo.material.dispose();
    },
  };
}
