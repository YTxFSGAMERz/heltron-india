import {
  Fan,
  Lightbulb,
  Tv,
  Wifi,
  Laptop,
  Minus,
  Plus,
  Power,
  RotateCcw,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { whatsappLink } from "@/config/brand.config";
import { appliances, type Match, type ApplianceId } from "./sizing";
import { changeQuantity, type HomeEnergy } from "./energyState";
import { unitWatts } from "@/lib/power";
import type { Dispatch, SetStateAction } from "react";

export const deviceIcon = {
  "ceiling-fan": Fan,
  "led-bulb-9w": Lightbulb,
  "smart-tv": Tv,
  "wifi-router": Wifi,
  laptop: Laptop,
};
const shortNames = ["Fan", "Lights", "TV", "Wi-Fi", "Laptop"];
type Props = {
  bay: boolean;
  look: () => void;
  energy: HomeEnergy;
  match: Match;
  set: Dispatch<SetStateAction<HomeEnergy>>;
  test: () => void;
  inverterOn: boolean;
  toggleInverter: () => void;
};
export default function RoomPlanner({
  energy: e,
  match,
  set,
  test,
  bay,
  look,
  inverterOn,
  toggleInverter,
}: Props) {
  const q = e.quantities;
  const onBackup = e.supply === "battery";
  const blackout = e.supply === "blackout";
  const update = (id: ApplianceId, n: number) => set((old) => changeQuantity(old, id, n));
  return (
    <div className="n-planner">
      <div className="n-line n-eyebrow">
        <span>02 / 07 &nbsp; Living room</span>
        <button className="n-look" aria-pressed={bay} onClick={look}>
          {bay ? "Show room" : "View inverter"} <ArrowRight size={13} />
        </button>
        <output aria-live="polite" aria-label="Planned load">
          <span data-watts>{match.watts} W</span>
          {!inverterOn && <small> planned</small>}
        </output>
      </div>
      <h2>
        {!inverterOn
          ? "Inverter off."
          : !match.watts
            ? "Choose a device."
            : blackout
              ? "Power cut."
              : onBackup
                ? "Backup is on."
                : "What stays on?"}
      </h2>
      <noscript>
        <p>
          For this evening, we’ve chosen a 75 W fan, two 9 W lights, a 100 W television and a 15 W router. The
          goal is four hours of backup.
        </p>
      </noscript>
      <p className="n-note n-room-hint" role="status">
        {!inverterOn
          ? "Output is 0 W. Your appliance choices are saved."
          : !match.watts
            ? "Choose an appliance in the room or add one below."
            : blackout
              ? "Grid supply interrupted."
              : bay
                ? "Press the power symbol to turn the inverter off."
                : "Select an appliance in the room to trace its wire."}
      </p>
      <div className="n-appliances">
        {appliances.map((a, i) => {
          const Icon = deviceIcon[a.id],
            count = q[a.id],
            unit = a.id === "led-bulb-9w" ? "LED light" : a.label;
          return (
            <div key={a.id} data-device={a.id} data-on={!!count} className="n-device">
              <button
                type="button"
                aria-pressed={!!count}
                title={a.label}
                onClick={() => update(a.id, count ? 0 : 1)}
              >
                <Icon strokeWidth={1.6} size={21} />
                <span>{shortNames[i]}</span>
                <small>{unitWatts(a, e.fan)} W</small>
              </button>
              <div className="n-counter">
                <button
                  disabled={!count}
                  aria-label={"Remove one " + unit}
                  onClick={() => update(a.id, count - 1)}
                >
                  <Minus size={14} />
                </button>
                <span>{count}</span>
                <button
                  disabled={count === a.maxQuantity}
                  aria-label={"Add one " + unit}
                  onClick={() => update(a.id, count + 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="n-setting n-paired">
        <span>Fan</span>
        <div className="n-switches" role="group" aria-label="Fan technology">
          <button aria-pressed={e.fan === "standard"} onClick={() => set({ ...e, fan: "standard" })}>
            Standard · 75 W
          </button>
          <button aria-pressed={e.fan === "bldc"} onClick={() => set({ ...e, fan: "bldc" })}>
            BLDC · 30 W
          </button>
        </div>
      </div>
      <div className="n-setting n-paired">
        <span>Backup</span>
        <div className="n-switches" role="group" aria-label="Backup duration">
          {[...new Set([1, 4, 10, e.hours])]
            .sort((a, b) => a - b)
            .map((h) => (
              <button key={h} aria-pressed={e.hours === h} onClick={() => set({ ...e, hours: h })}>
                {h} h
              </button>
            ))}
        </div>
      </div>
      <div className="n-setting">
        <span>Buying</span>
        <div className="n-switches" role="group" aria-label="System type">
          <button aria-pressed={e.buyer === "first"} onClick={() => set({ ...e, buyer: "first" })}>
            My first system
          </button>
          <button
            aria-pressed={e.buyer === "replacement"}
            onClick={() => set({ ...e, buyer: "replacement" })}
          >
            A replacement
          </button>
        </div>
      </div>
      {e.buyer === "replacement" && (
        <label className="n-setting">
          Inverter
          <select
            value={e.inverter}
            onChange={(ev) => set({ ...e, inverter: ev.target.value as HomeEnergy["inverter"] })}
          >
            <option value="unknown">I’m not sure</option>
            <option value="smart1100">Heltron HI-1100SW · 12 V</option>
            <option value="heavy3500">Heltron HI-3500HC · 48 V</option>
            <option value="other">Another model</option>
          </select>
        </label>
      )}
      <div className="n-actions">
        {bay ? (
          <button className="n-cta" onClick={toggleInverter}>
            <Power size={18} /> {inverterOn ? "Turn inverter off" : "Turn inverter on"}
          </button>
        ) : (
          <a
            className="n-cta"
            data-planner-quote
            href={whatsappLink(match.message)}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} /> WhatsApp quote
          </a>
        )}
        {inverterOn ? (
          <button
            className="n-small"
            data-replay={onBackup || undefined}
            data-outage={!onBackup || undefined}
            disabled={blackout || !match.watts}
            onClick={test}
          >
            {onBackup ? <RotateCcw size={16} /> : <Power size={16} />}
            {blackout ? "Grid off" : onBackup ? "Replay blackout" : "Simulate power cut"}
          </button>
        ) : (
          !bay && (
            <button className="n-small" onClick={toggleInverter}>
              <Power size={16} /> Turn inverter on
            </button>
          )
        )}
      </div>
    </div>
  );
}
