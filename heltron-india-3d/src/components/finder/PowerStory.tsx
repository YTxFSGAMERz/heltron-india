"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  CircleDot,
  Lightbulb,
  Fan,
  Tv,
  Wifi,
  Laptop,
  Power,
  MoveHorizontal,
  DoorOpen,
  Pause,
  Play,
  MoveUpRight,
  MousePointer2,
  Rotate3D,
  Zap,
} from "lucide-react";
import { anatomy, type PartId } from "./anatomy";
import { appliances, type ApplianceId, type Quantities } from "./sizing";
import type { createStoryScene } from "./storyScene";
import CellLab from "./CellLab";
import PartInspector from "./PartInspector";
import {
  doorway,
  insideTime,
  onTrack,
  bound,
  gentle,
  stillPose,
} from "./storyTimeline";
import { ScrollFilm } from "./ScrollFilm";
import { TracePanel, deviceNames } from "./TracePanel";
import { TraceDiagram } from "./TraceDiagram";
import {
  atStop,
  inverterStop,
  traceLength,
  tracePosition,
  type TraceDirection,
} from "./traceTimeline";
import "./story.css";
const outside = {
  name: "Garden",
  at: 0,
  title: "After",
  accent: "dusk.",
  body: "Step inside and choose what stays on during a power cut.",
};
const icons = {
  laptop: Laptop,
  "ceiling-fan": Fan,
  "led-bulb-9w": Lightbulb,
  "smart-tv": Tv,
  "wifi-router": Wifi,
};
const effect = {
  laptop: "The laptop stays charged during the outage.",
  "ceiling-fan": "The fan motor keeps the air moving.",
  "led-bulb-9w": "The reading lamp lights the sofa.",
  "smart-tv": "The television stays on during the outage.",
  "wifi-router": "The router keeps your local Wi-Fi on.",
};

const chapters = [
  {
    name: "Home",
    at: 0,
    title: "The",
    accent: "lounge.",
    body: "Switch on the reading lamp beside the sofa.",
  },
  {
    name: "Inverter",
    at: 0.32,
    title: "Follow the",
    accent: "current.",
    body: "The inverter converts battery DC into the AC supply used by the selected appliances.",
  },
  {
    name: "Battery",
    at: 0.59,
    title: "Meet the",
    accent: "NPS-T1500.",
    body: "Click the NPS-T1500 to open its casing and see the plates beneath the lid.",
  },
  {
    name: "Cutaway",
    at: 0.779,
    title: "Beneath",
    accent: "the shell.",
    body: "The plates sit in electrolyte. Click the cell to lift it clear and explore its parts.",
  },
  {
    name: "Anatomy",
    at: 0.97,
    title: "One cell,",
    accent: "opened up.",
    body: "Explore the sleeve, spine and plates from any angle. Scroll back to put everything in its place.",
  },
];
const progressChapter = (t: number) =>
  t < 0.19 ? 0 : t < 0.485 ? 1 : t < 0.67 ? 2 : t < 0.852 ? 3 : 4;
