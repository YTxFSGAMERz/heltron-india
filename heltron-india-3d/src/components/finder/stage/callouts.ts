import * as THREE from "three";
import { layers } from "../journey";
import type { Tubular } from "./hardware";

// A single, non-interactive name in the free margin of the exploded view.
// The real, focusable controls live in the HTML information panel.
export function layerName(host: HTMLElement, camera: THREE.PerspectiveCamera) {
  const caption = host.closest(".nexus")?.querySelector<HTMLElement>("[data-part-caption]");
  const initial = caption?.textContent ?? "";
  let captionIndex = -1;
  function fallback(i = -1) {
    if (captionIndex === i || !caption) return;
    captionIndex = i;
    caption.textContent = i < 0 ? initial : layers[i][1];
  }
  const label = document.createElement("span");
  label.className = "n-part-name";
  label.setAttribute("aria-hidden", "true");
  label.hidden = true;
  host.appendChild(label);
  const point = new THREE.Vector3(),
    anchor = new THREE.Vector3();
  const px: string[] = [];
  let index = -1,
    lastX = -1,
    lastY = -1,
    textWidth = 0;
  function size(w: number, h: number) {
    for (let n = px.length; n <= Math.max(w, h); n++) px.push(n + "px");
    index = -1;
  }
  function hide(i = -1) {
    if (!label.hidden) label.hidden = true;
    fallback(i);
    index = -1;
  }
  function show(pack: Tubular, i: number, width: number, height: number) {
    if (!pack.parts[i]?.visible || pack.inspection.travelling) return hide(i);
    if (index !== i) {
      index = i;
      label.textContent = layers[i][1];
      label.hidden = false;
      textWidth = label.offsetWidth;
    }
    anchor.copy(pack.inspection.centers[i].center);
    anchor.y += pack.parts[i].position.y;
    anchor.z += pack.parts[i].position.x;
    anchor.project(camera);
    const cy = Math.round((0.5 - 0.5 * anchor.y) * height);
    let left = width,
      right = 0,
      top = height,
      bottom = 0;
    for (let j = 0; j < pack.parts.length; j++) {
      if (!pack.parts[j].visible) continue;
      const { min, max } = pack.inspection.boxes[j];
      const position = pack.parts[j].position;
      // Include the full layer envelope on any side of a tilted stack.
      for (let k = 0; k < 8; k++) {
        point
          .set(
            k & 1 ? max.x : min.x,
            position.y + (k & 2 ? max.y : min.y),
            position.x + (k & 4 ? max.z : min.z),
          )
          .project(camera);
        const x = (0.5 + 0.5 * point.x) * width,
          y = (0.5 - 0.5 * point.y) * height;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    const space = Math.max(left, width - right);
    let x, y;
    if (space > textWidth + 18) {
      x = Math.round(
        width - right >= left
          ? right + Math.min(25, space - textWidth - 8)
          : left - textWidth - Math.min(25, space - textWidth - 8),
      );
      y = Math.max(18, Math.min(height - 18, cy));
    } else if (top > 42 || height - bottom > 42) {
      x = Math.round((width - textWidth) * 0.5);
      y = top > height - bottom ? 19 : height - 19;
    } else {
      // Compact screens use the existing chapter caption so the part
      // never has to compete with its own label for space.
      label.hidden = true;
      fallback(i);
      return;
    }
    fallback();
    if (label.hidden) label.hidden = false;
    if (lastX !== x) {
      lastX = x;
      label.style.left = px[x];
    }
    if (lastY !== y) {
      lastY = y;
      label.style.top = px[y];
    }
  }
  return {
    size,
    hide,
    show,
    dispose() {
      hide();
      label.remove();
    },
  };
}
