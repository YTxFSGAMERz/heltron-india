import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// This is shared by the offline lighting bake and WebGL recovery path.
export function studioProbe(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // Cooler, darker studio walls and two long strip boxes. These are
  // convolved once into the existing reflection map and cost no live draws.
  for (const item of room.children) {
    if (item instanceof THREE.Mesh && item.material instanceof THREE.MeshStandardMaterial)
      item.material.color.setRGB(0.34, 0.365, 0.41);
  }
  const strips = new THREE.PlaneGeometry();
  const strip = (x: number, y: number, z: number, w: number, h: number, r: number, g: number, b: number) => {
    const card = new THREE.Mesh(strips, new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }));
    card.position.set(x, y, z);
    card.scale.set(w, h, 1);
    card.lookAt(0, 3.5, 0);
    room.add(card);
  };
  strip(-9, 4.5, -6, 1.6, 10, 8.1, 7.9, 7.4);
  strip(7, 5.1, 7, 1.9, 10, 4.3, 6.8, 9.4);
  strip(-1.5, 10, 3, 8, 2.2, 3.2, 3.55, 4.25);
  const fresh = pmrem.fromScene(room, 0.035, 0.1, 50, { size: 256 });
  room.dispose();
  pmrem.dispose();
  return fresh;
}
