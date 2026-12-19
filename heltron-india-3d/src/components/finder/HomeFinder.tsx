"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Menu,
  MessageCircle,
  Recycle,
  Settings2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Link from "next/link";
import { brand, whatsappLink } from "@/config/brand.config";
import { formatRuntime } from "@/lib/power";
import { appliances, sizeHome, circuitExplanation, type ApplianceId } from "./sizing";
import {
  followCircuit,
  changeSupply,
  energyStorageKey,
  initialEnergy,
  isPowered,
  legacyEnergyKey,
  readEnergy,
} from "./energyState";
import {
  acts,
  cutawayExtra,
  lensStates,
  optical,
  sectionProgress,
  studioStops,
  type Device,
  type SceneState,
} from "./journey";
import { isDownlight, type CeilingLed } from "./fixtures";
import {
  readQuality,
  chooseQuality,
  readMotion,
  chooseMotion,
  type GraphicsQuality,
  type MotionMode,
} from "./graphicsQuality";
import { RoomSound } from "./sound";
import { useStage } from "./useStage";
import { withV2Version } from "./stage/v2Preloader";
import { SectionStill } from "./SectionStill";
import { Lab, Runtime, Studio } from "./Studio";
import RoomPlanner, { deviceIcon } from "./RoomPlanner";
import "./nexus.css";

const links = [
  ["Experience", "#experience"],
  ["Batteries", "/products"],
  ["Find a dealer", "/store-locator"],
  ["Warranty", "/warranty-policy"],
  ["Support", "/support"],
];
const visualDefaults = {
  bayView: false,
  optical: "Studio",
  straightCut: false,
  slice: null,
  spread: null,
  focus: null,
  edition: "catalog",
  cycle: "discharge",
  eye: 0,
  balance: true,
  coverOpen: false,
  boardView: false,
  quality: "auto",
} as const;
type Settings = Omit<SceneState, "energy" | "match" | "reduce" | "output">;
const seasons = ["1999", "Tubular", "Automotive", "2027"];
const stills = [
  null,
  ["lounge", "A floor lamp, ceiling fan and television in the lounge"],
  ["threshold", "View from the door to the inverter"],
  ["pulse1600", "HTB-150TT home battery"],
  ["pulse1600-separated", "The seven layers of a tubular battery"],
  ["smart_lifepo4", "The four-cell lithium concept pack"],
  ["lounge", "The lit lounge"],
] as const;
const stages = ["garden", "lounge", "threshold", "pulse1600", "pulse1600-separated", "auto_smf", "lounge"];
// Match the object-fit:cover crop before the first live frame.
function posterDoor(picture: HTMLElement, x: number, y: number) {
  const image = picture.querySelector("img");
  if (!image?.naturalWidth) return false;
  const rect = image.getBoundingClientRect();
  const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const u = (x - rect.left - rect.width / 2) / (image.naturalWidth * scale) + 0.5;
  const v = (y - rect.top - rect.height / 2) / (image.naturalHeight * scale) + 0.5;
  return image.naturalWidth < image.naturalHeight
    ? u > 0.65 && u < 0.778 && v > 0.44 && v < 0.644
    : u > 0.65 && u < 0.778 && v > 0.412 && v < 0.702;
}
function jump(id: string, reduced: boolean) {
  document.getElementById(id)?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
}
// Position the real HTML anchors before hydration, including direct hash
// visits. This is the inverse of storyPosition, relative to the parent beat.
function trackDistance(to: number, from = 0) {
  const scan = sectionProgress(to) - sectionProgress(from);
  return `calc(${to - from} * var(--run) + ${scan} * var(--scan-extra))`;
}
function Overline({ children }: { children: ReactNode }) {
  return <p className="n-eyebrow">{children}</p>;
}

