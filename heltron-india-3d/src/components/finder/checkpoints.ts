import { acts, cutawayExtra, sectionProgress, storyPosition, studioStops } from "./journey";

// Each point is a complete shot. Controls, links, keyboard movement and
// native dragging can still address any position along the same track.
export const doorway = 0.08;
// All of the appliance branches reach the lit trunk before the utility bay.
export const wire = 0.363;
export const pedestal = 0.393;
export const eras = [0.742, 0.74 + 0.14 / 3, 0.74 + 0.28 / 3, 0.8795] as const;
export const checkpoints = [
  0,
  doorway,
  acts[1].stop,
  acts[2].stop,
  wire,
  pedestal,
  studioStops.Studio,
  studioStops["X-ray"],
  studioStops.Cutaway,
  studioStops.Thermal,
  acts[4].stop,
  ...eras,
  1,
] as const;

// A rounded native anchor can be a fraction of a CSS pixel off. Direct
// links and reloads deserve the same living framing as a wheel landing.
export function atCheckpoint(p: number) {
  for (let i = 0; i < checkpoints.length; i++) {
    if (Math.abs(checkpoints[i] - p) < 0.00012) return true;
  }
  return false;
}

export function pixelAt(p: number, run: number) {
  return Math.round(p * run + sectionProgress(p) * cutawayExtra);
}

// Limit the speed of the camera, in story units per second. The room is
// metres wide, the in-cell view only centimetres. Spend more time on the
// short bends and the stepped cut than on the straight reading holds.
export function travelRate(p: number): number {
  if (p < 0.111) return 0.105;
  if (p < 0.272) return 0.18;
  if (p < 0.3) return 0.06;
  if (p < 0.35) return 0.057;
  if (p < 0.388) return 0.047;
  if (p < 0.446) return 0.083;
  if (p < 0.546) return 0.046;
  if (p < 0.712) return 0.126;
  if (p < 0.74) return 0.059;
  if (p < 0.88) return 0.084;
  if (p < 0.923) return 0.048;
  return 0.26;
}

// A gesture has exactly one destination, even when it is delivered as a
// burst of wheel events. Pick from the starting position, never the tail
// of the trackpad's momentum. A fresh gesture may reverse mid-flight.
export function checkpointIndex(from: number, direction: number, stops: readonly number[]) {
  const last = stops.length - 1;
  let i = direction > 0 ? 0 : last;
  const step = direction > 0 ? 1 : -1;
  const limit = step > 0 ? last : 0;
  while (i !== limit && step * (stops[i] - from) <= 2) i += step;
  return i;
}

// Keep an inertial tail on its first shot, but let a person ease into
// a gentler sustained stroke. Compare adjacent groups of four deltas
// so one coalesced wheel event cannot set the pace for the whole trip.
export function wheelPace() {
  let peak = 0, count = 0, early = 0, late = 0;
  return (delta: number, continuing: boolean) => {
    if (!continuing || delta >= peak * 0.65) {
      peak = continuing ? Math.max(peak, delta) : delta;
      count = 0;
      return continuing;
    }
    if (!count) early = late = 0;
    if (count < 4) early += delta;
    else late += delta;
    if (++count < 8) return false;
    count = 0;
    if (late < early * 0.96 || early + late < 24) return false;
    peak = late / 4;
    return true;
  };
}

type Timeline = {
  top: () => number;
  lastY: () => number;
  length: () => number;
  reduce: () => boolean;
  inspecting: () => boolean;
  closeInspection: () => void;
  interrupt: () => void;
};

