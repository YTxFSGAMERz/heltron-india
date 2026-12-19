import { useEffect, useRef, useState, type RefObject } from "react";
import type { SectionPosition } from "./SectionStill";
import {
  acts,
  chapterAt,
  cutawayExtra,
  phaseAt,
  opticalAt,
  railProgress,
  storyPosition,
  clamp,
  type Events,
  type Optical,
  type SceneHandle,
  type SceneState,
} from "./journey";

export function useStage(
  root: RefObject<HTMLDivElement | null>,
  mount: RefObject<HTMLDivElement | null>,
  state: SceneState,
  events: Events & { view: (mode: Optical) => void },
) {
  const handle = useRef<SceneHandle | null>(null);
  const sectionPosition = useRef<SectionPosition>({ at: 0 });
  const refresh = useRef<(() => void) | null>(null);
  const latest = useRef({ state, events });
  latest.current = { state, events };
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  useEffect(() => {
    handle.current?.update(state);
  }, [state]);
  useEffect(() => {
    // Motion can change at a standstill. Reframe the aperture, copy and
    // timeline at the existing scroll position without recreating WebGL.
    refresh.current?.();
  }, [state.reduce]);
  useEffect(() => {
    const el = root.current!,
      host = mount.current!;
    const rail = el.querySelector<HTMLElement>("[data-rail]")!;
    const railView = rail.parentElement!;
    const beats = el.querySelectorAll<HTMLElement>(".n-beat");
    const sheets = el.querySelectorAll<HTMLElement>(".n-sheet");
    const art = host.parentElement!;
    const progress = el.querySelector<HTMLElement>(".n-progress i")!;
    const hint = el.querySelector<HTMLElement>(".n-hint")!;
    const stories = el.querySelector<HTMLElement>(".n-stories")!;
    let height = 1,
      start = 0,
      y = -1,
      chapter = -1,
      phase = -1,
      arrived = false;
    let disposed = false,
      busy = false,
      loaded = false,
      pos = 0,
      stacked = false,
      railDistance = 0;
    let startedMap = false;
    let reading: boolean | undefined;
    let view: Optical = "Studio";
    const setPosition = () => {
      if (y === window.scrollY) return;
      y = window.scrollY;
      pos = storyPosition(y - start, height - cutawayExtra);
      const a = chapterAt(pos);
      const prefs = latest.current.state;
      const mode = opticalAt(pos);
      if (mode === "Cutaway") {
        sectionPosition.current.at = pos;
        sectionPosition.current.refresh?.();
      }
      if (mode !== view) {
        view = mode;
        latest.current.events.view(mode);
      }
      if (a !== chapter) {
        if (chapter >= 0) sheets[chapter].style.removeProperty("--scroll-shift");
        chapter = a;
        setActive(a);
        el.dataset.chapter = String(a);
        for (let i = 0; i < beats.length; i++) beats[i].classList.toggle("is-current", i === a);
      }
      if (pos >= 0.74 && !startedMap) {
        startedMap = true;
        setMapReady(true);
      }
      const next = phaseAt(pos);
      if (next !== phase) {
        phase = next;
        setPhase(next);
      }
      const pedestal = a === 2 && pos >= 0.374;
      if (arrived !== pedestal) {
        arrived = pedestal;
        setArrived(arrived);
      }
      const act = acts[a];
      const local = (pos - act.start) / (act.end - act.start);
      // Text and navigation always reflect native scroll, with no interpolated lag.
      const inView = a === 0 || a === 5 ? 1 : a === 6 ? clamp((pos - 0.923) * 90) : clamp(local * 15);
      const out =
        a >= 5
          ? 1
          : a === 0
            ? 1 - clamp((local - 0.36) * 4.0)
            : a === 1
              ? clamp((0.276 - pos) / 0.006)
              : a === 2
                ? clamp((1 - local) * 10)
                : clamp((0.932 - local) * 12);
      // Change the next caption's space while no copy is visible. The first
      // two moving shots pass through a full-bleed window before closing.
      const shift =
        a === 0
          ? clamp((pos - 0.092) / 0.014)
          : a === 1
            ? clamp((pos - 0.276) / 0.004)
            : a === 2
              ? clamp((pos - 0.338) / 0.01)
              : a === 6
                ? clamp((pos - 0.886) / 0.027)
                : clamp((local - 0.938) / 0.062);
      // Keep continuous scroll values at their consumers. An inherited value
      // on the root invalidates every control and hidden chapter on every tick.
      const spacing = String(prefs.reduce ? (a === 6 ? 1 : 0) : shift * shift * (3 - 2 * shift));
      art.style.setProperty("--scroll-shift", spacing);
      sheets[a].style.setProperty("--scroll-shift", spacing);
      const travel =
        a === 2 && local > 0.24 && local < 0.69
          ? Math.max(0, 1 - Math.min(local - 0.24, 0.69 - local) * 15)
          : 1;
      const opacity = prefs.reduce ? 1 : Math.min(inView, out, travel);
      sheets[a].style.setProperty("--heltron-opacity", String(opacity));
      if (a === 0) hint.style.opacity = String(opacity);
      // The view expands only after all adjacent words have cleared.
      // The document itself never changes dimensions.
      const dolly =
        a === 0
          ? Math.min(clamp((local - 0.61) * 7), clamp((1 - local) * 10))
          : a === 2
            ? Math.min(clamp((local - 0.31) * 11), clamp((0.62 - local) * 10))
            : a === 6
              ? Math.min(clamp((pos - 0.882) / 0.013), clamp((0.922 - pos) / 0.014))
              : 0;
      art.style.setProperty("--scroll-opening", String(prefs.reduce ? 0 : dolly * dolly * (3 - 2 * dolly)));
      progress.style.transform = "scaleX(" + clamp((y - start) / height) + ")";
      if (reading !== opacity > 0.25) {
        reading = opacity > 0.25;
        el.dataset.reading = String(reading);
      }
      if (a === 5) {
        stories.style.setProperty("--read", String(pos));
        const amount = (prefs.reduce ? phase / 3 : railProgress(pos)) * railDistance;
        rail.style.transform = stacked
          ? "translate3d(0," + -amount + "px,0)"
          : "translate3d(" + -amount + "px,0,0)";
      }
      handle.current?.scroll(pos);
    };
    const measure = () => {
      const frame = el.querySelector<HTMLElement>(".n-stage")!;
      height = Math.max(cutawayExtra + 1, el.offsetHeight - frame.offsetHeight);
      start = el.getBoundingClientRect().top + window.scrollY;
      stacked = window.matchMedia("(max-width: 760px) and (orientation:portrait), (max-width:599px)").matches;
      railDistance = (height - cutawayExtra) * 0.14;
      // Card centers are one-third of the actual native travel apart. The
      // track moves exactly one pixel for each vertical scroll pixel.
      rail.style.setProperty("--rail-step", railDistance / 3 + "px");
      rail.style.setProperty(
        "--rail-window",
        (stacked ? railView.clientHeight : railView.clientWidth) + "px",
      );
      y = -1;
      setPosition();
    };
    let firstX = -1,
      firstY = -1;
    const warm = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      firstX = e.clientX;
      firstY = e.clientY;
      void load();
    };
    const load = async () => {
      if (busy || disposed || loaded) return;
      busy = true;
      const cb: Events = {
        select: (n) => latest.current.events.select(n),
        inspect: (n) => latest.current.events.inspect(n),
        ready: (value) => latest.current.events.ready(value),
        editing: (value) => latest.current.events.editing(value),
        fail: (message) => latest.current.events.fail(message),
        progress: (ratio, label) => latest.current.events.progress?.(ratio, label),
      };
      try {
        const { connect } = await import("./stage/engine");
        if (disposed) return;
        handle.current = connect(host, latest.current.state, cb, pos);
        window.removeEventListener("pointermove", warm);
        if (firstX >= 0) handle.current.prime(firstX, firstY);
        loaded = true;
      } catch (e) {
        // A disabled WebGL context cannot be recovered by trying to create
        // a new canvas for every wheel, focus and pointer event.
        if (e instanceof DOMException && e.name === "NotSupportedError") {
          loaded = true;
          window.removeEventListener("pointermove", warm);
        }
        if (!disposed) cb.fail(e instanceof Error ? e.message : "Graphics unavailable");
      } finally {
        busy = false;
      }
    };
    measure();
    // Paint the instant poster first, then kick off the deduplicated preload right away
    // instead of waiting 1.9 s idle before requesting 3D assets.
    const timer = window.setTimeout(() => void load(), 32);
    const scroll = () => {
      // Native scroll events run before rAF. Update the aperture before the
      // renderer draws so its projection and backing buffer agree this frame.
      setPosition();
      if (!loaded && window.scrollY > 4) void load();
    };
    window.addEventListener("pointermove", warm, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    refresh.current = measure;
    el.addEventListener("pointerdown", load, { once: true, passive: true });
    el.addEventListener("focusin", load, { once: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(railView);
    if (pos > 0) void load();
    return () => {
      disposed = true;
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("pointermove", warm);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      el.removeEventListener("pointerdown", load);
      el.removeEventListener("focusin", load);
      refresh.current = null;
      handle.current?.destroy();
      handle.current = null;
    };
  }, [mount, root]);
  return { active, phase, handle, arrived, mapReady, sectionPosition };
}
