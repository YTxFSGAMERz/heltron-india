import { APPLIANCES } from "@/data/appliances";
import { PRODUCTS, Product } from "@/data/products";

export interface SizingResult {
  totalWatts: number;
  effectiveWatts: number;
  requiredVA: number;
  recommendedInverter: Product;
  requiredAh: number;
  numBatteries: number;
  recommendedBattery: Product;
  estimatedBackupHours: number;
  systemVoltage: number;
}

/**
 * Calculates inverter VA and battery Ah based on connected appliances, diversity factor, and backup duration.
 */
export function calculateLoadSizing(
  applianceQuantities: Record<string, number>,
  backupHours: number = 4,
  diversityFactor: number = 0.8
): SizingResult {
  // 1. Total connected load
  let totalWatts = 0;
  for (const [id, qty] of Object.entries(applianceQuantities)) {
    if (qty > 0) {
      const app = APPLIANCES.find((a) => a.id === id);
      if (app) {
        totalWatts += app.defaultWatts * qty;
      }
    }
  }

  // Fallback to minimal load if zero
  if (totalWatts === 0) {
    totalWatts = 365; // Heltron benchmark: 75W Fan + 40W Tube + 100W TV + 150W Fridge
  }

  // 2. Effective running load (diversity factor)
  const effectiveWatts = Math.round(totalWatts * diversityFactor);

  // 3. Minimum Inverter VA Rating (Power Factor = 0.8)
  const requiredVA = Math.ceil(effectiveWatts / 0.8);

  // Match optimal Heltron Inverter
  const inverters = PRODUCTS.filter((p) => p.category === "inverters_ups").sort(
    (a, b) => a.capacityValue - b.capacityValue
  );
  let recommendedInverter =
    inverters.find((inv) => inv.capacityValue >= requiredVA) || inverters[inverters.length - 1];

  // Determine system battery voltage (12V for <= 1200VA, 24V for 1400-2500VA, 48V for > 2500VA)
  let systemVoltage = 12;
  let numBatteries = 1;
  if (requiredVA > 2500) {
    systemVoltage = 48;
    numBatteries = 4;
  } else if (requiredVA > 1200) {
    systemVoltage = 24;
    numBatteries = 2;
  }

  // 4. Battery Bank Sizing (Lead-Acid 80% practical discharge efficiency)
  // Required Watt-hours = Effective Watts * Backup Hours
  const requiredWh = effectiveWatts * backupHours;
  // Total Ah = Required Wh / (System Voltage * 0.8 efficiency)
  const requiredAhPerBattery = Math.round(requiredWh / (systemVoltage * 0.8));

  // Match optimal Heltron Battery
  const batteries = PRODUCTS.filter((p) => p.category === "tubular_batteries").sort(
    (a, b) => a.capacityValue - b.capacityValue
  );
  let recommendedBattery =
    batteries.find((bat) => bat.capacityValue >= requiredAhPerBattery) ||
    batteries[batteries.length - 1];

  // 5. Compute actual expected backup hours with the recommended battery
  const batteryTotalWh = recommendedBattery.capacityValue * 12 * numBatteries;
  const estimatedBackupHours = Number(((batteryTotalWh * 0.8) / effectiveWatts).toFixed(1));

  return {
    totalWatts,
    effectiveWatts,
    requiredVA,
    recommendedInverter,
    requiredAh: requiredAhPerBattery,
    numBatteries,
    recommendedBattery,
    estimatedBackupHours,
    systemVoltage,
  };
}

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
