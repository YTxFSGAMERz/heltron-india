import * as THREE from "three";

// Only read when explicitly requested by the browser audit. This intentionally
// measures the visible meshes, not the CSS layout or authored design targets.
export function projectBounds(
  subject: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  element: HTMLElement,
) {
  const viewport = element.getBoundingClientRect();
  const bounds = new THREE.Box3().makeEmpty();
  const tmp = new THREE.Box3();
  subject.traverseVisible((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || mesh.userData.stencil || mesh.name === "Blue_hour") return;
    const source = mesh instanceof THREE.InstancedMesh ? mesh : mesh.geometry;
    if (!source.boundingBox) source.computeBoundingBox();
    if (source.boundingBox) bounds.union(tmp.copy(source.boundingBox).applyMatrix4(mesh.matrixWorld));
  });
  const eye = camera.getWorldPosition(new THREE.Vector3());
  if (bounds.containsPoint(eye))
    return {
      left: viewport.left,
      right: viewport.right,
      top: viewport.top,
      bottom: viewport.bottom,
      inside: true,
    };
  const corner = new THREE.Vector3();
  const projected = new THREE.Box3().makeEmpty();
  for (let i = 0; i < 8; i++) {
    corner.set(
      (i & 1 ? bounds.max : bounds.min).x,
      (i & 2 ? bounds.max : bounds.min).y,
      (i & 4 ? bounds.max : bounds.min).z,
    );
    projected.expandByPoint(corner.project(camera));
  }
  const { min, max } = projected;
  return {
    left: Math.max(viewport.left, viewport.left + (viewport.width * (min.x + 1)) / 2),
    right: Math.min(viewport.right, viewport.left + (viewport.width * (max.x + 1)) / 2),
    top: Math.max(viewport.top, viewport.top + (viewport.height * (1 - max.y)) / 2),
    bottom: Math.min(viewport.bottom, viewport.top + (viewport.height * (1 - min.y)) / 2),
    ndc: [min.toArray(), max.toArray()],
    inside: false,
  };
}
