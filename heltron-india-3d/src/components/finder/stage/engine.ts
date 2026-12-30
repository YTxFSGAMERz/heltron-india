import * as THREE from "three";
import {
  acts,
  chapterAt,
  opticalAt,
  layerSpread,
  phaseAt,
  sectionDepth,
  spaceAt,
  type SceneState,
  type SceneHandle,
  type Events,
} from "../journey";
import { isPowered } from "../energyState";
import { atCheckpoint, travelRate } from "../checkpoints";
import { attach, disposeTree, loaders, releaseBuffers, restoreSources, studioLight } from "./gpu";
import { edgeFilter } from "./edges";
import { bay, residence, type Residence } from "./residence";
import { companion, floorShadow, tubularModel, type Tubular, type Companion } from "./hardware";
import { cameraRig, ease } from "./camera";
import { controls } from "./input";
import { projectBounds } from "./measurement";
import { gpuTimer } from "./timing";
import { displayScale, resolutionMeter } from "./resolution";
import { comparisonRail } from "./transfer";
import { sectionFilm } from "./sectionFilm";

const damp = THREE.MathUtils.damp;
const sectionSteps = Array.from({ length: 101 }, (_, i) => ({ value: String(i), label: i + "%" }));
function idleSlot() {
  return new Promise<void>((resolve) => {
    if (typeof requestIdleCallback === "function") requestIdleCallback(() => resolve(), { timeout: 650 });
    else window.setTimeout(resolve, 48);
  });
}
function towards(x: number, target: number, rate: number, dt: number, instant: boolean) {
  return instant || Math.abs(x - target) < 0.0001 ? target : damp(x, target, rate, dt);
}
function stop(p: number, s: SceneState) {
  if (!s.reduce) return p;
  const a = chapterAt(p);
  if (a < 5) return p;
  if (a === 5) return 0.741 + phaseAt(p) * 0.046;
  return acts[a].stop;
}
export function connect(
  host: HTMLDivElement,
  initial: SceneState,
  events: Events,
  initialPos: number,
  initialHouse?: Promise<ArrayBuffer>,
): SceneHandle {
  const renderer = attach(host);
  const edges = edgeFilter(renderer);
  const canvas = renderer.domElement;
  const scene = new THREE.Scene(),
    rig = cameraRig(scene, events.editing);
  const light = studioLight(renderer, scene);
  const mats = loaders(renderer, initialHouse);
  const rail = comparisonRail();
  const film = sectionFilm(scene, renderer, invalidateSurface);

  const contact = floorShadow();
  scene.add(contact, rail.divider);
  const slider = host.closest(".nexus")?.querySelector<HTMLInputElement>('[aria-label="Layer separation"]');
  const params = new URLSearchParams(location.search);
  const audit = params.has("audit");
  // Offline artists can sample the same GLB, light and shader clock used
  // in production. No preserved drawing buffer or second WebGL context.
  // The offline film tool can sample an exact pose and simulation time
  // without issuing wheel events, recording a screen or relying on FPS.
  type Take = { at: number; amplitude?: number };
  let capture: { time: number; take?: Take; resolve: (url: string) => void } | undefined;
  const timing = audit && params.has("timing");
  const meter = resolutionMeter();
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const attachTimer = () =>
    timing || window.devicePixelRatio > 1.25
      ? gpuTimer(renderer.getContext() as WebGL2RenderingContext, timing)
      : undefined;
  let timer = attachTimer();
  let s = initial,
    native = initialPos,
    p = stop(native, s),
    target = p;
  let home: Residence | undefined,
    pack: Tubular | undefined,
    auto: Companion | undefined,
    smart: Companion | undefined;
  let current: THREE.Group | undefined;
  let appliedOptical: SceneState["optical"] = "Studio";
  let width = 1,
    height = 1,
    dpr = 1,
    ra = 0,
    visible = true,
    lost = false,
    alive = true,
    ready = false;
  const stage = host.closest(".n-stage") as HTMLElement;
  const page = stage.closest<HTMLElement>(".nexus")!;
  let sectionSlider: HTMLInputElement | null, sectionOutput: HTMLOutputElement | null;
  function findSectionControl(state: SceneState) {
    sectionSlider =
      state.optical === "Cutaway" && state.slice === null
        ? page.querySelector<HTMLInputElement>('.n-studio input[type="range"]')
        : null;
    sectionOutput = sectionSlider?.parentElement?.querySelector("output") ?? null;
  }
  findSectionControl(s);
  const head = stage.querySelector<HTMLElement>(".n-head")!;
  let backingWidth = 0,
    backingHeight = 0,
    reallocations = 0;
  let time = 0,
    dolly = 0,
    lens = 1,
    idleShot = false,
    previous = 0,
    spread = 0,
    shadowSpread = -1,
    shadowLid = false,
    slice = s.slice ?? 0.5,
    power = isPowered(s.output) ? 1 : 0;
  let frames = 0,
    maxCalls = 0,
    peak = 0,
    slow = false,
    automatic = false,
    fullScale = 1,
    settled = false;
  let errors = "",
    restores = 0,
    idleGarden = false;
  let sceneKey = "",
    prevSlide = -1,
    act = chapterAt(p),
    era = phaseAt(p);
  let preparing = 0;
  const pending = new Set<string>();
  const failed = new Set<string>();
  function notify(value: boolean) {
    if (ready === value) return;
    ready = value;
    events.ready(value);
  }
  function wake() {
    if (alive && !ra && !lost && visible && !document.hidden) ra = requestAnimationFrame(frame);
  }
  function invalidateSurface() {
    // A decal can finish loading after the camera has already stopped.
    // Never mix an earlier SKU's label into the new surface.
    settled = false;
    idleGarden = false;
    wake();
  }
  function error(cause: unknown) {
    if (!alive) return;
    errors = cause instanceof Error ? cause.message : String(cause);
    events.fail(errors);
    ready = false;
  }
  function route() {
    return s.edition !== "catalog" && native >= 0.42 && native < 0.74
      ? "pulse1600"
      : (s.match.model ?? "pulse1600");
  }
  // On the first approach the inverter and pack are initially outside the
  // frustum. Leaving their shaders until the first visible draw can block
  // several wheel frames. Prepare them in small batches without rendering
  // an extra frame or waiting for compilation in the input or draw paths.
  async function prepareSurfaces(asset: THREE.Group) {
    preparing++;
    const generation = restores;
    const current = () =>
      alive &&
      !lost &&
      visible &&
      !document.hidden &&
      generation === restores &&
      asset.parent === scene &&
      !parked.has(asset);
    try {
      if (asset === home?.group) {
        await renderer.compileAsync(asset, rig.camera, scene);
        if (current()) await home.reflection.prepare(renderer, scene);
        return;
      }
      // Submitting the whole pack at once can saturate the GPU even with
      // parallel shader compilation. Let the entrance finish, then submit
      // one surface at a time. A direct trip to the wiring can start now.
      // Compile the fixed-camera shader with the first pack, before the
      // visitor reaches Studio. This preflight needs no decoded frames.
      const surfaces: THREE.Object3D[] = asset === pack?.group ? [film.surface] : [];
      asset.traverse((node) => {
        // Winding masks compile with their parent. One cap represents the
        // shared shader used for the layers and their nested cut faces.
        if (node.userData.stencil && node.name !== "Section_0") return;
        if (node instanceof THREE.Mesh || node instanceof THREE.Points || node instanceof THREE.Line)
          surfaces.push(node);
      });
      for (const surface of surfaces) {
        while (current() && native < 0.28 && !settled)
          await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
        await idleSlot();
        if (!current()) return;
        await renderer.compileAsync(surface, rig.camera, scene);
      }
      if (pack?.group !== asset) return;
      await idleSlot();
      if (!current() || pack?.group !== asset) return;
      await pack.prepareOptics(renderer, rig.camera, scene);
      for (const map of pack.maps) {
        await idleSlot();
        // A changed recommendation can dispose the previous label while
        // compilation is pending. Only upload for the upcoming physical pack.
        if (!current() || native >= 0.35 || pack?.group !== asset || restoring.has(asset)) return;
        if (map) renderer.initTexture(map);
      }
    } catch (cause) {
      if (current()) console.warn("Deferring material preparation to the first visible frame", cause);
    } finally {
      preparing--;
    }
  }
  // On ANGLE, even a linked program can spend tens of milliseconds on
  // first use resolving uniforms. Doing all 50+ in one canvas paint locks
  // the planner on a cold driver. Resolve them cooperatively, leaving the
  // real draw path intact on Three versions that lack that optional hook.
  async function warmPrograms(programs: NonNullable<typeof renderer.info.programs>) {
    let start = performance.now();
    for (const program of programs) {
      if (!alive || lost) return;
      if (renderer.info.programs?.includes(program)) program.getUniforms?.();
      if (performance.now() - start >= 6) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
        start = performance.now();
      }
    }
  }
  // Only publish a new residence or comparison pack after its materials
  // have linked. Stagger submissions, but let the driver link in parallel.
  // A 50-shader import must not become a 50-shader input task.
  async function primeModel(asset: THREE.Group, residence?: Residence) {
    const generation = restores;
    const current = () => alive && !lost && generation === restores;
    const fresh: NonNullable<typeof renderer.info.programs> = [];
    // Keep a small window of links in flight. Larger batches increased
    // Chrome’s GPU process memory even after the house finished loading.
    const jobs = new Set<Promise<unknown>>();
    let failure: unknown;
    const compile = (submit: () => Promise<unknown>) => {
      const start = renderer.info.programs?.length ?? 0;
      const job = submit()
        .catch((cause) => {
          failure = cause;
        })
        .finally(() => {
          jobs.delete(job);
        });
      jobs.add(job);
      // Other GLBs can load while yielding. Only inspect our own programs.
      if (renderer.info.programs) fresh.push(...renderer.info.programs.slice(start));
    };
    try {
      // Link the final pass even for a deep link straight into a model.
      if (edges) compile(edges.prepare);
      const surfaces: THREE.Object3D[] = [];
      asset.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Line || node instanceof THREE.Points)
          surfaces.push(node);
      });
      let start = performance.now();
      for (const [index, object] of surfaces.entries()) {
        if (residence && !frames && index % 8 === 0)
          events.progress?.(78 + Math.floor(18 * index / surfaces.length));
        if (!current()) return;
        compile(() => renderer.compileAsync(object, rig.camera, scene));
        if (jobs.size >= 4) {
          // Refill as each link finishes, without waiting for the slowest
          // surface. Keep the time budget for synchronous driver work.
          await Promise.race(jobs);
          if (failure) throw failure;
        }
        if (performance.now() - start >= 8) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
          start = performance.now();
        }
      }
      await Promise.all(jobs);
      if (failure) throw failure;
      if (current() && residence) {
        compile(() => residence.reflection.prepare(renderer, scene));
        await Promise.all(jobs);
        if (failure) throw failure;
      }
      if (current()) await warmPrograms(fresh);
    } catch (cause) {
      if (current()) console.warn("Using first-draw shader compilation", cause);
    }
  }
  async function fetchModel(name: string) {
    if (!alive || pending.has(name) || failed.has(name)) return;
    pending.add(name);
    let asset: THREE.Group | undefined;
    try {
      const isHouse = name === "dusk_home_stage";
      const skyTask = isHouse ? mats.image("/experience/foothills.webp") : undefined;
      skyTask?.catch(() => {});
      try {
        asset = await mats.model(name);
      } catch (cause) {
        void skyTask?.then((sky) => sky.dispose(), () => {});
        throw cause;
      }
      if (alive && !frames) events.progress?.(72);
      await light.ready;
      if (!alive) {
        void skyTask?.then((sky) => sky.dispose(), () => {});
        disposeTree(asset);
        return;
      }
      if (skyTask) {
        const sky = await skyTask;
        if (!alive) {
          disposeTree(asset);
          sky.dispose();
          return;
        }
        const built = residence(asset, sky, s.quality === "efficient");
        // Submit the real, decorated materials against the stage lights
        // before exposing the model to the draw loop. The compositor can
        // keep playing the exterior while the GPU links its programs.
        await primeModel(asset, built);
        if (!alive) {
          built.dispose();
          return;
        }
        home = built;
      } else if (name === "auto_smf" || name === "smart_lifepo4") {
        const automotive = name === "auto_smf";
        const built = companion(asset, automotive);
        await primeModel(asset);
        if (!alive) {
          built.dispose();
          return;
        }
        if (automotive) auto = built;
        else smart = built;
      } else {
        if (route() !== name) {
          disposeTree(asset);
          return;
        }
        const built = tubularModel(asset, mats, invalidateSurface, error);
        if (pack) parked.delete(pack.group);
        pack?.dispose();
        pack = built;
      }
      scene.add(asset);
      renderer.shadowMap.needsUpdate = true;
      if (asset === pack?.group) void prepareSurfaces(asset);
    } catch (e) {
      if (asset) disposeTree(asset);
      failed.add(name);
      error(e);
    } finally {
      pending.delete(name);
      if (alive) scheduleRetirement();
      wake();
    }
  }
  // Only retire distant assemblies after the reader has stopped. Scrubbing
  // back and forth inside the rail or Studio never re-downloads a model.
  let retireTimer = 0,
    retireAfter = 0;
  type Exhibit = Residence | Tubular | Companion;
  const parked = new Set<THREE.Group>();
  const restoring = new Set<THREE.Group>();
  const warmQueue: { group: THREE.Group; map: THREE.Texture }[] = [];

  // Keep each linked material in its original scene. Re-parsing the home
  // and linking the same shaders on a phone can block several wheel steps.
  function park(model?: Exhibit) {
    if (!model || model.group.visible || parked.has(model.group) || restoring.has(model.group)) return false;
    if ("releaseLabel" in model) model.releaseLabel();
    parked.add(model.group);
    for (const map of model.maps) map?.dispose();
    releaseBuffers(model.group);
    return true;
  }
  async function resume(model: Exhibit) {
    const { group } = model;
    parked.delete(group);
    restoring.add(group);
    const name = group.name + "-maps";
    pending.add(name);
    try {
      await restoreSources(group);
      if (!alive || lost || group.parent !== scene) return;
      for (const map of model.maps) if (map) warmQueue.push({ group, map });
    } catch (cause) {
      if (alive && group.parent === scene) error(cause);
    } finally {
      restoring.delete(group);
      pending.delete(name);
      if (alive) scheduleRetirement();
      wake();
    }
  }
  function needsMaps(model?: Exhibit) {
    if (!model) return false;
    if (parked.has(model.group)) void resume(model);
    return restoring.has(model.group);
  }
  function retireDistant() {
    retireTimer = 0;
    if (!alive || lost || failed.size) return;
    // Debounce on the last input. Crossing several chapters on a slower
    // device must not evict the comparison models halfway through a scrub.
    const remaining = retireAfter - performance.now();
    if (remaining > 0 || !settled || pending.size > 0) {
      if (pending.size === 0 && ((visible && !document.hidden) || settled))
        retireTimer = window.setTimeout(retireDistant, Math.max(350, remaining));
      return;
    }
    const report = native > 0.935;
    let retired = false;
    if (native < 0.7 || report) {
      retired = park(auto);
      retired = park(smart) || retired;
    }
    if ((native < 0.05 && !s.bayView) || report) retired = park(pack) || retired;
    if (native > 0.47 && native < 0.765)
      retired = park(home) || retired;
    if (retired) {
      // Forget disposed bindings and repopulate the hit lists on one draw.
      renderer.renderLists.dispose();
      wake();
    }
  }
  function scheduleRetirement() {
    const distant =
      ((native < 0.7 || native > 0.935) && (auto || smart)) ||
      ((native < 0.05 || native > 0.955) && pack && !s.bayView) ||
      (native > 0.47 && native < 0.765 && home);
    if (!distant) {
      clearTimeout(retireTimer);
      retireTimer = 0;
      return;
    }
    // A deliberate pause is different from a slow render during a reversal.
    const delay = s.quality === "efficient" ? 3500 : 12000;
    retireAfter = performance.now() + delay;
    if (!retireTimer) retireTimer = window.setTimeout(retireDistant, delay);
  }
  function prepare() {
    // Selecting a new household battery can allocate another complete
    // assembly before the idle timer runs. Make room first. Keep the
    // comparison shaders linked for the next visit to the timeline.
    if (!lost && native < 0.28 && pack && pack.group.name !== route()) {
      const retired = park(auto);
      if (park(smart) || retired) renderer.renderLists.dispose();
    }
    scheduleRetirement();
    // Use the approach to decode compressed source images. A fast jump
    // across these ranges is handled by the visibility check in frame().
    if (parked.size && !lost) {
      if (native < 0.46 || native > 0.77) needsMaps(home);
      if ((native > 0.055 || s.bayView) && native < 0.995) needsMaps(pack);
      if (native > 0.705 && native < 0.995) {
        needsMaps(auto);
        needsMaps(smart);
      }
    }
    // A cold Studio link can visit every optical mode without a house.
    // Only prefetch on the actual exit toward the inverter.
    if (!home && (native < 0.42 || native > 0.845 || (native < 0.445 && p > native)))
      void fetchModel("dusk_home_stage");
    if ((native > 0.103 || s.bayView) && native < 0.932 && pack?.group.name !== route())
      void fetchModel(route());
    if (native > 0.758 && native < 0.865 && !auto) void fetchModel("auto_smf");
    if (native > 0.807 && native < 0.919 && !smart) void fetchModel("smart_lifepo4");
    // Start the photo sequence alongside the GLB on a cold deep link.
    // During scroll, wait for the actual Studio layout (no event-time reads).
    if (native >= 0.456 && native < 0.543 && !lost) {
      if (frames === 0)
        requestSection(host.clientWidth, host.clientHeight, displayScale(density, s.quality, false));
      else if (act === 3 && pack && pack.group.name !== route()) requestSection(width, height, fullScale);
    }
  }
  function preferredSectionVariant(w: number, h: number, scale: number): "-lite" | "-small" | "" {
    if (s.quality === "efficient" || (saveData && s.quality === "auto")) return "-lite";
    return Math.min(w, h) * scale <= 700 ? "-lite" : "-small";
  }
  function requestSection(w: number, h: number, scale: number) {
    film.prepare(route(), preferredSectionVariant(w, h, scale));
  }
  function rotate(yaw: number, pitch: number) {
    rig.rotate(yaw, pitch, s.reduce);
    wake();
  }
  function look(x: number, y: number) {
    if (s.reduce) return;
    idleGarden = false;
    rig.look(x, y);
    wake();
  }
  const input = controls(host, canvas, rig.camera, events, rotate, look, wake);
  let sizeDirty = true,
    density = window.devicePixelRatio || 1,
    refining = false,
    entering = false,
    travelling = false,
    framed = atCheckpoint(initialPos),
    poseFrom: number | null = null,
    approachingDevice = false;
  // A window moved to another display can retain its CSS dimensions.
  // Listen for a density change even when ResizeObserver stays silent.
  let monitor = window.matchMedia(`(resolution: ${density}dppx)`);
  function requestResize() {
    sizeDirty = true;
    invalidateSurface();
  }
  function refreshDensity() {
    const next = window.devicePixelRatio || 1;
    if (density === next) return;
    density = next;
    monitor.removeEventListener("change", refreshDensity);
    monitor = window.matchMedia(`(resolution: ${density}dppx)`);
    monitor.addEventListener("change", refreshDensity);
    if (!timing && !lost) {
      timer?.dispose();
      timer = attachTimer();
    }
    meter.reset();
    requestResize();
  }
  function endEntry() {
    entering = false;
  }
  // Explicit entry caps camera speed only. The planner remains legible
  // during the entire push through the door, including on slow frames.
  function advanceCamera(dt: number, quick: boolean) {
    // Smooth the camera only. The wheel, trackpad and browser scrollbar
    // still move the page at their normal, unmodified rate.
    const gap = Math.abs(p - target);
    const next = towards(p, target, 8.5, Math.min(dt, 0.075), quick || (!travelling && gap > 0.17));
    if (approachingDevice && !quick && next > acts[2].start) {
      // A native link can cover the final metres in just a few frames.
      // Allow about 600 ms for this close-up. A new wheel or swipe past
      // the stop immediately hands the camera back to normal scrolling.
      const step = Math.min(next, Math.max(p, acts[2].start) + Math.min(dt, 0.06) / 30);
      if (step >= acts[2].stop - 0.0005) approachingDevice = false;
      return step;
    }
    if (travelling && !quick) {
      // A native smooth scroll may take just one frame at OS level. The
      // shot still crosses every bend. A new direction replaces the target.
      // Catch up during successive gestures without skipping a bend or
      // teleporting the camera as the target crosses the old jump limit.
      const travel = Math.max(travelRate(p), (gap - 0.045) * 2.7) * Math.min(dt, 0.067);
      return p + THREE.MathUtils.clamp(next - p, -travel, travel);
    }
    if (!entering) return next;
    if (quick || s.reduce) {
      endEntry();
      return next;
    }
    const step = Math.min(next, p + Math.min(0.052, dt) * 0.094);
    if (step >= 0.132 || (step === target && target > 0.072)) {
      endEntry();
      return step;
    }
    return step;
  }
  let stageHeight = 0,
    trimTimer = 0;
  function trimBuffer() {
    trimTimer = 0;
    if (backingHeight !== height || backingWidth !== width) requestResize();
  }
  // Changing a canvas dimension clears the drawing buffer. ResizeObserver
  // runs after rAF, so it can only request a resize. Apply it here, directly
  // before drawing into the new buffer on the same animation frame.
  function resize() {
    sizeDirty = false;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    fullScale = displayScale(density, s.quality, false);
    automatic = s.quality === "auto" && fullScale > 1.25 && !s.reduce;
    slow = automatic && meter.limited && !settled && opticalAt(native) !== "Cutaway";
    const ratio = displayScale(density, s.quality, slow);
    const portrait = stage.clientWidth === w;
    // Reuse one oversize buffer through each continuously moving aperture.
    const shift = spaceAt(native, chapterAt(native));
    // Reduced motion has no travelling frames. Allocate only the requested
    // size so a still interaction paints once and immediately goes idle.
    const travel = !s.reduce && !settled && shift !== 0 && Math.abs(shift) < 1 && (portrait || native < 0.12);
    const bw = travel && native < 0.12 && !portrait ? Math.max(w, Math.ceil(stage.clientWidth * 0.68)) : w;
    const visibleHeight = stage.clientHeight;
    let bh =
      travel && portrait ? Math.max(h, Math.ceil((visibleHeight - head.offsetHeight) * 0.7)) : h;
    // Browser bars can animate the visual viewport a few pixels at a time.
    // Keep one buffer during that burst. Resize the camera and scissor at
    // every step, then release the spare rows as soon as the bars stop.
    if (visibleHeight !== stageHeight) {
      const bars = w === width && Math.abs(visibleHeight - stageHeight) <= 96 && Math.abs(h - height) <= 96;
      stageHeight = visibleHeight;
      clearTimeout(trimTimer);
      trimTimer = bars ? window.setTimeout(trimBuffer, 180) : 0;
    }
    if (trimTimer && !travel && bw === backingWidth && ratio === dpr) {
      const rows = Math.min(96, Math.floor(131072 / (bw * ratio * ratio)));
      if (bh > backingHeight) bh += rows;
      else if (backingHeight - bh <= rows + 96) bh = backingHeight;
    }
    if (width === w && height === h && ratio === dpr && bw === backingWidth && bh === backingHeight) return;
    if (bw !== backingWidth || bh !== backingHeight || ratio !== dpr) {
      backingWidth = bw;
      backingHeight = bh;
      reallocations++;
      canvas.style.width = bw + "px";
      canvas.style.height = bh + "px";
      renderer.setDrawingBufferSize(bw, bh, ratio);
    }
    width = w;
    height = h;
    dpr = ratio;
    idleGarden = false;
    renderer.setViewport(0, bh - h, w, h);
    renderer.setScissor(0, bh - h, w, h);
    renderer.setScissorTest(bw !== w || bh !== h);
    edges?.resize();
    rig.resize(w, h);
    input.size(w, h);
  }
  function frame(now: number) {
    ra = 0;
    if (!alive || lost || !visible || document.hidden) return;
    if (density !== (window.devicePixelRatio || 1)) refreshDensity();
    // Scroll can reach the next chapter before React commits its controls.
    // Resolve the optical stop from the same position that owns the assets.
    // In reduced motion the shot changes directly with the incoming panel.
    const optical = opticalAt(native);
    if (s.reduce && s.optical !== optical) return;
    // A fast compositor can queue hundreds of draws before a change in
    // canvas size forces the GPU to catch up. Coalesce only GL work, using
    // the latest input on the next draw. Keep 120 Hz and instant stills.
    if (
      !capture &&
      previous &&
      now - previous <
        (idleGarden || (settled && idleShot) ? (s.reduce ? 64 : s.quality === "efficient" ? 48 : 32) : 8)
    ) {
      wake();
      return;
    }
    const ms = previous ? now - previous : 0;
    const dt = previous ? Math.max(0.001, Math.min(0.19, ms * 0.001)) : 1 / 60;
    previous = now;
    if (capture) time = capture.time;
    else if (frames === 0 && native === 0)
      time = host.parentElement?.querySelector("video")?.currentTime ?? 0;
    else time += dt;
    const seconds = s.reduce ? time * 0.32 : time;
    const take = capture?.take;
    const quick = s.reduce || frames === 0 || !!take;
    p = take?.at ?? advanceCamera(dt, quick);
    act = chapterAt(p);
    era = phaseAt(p);
    rail.update(p, s.reduce);
    const present =
      !rail.tubular && rail.automotive && rail.second < 0.5
        ? auto
        : rail.lithium && rail.third < 0.5
          ? smart
          : undefined;
    const room = act < 3 || (act === 6 && p >= 0.896);
    const hardware = act > 0 && p < 0.931 && rail.tubular;
    // On an instant anchor jump leave the previous complete frame up for
    // the brief asynchronous decode. A normal reverse ride has ample lead.
    if (parked.size || restoring.size) {
      const waitRoom = (room || p < 0.438) && needsMaps(home);
      const waitPack = hardware && needsMaps(pack);
      const waitAuto = rail.automotive && needsMaps(auto);
      const waitSmart = rail.lithium && needsMaps(smart);
      if (waitRoom || waitPack || waitAuto || waitSmart) return;
    }
    const wanted = room ? home?.group : (present?.group ?? pack?.group);
    const available =
      !!wanted &&
      (!hardware || act === 1 || pack?.group.name === route()) &&
      (!rail.automotive || !!auto) &&
      (!rail.lithium || !!smart);
    // If a direct link or a fast flick outruns the selected model, discard
    // the obsolete section even if the replacement GLB is not ready yet.
    // The user's next stop can reach Thermal while the camera is still
    // leaving Anatomy. Decode during the approach in either direction so
    // the first slice never waits for the last exploded layer to retract.
    const nearCut = !lost && native >= 0.456 && native < 0.543;
    if (!nearCut) film.prepare("", "");
    if (!available) {
      notify(false);
      current = undefined;
      refining = settled = false;
      previous = 0;
      if (p !== target) wake();
      return;
    }
    if (sizeDirty) resize();
    // Amortize large texture uploads across the lead-in. The first visible
    // draw uploads any maps still queued after a direct navigation.
    while (warmQueue.length) {
      const { group, map } = warmQueue.pop()!;
      if (group.parent !== scene || group.visible || parked.has(group)) continue;
      renderer.initTexture(map);
      break;
    }
    // Prime only the selected model, one optical stop in advance.
    // Release on leaving the Studio or a model change.
    if (nearCut) requestSection(width, height, fullScale);
    current = wanted;
    const change = sceneKey !== current!.name;
    sceneKey = current!.name;
    const expose = act === 6 ? 1 - ease(p, 0.896, 0.908) : ease(p, 0.393, 0.438);
    // Keep the selected mesh on its perch during the close-up. A manual
    // spread can differ from scroll by the full height of the stack. Move
    // the layers only after the returning camera can see the entire stack.
    const holdSpread = !quick && !change && act === 4 && (s.focus !== null || pack?.inspection.holding);
    const assembling = holdSpread
      ? spread
      : act === 4
        ? (s.spread ?? layerSpread(p))
        : act === 5
          ? 0.14 * ease(p, 0.756, 0.774) * (1 - ease(p, 0.798, 0.805))
          : 0;
    const electricity = isPowered(s.output) ? 1 : 0;
    power = towards(power, electricity, electricity ? 9 : 42, dt, quick || !electricity);
    spread = towards(spread, assembling, 14, dt, quick || act !== 4 || change);
    // The scan follows the native band until the visitor takes the slider.
    // Manual depth lasts for this cutaway visit only. No document movement
    // or React reconciliation is needed for intermediate scan frames.
    const manual = optical === "Cutaway" && s.optical === optical ? s.slice : null;
    const scanning = optical === "Cutaway" && manual === null;
    const plane = travelling && !s.reduce && Math.abs(p - native) < 0.05 ? p : native;
    const depth = manual ?? (scanning ? sectionDepth(plane) : 0.5);
    // Start on the incoming face, never at a stale 50% plane that first
    // retreats against the direction of the scroll. Manual input stays direct.
    const enteringSection = scanning && appliedOptical !== "Cutaway";
    slice = towards(slice, depth, scanning ? 12 : 19, dt, quick || enteringSection);
    if (optical === "Cutaway" && manual === null && sectionSlider) {
      const value = Math.round(slice * 100);
      if (sectionSlider.valueAsNumber !== value) {
        // Keep React's input value tracker aligned for the first manual
        // change, including a drag back to the initial 50% position.
        sectionSlider.value = sectionSteps[value].value;
        if (sectionOutput) sectionOutput.value = sectionSteps[value].label;
      }
    }
    if (slider && s.spread === null && act === 4) {
      const shown = Math.round(spread * 100);
      if (shown !== prevSlide || slider.valueAsNumber !== shown) {
        slider.valueAsNumber = shown;
        prevSlide = shown;
      }
    }
    if (home) {
      home.gardenStorage(p, renderer);
      home.group.visible = room || expose < 1;
      if (home.group.visible)
        home.update(
          s,
          p,
          ease(p, 0.045, 0.104),
          power,
          time,
          dt,
          expose,
          pack?.h ?? 0.412,
          input.over,
          !!take,
        );
    }
    if (auto) auto.group.visible = rail.automotive;
    if (smart) smart.group.visible = rail.lithium;
    const revealing = rail.automotive && auto?.update(s, time, dt, input.over);
    const balancing = rail.lithium && smart?.update(s, time, dt, input.over);
    let bounds = present?.bounds;
    // A big wheel step can select Cutaway while the camera is still
    // leaving the inverter. Keep the pack intact until the room has
    // dissolved so the room and section stencils never draw together.
    appliedOptical = act === 3 && expose === 1 ? optical : "Studio";
    if (pack) {
      pack.group.visible = hardware;
      if (hardware)
        bounds = pack.pose(s, spread, slice, act, dt, dpr, appliedOptical, input.over, seconds, !!take);
      else if (rail.preparingPack) pack.pose(s, 0, slice, act, dt, dpr);
    }
    bounds = rail.frame(bounds, pack, auto, smart, width, dpr);
    const section = appliedOptical === "Cutaway";
    // Let the shot keep moving under a parked mouse. Ease down while
    // reading a layer name and hold still for small physical switches.
    // An actual orbit, slider measurement or inspection owns the camera.
    const guidedCut = section && framed && manual === null && !s.straightCut && !rig.orbiting;
    const showcase = (act === 3 || act === 5 || (act === 4 && s.focus !== null)) && !section;
    const guided =
      (travelling || framed || showcase) &&
      !section &&
      !s.reduce &&
      !rig.orbiting &&
      s.focus === null &&
      s.spread === null &&
      !s.bayView;
    const scale = input.over === null || act === 3 ? 1 : act === 4 ? 0.18 : 0;
    dolly = towards(
      dolly,
      guided ? scale : 0,
      guided && scale ? 2.1 : 6,
      dt,
      section || rig.orbiting || s.reduce,
    );
    const clock = seconds * Math.PI * (take ? 0.5 : 0.25);
    const amplitude = take ? (take.amplitude ?? 0) : dolly * (act === 0 ? 0.65 : act === 2 ? 0.23 : 1);
    const glide = amplitude * Math.sin(clock);
    const lift = amplitude * Math.sin(clock * 2);
    const moving = rig.move(s, p, act, era, dt, bounds, section, glide, lift);
    // The measured cut keeps its projection angle. Breathe the focal length
    // of both cameras together, without changing a single depth sample.
    const autoLens = guidedCut && travelling && !s.reduce && !take;
    // Return to the exact calibrated focal length before a manual slice
    // settles. Leaving the centre hold used to change a final row of pixels
    // after the depth slider had already stopped.
    lens = towards(lens, autoLens ? 1.011 + 0.011 * Math.sin(clock) : 1, autoLens ? 7 : 14, dt, quick || !section);
    if (rig.camera.zoom !== lens) {
      rig.camera.zoom = lens;
      rig.camera.updateProjectionMatrix();
    }
    const plate = film.show(
      section && !s.straightCut,
      rig.orbiting,
      slice,
      rig.camera.aspect,
      dt,
      quick,
      lens,
      autoLens ? Math.sin(clock) : 2,
    );
    // Keep the matching still on screen even if the orbit GLB loads first.
    // Do not shade a hidden stencil or allocate the orbit's second sample.
    // A completed request (including a failed one) invalidates the surface.
    if (section && !s.straightCut && film.starting && !rig.orbiting) {
      notify(false);
      refining = settled = false;
      if (p !== target || slice !== depth || moving) wake();
      else previous = 0;
      return;
    }
    light.blend(expose, power, rig.parallax, rig.drift, spread, showcase ? Math.sin(clock) : 0);
    contact.visible = !room && s.focus === null && expose > 0.05;
    contact.scale.setScalar(1 - 0.42 * rail.first + 0.09 * rail.second + 0.33 * rail.third);
    // The near edge advances with the physical section plane. Keep the
    // far edge fixed so the cut face stays seated, even on the smaller SKU.
    const size = contact.scale.x;
    const tubularWeight = 1 - rail.first + rail.third;
    const halfDepth = (pack?.halfDepth ?? 0.095) * tubularWeight + 0.087 * (1 - tubularWeight);
    const halfWidth =
      (pack?.halfWidth ?? 0.252) * tubularWeight +
      0.129 * (rail.first - rail.second) +
      0.154 * (rail.second - rail.third);
    // Both the stepped view and its orbit geometry leave the tray intact.
    // For a straight cut the shadow follows the parallel clipping plane.
    const removed = section && !film.seated ? halfDepth * slice * (1 - plate) : 0;
    contact.material.uniforms.footprint.value.set(
      (halfDepth - removed) / (1.55 * size),
      halfWidth / (1.24 * size),
    );
    contact.position.x = bay.x + removed;
    contact.position.z = bay.z - 0.19 * spread;
    contact.material.uniforms.weight.value = expose;
    const inspecting = hardware && pack?.inspection.changing;
    const held = settled;
    const fan =
      (act === 1 || act === 6 || (p > 0.092 && act === 0)) &&
      home?.group.visible &&
      s.energy.quantities["ceiling-fan"] &&
      power > 0.2;
    const animation = !!(
      dolly ||
      showcase ||
      autoLens ||
      lens !== 1 ||
      fan ||
      (home?.group.visible && home.changing) ||
      (act === 2 && electricity && s.match.watts) ||
      (act === 4 && spread > 0.18 && s.focus === null && (s.cycle === "charge" || s.match.dc > 0))
    );
    settled =
      p === target &&
      power === electricity &&
      spread === assembling &&
      slice === depth &&
      (autoLens || lens === 1) &&
      !film.changing &&
      !moving &&
      !inspecting &&
      !balancing &&
      !revealing;
    // A slow render or a held interaction can outlast the idle delay.
    // Count the full reading interval from the last completed landing.
    if (settled && !held) scheduleRetirement();
    idleGarden = act === 0 && p < 0.092 && settled && !animation;
    idleShot = animation && (dolly > 0 || showcase || autoLens || s.reduce || s.quality === "efficient");
    renderer.info.reset();
    const probe = timing || (automatic && !idleGarden && frames % 3 === 0);
    const gpuMs = probe ? (timer?.begin(frames + 1) ?? 0) : 0;
    film.illuminate(renderer, rig.camera);
    if (home?.group.visible) home.reflection.paint(renderer, scene);
    const pair =
      !!edges &&
      film.seated &&
      plate === 0 &&
      s.quality !== "efficient" &&
      canvas.width * canvas.height <= 1572864;
    // Camera travel invalidates every sample. Retaining the old resolved
    // frame through a visit to the studio wastes a full canvas of VRAM.
    if (!pair && (dolly > 0 || s.reduce || s.quality === "efficient")) edges?.releaseHistory();
    if (plate === 1 || pair) edges?.reset();
    else if (edges) {
      const refine =
        !take &&
        !section &&
        dolly === 0 &&
        settled &&
        !slow &&
        !(home?.group.visible && home.changing) &&
        !s.reduce &&
        s.quality !== "efficient";
      let primary: THREE.Box3 | undefined, secondary: THREE.Box3 | undefined;
      // Only a stationary, full viewport can reuse the resolved surroundings.
      // A switch, reaction, camera move or new aperture invalidates the hold.
      if (refine && animation && input.over === null && backingWidth === width && backingHeight === height) {
        if (act === 4) primary = pack?.transport;
        else if (home) {
          if (fan && ((act === 1 && !s.bayView) || (act === 6 && p > 0.934))) {
            primary = home.rotor;
            secondary = home.activity;
          } else if (act === 2 && p >= 0.386 && p < 0.396) {
            primary = home.conduit;
            secondary = home.leads;
          }
        }
      }
      edges.begin(rig.camera, refine, !held || change, !!animation || idleGarden, primary, secondary);
    }
    // Retain the live cap transform for inspection, without shading 17
    // hidden plate rows. Use the exact same samples in motion and at rest.
    if (film.seated && pack) pack.group.visible = false;
    // The container receives the lid's shadow. Compare actual poses, even
    // on an instant jump where spread already equals its new target. Do
    // this after the glass reflection and section passes so the garden
    // camera cannot consume the update intended for the battery.
    // X-ray and Thermal temporarily replace the shell with a translucent
    // material. Never reuse its depth pass for the opaque plastic.
    const solid = appliedOptical === "Studio" || appliedOptical === "Cutaway";
    if (solid && pack?.group.visible && pack.parts[0].visible) {
      const lid = pack.parts[6].visible;
      if (change || shadowSpread !== spread || shadowLid !== lid) renderer.shadowMap.needsUpdate = true;
      shadowSpread = spread;
      shadowLid = lid;
    } else shadowSpread = -1;
    if (pair) edges!.pair(scene, rig.camera);
    else renderer.render(scene, rig.camera);
    if (film.seated && pack) pack.group.visible = hardware;
    refining = plate !== 1 && !pair && !!edges?.draw(rig.camera);
    if (probe) timer?.end();
    input.position(
      s,
      act,
      era,
      p,
      home,
      pack,
      auto,
      smart,
      rail.comparing,
      !!(moving || dolly || revealing || inspecting || !held),
    );
    frames++;
    maxCalls = Math.max(renderer.info.render.calls, maxCalls);
    peak = Math.max(peak, renderer.info.memory.textures);
    if (capture) {
      capture.resolve(canvas.toDataURL());
      capture = undefined;
    }
    if (!ready) {
      notify(true);
      errors = "";
    }
    if (automatic) {
      // The fan and other local motion keep drawing after camera travel.
      // They must not strand a stationary shot on the lower travel DPR.
      if (settled && (slow || !animation || idleGarden || idleShot)) {
        // Repaint a stationary product once at full definition, even on
        // devices which needed to reduce resolution while travelling.
        meter.clear();
        if (slow) {
          sizeDirty = true;
          wake();
        }
      } else if (meter.sample(ms, gpuMs, fullScale)) {
        requestResize();
      }
    }
    // The travelling aperture can be larger than the visible panel. At a
    // hold, free its excess pixels and resume local fan/lead redraws.
    if (settled && !trimTimer && (backingHeight !== height || backingWidth !== width)) {
      sizeDirty = true;
      wake();
    }
    if (animation || !settled || idleGarden || refining) wake();
    else previous = 0;
  }
  function suspend() {
    if (document.hidden || !visible || lost) {
      cancelAnimationFrame(ra);
      ra = 0;
      previous = 0;
    } else wake();
  }
  function loss(e: Event) {
    e.preventDefault();
    lost = true;
    film.release();
    notify(false);
    suspend();
  }
  async function restore() {
    if (!alive) return;
    try {
      parked.clear();
      warmQueue.length = 0;
      await Promise.all([home, pack, auto, smart].map((m) => m && restoreSources(m.group)));
      if (!alive || renderer.getContext().isContextLost()) return;
      lost = false;
      light.refresh();
      home?.reflection.invalidate();
      meter.reset();
      timer = attachTimer();
      renderer.info.autoReset = false;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.localClippingEnabled = true;
      renderer.toneMapping = THREE.NeutralToneMapping;
      backingWidth = 0;
      width = 0;
      sizeDirty = true;
      restores++;
      // Restoring the context also decodes offscreen sources. Give them
      // the normal idle lifetime even if the visitor never scrolls again.
      scheduleRetirement();
      suspend();
      void edges?.prepare().catch(() => {
        /* Recompile on first draw. */
      });
      for (const model of [home, pack, auto, smart]) if (model) void prepareSurfaces(model.group);
    } catch (e) {
      error(e);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    suspend();
  });
  const ro = new ResizeObserver(() => {
    // React and scroll can already have applied this aperture in the
    // current draw. A matching observer notification needs no second paint.
    if (host.clientWidth !== width || host.clientHeight !== height) requestResize();
  });
  document.addEventListener("visibilitychange", suspend);
  // Emulation and some window managers can change scale without dispatching
  // resize or a media change. A sleeping studio must not poll for that.
  window.addEventListener("focus", refreshDensity);
  host.addEventListener("pointerenter", refreshDensity);
  // The viewport resize event runs before the next animation frame.
  // ResizeObserver alone reports a toolbar change one paint too late.
  window.addEventListener("resize", requestResize);
  monitor.addEventListener("change", refreshDensity);
  canvas.addEventListener("webglcontextlost", loss);
  canvas.addEventListener("webglcontextrestored", restore);
  observer.observe(canvas);
  ro.observe(host);
  if (audit) {
    // Three registers geometries on first draw. A moving camera can reveal
    // previously culled room details, so compare actual circuit buffers.
    const snapshot = () => ({
      revision: THREE.REVISION,
      animatedArea: edges?.activeArea ?? 1,
      refinement: edges?.samples ?? 0,
      historyTexture: edges?.hasHistory ? 1 : 0,
      antialias: edges ? "FXAA" : "MSAA",
      ready,
      errors,
      lost,
      restores,
      width,
      height,
      frames,
      dpr,
      slow,
      settled: settled && !refining && !film.waiting,
      reallocations,
      backingWidth,
      backingHeight,
      active: act,
      era,
      p,
      target,
      native,
      quality: s.quality,
      spread,
      slice,
      sectionFilm: { ...film.snapshot(), style: s.straightCut ? "straight" : "stepped" },
      footprint: contact.visible
        ? {
            center: contact.position.x - bay.x,
            radius: contact.material.uniforms.footprint.value.x * contact.scale.x * 1.55,
            cap: appliedOptical === "Cutaway" ? pack?.group.getObjectByName("Section_0")?.position.z : null,
          }
        : null,
      power,
      visible,
      model: current?.name,
      packet: pack?.group.name,
      optical: s.optical,
      appliedOptical,
      selection: s.focus,
      hover: input.over,
      targets: input.targets(),
      keyDepth: home?.keyDepth,
      circuitGeometry: (home?.group.getObjectByName("Trace") as THREE.Mesh | undefined)?.geometry.id,
      glowGeometry: (home?.group.getObjectByName("Conduit_light") as THREE.Mesh | undefined)?.geometry.id,
      inspectionProgress: pack?.inspection.progress,
      layers: pack?.effects.map((e, i) => (pack!.parts[i].visible ? e.strength.x : 0)),
      parallax: rig.parallax.toArray(),
      glide: dolly,
      lens,
      drift: rig.drift,
      comparison: rail.comparing,
      eye: s.eye,
      balance: s.balance,
      cover: auto?.separation,
      board: s.boardView,
      fan: home?.group.getObjectByName("CeilingFan")?.rotation.y,
      door: home?.door.rotation.y,
      preparing,
      pending: [...pending],
      parked: Array.from(parked, (group) => group.name),
      motor: !!ra,
      drawCalls: renderer.info.render.calls,
      maxCalls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometry: renderer.info.memory.geometries,
      programs: renderer.info.programs?.length,
      peak,
      camera: rig.camera.getWorldPosition(new THREE.Vector3()).toArray(),
      fov: rig.camera.fov,
      geometryBounds: current && projectBounds(current, rig.camera, host),
    });
    Object.assign(window, { __heltron: snapshot });
    if (params.has("capture"))
      Object.assign(window, {
        __heltronFrame: (at: number, take?: Take) =>
          new Promise<string>((resolve) => {
            capture = { time: at, take, resolve };
            wake();
          }),
      });
    if (timing) Object.assign(window, { __heltronTiming: (a: number, b: number) => timer?.summary(a, b) });
  }
  prepare();
  wake();
  return {
    approachDevice() {
      approachingDevice = !s.reduce && native < acts[2].start;
    },
    enter() {
      if (entering || s.reduce || native >= 0.12) return;
      entering = true;
      idleGarden = false;
      wake();
    },
    update(next: SceneState) {
      const quality = next.quality !== s.quality || next.reduce !== s.reduce;
      if (s.optical !== next.optical || (s.slice === null) !== (next.slice === null))
        findSectionControl(next);
      // Panel controls can alter the available stage height on phones.
      // Read the committed layout before rendering the new mode.
      sizeDirty = true;
      s = next;
      input.refresh();
      if (quality) target = stop(native, s);
      settled = false;
      idleGarden = false;
      if (quality) meter.reset();
      prepare();
      wake();
    },
    scroll(progress: number, checkpoint = false) {
      travelling = checkpoint;
      framed = atCheckpoint(progress);
      poseFrom = null;
      // A stationary aperture has no reason to read layout on each
      // wheel tick. The observer still handles unrelated viewport resizes.
      const chapter = chapterAt(progress);
      sizeDirty ||= chapter !== chapterAt(native) || spaceAt(progress, chapter) !== spaceAt(native, chapter);
      if (entering && (progress < native || progress > 0.185)) endEntry();
      if (progress < native || progress > acts[2].stop + 0.0001 || s.reduce) approachingDevice = false;
      if (s.focus === null && Math.abs(progress - native) > 0.0001) rig.reset(s.reduce);
      if (!s.reduce) rig.coast(progress - native);
      input.refresh();
      native = progress;
      target = stop(native, s);
      settled = false;
      idleGarden = false;
      prepare();
      wake();
    },
    compose(landing: number, progress: number) {
      if (s.reduce || entering || approachingDevice || chapterAt(native) !== chapterAt(landing)) return;
      // On a fast stop the damped camera may still trail the scrollbar.
      // Begin at the actual pose and share the text's easing clock.
      poseFrom ??= p;
      p = target = progress < 1 ? poseFrom + (landing - poseFrom) * progress : landing;
      sizeDirty = true;
      settled = false;
      wake();
    },
    rotate,
    highlight: input.highlight,
    prime: input.prime,
    reset() {
      rig.reset(s.reduce);
      wake();
    },
    destroy() {
      alive = false;
      clearTimeout(retireTimer);
      clearTimeout(trimTimer);
      endEntry();
      cancelAnimationFrame(ra);
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", suspend);
      window.removeEventListener("focus", refreshDensity);
      host.removeEventListener("pointerenter", refreshDensity);
      window.removeEventListener("resize", requestResize);
      monitor.removeEventListener("change", refreshDensity);
      canvas.removeEventListener("webglcontextlost", loss);
      canvas.removeEventListener("webglcontextrestored", restore);
      if (audit) {
        Reflect.deleteProperty(window, "__heltron");
        Reflect.deleteProperty(window, "__heltronFrame");
      }
      if (timing) Reflect.deleteProperty(window, "__heltronTiming");
      timer?.dispose();
      rail.dispose();
      film.dispose();
      rig.dispose();
      input.dispose();
      edges?.dispose();
      light.dispose();
      mats.dispose();
      pack?.dispose();
      home?.dispose();
      auto?.dispose();
      smart?.dispose();
      contact.geometry.dispose();
      contact.material.dispose();
      scene.clear();
      renderer.setScissorTest(false);
      renderer.renderLists.dispose();
      renderer.resetState();
      canvas.remove();
      // Keep one renderer for client-side navigation, without holding the
      // full colour, depth and stencil buffers while reading another page.
      renderer.setDrawingBufferSize(1, 1, 1);
    },
  };
}