export default function PowerStory({
  header,
  quantities,
  watts,
  toggle,
}: {
  header: ReactNode;
  quantities: Quantities;
  watts: number;
  toggle: (id: ApplianceId) => void;
}) {
  const track = useRef<HTMLElement>(null),
    sticky = useRef<HTMLDivElement>(null),
    host = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLDivElement>(null),
    pins = useRef<Partial<Record<ApplianceId, HTMLButtonElement>>>({});
  const api = useRef<ReturnType<typeof createStoryScene> | null>(null),
    latest = useRef(quantities),
    progress = useRef(0);
  const inspected = useRef<PartId | null>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [chapter, setChapter] = useState(-1),
    [part, setPart] = useState<PartId | null>(null);
  const [lab, setLab] = useState(false);
  const labTrigger = useRef<HTMLButtonElement>(null);
  const [loadsOpen, setLoadsOpen] = useState(false);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [backup, setBackup] = useState(false),
    [moving, setMoving] = useState(true);
  const [lastDevice, setLastDevice] = useState<ApplianceId | null>(null);
  const [filmTime, setFilmTime] = useState(0);
  const fallback = useRef(true),
    animation = useRef(0),
    prefs = useRef({ moving: true, backup: false });
  const activeTrace = useRef<ApplianceId | null>(null);
  const [traceId, setTraceId] = useState<ApplianceId | null>(null);
  const [traceU, setTraceU] = useState(0),
    [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState<TraceDirection>(1);
  const actions = useRef({
    useDevice,
    travel: jump,
    traceAdvance: playTrace,
  });
  actions.current = {
    useDevice,
    travel: jump,
    traceAdvance: playTrace,
  };
  const current = chapter < 0 ? outside : chapters[chapter],
    detail = anatomy.find((p) => p.id === part);
  const selected = appliances.find((a) => a.id === lastDevice);
  const selectedOn = selected && quantities[selected.id] > 0;
  function useDevice(id: ApplianceId) {
    setLastDevice(id);
    toggle(id);
  }
  function motionToggle() {
    const next = !moving;
    setMoving(next);
    try {
      localStorage.setItem("heltron-story-motion", next ? "on" : "still");
    } catch {}
  }
  useEffect(() => {
    try {
      setMoving(localStorage.getItem("heltron-story-motion") !== "still");
    } catch {}
  }, []);
  useEffect(() => {
    prefs.current = { moving, backup };
    api.current?.settings(moving, backup);
    if (!moving) stopTravel();
  }, [moving, backup]);
  function choose(id: PartId) {
    inspected.current = id;
    setPart(id);
    api.current?.inspect(id);
  }
  function finish(restore = false) {
    if (!inspected.current) return;
    inspected.current = null;
    setPart(null);
    api.current?.resume();
    if (restore)
      requestAnimationFrame(() =>
        trigger.current?.focus({ preventScroll: true }),
      );
  }
  function stopTravel() {
    cancelAnimationFrame(animation.current);
    setPlaying(false);
  }
  function closeTrace() {
    stopTravel();
    if (!activeTrace.current) return;
    activeTrace.current = null;
    setTraceId(null);
    api.current?.trace(null);
  }
  function jump(t: number, instant = false) {
    closeTrace();
    travel(t, instant);
  }
  function seekTrace(u: number) {
    stopTravel();
    travel(bound(u) * traceLength, true);
  }
  function runTrace(from: number, dir: TraceDirection) {
    const target = dir < 0 ? 0 : from < inverterStop - 0.004 ? inverterStop : 1;
    setDirection(dir);
    setPlaying(prefs.current.moving);
    travel(
      target * traceLength,
      false,
      Math.max(450, Math.abs(from - target) * 9200),
      () => setPlaying(false),
    );
  }
  function playTrace() {
    if (playing) {
      stopTravel();
      return;
    }
    const from = tracePosition(insideTime(progress.current));
    runTrace(from, atStop(from, 1) ? -1 : atStop(from, 0) ? 1 : direction);
  }
  function startTrace(id: ApplianceId) {
    const entering = !activeTrace.current;
    if (!latest.current[id]) toggle(id);
    setLastDevice(id);
    setBackup(true);
    setLoadsOpen(false);
    activeTrace.current = id;
    setTraceId(id);
    api.current?.trace(id);
    if (entering) {
      finish();
      seekTrace(0);
      setTraceU(0);
      runTrace(0, 1);
    }
  }
  function travel(
    t: number,
    instant = false,
    milliseconds?: number,
    settled?: () => void,
  ) {
    setLoadsOpen(false);
    if (!track.current || !sticky.current) return;
    finish();
    const top = track.current.getBoundingClientRect().top + window.scrollY;
    const travel = track.current.offsetHeight - sticky.current.offsetHeight;
    cancelAnimationFrame(animation.current);
    const exact = top + (t < 0 ? 0 : onTrack(t)) * travel;
    // Stop inside the stationary lounge pose so viewport rounding cannot cross back into the garden.
    const destination = t === 0 ? Math.ceil(exact) + 2 : exact;
    const start = window.scrollY,
      distance = destination - start;
    const duration =
      instant || !prefs.current.moving
        ? 0
        : (milliseconds ??
          (t === 0 && start < destination && progress.current < doorway
            ? 3800
            : undefined) ??
          Math.min(2000, Math.max(650, Math.abs(distance) * 1.7)));
    const begun = performance.now();
    function advance(now: number) {
      const u = duration ? bound((now - begun) / duration) : 1;
      window.scrollTo({
        top: Math.round(start + distance * gentle(u)),
        behavior: "instant",
      });
      if (u < 1) animation.current = requestAnimationFrame(advance);
      else settled?.();
    }
    advance(begun);
  }
  useEffect(() => {
    latest.current = quantities;
    api.current?.counts(quantities);
    if (activeTrace.current && !quantities[activeTrace.current]) closeTrace();
  }, [quantities]);
  useEffect(() => {
    const wrapper = track.current!,
      stage = sticky.current!,
      mount = host.current!;
    let gone = false,
      raf = 0;
    function sync() {
      raf = 0;
      const y = wrapper.getBoundingClientRect().top,
        travel = wrapper.offsetHeight - stage.offsetHeight;
      const t = Math.max(0, Math.min(1, -y / Math.max(1, travel)));
      if (inspected.current && Math.abs(t - progress.current) > 0.00005)
        finish();
      progress.current = t;
      const local = insideTime(t);
      if (activeTrace.current) {
        if (t < doorway - 0.002 || local > traceLength + 0.012) closeTrace();
        else setTraceU(tracePosition(local));
      }
      setChapter(t < doorway ? -1 : progressChapter(local));
      if (fallback.current) setFilmTime(t);
      api.current?.progress(t);
      stage.style.setProperty("--travel", String(t));
      stage.dataset.crossing = String(t >= doorway * 0.69 && t < doorway);
      const holds = [
        [0, 0.08],
        [0.29, 0.37],
        [0.57, 0.6],
        [0.752, 0.78],
        [0.958, 1],
      ];
      const [a, b] = holds[progressChapter(local)];
      const fade = Math.min(
        1,
        Math.max(0, (local - a + 0.048) / 0.048),
        Math.max(0, (b + 0.048 - local) / 0.048),
      );
      stage.style.setProperty(
        "--caption",
        String(
          t < doorway * 0.9 ? 1 - gentle((t / doorway - 0.18) / 0.6) : fade,
        ),
      );
      stage.style.setProperty(
        "--garden-fade",
        String(1 - gentle((t / doorway - 0.32) / 0.61)),
      );
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(sync);
    }
    const maintain = new ResizeObserver(schedule);
    maintain.observe(stage);
    maintain.observe(wrapper);
    window.addEventListener("scroll", schedule, { passive: true });
    const escape = (e: KeyboardEvent) => {
      if (document.querySelector(".cell-lab[open]")) return;
      if (e.key === "Escape") {
        if (activeTrace.current) jump(0);
        else finish(true);
        setLoadsOpen(false);
      }
    };
    window.addEventListener("keydown", escape);
    // Fragment links outside the stage return to a particular shot, including on reload.
    function cancelTravel(e?: Event) {
      if (
        e?.target instanceof Element &&
        ((e.type === "pointerdown" &&
          (e.target.closest("[data-trace-controls]") ||
            (activeTrace.current && e.target.closest(".shot-canvas")))) ||
          (e.type === "touchmove" && e.target.closest("input[type=range]")))
      )
        return;
      stopTravel();
    }
    const interruptKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof Element &&
        e.target.closest("[data-trace-controls], .cell-lab")
      )
        return;
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      )
        cancelTravel();
    };
    window.addEventListener("wheel", cancelTravel, {
      passive: true,
      capture: true,
    });
    window.addEventListener("pointerdown", cancelTravel);
    window.addEventListener("touchmove", cancelTravel, { passive: true });
    window.addEventListener("keydown", interruptKey);
    function fragment() {
      if (location.hash === "#working-cell") {
        jump(0.97, true);
        setLab(true);
      }
      if (location.hash === "#inside-nps") jump(0.97, true);
      if (location.hash === "#nps-exterior") jump(0.59, true);
    }
    window.addEventListener("hashchange", fragment);
    fragment();
    sync();
    const failed = () => {
      if (!gone) {
        fallback.current = true;
        setFilmTime(progress.current);
        setFailed(true);
        setReady(false);
        finish();
      }
    };
    void import("./storyScene")
      .then(({ createStoryScene }) => {
        if (gone || !frame.current) return;
        api.current = createStoryScene(
          mount,
          frame.current,
          pins.current,
          latest.current,
          {
            ready: () => {
              if (!gone) {
                fallback.current = false;
                setReady(true);
                setFailed(false);
              }
            },
            fail: failed,
            pick: choose,
            appliance: (id) => actions.current.useDevice(id),
            travel: (stop) => actions.current.travel(stop),
            traceAdvance: () => actions.current.traceAdvance(),
          },
        );
        api.current.settings(prefs.current.moving, prefs.current.backup);
        api.current.counts(latest.current);
        api.current.progress(progress.current);
        if (activeTrace.current) api.current.trace(activeTrace.current);
      })
      .catch(failed);
    return () => {
      gone = true;
      cancelTravel();
      window.removeEventListener("wheel", cancelTravel, true);
      window.removeEventListener("pointerdown", cancelTravel);
      window.removeEventListener("touchmove", cancelTravel);
      window.removeEventListener("keydown", interruptKey);
      cancelAnimationFrame(raf);
      maintain.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", fragment);
      window.removeEventListener("keydown", escape);
      api.current?.dispose();
      api.current = null;
    };
  }, []);
  return (
    <section
      className="shot-track"
      ref={track}
      aria-label="From home switch to battery cell"
    >
      <span
        id="inside-nps"
        className="shot-anchor"
        style={{
          top: `calc(${onTrack(0.97) * 100}% - ${onTrack(0.97) * 100}svh)`,
        }}
      />
      <span
        id="nps-exterior"
        className="shot-anchor"
        style={{
          top: `calc(${onTrack(0.59) * 100}% - ${onTrack(0.59) * 100}svh)`,
        }}
      />
      <div
        className="shot-sticky"
        ref={sticky}
        data-chapter={current.name}
        data-motion={moving ? "on" : "still"}
        data-supply={backup ? "backup" : "mains"}
        data-inspecting={!!part}
        data-tracing={traceId ?? undefined}
        data-ready={ready}
        data-fallback={failed}
      >
        {header}
        <div className="shot-ambient" aria-hidden="true" />
        {!ready && !traceId && chapter < 1 && (
          <picture className="entry-poster" aria-hidden="true">
            <source
              media="(max-width:760px)"
              srcSet="/finder/entrance/garden-portrait.webp"
            />
            <img
              src="/finder/entrance/garden-landscape.webp"
              alt=""
              fetchPriority="high"
            />
          </picture>
        )}
        <div className="shot-scrim" aria-hidden="true" />
        {traceId ? (
          <TracePanel
            device={traceId}
            quantities={quantities}
            watts={watts}
            position={traceU}
            playing={playing}
            direction={direction}
            onDevice={startTrace}
            onPlay={playTrace}
            onSeek={seekTrace}
            onReverse={() =>
              runTrace(
                tracePosition(insideTime(progress.current)),
                direction === 1 ? -1 : 1,
              )
            }
            onExit={() => jump(0)}
            onOpen={() => jump(0.779)}
          />
        ) : (
          <div className="shot-copy">
            <div className="shot-kicker">
              <i />{" "}
              {detail
                ? "Part inspection"
                : chapter === -1
                  ? "Heltron home battery finder"
                  : chapter === 0
                    ? "Your living room"
                    : chapter === 4
                      ? "Illustrative tubular cell"
                      : current.name}
            </div>
            <h1>
              {detail ? (
                detail.name
              ) : (
                <>
                  {current.title} <br />
                  <em>{current.accent}</em>
                </>
              )}
            </h1>
            <p>
              {detail
                ? detail.description
                : chapter === 0 && selectedOn && selected && backup
                  ? effect[selected.id] +
                    " The inverter supplies it from the Heltron battery."
                  : chapter === 0 && selectedOn && selected
                    ? effect[selected.id]
                    : chapter === 0 && backup && !watts
                      ? "The grid is off. Tap a device to draw power from the battery through the inverter."
                      : current.body}
            </p>
            {(chapter === 0 || chapter === 1) && (
              <>
                <button
                  className={"shot-switch " + (backup ? "is-on" : "")}
                  aria-pressed={backup}
                  onClick={() => setBackup(!backup)}
                >
                  <Power size={15} />
                  {backup ? "Restore grid power" : "Cut grid power"}
                </button>
                {chapter === 0 && selectedOn && selected && (
                  <button
                    className="trace-device"
                    onClick={() => startTrace(selected.id)}
                  >
                    Trace {deviceNames[selected.id].toLowerCase()} backup{" "}
                    <ArrowRight size={14} />
                  </button>
                )}
                {(watts > 0 || backup) && (
                  <div className="source-path" aria-live="polite">
                    <span className="source-state">
                      {backup
                        ? "Battery DC → Inverter → Home AC"
                        : "Grid AC → Home"}
                    </span>
                    <span>
                      {selectedOn && selected
                        ? deviceNames[selected.id] +
                          " · " +
                          quantities[selected.id] * selected.defaultWatts +
                          " W"
                        : watts + " W selected"}
                    </span>
                  </div>
                )}
              </>
            )}
            {(chapter === 2 || chapter === 3) && (
              <button
                className="shot-switch"
                onClick={() => jump(chapter === 2 ? 0.779 : 0.97)}
              >
                {chapter === 2 ? "Open the casing" : "Lift the cell"}
                <ArrowRight size={16} />
              </button>
            )}
            {chapter === 4 && !part && (
              <button
                type="button"
                ref={labTrigger}
                className="shot-switch lab-launch"
                onClick={() => {
                  stopTravel();
                  setLab(true);
                }}
              >
                Run the cell <ArrowRight size={16} />
              </button>
            )}
            {chapter === 4 && !part && ready && (
              <button
                className="shot-switch"
                ref={trigger}
                onClick={() => choose("sleeves")}
              >
                <Rotate3D size={18} /> Inspect parts
              </button>
            )}
            {chapter === 4 && !part && !ready && (
              <a className="story-inline" href="#builder">
                Build my backup <ArrowRight size={16} />
              </a>
            )}
          </div>
        )}
        <div
          className="shot-canvas"
          ref={host}
          aria-label={
            part
              ? "Drag the selected battery part to orbit"
              : "Three-dimensional room and battery"
          }
        />
        {!ready && !traceId && (failed || filmTime > 0) && (
          <ScrollFilm
            backup={backup}
            watts={watts}
            time={moving ? filmTime : stillPose(filmTime)}
            pins={pins.current}
            quantities={quantities}
          />
        )}
        {chapter === -1 && (
          <button
            className="door-pin"
            onClick={() => jump(0)}
            aria-label="Open glass door"
          >
            <DoorOpen size={15} />
            <span>Open door</span>
          </button>
        )}
        {appliances.map((a) => {
          const Icon = icons[a.id];
          return (
            <button
              key={a.id}
              ref={(el) => {
                if (el) pins.current[a.id] = el;
              }}
              hidden={chapter !== 0 || !!traceId}
              data-device={a.id}
              className={"device-pin " + (quantities[a.id] ? "is-on" : "")}
              aria-label={
                (quantities[a.id] ? "Switch off " : "Switch on ") + a.label
              }
              aria-pressed={!!quantities[a.id]}
              onClick={() => useDevice(a.id)}
            >
              <span>
                <Icon size={14} />
                {deviceNames[a.id]}
              </span>
            </button>
          );
        })}
        <div className="shot-visual" ref={frame}>
          {failed && traceId && (
            <TraceDiagram
              device={traceId}
              quantities={quantities}
              position={traceU}
              watts={watts}
            />
          )}
          <div className="figure-caption">
            {traceId ? (
              <>
                <CircleDot size={12} />{" "}
                {failed
                  ? "Backup circuit"
                  : atStop(traceU, inverterStop) && !playing
                    ? "Click the inverter to continue"
                    : atStop(traceU, 1) && !playing
                      ? "Click the battery to retrace"
                      : "Tracing " +
                        deviceNames[traceId].toLowerCase() +
                        " backup"}
              </>
            ) : part ? (
              <>
                <MousePointer2 size={13} /> Drag to orbit · pinch to zoom
              </>
            ) : chapter === -1 ? (
              <>
                <MoveHorizontal size={14} />
                {ready
                  ? "Drag to look around · click the door"
                  : "Click the door to enter"}
              </>
            ) : chapter === 0 ? (
              <>
                <CircleDot size={12} /> Tap an appliance
              </>
            ) : chapter === 1 ? (
              <>
                <CircleDot size={12} /> Home inverter · illustrative
              </>
            ) : chapter < 3 ? (
              <>
                <CircleDot size={12} /> NPS-T1500 · 150 Ah
              </>
            ) : (
              <>
                <CircleDot size={12} /> Illustrative tubular construction
              </>
            )}
          </div>
        </div>
        {lab && (
          <CellLab
            moving={moving}
            close={() => {
              setLab(false);
              requestAnimationFrame(() =>
                labTrigger.current?.focus({ preventScroll: true }),
              );
            }}
          />
        )}
        {part && (
          <PartInspector
            part={part}
            select={choose}
            resume={() => finish(true)}
            nudge={(a, z) => api.current?.nudge(a, z)}
          />
        )}
        <div className="shot-status">
          <button
            className="motion-toggle"
            onClick={motionToggle}
            aria-label="Story animation"
            aria-pressed={moving}
          >
            {moving ? <Pause size={12} /> : <Play size={12} />}Motion{" "}
            {moving ? "on" : "off"}
          </button>
          {chapter === 0 && !traceId ? (
            <>
              <button
                className="load-toggle"
                aria-label="Choose room appliances"
                aria-expanded={loadsOpen}
                onClick={() => setLoadsOpen(!loadsOpen)}
              >
                <Zap size={13} />
                {watts ? watts + " W" : "Appliances"}{" "}
                {watts > 0 && <span>Home load</span>}
                <ChevronDown size={12} />
              </button>
              {loadsOpen && (
                <div className="room-loads" aria-label="Room appliances">
                  {appliances.map((a) => (
                    <button
                      key={a.id}
                      aria-pressed={!!quantities[a.id]}
                      onClick={() => useDevice(a.id)}
                    >
                      <span>{a.label}</span>
                      <small>{a.defaultWatts} W</small>
                      {quantities[a.id] ? (
                        <Check size={14} />
                      ) : (
                        <span className="empty-check" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : watts > 0 || chapter >= 1 ? (
            <>
              <span className={watts ? "live" : ""}>
                <Zap size={13} />
                {watts} W
              </span>
              <span>Home load</span>
            </>
          ) : null}
        </div>
        <div className="shot-bottom">
          {chapter >= 0 && (
            <button
              className="scroll-prompt"
              onClick={() =>
                traceId
                  ? jump(0)
                  : chapter === 4
                    ? jump(0)
                    : jump(chapters[chapter + 1].at)
              }
            >
              <ArrowDown size={16} />
              {traceId || chapter === 4
                ? "Back to the room"
                : "Follow the power"}
            </button>
          )}
          <nav aria-label="Story chapters">
            <button
              aria-current={chapter === -1 ? "step" : undefined}
              onClick={() => jump(-1)}
            >
              <i />
              <span>Garden</span>
            </button>
            {chapters.map((c, i) => (
              <button
                key={c.name}
                aria-current={i === chapter ? "step" : undefined}
                onClick={() => jump(c.at)}
              >
                <i />
                <span>{c.name}</span>
              </button>
            ))}
          </nav>
          <a href="#builder">
            Battery finder <MoveUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
