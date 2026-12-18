import * as THREE from "three";
import type { Events, SceneState } from "../journey";
import type { Residence } from "./residence";
import type { Companion, Tubular } from "./hardware";
import type { Target } from "./response";
import { layerName } from "./callouts";
import { picker } from "./picking";

export function controls(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  events: Events,
  rotate: (x: number, y: number) => void,
  look: (x: number, y: number) => void,
  wake: () => void,
) {
  const name = layerName(host, camera);
  const hit = picker(camera);
  let width = 1,
    height = 1,
    left = 0,
    top = 0;
  let pointer = -1,
    x = 0,
    y = 0,
    clientX = -1,
    clientY = -1;
  let start: Target = null,
    pending: Target = null,
    over: Target = null,
    highlighted: number | null = null;
  let orbitable = false,
    moving = false,
    inside = false,
    resample = false,
    section = 0,
    priming = false;
  function box() {
    const r = canvas.getBoundingClientRect();
    left = r.left;
    top = r.top;
  }
  function pointerAt(e: PointerEvent) {
    box();
    return hit.pick(e.clientX - left, e.clientY - top, e.pointerType !== "mouse");
  }
  function cursor() {
    const actionable = over !== null;
    const value = moving && orbitable ? "grabbing" : actionable ? "pointer" : orbitable ? "grab" : "default";
    if (canvas.style.cursor !== value) canvas.style.cursor = value;
  }
  function highlight(index: number | null) {
    if (highlighted === index) return;
    highlighted = index;
    resample = true;
    wake();
  }
  function press(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    pending = null;
    pointer = e.pointerId;
    x = e.clientX;
    y = e.clientY;
    moving = false;
    start = pointerAt(e);
    if (orbitable) canvas.setPointerCapture(pointer);
  }
  function motion(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (pointer !== e.pointerId) {
      if (e.pointerType !== "mouse") return;
      clientX = e.clientX;
      clientY = e.clientY;
      inside = e.target === canvas;
      resample = true;
      if (inside) highlighted = null;
      look((2 * clientX) / window.innerWidth - 1, (2 * clientY) / window.innerHeight - 1);
      if (inside || over !== null) wake();
      return;
    }
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (!moving && dx * dx + dy * dy < 22) return;
    if (!moving && e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
      start = null;
      return;
    }
    moving = true;
    start = null;
    if (orbitable) {
      over = null;
      rotate((5 * dx) / width, (3 * dy) / height);
      cursor();
    }
    x = e.clientX;
    y = e.clientY;
  }
  function release(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    const choice = start;
    pointer = -1;
    start = null;
    if (
      e.type === "pointerup" &&
      !moving &&
      choice !== null &&
      Math.hypot(x - e.clientX, y - e.clientY) < 6
    ) {
      // Remember the surface under the initial press as the camera settles.
      // On touch, moving the page here retargets the browser's subsequent
      // click to a planner button underneath the finger in Still mode.
      pending = choice;
    }
    moving = false;
    resample = true;
    cursor();
    wake();
  }
  function activate() {
    const choice = pending;
    pending = null;
    if (typeof choice === "number") events.inspect(choice);
    else if (choice !== null) events.select(choice);
  }
  function leave() {
    inside = false;
    resample = true;
    if (over !== null) wake();
  }
  function blur(e: Event) {
    // Touchscreens emit pointerleave on the document between pointerup
    // and the native click. Only the mouse actually left the window.
    if (e instanceof PointerEvent && e.pointerType !== "mouse") return;
    leave();
    look(0, 0);
    if (pointer >= 0 && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = -1;
    start = null;
    pending = null;
    moving = false;
    cursor();
  }
  canvas.addEventListener("pointerdown", press, { passive: true });
  canvas.addEventListener("click", activate);
  canvas.addEventListener("pointerleave", leave);
  window.addEventListener("pointermove", motion, { passive: true });
  window.addEventListener("pointerup", release, { passive: true });
  window.addEventListener("pointercancel", release, { passive: true });
  document.documentElement.addEventListener("pointerleave", blur);
  window.addEventListener("blur", blur);
  return {
    size(w: number, h: number) {
      width = w;
      height = h;
      box();
      hit.size(w, h);
      name.size(w, h);
      resample = true;
      if (priming) {
        priming = false;
        inside = clientX >= left && clientX < left + width && clientY >= top && clientY < top + height;
      }
    },
    position(
      s: SceneState,
      act: number,
      era: number,
      p: number,
      house: Residence | undefined,
      battery: Tubular | undefined,
      auto: Companion | undefined,
      smart: Companion | undefined,
      comparing: boolean,
      cameraMoved: boolean,
    ) {
      if (section !== act) {
        section = act;
        highlighted = null;
        resample = true;
      }
      orbitable = act >= 3 && act < 6;
      hit.update(act, era, p, s.bayView, s.boardView, comparing, house, battery, auto, smart);
      if (resample || cameraMoved || comparing) {
        resample = false;
        const next = inside && !moving ? hit.pick(clientX - left, clientY - top) : null;
        if (over !== next) {
          over = next;
          wake();
        }
      }
      cursor();
      const layer = highlighted ?? over;
      if (
        act === 4 &&
        s.focus === null &&
        battery &&
        typeof layer === "number" &&
        !moving &&
        !battery.inspection.travelling
      )
        name.show(battery, layer, width, height);
      else name.hide(act === 4 && highlighted !== null && highlighted !== s.focus ? highlighted : -1);
    },
    get over(): Target {
      return highlighted ?? over;
    },
    highlight,
    prime(mouseX: number, mouseY: number) {
      clientX = mouseX;
      clientY = mouseY;
      priming = true;
      resample = true;
      look((2 * mouseX) / window.innerWidth - 1, (2 * mouseY) / window.innerHeight - 1);
    },
    refresh() {
      resample = true;
    },
    targets() {
      box();
      return hit.targets(left, top);
    },
    dispose() {
      name.dispose();
      canvas.style.cursor = "";
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("click", activate);
      canvas.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", motion);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.documentElement.removeEventListener("pointerleave", blur);
      window.removeEventListener("blur", blur);
    },
  };
}
