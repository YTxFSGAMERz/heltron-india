import { APPLIANCES } from "@/data/appliances";
import { loadWatts, sizeLoad, unitWatts, type FanKind } from "@/lib/power";

const names = {
  "ceiling-fan": "Ceiling fan",
  "led-bulb-9w": "LED lights",
  "smart-tv": "Television",
  "wifi-router": "Wi-Fi router",
  laptop: "Laptop",
};
export type ApplianceId = keyof typeof names;
export type Quantities = Record<ApplianceId, number>;
export type Buyer = "first" | "replacement";
export type Inverter = "unknown" | "smart1100" | "heavy3500" | "other";
export const appliances = (Object.keys(names) as ApplianceId[]).map((id) => ({
  ...APPLIANCES.find((a) => a.id === id)!,
  id,
  label: names[id],
}));
export const emptyRoom: Quantities = {
  "ceiling-fan": 0,
  "led-bulb-9w": 0,
  "smart-tv": 0,
  "wifi-router": 0,
  laptop: 0,
};
export const evening: Quantities = {
  "ceiling-fan": 1,
  "led-bulb-9w": 2,
  "smart-tv": 1,
  "wifi-router": 1,
  laptop: 0,
};

export function circuitExplanation(
  device: (typeof appliances)[number],
  count: number,
  fan: FanKind,
  total: number,
) {
  const draw = count * unitWatts(device, fan);
  const conversion = {
    "ceiling-fan":
      fan === "bldc"
        ? "The BLDC fan’s controller converts inverter AC back to DC for the motor."
        : "The inverter turns battery DC into AC to keep the ceiling fan turning.",
    "led-bulb-9w": "Each LED driver converts inverter AC into DC for the light.",
    "smart-tv": "The television converts inverter AC to DC for the screen and speakers.",
    "wifi-router": "The Wi-Fi adapter converts inverter AC into low-voltage DC for the router.",
    laptop: "The laptop charger converts inverter AC into DC to charge the laptop.",
  };
  return conversion[device.id] + " This circuit uses " + draw + " W of " + total + " W.";
}

export function sizeHome(
  quantities: Quantities,
  hours: number,
  buyer: Buyer,
  inverter: Inverter,
  fan: FanKind = "standard",
) {
  const watts = loadWatts(quantities, fan);
  const unknown = buyer === "replacement" && (inverter === "unknown" || inverter === "other");
  const equipment =
    buyer === "first" || unknown ? "auto" : inverter === "heavy3500" ? "heavy3500" : "smart1100";
  const match = sizeLoad(watts, hours, equipment);
  const details = appliances
    .filter((a) => quantities[a.id])
    .map(
      (a) =>
        quantities[a.id] +
        " × " +
        (a.id === "ceiling-fan"
          ? fan === "bldc"
            ? "BLDC fan"
            : "standard fan"
          : a.id === "led-bulb-9w"
            ? "LED lights"
            : a.id === "wifi-router"
              ? "Wi-Fi router"
              : a.label.toLowerCase()),
    )
    .join(", ");
  const pairing = match.product
    ? (match.count === 4 ? "4 × " : "") + match.product.capacity + " " + match.product.sku
    : "";
  const reason =
    match.kind === "overload"
      ? "This load exceeds the inverter rating."
      : match.kind === "capacity"
        ? "The available bank falls short of this duration."
        : match.kind === "empty"
          ? "Turn on an appliance to estimate your backup."
          : "";
  const message = [
    "Hello Heltron, I’d like an exact quote for " +
      (buyer === "first" ? "my first backup system." : "a replacement battery."),
    (details ? details + " · " + watts + " W for " : "I need help choosing appliances for ") +
      hours +
      (hours === 1 ? " hour." : " hours."),
    buyer === "replacement"
      ? inverter === "unknown"
        ? "I’m not sure which inverter I have."
        : inverter === "other"
          ? "I have another inverter model."
          : "My inverter is the " + (inverter === "heavy3500" ? "HI-3500HC" : "HI-1100SW") + "."
      : "",
    match.product
      ? (unknown ? "Example setup assuming " : "Finder estimate with ") +
        match.inverter.sku +
        " and " +
        pairing +
        "."
      : match.kind === "empty"
        ? ""
        : reason + " Please help me size this setup.",
    unknown
      ? "May I send a photo of my inverter label to check compatibility?"
      : "Please confirm the fit, warranty and installed price.",
  ]
    .filter(Boolean)
    .join("\n");
  return { ...match, watts, battery: match.product, unknown, message, pairing, details, reason };
}
export type Match = ReturnType<typeof sizeHome>;
