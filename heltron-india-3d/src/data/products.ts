import catalog from "@/config/catalog.json";

export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  category: "tubular_batteries" | "solar_solutions" | "inverters_ups" | "mobility_traction";
  subCategory: string;
  capacity: string;
  capacityValue: number; // e.g. 150 for 150Ah or 1100 for 1100VA
  voltage: number;
  warranty: string;
  warrantyMonths: number;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  badge?: string;
  featured: boolean;
  heroBenchmark: boolean;
  inStock: boolean;
  shortDescription: string;
  keyFeatures: string[];
  specs: Record<string, string>;
  image: string;
}

// Preserve the original storefront, API and server-side checkout contracts.
function specs(fields: object): Record<string,string> {
  const pairs = Object.entries(fields);
  if (pairs.some(([, v]) => typeof v !== "string")) throw new TypeError("Invalid catalog specification");
  return Object.fromEntries(pairs);
}
export const PRODUCTS: Product[] = catalog.products.map(p => ({
  ...p, category: p.category as Product["category"], specs: specs(p.specs),
}));

export interface B2BEnterpriseProduct {
  id: string;
  name: string;
  category: "industrial_ups" | "tubular_bank" | "commercial_solar";
  series: string;
  capacityRange: string;
  voltageBus: string;
  formFactor: string;
  warranty: string;
  description: string;
  keyFeatures: string[];
  specs: Record<string, string>;
  datasheetUrl: string;
  datasheetTitle: string;
  models: {
    sku: string;
    rating: string;
    outputKW: string;
    batteryBus: string;
    dimensions: string;
    weight: string;
    efficiency: string;
  }[];
}

export const B2B_PRODUCTS: B2BEnterpriseProduct[] = catalog.enterprise.map(p => ({
  ...p, category: p.category as B2BEnterpriseProduct["category"], specs: specs(p.specs),
}));
