import { useEffect, useRef, useState, type RefObject } from "react";
import targets from "@/config/sceneTargets.json";
import { acts, layers, layerSpread, type SceneState, type Device } from "./journey";
import type { SectionPosition } from "./SectionStill";
import { circuitId, isLiveFixture, isPowered } from "./energyState";

export type Angle = "left" | "front" | "right";

type Props = {
  state: SceneState;
  active: number;
  phase: number;
  model: string;
  position: RefObject<SectionPosition>;
  angle: Angle;
  select: (device: Device) => void;
  inspect: (index: number) => void;
};

export function frameAt(
  { active, phase, state, model, angle }: Omit<Props, "position" | "select" | "inspect">,
  at: number,
) {
  const skin = state.edition === "catalog" ? model : state.edition;
  const front = skin + "-front";
  if ((active === 1 && state.bayView) || (active === 2 && at >= 0.374)) return model + "-bay";
  if (active === 2 && state.match.watts && isPowered(state.output))
    return "wire-" + circuitId(state.energy) + (at < 0.32 ? "" : "-path");
  if (active === 3) {
    const optics =
      state.optical === "Thermal" ? model + "-thermal" : state.optical === "X-ray" ? model + "-xray" : front;
    return optics + (angle === "front" ? "" : "-" + angle);
  }
  if (active === 4) {
    if (state.focus !== null) return (state.focus === 0 ? model : "pulse1600") + "-part-" + (state.focus + 1);
    const separation = Math.round(4 * (state.spread ?? layerSpread(at)));
    return separation ? model + "-layers-" + separation : front;
  }
  if (active === 5) {
    if (phase === 2) return state.coverOpen ? "straps" : "eye-" + state.eye;
    if (phase === 3) return state.boardView ? "board" : "lithium";
    return phase === 0 ? model + "-front" : model + "-layers-2";
  }
  // Each bit selects a photographed lighting state. The same fixtures
  // share the same projected targets, even when a device is switched off.
  const energy = state.energy;
  const lights =
    Number(isLiveFixture(energy, "led-bulb-9w")) + 2 * Number(isLiveFixture(energy, "ceiling-led-1"));
  const room = lights + (energy.quantities["smart-tv"] ? 4 : 0) + (energy.quantities.laptop ? 8 : 0);
  return room === 15 ? "room" : "room-" + room;
}

// Projected by the offline camera. Use the same object-fit crop for hits
// and the picture. The controls in the text remain the keyboard equivalent.
function hit(name: string, img: HTMLElement, x: number, y: number) {
  if (name.startsWith("room-")) name = "room";
  if (!Object.hasOwn(targets, name)) return;
  const rect = img.getBoundingClientRect();
  const edge = (name === "room" ? Math.max : Math.min)(rect.width, rect.height);
  const u = (x - rect.left - rect.width / 2) / edge + 0.5;
  const v = (y - rect.top - rect.height / 2) / edge + 0.5;
  let closest = 1,
    choice: string | undefined;
  for (const [id, [cx, cy]] of Object.entries(targets[name as keyof typeof targets])) {
    const small = id.startsWith("ceiling-led-") || id === "wifi-router";
    const dx =
      (u - cx) /
      (id.startsWith("part")
        ? 0.16
        : id === "battery"
          ? 0.24
          : small
            ? 0.04
            : id === "smart-tv"
              ? 0.08
              : 0.065);
    const dy = (v - cy) / (id === "battery" ? 0.19 : small ? 0.04 : 0.063);
    const distance = dx * dx + dy * dy;
    if (distance < closest) {
      choice = id;
      closest = distance;
    }
  }
  return choice;
}

// A cold deep link and a device without WebGL share this frame controller.
// Never decode an atlas of the whole site. Change src only at a new stop.
export function FrameView(props: Props) {
  const { state, active, position, select, inspect } = props;
  const [frame, setFrame] = useState(() => frameAt(props, position.current.at));
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const sampling = position.current;
    const slider =
      active === 4
        ? image.current?.closest(".nexus")?.querySelector<HTMLInputElement>('[aria-label="Layer separation"]')
        : null;
    let previous = frame;
    function refresh() {
      const next = frameAt(props, sampling.at);
      if (next !== previous) {
        previous = next;
        setFrame(next);
      }
      if (slider && state.spread === null) slider.valueAsNumber = Math.round(100 * layerSpread(sampling.at));
    }
    sampling.refresh = refresh;
    refresh();
    return () => {
      if (sampling.refresh === refresh) sampling.refresh = undefined;
    };
  }, [active, position, props, frame, state.spread]);
  const spot = frame.endsWith("-bay") && Object.hasOwn(targets, frame);
  const alt =
    active === 4 && state.focus !== null
      ? layers[state.focus][1]
      : active === 3
        ? state.optical +
          " view of " +
          (state.edition === "catalog" ? (state.match.product?.sku ?? "the battery") : state.edition)
        : frame.startsWith("room")
          ? "The Heltron lounge and appliances"
          : "Heltron " + acts[active].name + " study";
  return (
    <div className="n-poster n-frame" data-poster={frame}>
      <img
        ref={image}
        src={"/experience/frames/" + frame + ".webp"}
        width={900}
        height={900}
        alt={alt}
        draggable={false}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          el.style.cursor = hit(frame, el, e.clientX, e.clientY) ? "pointer" : "";
        }}
        onClick={(e) => {
          const name = hit(frame, e.currentTarget, e.clientX, e.clientY);
          if (name?.startsWith("part")) inspect(Number(name.slice(4)) - 1);
          else if (name) select(name as Device);
        }}
      />
      {spot && (
        <div className="n-meter" aria-hidden="true">
          <span>{isPowered(state.output) ? state.match.watts + " W" : ""}</span>
        </div>
      )}
    </div>
  );
}
