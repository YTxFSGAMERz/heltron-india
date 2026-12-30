"use client";
import EntryLoader from "./EntryLoader";
import { useMemo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, MapPin, Menu, Recycle, X } from "lucide-react";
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
import { automaticQuality } from "./graphicsQuality";
import { eras, pedestal } from "./checkpoints";
import { ShotFilm } from "./ShotFilm";
import { useStage } from "./useStage";
import Arrival from "./Arrival";
import { FrameView, type Angle } from "./FrameView";
import { SectionStill } from "./SectionStill";
import { Lab, Runtime, Studio } from "./Studio";
import RoomPlanner, { deviceIcon } from "./RoomPlanner";
import "./nexus.css";

const links = [
  ["Back to website", "/"],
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
  const [options, setOptions] = useState<Settings>(visualDefaults);
  const [energy, setEnergy] = useState(initialEnergy);
  // Start each visit powered. Switching off never erases the appliance plan
  // or changes which supply will resume when the visitor switches back on.
  const [inverterOn, setInverterOn] = useState(true);
  const output = inverterOn ? energy.supply : "off";
  const [hydrated, setHydrated] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [angle, setAngle] = useState<Angle>("front");
  const [orbit, setOrbit] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState("");
  const [menu, setMenu] = useState(false);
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
  const match = useMemo(
    () => sizeHome(energy.quantities, energy.hours, energy.buyer, energy.inverter, energy.fan),
    [energy.quantities, energy.hours, energy.buyer, energy.inverter, energy.fan],
  );
  const state = useMemo<SceneState>(
    () => ({ ...options, energy, match, output, reduce: reduced }),
    [options, energy, match, output, reduced],
  );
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
    setEnergy((old) => changeSupply(old, replay ? "replay" : "test"));
  }
  function toggleInverter() {
    // Commit the backup source if a visitor switches off mid-transfer.
    // This cancels the delayed relay without re-energizing the output.
    if (output === "blackout") setEnergy((old) => changeSupply(old, "restore"));
    setInverterOn((on) => !on);
  }
  function enter() {
    if (!reduced && ready) handle.current?.enter();
    jump("builder", reduced);
  }
  function select(device: Device) {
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
  const { progress, active, phase, arrived, handle, mapReady, sectionPosition } = useStage(root, mount, state, {
    select,
    inspect,
    closeInspection: () => {
      patch({ focus: null, spread: null });
      handle.current?.reset();
    },
    view: (mode) => setOptions((old) => ({ ...old, optical: mode, straightCut: false, slice: null })),
    ready: (v) => {
      setReady(v);
      if (v) setFailed("");
    },
    fail: (message) => {
      setFailed(message);
      setReady(false);
    },
    editing: setOrbit,
  });
  useEffect(() => {
    try {
      setEnergy(readEnergy(localStorage.getItem(energyStorageKey) ?? localStorage.getItem(legacyEnergyKey)));
    } catch {
      /* The planner works without storage. */
    }
    setOptions((o) => ({ ...o, quality: automaticQuality(navigator) }));
    setHydrated(true);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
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
    const id = window.setTimeout(() => {
      setEnergy((old) => changeSupply(old, "restore"));
    }, 400);
    return () => clearTimeout(id);
  }, [energy.supply]);
  useEffect(() => {
    setMenu(false);
    setAngle("front");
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
  const model = study && (active === 3 || active === 4) ? "pulse1600" : (match.model ?? "pulse1600");
  const enabled = appliances.filter((a) => energy.quantities[a.id]);
  const selected = appliances.find((a) => a.id === energy.follow)!;
  const settings = { state, patch, handle, orbit };
  const location = brand.showroom;
  const area = location ? location.latitude + "," + location.longitude : brand.area;
  const mapURL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(area);
  const chapters = [
    <div className="n-opening" key="garden">
      <Overline>Heltron home power</Overline>
      <h1>
        After <br />
        <span>
          dusk<em>.</em>
        </span>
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
        03 / 07 &nbsp; {arrived || !inverterOn || !match.watts ? "The connection" : "Scroll along the wire ↓"}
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
    <Studio key="studio" {...settings} fallback={!!failed} angle={angle} setAngle={setAngle} />,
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
  const experience = (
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
    >
      <a className="n-skip" href="#builder">
        Skip to backup setup
      </a>
      <div className="n-stage">
        <header className="n-head">
          <button
            className="n-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-controls="heltron-menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
          <a href="/" aria-label="Heltron home" className="n-brand">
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
          <a
            className="n-talk"
            data-quote
            href={whatsappLink(match.message)}
            target="_blank"
            rel="noreferrer"
          >
            Talk to Heltron <ArrowUpRight size={16} />
          </a>
        </header>
        <div
          className="n-art"
          data-art
          role="group"
          aria-label={acts[active].name + (failed ? " frame view" : " interactive view")}
        >
          <div className="n-mount" ref={mount} />
          {(!ready || failed) && showingSection && (
            <SectionStill model={model} position={sectionPosition} fallback={!!failed} manual={state.slice} />
          )}
          {active === 0 && (
            <Arrival position={sectionPosition} ready={ready} reduced={reduced} enter={enter} />
          )}
          {!ready && active > 0 && !showingSection && (
            <FrameView
              state={state}
              active={active}
              phase={phase}
              model={model}
              position={sectionPosition}
              angle={angle}
              select={select}
              inspect={inspect}
            />
          )}
          {!ready && (failed || active === 0) && !showingSection && (
            <ShotFilm
              state={state}
              model={model}
              active={active}
              phase={phase}
              angle={angle}
              position={sectionPosition}
            />
          )}
        </div>
        <a href="#builder" className="n-hint" hidden={active !== 0}>
          <ArrowDown size={15} /> Scroll to explore
        </a>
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
          ["working-cell", acts[4].stop],
          ["inverter", 0.355],
          ["pedestal", pedestal],
          ...optical.map((mode) => ["view-" + mode, studioStops[mode]]),
          ...eras.map((at, i) => ["era-" + i, at]),
        ].map(([id, p]) => (
          <i
            id={String(id)}
            key={id}
            className="n-anchor"
            style={{ "--at": trackDistance(Number(p)) } as CSSProperties}
          />
        ))}
      </main>
      <noscript>
        <link rel="stylesheet" href="/experience/static.css" />
      </noscript>
    </div>
  );
  return (
    <>
      <EntryLoader root={root} progress={progress} ready={ready} failed={!!failed} />
      {experience}
    </>
  );
}
