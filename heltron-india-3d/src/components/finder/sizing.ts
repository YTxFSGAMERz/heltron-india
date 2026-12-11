import { APPLIANCES } from "@/data/appliances";
import { PRODUCTS } from "@/data/products";

const roomAppliances = [
  { id: "ceiling-fan", label: "Ceiling fan" },
  { id: "led-bulb-9w", label: "LED light" },
  { id: "smart-tv", label: "Television" },
  { id: "wifi-router", label: "Wi-Fi router" },
] as const;

export type ApplianceId = (typeof roomAppliances)[number]["id"];
export type Quantities = Record<ApplianceId, number>;
export type Buyer = "first" | "replacement";
export type Inverter = "unknown" | "smart1100" | "other";
export const appliances = roomAppliances.map((room) => ({
  ...APPLIANCES.find((a) => a.id === room.id)!,
  ...room,
}));
export const emptyRoom: Quantities = {
  "ceiling-fan": 0,
  "led-bulb-9w": 0,
  "smart-tv": 0,
  "wifi-router": 0,
};
const smart = PRODUCTS.find((p) => p.id === "heltron-smart-sine-1100va")!;
const compatible = PRODUCTS.filter(
  (p) =>
    p.category === "tubular_batteries" &&
    p.voltage === 12 &&
    p.capacityValue >= 100 &&
    p.capacityValue <= 220,
).sort((a, b) => a.capacityValue - b.capacityValue);

export function sizeHome(
  quantities: Quantities,
  hours: number,
  buyer: Buyer,
  inverter: Inverter,
) {
  const watts = appliances.reduce(
    (sum, a) => sum + a.defaultWatts * quantities[a.id],
    0,
  );
  const assumedUsableFraction = 0.8;
  const requiredAh = (watts * hours) / (smart.voltage * assumedUsableFraction);
  const battery =
    watts > 0 && watts <= 880
      ? compatible.find((p) => p.capacityValue >= requiredAh)
      : undefined;
  const unknown = buyer === "replacement" && inverter !== "smart1100";
  const details = appliances
    .filter((a) => quantities[a.id])
    .map((a) => quantities[a.id] + " × " + a.label.toLowerCase())
    .join(", ");
  const title = !watts
    ? "Choose your appliances"
    : !battery
      ? "Let’s size this with Heltron"
      : unknown
        ? "An example for your home"
        : buyer === "first"
          ? "Your first backup system"
          : "Your replacement battery";
  const pairing = battery ? battery.capacity + " tubular battery" : "";
  let message = "Hi Heltron! ";
  if (watts) {
    message +=
      "I’d like to run " +
      details +
      " (" +
      watts +
      " W) for " +
      hours +
      " hours. ";
    message +=
      buyer === "first"
        ? "I’m buying my first backup system. "
        : "I’m replacing a battery. ";
    if (battery) {
      message +=
        (unknown ? "Example setup assuming" : "Finder estimate using") +
        " the Heltron Smart 1100 VA inverter with a " +
        pairing +
        " (" +
        battery.sku +
        "). ";
    } else {
      message += "Please help size a system for this load. ";
    }
    message += unknown
      ? "May I send a photo of my inverter label to check compatibility?"
      : "Could you confirm the fit and installed price?";
  } else {
    message += "I’d like help choosing a battery for my home.";
  }
  return {
    watts,
    requiredAh,
    battery,
    unknown,
    title,
    pairing,
    details,
    message,
  };
}
