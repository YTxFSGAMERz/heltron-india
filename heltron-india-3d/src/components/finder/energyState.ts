import {
  appliances,
  emptyRoom,
  evening,
  type ApplianceId,
  type Buyer,
  type Inverter,
  type Quantities,
} from "./sizing";
import type { FanKind } from "@/lib/power";
import { isDownlight, type CeilingLed } from "./fixtures";

export type Supply = "mains" | "blackout" | "battery";
// The physical switch controls output independently of the saved power source.
export type Output = Supply | "off";
export const isPowered = (output: Output) => output === "mains" || output === "battery";
export type PowerAction = "test" | "restore" | "replay" | "mains";
export type HomeEnergy = {
  quantities: Quantities;
  supply: Supply;
  hours: number;
  buyer: Buyer;
  inverter: Inverter;
  fan: FanKind;
  follow: ApplianceId;
  ceilingLed: CeilingLed | null;
};
export const energyStorageKey = "heltron-home-energy-v2";
export const legacyEnergyKey = "heltron-home-energy-v1";
export const initialEnergy: HomeEnergy = {
  quantities: { ...evening },
  supply: "mains",
  hours: 4,
  buyer: "first",
  inverter: "unknown",
  fan: "standard",
  follow: "ceiling-fan",
  ceilingLed: null,
};

export function circuitId(e: HomeEnergy) {
  return e.follow === "led-bulb-9w" && e.ceilingLed ? e.ceilingLed : e.follow;
}

export function isLiveFixture(e: HomeEnergy, id: unknown): id is ApplianceId | CeilingLed {
  const count = e.quantities["led-bulb-9w"];
  if (isDownlight(id)) return count > 1 || (count === 1 && e.ceilingLed !== null);
  if (id === "led-bulb-9w") return count > 1 || (count === 1 && e.ceilingLed === null);
  return typeof id === "string" && Object.hasOwn(emptyRoom, id) && e.quantities[id as ApplianceId] > 0;
}

// One Lights quantity covers both kinds of fixture. Selecting a different
// physical example must never multiply a household's planned load.
export function followCircuit(state: HomeEnergy, id: ApplianceId, ceilingLed = state.ceilingLed): HomeEnergy {
  const active = state.quantities[id] ? state : changeQuantity(state, id, 1);
  return { ...active, follow: id, ceilingLed };
}

export function changeSupply(state: HomeEnergy, action: PowerAction): HomeEnergy {
  let supply = state.supply;
  const active = Object.values(state.quantities).some((n) => n > 0);
  if (action === "test" && active && supply === "mains") supply = "blackout";
  if (action === "restore" && supply === "blackout") supply = "battery";
  if (action === "replay" && active && supply === "battery") supply = "blackout";
  if (action === "mains") supply = "mains";
  return supply === state.supply ? state : { ...state, supply };
}

export function changeQuantity(state: HomeEnergy, id: ApplianceId, n: number): HomeEnergy {
  if (!Number.isSafeInteger(n)) return state;
  const count = Math.min(appliances.find((a) => a.id === id)!.maxQuantity, Math.max(0, n));
  const quantities = { ...state.quantities, [id]: count };
  const follow = count
    ? id
    : quantities[state.follow]
      ? state.follow
      : (appliances.find((a) => quantities[a.id])?.id ?? state.follow);
  return { ...state, quantities, follow };
}

export function readEnergy(raw: string | null): HomeEnergy {
  const clean: HomeEnergy = { ...initialEnergy, quantities: { ...evening } };
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || ![1, 2].includes(value.version)) return clean;
    if (value.quantities && typeof value.quantities === "object") {
      const q = { ...emptyRoom };
      let recognized = false;
      for (const a of appliances) {
        const n = value.quantities[a.id];
        if (Number.isSafeInteger(n)) {
          q[a.id] = Math.max(0, Math.min(a.maxQuantity, n));
          recognized = true;
        }
      }
      // Migrate old empty first visits, preserve a deliberately cleared v2 home.
      if (recognized && (value.version === 2 || Object.values(q).some(Boolean))) clean.quantities = q;
    }
    if (value.supply === "battery" || value.supply === "blackout") clean.supply = "battery";
    if (Number.isInteger(value.hours)) clean.hours = Math.min(10, Math.max(1, value.hours));
    if (value.buyer === "replacement") clean.buyer = "replacement";
    if (["smart1100", "heavy3500", "other"].includes(value.inverter)) clean.inverter = value.inverter;
    if (value.fan === "bldc") clean.fan = "bldc";
    if (isDownlight(value.ceilingLed)) clean.ceilingLed = value.ceilingLed;
    clean.follow =
      appliances.find((a) => a.id === value.follow && clean.quantities[a.id])?.id ??
      appliances.find((a) => clean.quantities[a.id])?.id ??
      "ceiling-fan";
  } catch {
    /* Storage is optional. */
  }
  return clean;
}
