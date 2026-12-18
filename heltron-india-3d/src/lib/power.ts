import { APPLIANCES } from "@/data/appliances";
import { PRODUCTS, type Product } from "@/data/products";
import catalog from "@/config/catalog.json";

export const parameters = {
  flooded: { k: 1.18, efficiency: 0.82, dod: 0.8 },
  lifepo4: { k: 1.03, efficiency: 0.9, dod: 0.9 },
} as const;

export type Chemistry = keyof typeof parameters;
export type Equipment = "auto" | "smart1100" | "heavy3500";
export type FanKind = "standard" | "bldc";
const data = catalog.engineering;
const banks = {
  smart1100: { ...data["HI-1100SW"], inverter: PRODUCTS.find((p) => p.sku === "HI-1100SW")! },
  heavy3500: { ...data["HI-3500HC"], inverter: PRODUCTS.find((p) => p.sku === "HI-3500HC")! },
};
type Rated = { hours: number; model: string | null; dimensionsMm: number[] | null };
export const rated = (sku: string): Rated | undefined => {
  const value = data[sku as keyof typeof data];
  return value && "hours" in value ? value : undefined;
};
export const tubular = PRODUCTS.filter(
  (p) => p.category === "tubular_batteries" && rated(p.sku)?.hours && p.voltage === 12,
).sort((a, b) => a.capacityValue - b.capacityValue);

const efficientFan = APPLIANCES.find((a) => a.id === "ceiling-fan-bldc")!;
export function unitWatts(device: Pick<(typeof APPLIANCES)[number], "id" | "defaultWatts">, fan: FanKind) {
  return device.id === "ceiling-fan" && fan === "bldc" ? efficientFan.defaultWatts : device.defaultWatts;
}

export function loadWatts(quantities: Record<string, number>, fan: FanKind = "standard") {
  let watts = 0;
  for (const a of APPLIANCES) {
    const count = quantities[a.id];
    if (!Number.isSafeInteger(count) || count <= 0) continue;
    watts += count * unitWatts(a, fan);
  }
  return watts;
}

/** H is the manufacturer's rated discharge time. Usable capacity is a model
 * assumption independent from conversion losses. No transient surge prediction. */
export function runtime(
  watts: number,
  ah: number,
  volts: number,
  H: number,
  chemistry: Chemistry = "flooded",
) {
  const { k, efficiency, dod } = parameters[chemistry];
  if (![watts, ah, volts, H].every((n) => Number.isFinite(n) && n > 0))
    return { dc: 0, hours: 0, idealHours: 0, linearHours: 0 };
  const dc = watts / (volts * efficiency);
  return {
    dc,
    hours: dod * H * Math.pow(ah / H / dc, k),
    idealHours: (volts * ah) / watts,
    linearHours: (dod * ah) / dc,
  };
}

export function estimateProduct(product: Product, watts: number, count = 1) {
  return runtime(watts, product.capacityValue, product.voltage * count, rated(product.sku)?.hours ?? 0);
}

export function formatRuntime(hours: number) {
  const minutes = Math.round(Math.max(0, hours) * 60);
  if (!minutes) return "—";
  const remainder = minutes % 60;
  return [minutes >= 60 ? Math.floor(minutes / 60) + " h" : "", remainder ? remainder + " min" : ""]
    .filter(Boolean)
    .join(" ");
}

export function sizeLoad(watts: number, duration: number, equipment: Equipment = "auto") {
  const choices = equipment === "auto" ? [banks.smart1100, banks.heavy3500] : [banks[equipment]];
  const valid = Number.isFinite(watts) && watts > 0 && Number.isFinite(duration) && duration > 0;
  if (valid) {
    for (const { maxWatts, batteries, inverter } of choices) {
      if (watts > maxWatts) continue;
      for (const p of tubular) {
        if (!p.inStock || p.voltage * batteries !== inverter.voltage) continue;
        const model = rated(p.sku)!;
        const estimate = estimateProduct(p, watts, batteries);
        if (estimate.hours < duration) continue;
        return {
          kind: "match" as const,
          product: p,
          inverter,
          count: batteries,
          model: model.model!,
          ...estimate,
          requiredAh: Math.ceil(
            model.hours *
              estimate.dc *
              Math.pow(duration / (model.hours * parameters.flooded.dod), 1 / parameters.flooded.k),
          ),
        };
      }
    }
  }
  const kind = !valid ? "empty" : choices.every((b) => watts > b.maxWatts) ? "overload" : "capacity";
  return {
    kind,
    product: undefined,
    inverter: undefined,
    count: 0,
    model: null,
    requiredAh: 0,
    hours: 0,
    idealHours: 0,
    linearHours: 0,
    dc: 0,
  } as const;
}
