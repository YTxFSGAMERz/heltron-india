import type { Angle } from "./FrameView";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, RotateCcw, MoveHorizontal } from "lucide-react";
import type { RefObject } from "react";
import { layers, optical, type Edition, type Optical, type SceneHandle, type SceneState } from "./journey";
import { cycles } from "./cellStudy";
import { formatRuntime } from "@/lib/power";

type Props = {
  state: SceneState;
  patch: (s: Partial<SceneState>) => void;
  handle: RefObject<SceneHandle | null>;
  orbit: boolean;
};
export function OrbitBar({ handle, orbit }: Pick<Props, "handle" | "orbit">) {
  return (
    <div className="n-orbit" role="group" aria-label="Orbit camera">
      <span>
        <MoveHorizontal size={17} />
        {orbit ? "Inspecting" : "Drag to orbit"}
      </span>
      <button aria-label="Rotate left" onClick={() => handle.current?.rotate(0.38, 0)}>
        <ArrowLeft />
      </button>
      <button aria-label="Tilt up" onClick={() => handle.current?.rotate(0, 0.25)}>
        <ArrowUp />
      </button>
      <button aria-label="Tilt down" onClick={() => handle.current?.rotate(0, -0.25)}>
        <ArrowDown />
      </button>
      <button aria-label="Rotate right" onClick={() => handle.current?.rotate(-0.38, 0)}>
        <ArrowRight />
      </button>
      <button aria-label="Reset camera" onClick={() => handle.current?.reset()}>
        <RotateCcw />
      </button>
    </div>
  );
}
const explanations: Record<Optical, string> = {
  Studio: "A moulded shell protects six cells. Scroll to see inside or drag to turn the battery.",
  "X-ray": "The collector bars link six cells in series. Look through the shell to see the plate packs.",
  Cutaway: "Uncover the grids, separators and tubes.",
  Thermal: "Electrolyte absorbs heat and slows temperature changes. Colours illustrate this effect.",
};
export function Studio({
  state,
  patch,
  handle,
  orbit,
  fallback,
  angle,
  setAngle,
}: Props & { fallback: boolean; angle: Angle; setAngle: (value: Angle) => void }) {
  const { match, edition } = state;
  const catalog = edition === "catalog";
  const sku = catalog ? (match.product?.sku ?? "HTB-150TT") : edition;
  return (
    <div className="n-studio">
      <p className="n-eyebrow">04 / 07 &nbsp; Inspection studio</p>
      <h2>
        {sku}
        <em>.</em>
      </h2>
      <p className="n-note">
        {catalog && match.product
          ? (match.count === 4 ? "1 of 4 · " : match.unknown ? "Example · " : "") +
            match.product.capacity +
            " · 12 V · C20 · " +
            match.product.warrantyMonths +
            " months"
          : "Visual reference · separate from your recommendation"}
      </p>
      <noscript>
        <p>The molded case contains six separate cells with positive and negative plates.</p>
      </noscript>
      <div className="n-optics n-switches" role="group" aria-label="Inspection mode">
        {optical.map((o) => (
          <button
            key={o}
            aria-pressed={state.optical === o}
            onClick={() =>
              document.getElementById("view-" + o)?.scrollIntoView({ behavior: "instant", block: "start" })
            }
          >
            {o}
          </button>
        ))}
      </div>
      <div className="n-optical-detail">
        <p className="n-caption" aria-live="polite">
          {state.optical === "Cutaway" && state.straightCut && !fallback
            ? "Move the cut through all six cells."
            : fallback && state.optical === "Studio"
              ? "A moulded shell protects six cells. Choose an angle to see the casing."
              : explanations[state.optical]}
        </p>
        {state.optical === "Cutaway" && (
          <div className="n-range">
            {fallback ? (
              <span>Section</span>
            ) : (
              <select
                aria-label="Cut style"
                value={state.straightCut ? "straight" : "stepped"}
                onChange={(event) => patch({ straightCut: event.target.value === "straight" })}
              >
                <option value="stepped">Stepped</option>
                <option value="straight">Straight</option>
              </select>
            )}
            <input
              aria-label="Section depth"
              type="range"
              min={3}
              max={97}
              defaultValue={50}
              onChange={(e) => patch({ slice: e.target.valueAsNumber / 100 })}
            />
            {/* The animation writes the scan readout directly. Give React a fresh
                text node when the visitor takes over, keeping the input focused. */}
            <output key={state.slice === null ? "scan" : "manual"} aria-hidden="true">
              {Math.round((state.slice ?? 0.5) * 100) + "%"}
            </output>
          </div>
        )}
      </div>
      <label className="n-setting">
        Model
        <select
          aria-label="Model to inspect"
          value={edition}
          onChange={(e) => patch({ edition: e.target.value as Edition })}
        >
          <option value="catalog">
            {match.product
              ? match.product.sku + " · " + (match.unknown ? "Example" : "Your match")
              : "HTB-150TT · Example"}
          </option>
          <option value="NPS-T1500">NPS-T1500 · Label study</option>
          <option value="PULSE1600">PULSE1600 · Label study</option>
        </select>
      </label>
      {fallback ? (
        <div className="n-setting" style={{ visibility: state.optical === "Cutaway" ? "hidden" : "visible" }}>
          <span>View</span>
          <div role="group" aria-label="Battery angle" className="n-switches">
            {(["left", "front", "right"] as const).map((side) => (
              <button key={side} aria-pressed={angle === side} onClick={() => setAngle(side)}>
                {side === "front" ? "Front" : side === "left" ? "Left" : "Right"}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <OrbitBar handle={handle} orbit={orbit} />
      )}
      <a className="n-textlink" href="#inside-nps">
        Explore all seven layers <ArrowRight size={17} />
      </a>
    </div>
  );
}

export function Lab({ state, patch, handle, orbit, inspect }: Props & { inspect: (index: number) => void }) {
  const { focus, cycle, spread } = state;
  const selected = focus === null ? null : layers[focus];
  return (
    <div className="n-lab">
      <p className="n-eyebrow">
        05 / 07 &nbsp; <span data-part-caption>Tubular anatomy</span>
      </p>
      <h2>
        {selected ? selected[1] : "Inside the cell"}
        <em>.</em>
      </h2>
      <noscript>
        <p>
          {cycles.discharge.description} {cycles.charge.description}
        </p>
      </noscript>
      <p className="n-caption" aria-live="polite">
        {selected ? selected[2] : "Select a part to look closer. Scroll to return to the full assembly."}
      </p>
      <div className="n-parts" role="group" aria-label="Highlight a layer">
        {layers.map(([id, name], i) => (
          <button
            key={id}
            aria-label={i + 1 + " " + name}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) handle.current?.highlight(i);
            }}
            onBlur={() => handle.current?.highlight(null)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") handle.current?.highlight(i);
            }}
            onPointerLeave={() => handle.current?.highlight(null)}
            aria-pressed={focus === i}
            onClick={() => inspect(i)}
          >
            <span>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="n-range">
        Separate{" "}
        <input
          type="range"
          aria-label="Layer separation"
          min={0}
          max={100}
          defaultValue={100}
          ref={(el) => {
            if (el && spread !== null) el.value = String(Math.round(spread * 100));
          }}
          onChange={(e) => patch({ spread: e.target.valueAsNumber / 100, focus: null })}
        />
        <button
          type="button"
          aria-label="Resume scroll separation"
          title="Resume scroll separation"
          onClick={() => patch({ spread: null, focus: null })}
        >
          <RotateCcw size={15} />
        </button>
      </div>
      <div className="n-setting">
        <div className="n-switches" role="group" aria-label="Cell operation">
          {(["discharge", "charge"] as const).map((s) => (
            <button key={s} aria-pressed={cycle === s} onClick={() => patch({ cycle: s })}>
              {cycles[s].label}
            </button>
          ))}
        </div>
        <output data-electrical>
          {cycle === "charge"
            ? "14.4–14.8 V · Boost*"
            : state.match.dc
              ? state.match.dc.toFixed(1) + " A DC"
              : "No DC estimate"}
        </output>
      </div>
      <p className="n-note n-chemistry" aria-live="polite">
        {cycles[cycle].ions}.{" "}
        {cycle === "charge" ? "*Illustrative charging range." : "Flow speed reflects your load."}
      </p>
      <OrbitBar handle={handle} orbit={orbit} />
    </div>
  );
}
export function Runtime({ state }: { state: SceneState }) {
  const r = state.match;
  return r.product ? (
    <div className="n-compare">
      <div>
        <span>Simple V × Ah ÷ W</span>
        <strong>{formatRuntime(r.idealHours)}</strong>
      </div>
      <div>
        <span>Peukert estimate</span>
        <strong data-runtime>{formatRuntime(r.hours)}</strong>
      </div>
    </div>
  ) : null;
}
