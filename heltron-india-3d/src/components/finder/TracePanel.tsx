"use client";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CornerDownLeft,
  Pause,
  Play,
  Undo2,
} from "lucide-react";
import { appliances, type ApplianceId, type Quantities } from "./sizing";
import {
  atStop,
  inverterStop,
  traceSegment,
  type TraceDirection,
} from "./traceTimeline";

const deviceCopy: Record<ApplianceId, string> = {
  "ceiling-fan": "The fan motor turns the blades using AC from the inverter.",
  "led-bulb-9w":
    "The lamp’s driver uses the inverter’s AC supply to light the LEDs.",
  "smart-tv":
    "The television’s internal power supply takes AC from this branch.",
  "wifi-router":
    "The router’s adapter converts AC from this branch into low-voltage DC.",
  laptop: "The laptop charger converts inverter AC into DC for the computer.",
};
export const deviceNames: Record<ApplianceId, string> = {
  "ceiling-fan": "Fan",
  "led-bulb-9w": "Lamp",
  "smart-tv": "TV",
  "wifi-router": "Router",
  laptop: "Laptop",
};
export function TracePanel({
  device,
  quantities,
  watts,
  position,
  playing,
  direction,
  onDevice,
  onPlay,
  onReverse,
  onSeek,
  onExit,
  onOpen,
}: {
  device: ApplianceId;
  quantities: Quantities;
  watts: number;
  position: number;
  playing: boolean;
  direction: TraceDirection;
  onDevice: (id: ApplianceId) => void;
  onPlay: () => void;
  onReverse: () => void;
  onSeek: (u: number) => void;
  onExit: () => void;
  onOpen: () => void;
}) {
  const appliance = appliances.find((a) => a.id === device)!;
  const short = deviceNames[device],
    draw = quantities[device] * appliance.defaultWatts;
  const segment = traceSegment(position);
  const text = {
    device: [appliance.label, deviceCopy[device]],
    ac: [
      "The AC branch",
      `This cable carries the inverter’s AC output to the ${short.toLowerCase()}. The dots mark the flow of energy toward the appliance.`,
    ],
    inverter: [
      "Home inverter",
      `The inverter converts battery DC into AC for the ${watts} W selected in your home. This branch accounts for ${draw} W.`,
    ],
    dc: [
      "The DC lead",
      "This lead connects the battery terminal to the inverter’s DC input. During backup, energy flows out of the battery.",
    ],
    battery: [
      "Battery terminal",
      `The NPS-T1500 is the visual example. Follow the energy back through the inverter to the ${short.toLowerCase()}.`,
    ],
  }[segment];
  const reverse =
    atStop(position, 1) || (direction < 0 && !atStop(position, 0));
  const label = playing
    ? "Pause trace"
    : reverse
      ? `Return to ${short.toLowerCase()}`
      : position < inverterStop - 0.004
        ? "Follow AC branch"
        : "Follow DC lead";
  return (
    <section
      className="trace-panel"
      data-trace-controls
      aria-label="Appliance power trace"
    >
      <button className="trace-exit" onClick={onExit}>
        <ArrowLeft size={14} /> Living room
      </button>
      <div className="trace-equipment">
        <label>
          <span className="sr-only">Appliance to trace</span>
          <select
            aria-label="Appliance to trace"
            value={device}
            onChange={(e) => onDevice(e.target.value as ApplianceId)}
          >
            {appliances.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
                {!quantities[a.id] ? " · switch on" : ""}
              </option>
            ))}
          </select>
          <ChevronDown size={13} />
        </label>
        <span>
          {draw} W <i /> {watts} W total
        </span>
      </div>
      <h1>
        {text[0]}
        <em>.</em>
      </h1>
      <p>{text[1]}</p>
      <div className="trace-rail">
        <input
          type="range"
          aria-label="Trace position"
          aria-valuetext={text[0]}
          min="0"
          max="1000"
          step="1"
          value={Math.round(position * 1000)}
          onChange={(e) => onSeek(Number(e.target.value) / 1000)}
          style={{ "--traced": position * 100 + "%" } as React.CSSProperties}
        />
        <div className="trace-stops">
          {[
            [0, short],
            [inverterStop, "Inverter"],
            [1, "Battery"],
          ].map(([u, name]) => (
            <button
              key={name}
              onClick={() => onSeek(Number(u))}
              aria-current={atStop(position, Number(u)) ? "step" : undefined}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="trace-actions">
        <button className="trace-primary" onClick={onPlay}>
          {playing ? (
            <Pause size={14} />
          ) : reverse ? (
            <CornerDownLeft size={15} />
          ) : (
            <Play size={14} />
          )}{" "}
          {label}
        </button>
        {segment === "battery" ? (
          <button onClick={onOpen}>
            Open casing <ArrowRight size={14} />
          </button>
        ) : (
          segment !== "device" && (
            <button onClick={onReverse}>
              <Undo2 size={14} /> Reverse
            </button>
          )
        )}
      </div>
    </section>
  );
}