export default function HomeFinder({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null),
    mount = useRef<HTMLDivElement>(null);
  const audio = useRef<RoomSound | null>(null);
  const [options, setOptions] = useState<Settings>(visualDefaults);
  const [energy, setEnergy] = useState(initialEnergy);
  // Start each visit powered. Switching off never erases the appliance plan
  // or changes which supply will resume when the visitor switches back on.
  const [inverterOn, setInverterOn] = useState(true);
  const output = inverterOn ? energy.supply : "off";
  const [hydrated, setHydrated] = useState(false);
  const [motion, setMotion] = useState<MotionMode>("animated");
  const [systemReduced, setSystemReduced] = useState(false);
  const reduced = motion === "still" || (motion === "system" && systemReduced);
  const [orbit, setOrbit] = useState(false);
  const [sound, setSound] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState("");
  const [loadPct, setLoadPct] = useState(0);
  const [loadLabel, setLoadLabel] = useState("Loading 3D experience…");
  const [menu, setMenu] = useState(false);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const specifications = useRef<HTMLDetailsElement>(null);
  // Lock to a native CSS pixel, independently of camera progress or easing.
  const manualAt = useRef<number | null>(null);
  const patch = (s: Partial<SceneState>) => {
    if (s.focus !== undefined || s.spread !== undefined)
      manualAt.current = s.focus === null && s.spread === null ? null : window.scrollY;
    setOptions((old) => ({ ...old, ...s }));
  };
  function inspect(index: number) {
    handle.current?.reset();
    if (options.focus === index) patch({ focus: null, spread: null });
    else patch({ focus: index });
  }
  const match = sizeHome(energy.quantities, energy.hours, energy.buyer, energy.inverter, energy.fan);
  const state: SceneState = { ...options, energy, match, output, reduce: reduced };
  function follow(id: ApplianceId, ceilingLed?: CeilingLed | null) {
    if (!isPowered(output)) return;
    // A room pick traces the physical device. Only the planner can remove
    // units, even if the household already has several on this circuit.
    setEnergy((old) => followCircuit(old, id, ceilingLed));
    if (active === 1 && !reduced) handle.current?.approachDevice();
    jump("current", reduced);
  }
  function outage(replay = false) {
    if (!match.watts || output !== (replay ? "battery" : "mains")) return;
    if (!reduced) audio.current?.blackout();
    setEnergy((old) => {
      const off = changeSupply(old, replay ? "replay" : "test");
      return reduced ? changeSupply(off, "restore") : off;
    });
  }
  function toggleInverter() {
    // Commit the backup source if a visitor switches off mid-transfer.
    // This cancels the delayed relay without re-energizing the output.
    if (output === "blackout") setEnergy((old) => changeSupply(old, "restore"));
    if (!inverterOn) audio.current?.relay();
    setInverterOn((on) => !on);
  }
  function enter() {
    if (!reduced && ready) handle.current?.enter();
    jump("builder", reduced);
  }
  function select(device: Device) {
    audio.current?.tick();
    switch (device) {
      case "door":
        enter();
        return;
      case "inverter":
        toggleInverter();
        return;
      case "battery":
        jump(active === 2 ? "nps-exterior" : "inside-nps", reduced);
        return;
      case "lens":
        patch({ eye: (options.eye + 1) % 3 });
        return;
      case "bus":
        patch({ balance: !options.balance });
        return;
    }
    if (isDownlight(device)) follow("led-bulb-9w", device);
    else follow(device, device === "led-bulb-9w" ? null : undefined);
  }
  const { active, phase, arrived, handle, mapReady, sectionPosition } = useStage(root, mount, state, {
    select,
    inspect,
    view: (mode) => setOptions((old) => ({ ...old, optical: mode, straightCut: false, slice: null })),
    ready: (v) => {
      setReady(v);
      if (v) {
        setLoadPct(100);
        setFailed("");
      }
    },
    fail: (message) => {
      setFailed(message);
      setReady(false);
    },
    progress: (ratio, label) => {
      setLoadPct(Math.round(ratio * 100));
      setLoadLabel(label);
    },
    editing: setOrbit,
  });
  useEffect(() => {
    try {
      setEnergy(readEnergy(localStorage.getItem(energyStorageKey) ?? localStorage.getItem(legacyEnergyKey)));
      setOptions((o) => ({ ...o, quality: readQuality() }));
    } catch {
      /* The planner works without storage. */
    }
    setHydrated(true);
    audio.current = new RoomSound();
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    setMotion(readMotion());
    const update = () => setSystemReduced(media.matches);
    update();
    media.addEventListener("change", update);
    const resume = () => {
      manualAt.current = null;
      setOptions((old) =>
        old.focus === null && old.spread === null ? old : { ...old, focus: null, spread: null },
      );
      handle.current?.reset();
    };
    const scroll = () => {
      if (manualAt.current !== null && Math.abs(window.scrollY - manualAt.current) >= 8) resume();
    };
    window.addEventListener("scroll", scroll, { passive: true });
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        if (specifications.current) specifications.current.open = false;
        resume();
      }
    };
    // Native find can reach text inside a closed disclosure in Chromium.
    // Reveal its content without listening to keys or taking over scrolling.
    const details = specifications.current!;
    const inner = details.querySelector(".n-reference")!;
    const reveal = () => {
      details.open = true;
    };
    let matchFrame = 0;
    const onSelection = () => {
      const range = document.getSelection();
      if (!range || range.isCollapsed || !range.anchorNode || !range.rangeCount) return;
      const element = range.anchorNode.parentElement;
      if (!element || element.closest(".nexus") !== root.current) return;
      const era = element.closest<HTMLElement>("[data-era-index]");
      const reference = inner.contains(element);
      if (!reference && !era) return;
      // Only react to otherwise invisible search hits. Leave ordinary pointer
      // selections, native document scrolling and visible matches untouched.
      if (reference) reveal();
      cancelAnimationFrame(matchFrame);
      matchFrame = requestAnimationFrame(() => {
        if (getSelection()?.anchorNode?.parentElement !== element || !element.isConnected) return;
        if (reference) {
          if (!details.closest(".is-current")) jump("battery-match", true);
          const rect = element.getBoundingClientRect(),
            panel = inner.getBoundingClientRect();
          if (rect.top < panel.top || rect.bottom > panel.bottom)
            inner.scrollTop += rect.top - panel.top - (panel.height - rect.height) * 0.5;
        } else if (era?.getAttribute("aria-hidden") === "true") jump("era-" + era.dataset.eraIndex, true);
      });
    };
    document.addEventListener("selectionchange", onSelection);
    details.addEventListener("beforematch", reveal);
    window.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(matchFrame);
      document.removeEventListener("selectionchange", onSelection);
      details.removeEventListener("beforematch", reveal);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", scroll);
      media.removeEventListener("change", update);
      audio.current?.close();
    };
  }, [handle]);
  useEffect(() => {
    if (hydrated)
      try {
        localStorage.setItem(energyStorageKey, JSON.stringify({ version: 2, ...energy }));
      } catch {}
  }, [energy, hydrated]);
  useEffect(() => {
    if (energy.supply !== "blackout") return;
    const id = window.setTimeout(
      () => {
        audio.current?.relay();
        setEnergy((old) => changeSupply(old, "restore"));
      },
      reduced ? 0 : 400,
    );
    return () => clearTimeout(id);
  }, [energy.supply, reduced]);
  useEffect(() => {
    setMenu(false);
    if (active !== 4) manualAt.current = null;
    if (active !== 4)
      setOptions((o) =>
        o.focus === null && o.spread === null && (!o.bayView || active === 1)
          ? o
          : { ...o, focus: null, spread: null, bayView: active === 1 && o.bayView },
      );
    if (active !== 6 && specifications.current) specifications.current.open = false;
  }, [active]);

  const study = options.edition !== "catalog";
  const showingSection = active === 3 && state.optical === "Cutaway";
  const post =
    active === 5
      ? ["pulse1600", "pulse1600-separated", "auto_smf", "smart_lifepo4"][phase]
      : active === 3 && !study
        ? (match.model ?? "pulse1600")
        : active === 2 && arrived
          ? (match.model ?? "pulse1600")
          : stages[active];
  const enabled = appliances.filter((a) => energy.quantities[a.id]);
  const selected = appliances.find((a) => a.id === energy.follow)!;
  const settings = { state, patch, handle, orbit };
  const location = brand.showroom;
  const area = location ? location.latitude + "," + location.longitude : brand.area;
  const mapURL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(area);
  const showQuality = (value: GraphicsQuality) => {
    chooseQuality(value);
    patch({ quality: value });
  };
  const clickTone = (target: EventTarget) => {
    if (target instanceof Element && target.closest("button:not([data-sound],.n-lens), a"))
      audio.current?.tick();
  };
  const chapters = [
    <div className="n-opening" key="garden">
      <Overline>Heltron home power</Overline>
      <h1>
        After
        <br /> dusk<em>.</em>
      </h1>
      <p>When the power goes out, what should stay on in your home?</p>
      <noscript>
        <a className="n-cta" href="#builder">
          See an example home
        </a>
      </noscript>
      <button className="n-cta hero" onClick={enter}>
        Step inside <ArrowRight size={20} />
      </button>
    </div>,
    <RoomPlanner
      key="room"
      energy={energy}
      set={setEnergy}
      match={match}
      inverterOn={inverterOn}
      toggleInverter={toggleInverter}
      test={() => outage(energy.supply === "battery")}
      bay={state.bayView}
      look={() => patch({ bayView: !state.bayView })}
    />,
    <div className="n-current" key="current">
      <Overline>
        03 / 07 &nbsp;{" "}
        {arrived || !inverterOn || !match.watts || reduced ? "The connection" : "Scroll along the wire ↓"}
      </Overline>
      <h2 aria-live={active === 2 ? "polite" : undefined}>
        {!inverterOn ? "Inverter off" : arrived ? "Your power source" : "Follow the current"}
        <em>.</em>
      </h2>
      {arrived || !inverterOn ? (
        <>
          <p className="n-caption">
            {!inverterOn
              ? "0 W output"
              : match.product
                ? match.pairing + " · " + match.inverter.sku
                : match.reason}
          </p>
          <p className="n-note">
            {!inverterOn
              ? match.watts
                ? "Switch back on to restore your " + match.watts + " W setup."
                : "Switch back on and choose your appliances."
              : match.product
                ? match.unknown
                  ? "Example only. Confirm your inverter label with Heltron."
                  : "Estimated backup at " + match.watts + " W is " + formatRuntime(match.hours) + "."
                : "The 150 Ah battery is shown for illustration."}
          </p>
          <div className="n-source-actions">
            <div className="n-source-control">
              <button
                className={inverterOn ? "n-key-action" : "n-cta"}
                type="button"
                onClick={toggleInverter}
              >
                {inverterOn ? "Turn inverter off" : "Turn inverter on"}
              </button>
              {inverterOn && (
                <a className="n-cta" href="#nps-exterior">
                  Inspect the battery <ArrowRight size={18} />
                </a>
              )}
            </div>
            {!inverterOn ? (
              <a className="n-small" href="#nps-exterior">
                Inspect the battery
              </a>
            ) : (
              !!match.watts &&
              output !== "battery" && (
                <button
                  type="button"
                  className="n-small"
                  data-simulate
                  disabled={output === "blackout"}
                  onClick={() => outage()}
                >
                  {output === "blackout" ? "Grid off" : "Simulate power cut"}
                </button>
              )
            )}
          </div>
          <a className="n-textlink" href={inverterOn ? "#current" : "#builder"}>
            {inverterOn ? "Follow another appliance" : "Back to my room"}
          </a>
        </>
      ) : (
        <>
          <p className="n-caption">
            {enabled.length
              ? circuitExplanation(selected, energy.quantities[selected.id], energy.fan, match.watts)
              : "Choose an appliance in your room to trace its connection."}
          </p>
          <div className="n-follow" role="group" aria-label="Trace a powered appliance">
            {enabled.map((a) => {
              const Icon = deviceIcon[a.id];
              return (
                <button key={a.id} aria-pressed={a.id === energy.follow} onClick={() => follow(a.id)}>
                  <Icon size={18} />
                  {a.label}
                </button>
              );
            })}
          </div>
          {enabled.length ? (
            <button className="n-cta" onClick={() => jump("pedestal", reduced)}>
              Trace to battery <ArrowRight size={18} />
            </button>
          ) : (
            <a className="n-cta" href="#builder">
              Choose appliances
            </a>
          )}
        </>
      )}
    </div>,
    <Studio key="studio" {...settings} fallback={!!failed} />,
    <Lab key="anatomy" {...settings} inspect={inspect} />,
    <div className="n-history" key="legacy">
      <Overline>06 / 07 &nbsp; Technologies</Overline>
      <nav className="n-years" aria-label="Technology timeline">
        {seasons.map((name, i) => (
          <a key={name} href={"#era-" + i} aria-current={phase === i ? "step" : undefined}>
            {name}
          </a>
        ))}
      </nav>
      <div className="n-era-body">
        <div className="n-window" aria-hidden="true">
          <div data-rail>
            {seasons.map((name, i) => (
              <i key={name} data-point={i}>
                <b />
              </i>
            ))}
          </div>
        </div>
        <div className="n-stories" data-era={phase}>
          <article data-era-index="0" aria-hidden={phase !== 0}>
            <h2>
              Since 1999<em>.</em>
            </h2>
            <p>
              Heltron’s work with batteries dates to 1999. The challenge in a home is still the same. Keep the
              lights on through a long power cut.
            </p>
          </article>
          <article data-era-index="1" aria-hidden={phase !== 1}>
            <h2>
              Tall tubular<em>.</em>
            </h2>
            <p>
              Positive tubes hold active material around lead spines, supporting repeated cycles of home
              backup and recharge.
            </p>
          </article>
          <article data-era-index="2" aria-hidden={phase !== 2}>
            <h2>
              Magic Eye<em>.</em>
            </h2>
            <div className="n-detail-controls">
              <button
                className="n-lens"
                tabIndex={phase === 2 ? 0 : -1}
                onClick={() => select("lens")}
                data-lens={options.eye}
                title="Cycle the optical indicator. It samples just one cell."
              >
                <i />
                {lensStates[options.eye][0]} <ArrowRight size={15} />
              </button>
              <button
                className="n-lens"
                data-cover
                aria-pressed={options.coverOpen}
                tabIndex={phase === 2 ? 0 : -1}
                onClick={() => {
                  audio.current?.tick();
                  handle.current?.reset();
                  patch({ coverOpen: !options.coverOpen });
                }}
              >
                {options.coverOpen ? "Close view" : "See cast straps"}
              </button>
            </div>
            <p aria-live="polite">
              {options.coverOpen ? "Cast straps connect the plate groups." : lensStates[options.eye][1]} The
              indicator samples only <strong>one of six cells</strong>.
            </p>
          </article>
          <article data-era-index="3" aria-hidden={phase !== 3}>
            <h2>
              Vision 2027<em>.</em>
            </h2>
            <p aria-live="polite">
              {options.boardView
                ? "The controller checks each cell’s voltage. The lit paths show balancing across the four cells."
                : "Four 3.2 V LiFePO₄ cells form a 12.8 V concept pack. Its control board monitors differences in cell voltage."}
            </p>
            <div className="n-detail-controls">
              <button
                className="n-lens"
                tabIndex={phase === 3 ? 0 : -1}
                aria-pressed={options.balance}
                onClick={() => select("bus")}
              >
                <i />
                {options.balance ? "Balancing active" : "Show balancing"}
              </button>
              <button
                className="n-lens"
                data-board
                tabIndex={phase === 3 ? 0 : -1}
                aria-pressed={options.boardView}
                onClick={() => {
                  audio.current?.tick();
                  handle.current?.reset();
                  patch({ boardView: !options.boardView });
                }}
              >
                {options.boardView ? "See cells" : "See controller"}
              </button>
            </div>
          </article>
        </div>
      </div>
      <a className="n-textlink" href="#battery-match">
        See my backup report <ArrowRight size={18} />
      </a>
    </div>,
    <div className="n-report" key="report">
      <Overline>07 / 07 &nbsp; {match.unknown ? "Example system" : "Your backup report"}</Overline>
      <h2>
        {match.product?.sku ?? (match.watts ? "Custom fit" : "Your home")}
        <em>.</em>
      </h2>
      <noscript>
        <p>Example for a 208 W home. Heltron can size a system for your own appliances.</p>
      </noscript>
      <p className="n-result">
        {match.watts} W &nbsp; / &nbsp; {energy.hours} h goal &nbsp; / &nbsp;{" "}
        {energy.buyer === "first" ? "First system" : "Replacement"}
      </p>
      <p className="n-note">
        {match.product
          ? (match.count === 4 ? "4 × " : "") +
            match.product.capacity +
            " · " +
            match.inverter.sku +
            " · " +
            match.product.warrantyMonths +
            "-month battery warranty"
          : match.reason}
      </p>
      <Runtime state={state} />
      <p className="n-note">
        {match.unknown
          ? "An example only. Send a photo of your inverter label on WhatsApp to confirm compatibility."
          : match.product
            ? "Steady load, C20 rating, 82% conversion efficiency and 80% usable capacity. Age and temperature affect actual backup."
            : "Ask Heltron to check your load and inverter needs."}
      </p>
      <div className="n-actions">
        <a className="n-cta" href={whatsappLink(match.message)} target="_blank" rel="noreferrer">
          {match.unknown ? "Check my inverter label" : "Ask Heltron"} <ArrowUpRight size={18} />
        </a>
        <a className="n-small" href="#builder">
          Edit my home
        </a>
      </div>
      <div className="n-endnotes">
        <Link prefetch={false} href="/sustainability-and-epr">
          <span className="n-loop">
            <Recycle size={21} />
            <i />
          </span>
          <span>
            Return a battery <small>Collect, recover lead alloy and reuse</small>
          </span>
        </Link>
        <a href={mapURL} className="n-map" target="_blank" rel="noreferrer">
          {mapReady && <img src="/experience/bengaluru.svg" alt="" width="84" height="54" />}
          <MapPin size={18} />
          <span>
            Bengaluru <small>{location?.address ?? "Kaggalipura area"}</small>
          </span>
        </a>
      </div>
      <details ref={specifications} className="n-specs">
        <summary>
          Specifications and anatomy <ChevronDown size={15} />
        </summary>
        {children}
      </details>
    </div>,
  ];
  return (
    <div
      ref={root}
      className="nexus"
      id="experience"
      style={{ "--scan-extra": cutawayExtra + "px" } as CSSProperties}
      data-chapter={active}
      data-ready={ready}
      data-reduced={reduced}
      data-replacement={energy.buyer === "replacement"}
      data-mode={options.optical}
      data-supply={output}
      data-failed={!!failed}
      data-orbit={orbit}
      data-edition={options.edition}
      onClick={(e) => clickTone(e.target)}
    >
      <a className="n-skip" href="#builder">
        Skip to backup setup
      </a>
      <div className="n-stage">
        <header className="n-head">
          <a href="#experience" aria-label="Heltron home" className="n-brand">
            <img src={brand.wordmark} width="142" height="27" alt="HELTRON" />
          </a>
          <nav className="n-toplinks" data-open={menu} aria-label="Main navigation" id="heltron-menu">
            {links.map(([name, url]) =>
              url.startsWith("#") ? (
                <a key={name} href={url} onClick={() => setMenu(false)}>
                  {name}
                </a>
              ) : (
                <Link key={name} href={url} prefetch={false} onClick={() => setMenu(false)}>
                  {name}
                </Link>
              ),
            )}
          </nav>
          <a className="n-talk" href={whatsappLink(match.message)} target="_blank" rel="noreferrer">
            Talk to Heltron <ArrowUpRight size={16} />
          </a>
          <button
            className="n-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-controls="heltron-menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div
          className="n-art"
          data-art
          role="group"
          aria-label={acts[active].name + (failed && !showingSection ? " still view" : " interactive view")}
        >
          <div className="n-mount" ref={mount} />
          {(!ready || failed) && showingSection && (
            <SectionStill
              model={post}
              position={sectionPosition}
              fallback={!!failed}
              manual={state.slice}
              reduced={reduced}
            />
          )}
          {(!ready || failed) && !showingSection && (
            <picture
              className="n-poster"
              data-poster={post}
              onClick={
                post === "garden"
                  ? (event) => {
                      if (posterDoor(event.currentTarget, event.clientX, event.clientY)) select("door");
                    }
                  : undefined
              }
              onPointerMove={
                post === "garden"
                  ? (event) => {
                      event.currentTarget.style.cursor = posterDoor(
                        event.currentTarget,
                        event.clientX,
                        event.clientY,
                      )
                        ? "pointer"
                        : "";
                    }
                  : undefined
              }
            >
              {post === "garden" && (
                <>
                  <source
                    media="(max-width: 760px)"
                    srcSet={withV2Version("/experience/arrival-portrait.avif")}
                    type="image/avif"
                  />
                  <source srcSet={withV2Version("/experience/arrival-wide.avif")} type="image/avif" />
                </>
              )}
              <img
                src={withV2Version("/experience/" + post + ".webp")}
                width={1320}
                height={825}
                alt={
                  post === "garden"
                    ? "A timber and glass home at dusk"
                    : "Heltron " + acts[active].name + " study"
                }
                fetchPriority="high"
              />
            </picture>
          )}
          {(!ready && !failed) && (
            <div className="n-preload" role="status" aria-live="polite" aria-label={loadLabel}>
              <div>
                <span>{loadLabel}</span>
                <strong>{loadPct}%</strong>
              </div>
              <i><b style={{ width: `${Math.max(4, loadPct)}%` }} /></i>
            </div>
          )}
        </div>
        <a href="#builder" className="n-hint" hidden={active !== 0}>
          <ArrowDown size={15} /> Scroll to explore
        </a>
        {failed && (
          <div className="n-lite" role="status">
            {showingSection ? "Frame view · Drag the slider" : "Still views · Planner available"}
          </div>
        )}
        <footer className="n-controls">
          <div className="n-utility">
            <button
              data-sound
              aria-label={sound ? "Sound on, mute sound" : "Sound off, enable sound"}
              aria-pressed={sound}
              onClick={() => setSound(audio.current?.enable(!sound) ?? false)}
            >
              {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
              <span>Sound {sound ? "on" : "off"}</span>
            </button>
            <button
              aria-label="Display settings"
              className="n-settings"
              onClick={() => settingsDialog.current?.showModal()}
            >
              <Settings2 size={18} />
            </button>
            {active > 0 && active < 6 && (
              <div className="n-status" role="status">
                <i />
                {output === "off"
                  ? "Off"
                  : output === "mains"
                    ? "Grid"
                    : output === "blackout"
                      ? "Grid off"
                      : "Backup"}{" "}
                <span />
                {isPowered(output) ? match.watts : 0} W
              </div>
            )}
          </div>
          <nav className="n-chapters" aria-label="Experience chapters">
            {acts.map((a, i) => (
              <a
                href={"#" + a.id}
                key={a.name}
                aria-current={active === i ? "step" : undefined}
                aria-label={"0" + (i + 1) + " " + a.name}
              >
                <span>0{i + 1}</span> <strong>{a.name}</strong>
              </a>
            ))}
          </nav>
          <a
            className="n-quote"
            aria-label="Get exact quote on WhatsApp"
            data-quote
            href={whatsappLink(match.message)}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} />
            <span>
              Get exact quote <span>on WhatsApp</span>
            </span>
            <ArrowUpRight size={16} />
          </a>
          <div className="n-progress">
            <i />
          </div>
        </footer>
      </div>
      <main>
        {acts.map((a, i) => (
          <section
            key={a.id}
            aria-label={a.name}
            className={"n-beat" + (active === i ? " is-current" : "")}
            style={
              {
                "--start": trackDistance(a.start),
                "--stop": a.stop,
                "--reading-y": trackDistance(a.stop, a.start),
                "--length": trackDistance(a.end, a.start),
              } as CSSProperties
            }
            onFocusCapture={(ev) => {
              if (active !== i && ev.target.matches(":focus-visible")) jump(a.id, true);
            }}
          >
            {i > 0 && (
              <i
                id={a.id}
                tabIndex={-1}
                className="n-anchor"
                style={{ "--at": "var(--reading-y)" } as CSSProperties}
              />
            )}
            <div className="n-sheet">
              {chapters[i]}
              {stills[i] && (
                <noscript>
                  <img src={"/experience/" + stills[i][0] + ".webp"} loading="lazy" alt={stills[i][1]} />
                </noscript>
              )}
            </div>
          </section>
        ))}
        {[
          ["working-cell", 0.663],
          ["inverter", 0.355],
          ["pedestal", 0.393],
          ...optical.map((mode) => ["view-" + mode, studioStops[mode]]),
          ["era-0", 0.742],
          ["era-1", 0.74 + 0.14 / 3],
          ["era-2", 0.74 + 0.28 / 3],
          ["era-3", 0.8795],
        ].map(([id, p]) => (
          <i
            id={String(id)}
            key={id}
            className="n-anchor"
            style={{ "--at": trackDistance(Number(p)) } as CSSProperties}
          />
        ))}
      </main>
      <dialog ref={settingsDialog} className="n-dialog" aria-labelledby="display-title">
        <button
          className="n-close"
          aria-label="Close settings"
          onClick={() => settingsDialog.current?.close()}
        >
          <X />
        </button>
        <h2 id="display-title">Display settings</h2>
        <h3>Motion</h3>
        <div className="n-switches" role="group" aria-label="Motion">
          {(["animated", "system", "still"] as const).map((mode, i) => (
            <button
              key={mode}
              aria-pressed={motion === mode}
              onClick={() => {
                setMotion(mode);
                chooseMotion(mode);
              }}
            >
              {["Animated", "System", "Still"][i]}
            </button>
          ))}
        </div>
        <p className="n-note" aria-live="polite">
          {motion === "animated"
            ? "Camera movement stays on even if your device limits motion."
            : motion === "still"
              ? "Views change instantly. All controls stay available."
              : systemReduced
                ? "Your device has reduced motion on. Views change instantly."
                : "Motion follows your device. Animations are on."}
        </p>
        <h3>Graphics quality</h3>
        <div className="n-switches" role="group" aria-label="Graphics quality">
          {(["auto", "high", "efficient"] as const).map((mode, i) => (
            <button key={mode} aria-pressed={options.quality === mode} onClick={() => showQuality(mode)}>
              {["Automatic", "High", "Efficient"][i]}
            </button>
          ))}
        </div>
        <p className="n-note">
          {options.quality === "auto"
            ? "Automatic keeps detail high and adjusts if frames slow down."
            : options.quality === "high"
              ? "High keeps fine detail sharp during movement and uses more power."
              : "Efficient draws fewer pixels to save power. All controls stay available."}
        </p>
        <Link href="/products" prefetch={false} className="n-textlink">
          Skip to products <ArrowUpRight size={14} />
        </Link>
      </dialog>
      <noscript>
        <link rel="stylesheet" href="/experience/static.css" />
      </noscript>
    </div>
  );
}
