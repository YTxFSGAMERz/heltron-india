import { useEffect, useRef, useState, type RefObject } from "react";
import { fetchDedupedBuffer } from "./stage/v2Preloader";
import { supportsScene } from "./graphicsQuality";
import { checkpointNavigation } from "./checkpoints";
import type { SectionPosition } from "./SectionStill";
import {
  stackedStage,
  compositionAt,
  spaceAt,
  chapterAt,
  cutawayExtra,
  phaseAt,
  opticalAt,
  railProgress,
  storyPosition,
  type Events,
  type Optical,
  type SceneHandle,
  type SceneState,
} from "./journey";

export function useStage(
  root: RefObject<HTMLDivElement | null>,
  mount: RefObject<HTMLDivElement | null>,
  state: SceneState,
  events: Events & { view: (mode: Optical) => void; closeInspection: () => void },
) {
  const handle = useRef<SceneHandle | null>(null);
  const sectionPosition = useRef<SectionPosition>({ at: 0 });
  const refresh = useRef<(() => void) | null>(null);
  const latest = useRef({ state, events });
  latest.current = { state, events };
  const [progress, setProgress] = useState(0);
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
    // An opacity-only inactive panel remains findable, but otherwise Tab
    // can focus a previous chapter and scroll the reader backwards. Avoid
    // inert, which would also remove its headings from find-in-page.
    function tabStops(sheet: HTMLElement, enabled: boolean) {
      if (enabled) {
        for (const node of sheet.querySelectorAll<HTMLElement>("[data-inactive-tab]")) {
          const prior = node.dataset.inactiveTab;
          if (prior) node.setAttribute("tabindex", prior);
          else node.removeAttribute("tabindex");
          delete node.dataset.inactiveTab;
        }
      } else {
        for (const node of sheet.querySelectorAll<HTMLElement>("a,button,input,select,summary")) {
          if (node.tabIndex < 0 || node.hasAttribute("data-inactive-tab")) continue;
          node.dataset.inactiveTab = node.getAttribute("tabindex") ?? "";
          node.tabIndex = -1;
        }
      }
    }
    // A new control can be mounted after a chapter goes inactive, e.g.
    // when the pedestal actions switch back to the appliance selector.
    const panelChanges = new MutationObserver((records) => {
      for (const record of records) {
        if (!record.addedNodes.length || !(record.target instanceof Element)) continue;
        const sheet = record.target.closest<HTMLElement>(".n-sheet");
        if (sheet && sheet !== sheets[chapter]) tabStops(sheet, false);
      }
    });
    for (const sheet of sheets) panelChanges.observe(sheet, { childList: true, subtree: true });
    const art = host.parentElement!;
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
      reduced = latest.current.state.reduce,
      stacked = false,
      railDistance = 0;
    let startedMap = false;
    let idleTimer = 0,
      poseFrame = 0,
      poseProgress = 0,
      pendingLanding = 0,
      landingStart = 0;
    const cancelPose = () => {
      clearTimeout(idleTimer);
      cancelAnimationFrame(poseFrame);
      idleTimer = poseFrame = 0;
    };
    const navigation = checkpointNavigation(el, {
      top: () => start,
      lastY: () => y,
      length: () => height,
      reduce: () => latest.current.state.reduce,
      inspecting: () => latest.current.state.focus !== null,
      closeInspection: () => latest.current.events.closeInspection(),
      interrupt: cancelPose,
    });
    // CSS and the camera use one visual position. The document, active
    // chapter, addresses, controls and native 1:1 rail always use scrollY.
    const compose = (p: number) => {
      const spacing = String(spaceAt(p, chapter));
      const sheet = sheets[chapter];
      if (art.style.getPropertyValue("--scroll-shift") !== spacing)
        art.style.setProperty("--scroll-shift", spacing);
      if (sheet.style.getPropertyValue("--scroll-shift") !== spacing)
        sheet.style.setProperty("--scroll-shift", spacing);
      const composition = compositionAt(p);
      const offset = latest.current.state.reduce ? 0 : composition.offset;
      const approach = offset ? (-offset * 4).toFixed(2) + "px" : "0px";
      if (sheet.style.getPropertyValue("--approach") !== approach)
        sheet.style.setProperty("--approach", approach);
      return composition.landing;
    };
    const startPose = () => {
      idleTimer = 0;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - landingStart) / 300));
        poseProgress = t * t * (3 - 2 * t);
        compose(pos + (pendingLanding - pos) * poseProgress);
        handle.current?.compose(pendingLanding, poseProgress);
        poseFrame = t < 1 ? requestAnimationFrame(tick) : 0;
      };
      poseFrame = requestAnimationFrame(tick);
    };
    let view: Optical = "Studio";
    const moveRail = () => {
      if (chapter !== 5) return;
      stories.style.setProperty("--read", String(pos));
      const amount = (reduced ? phase / 3 : railProgress(pos)) * railDistance;
      rail.style.transform = stacked
        ? "translate3d(0," + -amount + "px,0)"
        : "translate3d(" + -amount + "px,0,0)";
    };
    const setPosition = () => {
      const nextY = navigation.visualY(window.scrollY);
      const next = storyPosition(nextY - start, height - cutawayExtra);
      const motion = latest.current.state.reduce;
      // A width change or the canvas mounting can resize the text rail.
      // Preserve the finished pose (or the current easing clock) in that
      // case. Only a change to the actual timeline starts a new landing.
      if (y === nextY && pos === next && reduced === motion) {
        moveRail();
        return;
      }
      cancelPose();
      poseProgress = 0;
      const up = y > nextY;
      y = nextY;
      pos = next;
      reduced = motion;
      const a = chapterAt(pos);
      const mode = opticalAt(pos);
      sectionPosition.current.at = pos;
      sectionPosition.current.guided = navigation.busy;
      sectionPosition.current.refresh?.();
      sectionPosition.current.film?.();
      if (mode !== view) {
        view = mode;
        latest.current.events.view(mode);
      }
      if (a !== chapter) {
        if (chapter < 0) {
          for (const [i, sheet] of sheets.entries()) if (a !== i) tabStops(sheet, false);
        } else {
          sheets[chapter].style.removeProperty("--scroll-shift");
          tabStops(sheets[chapter], false);
        }
        tabStops(sheets[a], true);
        chapter = a;
        sheets[chapter].style.setProperty("--incoming", up ? "-16px" : "16px");
        setActive(a);
        el.dataset.chapter = String(a);
        for (let i = 0; i < beats.length; i++) beats[i].classList.toggle("is-current", i === a);
      }
      if (pos >= 0.74 && !startedMap) {
        startedMap = true;
        setMapReady(true);
      }
      const nextPhase = phaseAt(pos);
      if (nextPhase !== phase) {
        phase = nextPhase;
        setPhase(nextPhase);
      }
      const pedestal = a === 2 && pos >= 0.374;
      if (arrived !== pedestal) {
        arrived = pedestal;
        setArrived(arrived);
      }
      pendingLanding = compose(pos);
      if (!navigation.busy && !reduced && pendingLanding !== pos) {
        // Account for slow frames. Expensive GPU work must not extend the
        // hold or restart an interrupted landing on the next available frame.
        landingStart = performance.now() + 125;
        idleTimer = window.setTimeout(startPose, 125);
      }
      moveRail();
      handle.current?.scroll(pos, navigation.busy);
    };
    const stackedMedia = window.matchMedia(stackedStage);
    const measure = () => {
      const oldHeight = height;
      const frame = el.querySelector<HTMLElement>(".n-stage")!;
      height = Math.max(cutawayExtra + 1, el.offsetHeight - frame.offsetHeight);
      start = el.getBoundingClientRect().top + window.scrollY;
      stacked = stackedMedia.matches;
      // A rotation changes the number of native pixels per chapter.
      // Keep the same story coordinate. The fixed-depth section is
      // included only once. Browser chrome changes leave the run alone.
      if (oldHeight > 1 && height !== oldHeight && y >= start && y <= start + oldHeight) {
        const top = navigation.reflow(pos);
        if (Math.abs(top - window.scrollY) > 0.5)
          window.scrollTo({ top, behavior: "instant" });
      }
      railDistance = (height - cutawayExtra) * 0.14;
      // Card centers are one-third of the actual native travel apart. The
      // track moves exactly one pixel for each vertical scroll pixel.
      rail.style.setProperty("--rail-step", railDistance / 3 + "px");
      rail.style.setProperty(
        "--rail-window",
        (stacked ? railView.clientHeight : railView.clientWidth) + "px",
      );
      setPosition();
    };
    const capability = new AbortController();
    let firstX = -1,
      firstY = -1;
    const warm = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      firstX = e.clientX;
      firstY = e.clientY;
    };
    const load = async () => {
      if (busy || disposed || loaded) return;
      busy = true;
      const cb: Events = {
        progress: (value) => {
          if (!disposed) setProgress((previous) => Math.max(previous, value));
        },
        select: (n) => latest.current.events.select(n),
        inspect: (n) => latest.current.events.inspect(n),
        ready: (value) => latest.current.events.ready(value),
        editing: (value) => latest.current.events.editing(value),
        fail: (message) => latest.current.events.fail(message),
      };
      try {
        cb.progress?.(8);
        if (!(await supportsScene(capability.signal))) {
          if (!disposed) cb.fail("Using rendered views on this device");
          loaded = true;
          window.removeEventListener("pointermove", warm);
          return;
        }
        if (disposed) return;
        cb.progress?.(25);
        // Overlap the first download with the engine chunk. Never request
        // the house for a direct Studio link or a software-only browser.
        const house = pos < 0.42 || pos > 0.845
          ? fetchDedupedBuffer("/models/dusk_home_stage.glb", capability.signal)
          : undefined;
        // A request may fail before the import finishes. The loader below
        // consumes the original rejection and selects the rendered fallback.
        house?.catch(() => {});
        const { connect } = await import("./stage/engine");
        if (disposed) return;
        cb.progress?.(45);
        handle.current = connect(host, latest.current.state, cb, pos, house);
        // Native input and CSS can finish a landing during driver startup.
        // Adopt that exact pose before the first draw without moving scrollY.
        if (poseProgress > 0) handle.current.compose(pendingLanding, poseProgress);
        window.removeEventListener("pointermove", warm);
        if (firstX >= 0) handle.current.prime(firstX, firstY);
        loaded = true;
      } catch (e) {
        // A disabled WebGL context cannot be recovered by trying to create
        // a new canvas for every wheel, focus and pointer event.
        if (!disposed) {
          loaded = true;
          window.removeEventListener("pointermove", warm);
        }
        if (!disposed) cb.fail(e instanceof Error ? e.message : "Graphics unavailable");
      } finally {
        busy = false;
      }
    };
    measure();
    // Probe immediately while the loading screen covers the stage.
    void load();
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
    el.addEventListener("pointerdown", cancelPose, { passive: true });
    el.addEventListener("pointerdown", load, { once: true, passive: true });
    el.addEventListener("focusin", load, { once: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(railView);
    return () => {
      disposed = true;
      navigation.destroy();
      capability.abort();
      panelChanges.disconnect();
      for (const sheet of sheets) tabStops(sheet, true);
      cancelPose();
      el.removeEventListener("pointerdown", cancelPose);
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
  return { progress, active, phase, handle, arrived, mapReady, sectionPosition };
}
