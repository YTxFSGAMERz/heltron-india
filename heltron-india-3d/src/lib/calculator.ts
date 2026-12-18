import { PRODUCTS, type Product } from "@/data/products";
import { loadWatts, sizeLoad } from "./power";

export function calculateLoadSizing(applianceQuantities: Record<string, number>, backupHours = 4, diversityFactor = 1) {
  const totalWatts = loadWatts(applianceQuantities);
  const effectiveWatts = Math.round(totalWatts * Math.min(1, Math.max(0, diversityFactor)));
  const result = sizeLoad(effectiveWatts, backupHours);
  return {
    ...result, totalWatts, effectiveWatts, requiredVA: Math.ceil(effectiveWatts / .8),
    numBatteries: result.count, recommendedBattery: result.product, recommendedInverter: result.inverter,
    estimatedBackupHours: result.hours, systemVoltage: result.inverter?.voltage ?? 0,
  };
}
export type SizingResult = ReturnType<typeof calculateLoadSizing>;

/**
 * Solar Sizing calculation derived from monthly electricity bill
 */
export interface SolarSizingResult {
  monthlyBill: number;
  unitRate: number;
  monthlyUnits: number;
  dailyUnits: number;
  recommendedKw: number;
  rooftopAreaSqFt: number;
  annualGenerationUnits: number;
  panelCount: number;
  annualSavings: number;
  recommendedPackage: Product;
}

export function calculateSolarSizing(monthlyBill: number, unitRate: number = 8): SolarSizingResult {
  const monthlyUnits = Math.round(monthlyBill / unitRate);
  const dailyUnits = Number((monthlyUnits / 30).toFixed(1));
  // In India: 1 kW peak generates approx 4.0 - 4.5 units/day
  const exactKw = dailyUnits / 4.0;
  const recommendedKw = Math.max(1, Math.ceil(exactKw));
  const rooftopAreaSqFt = recommendedKw * 100;
  const annualGenerationUnits = Math.round(recommendedKw * 1450);
  const panelCount = Math.ceil((recommendedKw * 1000) / 550); // 550W panels
  const annualSavings = Math.round(annualGenerationUnits * unitRate);

  const solarPackages = PRODUCTS.filter((p) => p.category === "solar_solutions");
  const recommendedPackage = solarPackages[0];

  return {
    monthlyBill,
    unitRate,
    monthlyUnits,
    dailyUnits,
    recommendedKw,
    rooftopAreaSqFt,
    annualGenerationUnits,
    panelCount,
    annualSavings,
    recommendedPackage,
  };
}
