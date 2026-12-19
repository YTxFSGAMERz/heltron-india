import { useLayoutEffect, useRef } from "react";
import { BatteryFull, Fan, Lamp, Tv, Wifi, Waves, Laptop } from "lucide-react";
import { appliances, type ApplianceId, type Quantities } from "./sizing";
import { cablePosition, inverterStop, throughInverter } from "./traceTimeline";
import { deviceNames } from "./TracePanel";

const dcPath = "M338 164 H431";
const icons = {
  laptop: Laptop,
  "ceiling-fan": Fan,
  "led-bulb-9w": Lamp,
  "smart-tv": Tv,
  "wifi-router": Wifi,
};
export function TraceDiagram({
  device,
  position,
  quantities,
  watts,
}: {
  device: ApplianceId;
  position: number;
  quantities: Quantities;
  watts: number;
}) {
  const ac = useRef<SVGPathElement>(null),
    dc = useRef<SVGPathElement>(null),
    marker = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const path = position <= inverterStop ? ac.current : dc.current;
    if (!path || !marker.current) return;
    const p = path.getPointAtLength(
      cablePosition(position) * path.getTotalLength(),
    );
    const crossing = throughInverter(position);
    const x = crossing > 0 && crossing < 1 ? 248 + crossing * 90 : p.x;
    marker.current.setAttribute("transform", `translate(${x} ${p.y})`);
  }, [device, position]);
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 540 330"
      role="img"
      aria-label={`Backup circuit for the ${deviceNames[device]}. Battery DC supplies the inverter. Inverter AC supplies the selected branch.`}
    >
      {[
        ...appliances.filter((a) => a.id !== device),
        appliances.find((a) => a.id === device)!,
      ].map(({ id, defaultWatts }) => {
        const y = 57 + appliances.findIndex((a) => a.id === id) * 71,
          active = id === device,
          Icon = icons[id],
          acPath = `M117 ${y} H147 Q157 ${y} 157 ${y + (y < 164 ? 10 : -10)} V${164 + (y < 164 ? -10 : 10)} Q157 164 167 164 H248`;
        return (
          <g
            key={id}
            className={active ? "diagram-device active" : "diagram-device"}
          >
            <path ref={active ? ac : undefined} d={acPath} fill="none" />
            {active && <path className="diagram-flow" d={acPath} />}
            <rect x="7" y={y - 27} width="110" height="54" rx="9" />
            <Icon x={17} y={y - 11} width={22} height={22} />
            <text x="47" y={y - 1}>
              {deviceNames[id]}
            </text>
            <text className="diagram-watts" x="47" y={y + 14}>
              {quantities[id] * defaultWatts} W
            </text>
          </g>
        );
      })}
      <path className="diagram-dc" ref={dc} d={dcPath} fill="none" />
      <path className="diagram-flow" d={dcPath} />
      <g className="diagram-unit">
        <rect x="248" y="120" width="90" height="88" rx="10" />
        <Waves x="279" y="131" width="27" height="27" />
        <text x="293" y="176">
          Inverter
        </text>
        <text className="diagram-watts" x="293" y="193">
          {watts} W
        </text>
      </g>
      <g className="diagram-unit">
        <rect x="431" y="128" width="102" height="72" rx="10" />
        <BatteryFull x="468" y="140" width="27" height="27" />
        <text x="482" y="186">
          NPS-T1500
        </text>
      </g>
      <text className="wire-type" x="201" y="150">
        AC
      </text>
      <text className="wire-type" x="384" y="150">
        DC
      </text>
      <g ref={marker} className="diagram-marker">
        <circle r="9" />
        <circle r="3" />
      </g>
    </svg>
  );
}
