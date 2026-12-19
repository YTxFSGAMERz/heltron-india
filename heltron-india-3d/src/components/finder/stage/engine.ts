import * as THREE from "three";
import {
  acts,
  chapterAt,
  opticalAt,
  phaseAt,
  sectionDepth,
  type SceneState,
  type SceneHandle,
  type Events,
} from "../journey";
import { isPowered } from "../energyState";
import { attach, disposeTree, loaders, studioLight } from "./gpu";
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
import { preloadV2Bundle } from "./v2Preloader";

const damp = THREE.MathUtils.damp;
const fractions = Array.from({ length: 201 }, (_, i) => String(i / 200));
const sectionSteps = Array.from({ length: 101 }, (_, i) => ({ value: String(i), label: i + "%" }));
const interior = [
  "Utility_bay",
  "Inverter",
  "Inverter_leads",
  "Appliance_leads",
  "Light_fittings",
  "Trace",
  "Conduit_light",
  "Lounge",
  "Architecture",
];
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
  if (a === 2 && p > 0.374) return 0.391;
  if (a === 5) return 0.741 + phaseAt(p) * 0.046;
  return acts[a].stop;
}
export function connect(
  host: HTMLDivElement,
  initial: SceneState,
  events: Events,
  initialPos: number,
): SceneHandle {
  const renderer = attach(host);
  const edges = edgeFilter(renderer);
  const canvas = renderer.domElement;
  const scene = new THREE.Scene(),
    rig = cameraRig(scene, events.editing);
  const light = studioLight(renderer, scene);
  const mats = loaders(renderer);
  const rail = comparisonRail();
  const film = sectionFilm(scene, renderer, invalidateSurface);

  const contact = floorShadow();
  scene.add(contact, rail.divider);
  const slider = host.closest(".nexus")?.querySelector<HTMLInputElement>('[aria-label="Layer separation"]');
  const params = new URLSearchParams(location.search);
  const audit = params.has("audit");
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
  const art = host.parentElement!;
  const homeSheet = page.querySelector<HTMLElement>('.n-beat[aria-label="Home"] .n-sheet')!;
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
  const foot = stage.querySelector<HTMLElement>(".n-controls")!;
  let backingWidth = 0,
    backingHeight = 0,
    reallocations = 0;
  let time = 0,
    previous = 0,
    spread = 0,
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
    const generation = restores;
    const current = () =>
      alive && !lost && visible && !document.hidden && generation === restores && asset.parent === scene;
    try {
      if (asset === home?.group) {
        for (const name of interior) {
          await idleSlot();
          if (!current()) return;
          const part = asset.getObjectByName(name);
          if (part) await renderer.compileAsync(part, rig.camera, scene);
        }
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
      for (const map of pack.studioMaps) {
        await idleSlot();
        // A changed recommendation can dispose the previous label while
        // compilation is pending. Only upload for the upcoming physical pack.
        if (!current() || native >= 0.35 || pack?.group !== asset) return;
        if (map) renderer.initTexture(map);
      }
    } catch (cause) {
      if (current()) console.warn("Deferring material preparation to the first visible frame", cause);
    }
  }
  async function fetchModel(name: string) {
    if (!alive || pending.has(name) || failed.has(name)) return;
    pending.add(name);
    let asset: THREE.Group | undefined;
    try {
      asset = await mats.model(name);
      if (!alive) {
        disposeTree(asset);
        return;
      }
      if (name === "dusk_home_stage") {
        const sky = await mats.image("/experience/foothills.webp");
        if (!alive) {
          disposeTree(asset);
          sky.dispose();
          return;
        }
        home = residence(asset, sky);
      } else if (name === "auto_smf") auto = companion(asset, true);
      else if (name === "smart_lifepo4") smart = companion(asset, false);
      else {
        if (route() !== name) {
          disposeTree(asset);
          return;
        }
        const built = tubularModel(asset, mats, invalidateSurface, error);
        pack?.dispose();
        pack = built;
      }
      scene.add(asset);
      renderer.shadowMap.needsUpdate = true;
      void prepareSurfaces(asset);
    } catch (e) {
      if (asset) disposeTree(asset);
      failed.add(name);
      error(e);
    } finally {
      pending.delete(name);
      wake();
    }
  }
  function prepare() {
    if ((native < 0.42 || native > 0.845) && !home) void fetchModel("dusk_home_stage");
    if (native > 0.07 && native < 0.932 && pack?.group.name !== route()) void fetchModel(route());
    if (native > 0.7 && native < 0.88 && !auto) void fetchModel("auto_smf");
    if (native > 0.757 && native < 0.901 && !smart) void fetchModel("smart_lifepo4");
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
  let preloadedKey = "";
  function startPreload() {
    const skuModel = route();
    if (preloadedKey === skuModel) return;
    preloadedKey = skuModel;
    const scale = displayScale(density, s.quality, false);
    const variant = preferredSectionVariant(host.clientWidth || 800, host.clientHeight || 600, scale);
    void preloadV2Bundle(skuModel, variant, events.progress).then(() => {
      if (!alive) return;
      if (!home) void fetchModel("dusk_home_stage");
      if (pack?.group.name !== route()) void fetchModel(route());
      if (!auto) void fetchModel("auto_smf");
      if (!smart) void fetchModel("smart_lifepo4");
      film.prepare(route(), variant);
      events.progress?.(1, "Ready");
    });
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
    approachingDevice = false,
    aperture = -1,
    caption = -1;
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
    if (aperture < 0) return;
    art.style.removeProperty("--camera-opening");
    homeSheet.style.removeProperty("--heltron-arrival");
    delete page.dataset.arriving;
    delete page.dataset.approach;
    caption = aperture = -1;
    sizeDirty = true;
  }
  // A native anchor can pass the entire doorway in a handful of frames.
  // Cap only the camera's speed on an explicit entry, and keep its aperture
  // open until the eye clears the hinge. The document is free to move.
  function advanceCamera(dt: number, quick: boolean) {
    // Smooth the camera only. The wheel, trackpad and browser scrollbar
    // still move the page at their normal, unmodified rate.
    const next = towards(p, target, 8.5, Math.min(dt, 0.075), quick || Math.abs(p - target) > 0.17);
    if (approachingDevice && !quick && next > acts[2].start) {
      // A native link can cover the final metres in just a few frames.
      // Allow about 600 ms for this close-up. A new wheel or swipe past
      // the stop immediately hands the camera back to normal scrolling.
      const step = Math.min(next, Math.max(p, acts[2].start) + Math.min(dt, 0.06) / 30);
      if (step >= acts[2].stop - 0.0005) approachingDevice = false;
      return step;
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
    if (native >= 0.072) {
      const opening = Math.round(200 * ease(step, 0.025, 0.061) * (1 - ease(step, 0.091, 0.12)));
      const copy = Math.round(200 * ease(step, 0.12, 0.132));
      if (aperture !== opening) {
        page.toggleAttribute("data-approach", step < 0.073);
        art.style.setProperty("--camera-opening", fractions[opening]);
        aperture = opening;
        sizeDirty = true;
      }
      if (caption !== copy) {
        if (caption < 0) page.dataset.arriving = "";
        homeSheet.style.setProperty("--heltron-arrival", fractions[copy]);
        caption = copy;
      }
    }
    return step;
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
    // During a dolly the DOM aperture can change every scroll frame.
    // Allocate enough once, and crop via the GL viewport until the hold.
    // Recreating multisampled and stencil attachments mid-shot flickers on
    // low-memory devices. Release the extra space at the next framing.
    const travel =
      !s.reduce &&
      ((entering && aperture >= 0) ||
        (native > 0.072 && native < 0.1201) ||
        (native > 0.269 && native < 0.28) ||
        (native > 0.322 && native < 0.369) ||
        (native > 0.549 && native < 0.56) ||
        (native > 0.728 && native < 0.74) ||
        (native > 0.88 && native < 0.923));
    const bw = travel ? Math.max(w, stage.clientWidth) : w;
    const bh = travel ? Math.max(h, stage.clientHeight - head.offsetHeight - foot.offsetHeight) : h;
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
    // Still mode draws only once, after the incoming panel has mounted.
    const optical = opticalAt(native);
    if (s.reduce && s.optical !== optical) return;
    // A fast compositor can queue hundreds of draws before a change in
    // canvas size forces the GPU to catch up. Coalesce only GL work, using
    // the latest input on the next draw. Keep 120 Hz and instant stills.
    if (!s.reduce && previous && now - previous < (idleGarden ? 32 : 8)) {
      wake();
      return;
    }
    const ms = previous ? now - previous : 0;
    const dt = previous ? Math.max(0.001, Math.min(0.19, ms * 0.001)) : 1 / 60;
    previous = now;
    if (!s.reduce) time += dt;
    const quick = s.reduce || frames === 0;
    p = advanceCamera(dt, quick);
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
    const wanted = room ? home?.group : (present?.group ?? pack?.group);
    const available =
      !!wanted &&
      (!hardware || act === 1 || pack?.group.name === route()) &&
      (!rail.automotive || !!auto) &&
      (!rail.lithium || !!smart);
    // If a direct link or a fast flick outruns the selected model, discard
    // the obsolete section even if the replacement GLB is not ready yet.
    const nearCut = !lost && native >= 0.456 && native < 0.543 && act === 3;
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
    // Prime only the selected model, a single optical stop in advance.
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
        ? (s.spread ?? ease(p, 0.563, 0.648) * (1 - ease(p, 0.713, 0.735)))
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
    const scanning = optical === "Cutaway" && manual === null && !s.reduce;
    const depth = manual ?? (scanning ? sectionDepth(native) : 0.5);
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
      home.group.visible = room || expose < 1;
      if (home.group.visible)
        home.update(s, p, ease(p, 0.045, 0.104), power, time, dt, expose, pack?.h ?? 0.412, input.over);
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
      if (hardware) bounds = pack.pose(s, spread, slice, act, dt, dpr, appliedOptical, input.over);
      else if (rail.preparingPack) pack.pose(s, 0, slice, act, dt, dpr);
    }
    bounds = rail.frame(bounds, pack, auto, smart, width, dpr);
    const section = appliedOptical === "Cutaway";
    const moving = rig.move(s, p, act, era, dt, bounds, section);
    const plate = film.show(section && !s.straightCut, rig.orbiting, slice, rig.camera.aspect, dt, quick);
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
    light.blend(expose, power, rig.parallax, rig.drift, spread);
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
    if (change || spread !== assembling) renderer.shadowMap.needsUpdate = true;
    const inspecting = hardware && pack?.inspection.changing;
    const held = settled;
    const fan =
      (act === 1 || act === 6 || (p > 0.092 && act === 0)) &&
      home?.group.visible &&
      s.energy.quantities["ceiling-fan"] &&
      power > 0.2;
    const animation =
      !s.reduce &&
      (fan ||
        (home?.group.visible && home.changing) ||
        (act === 2 && electricity && s.match.watts) ||
        (act === 4 && spread > 0.18 && s.focus === null && (s.cycle === "charge" || s.match.dc > 0)) ||
        (act === 5 && era === 3 && s.balance));
    settled =
      p === target &&
      power === electricity &&
      spread === assembling &&
      slice === depth &&
      !film.changing &&
      !moving &&
      !inspecting &&
      !balancing &&
      !revealing;
    idleGarden = !s.reduce && act === 0 && p < 0.092 && settled && !animation;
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
    if (!pair && (s.reduce || s.quality === "efficient")) edges?.releaseHistory();
    if (plate === 1 || pair) edges?.reset();
    else if (edges) {
      const refine =
        !section &&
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
      !!(moving || revealing || inspecting || !held),
    );
    frames++;
    maxCalls = Math.max(renderer.info.render.calls, maxCalls);
    peak = Math.max(peak, renderer.info.memory.textures);
    if (!ready) {
      notify(true);
      errors = "";
    }
    if (automatic) {
      if (settled && (!animation || idleGarden)) {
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
  function restore() {
    if (!alive) return;
    try {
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
      suspend();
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
  window.addEventListener("resize", refreshDensity);
  monitor.addEventListener("change", refreshDensity);
  canvas.addEventListener("webglcontextlost", loss);
  canvas.addEventListener("webglcontextrestored", restore);
  observer.observe(canvas);
  ro.observe(host);
  if (audit) {
    const snapshot = () => ({
      revision: THREE.REVISION,
      animatedArea: edges?.activeArea ?? 1,
      refinement: edges?.samples ?? 0,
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
      inspectionProgress: pack?.inspection.progress,
      layers: pack?.effects.map((e, i) => (pack!.parts[i].visible ? e.strength.x : 0)),
      parallax: rig.parallax.toArray(),
      drift: rig.drift,
      comparison: rail.comparing,
      eye: s.eye,
      balance: s.balance,
      cover: auto?.separation,
      board: s.boardView,
      fan: home?.group.getObjectByName("CeilingFan")?.rotation.y,
      door: home?.door.rotation.y,
      pending: [...pending],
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
    if (timing) Object.assign(window, { __heltronTiming: (a: number, b: number) => timer?.summary(a, b) });
  }
  startPreload();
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
      target = stop(native, s);
      settled = false;
      idleGarden = false;
      if (quality) meter.reset();
      prepare();
      wake();
    },
    scroll(progress: number) {
      sizeDirty = true;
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
    rotate,
    highlight: input.highlight,
    prime: input.prime,
    reset() {
      rig.reset(s.reduce);
      wake();
    },
    destroy() {
      alive = false;
      endEntry();
      cancelAnimationFrame(ra);
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", suspend);
      window.removeEventListener("focus", refreshDensity);
      host.removeEventListener("pointerenter", refreshDensity);
      window.removeEventListener("resize", refreshDensity);
      monitor.removeEventListener("change", refreshDensity);
      canvas.removeEventListener("webglcontextlost", loss);
      canvas.removeEventListener("webglcontextrestored", restore);
      if (audit) Reflect.deleteProperty(window, "__heltron");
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
    },
  };
}