// Observe the user's intent without consuming any wheel or touch event.
// After a gesture issue one native scroll, never a sequence of scrollY
// writes. A plain scroll event (e.g. find-in-page) cannot start a trip.
export function checkpointNavigation(root: HTMLElement, track: Timeline) {
  const stops: number[] = [];
  let run = -1;
  let begin = 0,
    direction = 0,
    timer = 0,
    touch = false;
  let finger: Touch | undefined;
  let inspection = false;
  let destination: number | null = null;
  let timeout = 0;
  let wheelAt = -Infinity;
  let wheelSign = 0;
  let shot: number | undefined;
  // A slow decoder can delay a wheel event until after a scheduled ride
  // has already started. Keep the original destination for its whole burst.
  const wheelGap = 210;
  let burstAt = 0;
  let burstDistance = 0;
  let streamAt = 0;
  let streamOrigin = 0;
  let streamDistance = 0;
  const holdsPace = wheelPace();

  function refresh() {
    const length = track.length() - cutawayExtra;
    if (run === length) return;
    run = length;
    for (let i = 0; i < checkpoints.length; i++) stops[i] = pixelAt(checkpoints[i], run);
  }
  function finish() {
    clearTimeout(timeout);
    destination = null;
    delete root.dataset.travelling;
  }
  function clearFinger() {
    if (!finger) return;
    finger.target.removeEventListener("touchend", release);
    finger.target.removeEventListener("touchcancel", cancel);
    finger = undefined;
  }
  function cancel() {
    clearTimeout(timer);
    timer = direction = 0;
    clearFinger();
    wheelAt = -Infinity;
    wheelSign = 0;
    shot = undefined;
    finish();
  }
  function travel() {
    timer = 0;
    if (!direction || document.hidden || !root.isConnected) return;
    refresh();
    const top = track.top();
    const at = window.scrollY - top;
    const target = inspection
      ? pixelAt(acts[4].stop, run)
      : stops[shot ?? checkpointIndex(begin, direction, stops)];
    direction = 0;
    if (inspection) track.closeInspection();
    if (Math.abs(at - target) < 0.5) return;
    track.interrupt();
    destination = top + target;
    root.dataset.travelling = target > at ? "forward" : "back";
    timeout = window.setTimeout(finish, 2200);
    window.scrollTo({ top: destination, behavior: track.reduce() ? "instant" : "smooth" });
  }
  function afterGesture(delay: number) {
    clearTimeout(timer);
    timer = window.setTimeout(travel, delay);
  }
  function onScroll() {
    // Let the stage consume the last position of this ride as part of the
    // shot, including browsers that delivered the entire move in one event.
    if (destination !== null && Math.abs(window.scrollY - destination) < 1) {
      clearTimeout(timeout);
      timeout = window.setTimeout(finish, 0);
    }
    // Touch momentum can run for more than a second. Do not keep
    // pushing the landing back on every compositor scroll event.
  }
  function accepts(target: EventTarget | null) {
    if (!(target instanceof Element)) return false;
    if (
      target.closest(
        ".n-reference, .n-toplinks[data-open=true], textarea, select:focus, [contenteditable=true]",
      )
    )
      return false;
    return root.contains(target) || target === document.body || target === document.documentElement;
  }
  function gesture(origin: number, delta: number, isTouch: boolean) {
    const sign = Math.sign(delta);
    if (!sign) return;
    if (direction !== sign || touch !== isTouch) {
      finish();
      begin = origin - track.top();
      if (begin < -2 || begin > track.length() + 2) {
        cancel();
        return;
      }
      touch = isTouch;
      direction = sign;
      inspection = track.inspecting();
      track.interrupt();
    }
  }
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.metaKey ||
      e.defaultPrevented ||
      Math.abs(e.deltaY) <= Math.abs(e.deltaX) ||
      !accepts(e.target)
    )
      return;
    const sign = Math.sign(e.deltaY);
    const gap = e.timeStamp - wheelAt;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    const impulse = Math.abs(e.deltaY) * unit;
    const same = sign === wheelSign && shot !== undefined;
    // Smooth scrolling may still be on its way to the last destination.
    // Advance from the promised stop on a second deliberate gesture. A
    // decaying trackpad tail must not advance to another inspection mode.
    const stream = same && gap < wheelGap;
    if (!stream) {
      streamAt = e.timeStamp;
      streamDistance = 0;
    }
    // Only the user's deltas count. A delayed event may arrive while
    // Chrome is animating a landing. Counting scrollY here would turn
    // that animation into more input and skip several stops on slow CPUs.
    streamDistance += impulse;
    const sustained = holdsPace(impulse, stream) && e.timeStamp - streamAt > 580;
    const crossing = sustained && streamDistance >= sign * (stops[shot!] - streamOrigin);
    // Let a steadily turned mouse wheel advance across the longer holds.
    // Time alone cannot advance a slow stroke or a decaying trackpad tail.
    const repeating = sustained && impulse >= 12 && streamDistance - burstDistance >= 360 &&
      e.timeStamp - burstAt > 580;
    const rolling = stream && !crossing && !repeating;
    if (!rolling) {
      const current = window.scrollY;
      const previous = track.lastY();
      const last = shot === undefined ? null : track.top() + stops[shot];
      const continuing =
        same && last !== null && (gap < wheelGap || destination !== null || direction !== 0);
      // A passive wheel callback can arrive after its native scroll.
      const from = continuing
        ? last
        : previous >= 0 && sign * (current - previous) > 0
          ? previous
          : current;
      burstAt = e.timeStamp;
      burstDistance = streamDistance;
      shot = undefined;
      direction = 0;
      gesture(from, sign, false);
      if (!direction) return;
      refresh();
      if (!stream) streamOrigin = begin;
      shot = checkpointIndex(begin, sign, stops);
    } else {
      // Reschedule only the remaining native travel, never an extra stop.
      finish();
      direction = sign;
    }
    // A wheel notch is usually tens of pixels. A fine delta can be the
    // beginning of a two-finger stroke whose next frame is late under load.
    // Starting a native landing before that frame would pin the camera.
    afterGesture(stream ? wheelGap : impulse < 12 ? 170 : 96);
    wheelSign = sign;
    wheelAt = e.timeStamp;
  }
  let touchPosition = 0,
    lower = 0,
    upper = 0;
  function press(e: TouchEvent) {
    // Mark the promised shot before cancelling its timer. A second
    // swipe may begin either during the 70 ms quiet interval or while the
    // browser is still travelling. Its duration says nothing about intent.
    const landing = destination ?? (direction && shot !== undefined && !inspection
      ? track.top() + stops[shot]
      : window.scrollY);
    cancel();
    if (
      e.touches.length !== 1 ||
      !accepts(e.target) ||
      (e.target instanceof Element && e.target.closest("input[type=range]"))
    )
      return;
    // A swipe can replace the poster under the finger, especially when
    // entering Cutaway without WebGL. The browser still sends touchend
    // to that original node, but a detached node cannot bubble to window.
    finger = e.touches[0];
    finger.target.addEventListener("touchend", release, passive);
    finger.target.addEventListener("touchcancel", cancel, passive);
    const startY = window.scrollY;
    refresh();
    touchPosition = storyPosition(startY - track.top(), run);
    // Continue from the promised shot, but reverse from the live view.
    // The same limits govern touch momentum and the final landing.
    lower = checkpointIndex(Math.min(startY, landing) - track.top(), -1, stops);
    upper = checkpointIndex(Math.max(startY, landing) - track.top(), 1, stops);
    inspection = track.inspecting();
  }
  function release(event: Event) {
    const e = event as TouchEvent;
    const point = finger;
    clearFinger();
    if (!point || e.touches.length || e.changedTouches.length !== 1) return;
    const end = e.changedTouches[0];
    const dy = point.clientY - end.clientY;
    if (
      point.identifier !== end.identifier ||
      Math.abs(dy) < 4 ||
      Math.abs(dy) <= Math.abs(point.clientX - end.clientX)
    )
      return;
    const focused = inspection;
    gesture(track.top() + pixelAt(touchPosition, run), dy, true);
    inspection = focused;
    shot = dy > 0 ? upper : lower;
    if (direction) afterGesture(70);
  }

  const controller = new AbortController();
  const passive = { passive: true, signal: controller.signal };
  window.addEventListener("wheel", wheel, passive);
  window.addEventListener("touchstart", press, passive);
  window.addEventListener("scroll", onScroll, passive);
  window.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") cancel();
  }, passive);
  window.addEventListener("keydown", cancel, passive);
  window.addEventListener("hashchange", cancel, passive);
  document.addEventListener("visibilitychange", cancel, passive);
  return {
    // Momentum can pass a closely spaced optical boundary before our
    // native scroll has landed. Keep the shot and its caption together.
    visualY(y: number) {
      if (finger) {
        const top = track.top();
        return Math.min(top + stops[upper], Math.max(top + stops[lower], y));
      }
      if (shot === undefined || (!direction && destination === null) || inspection) return y;
      const edge = track.top() + stops[shot];
      return (touch ? shot === upper : wheelSign > 0) ? Math.min(y, edge) : Math.max(y, edge);
    },
    // Resizing changes the length of the physical track. Preserve a
    // promised shot if the device turns while the camera is travelling.
    reflow(position: number) {
      const aim = shot !== undefined && (direction || destination !== null) ? checkpoints[shot] : position;
      // During a swipe the viewport can change before touchend. Its origin
      // and the two adjacent stops are already in story coordinates. Keep
      // the attached end/cancel listeners and remap them to the new run.
      if (!finger) cancel();
      refresh();
      // Keep rounding errors from accumulating on repeated rotations.
      const precise = checkpoints.find((stop) => Math.abs(stop - aim) < 0.00012);
      return track.top() + pixelAt(precise ?? aim, run);
    },
    get busy() {
      return !!direction || destination !== null || !!finger;
    },
    destroy() {
      cancel();
      controller.abort();
    },
  };
}
