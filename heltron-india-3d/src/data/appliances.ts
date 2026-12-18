export interface Appliance {
  id: string;
  name: string;
  defaultWatts: number;
  maxQuantity: number;
  category: "Cooling" | "Lighting" | "Kitchen" | "Heavy Appliance" | "Office & Utility" | "Motors";
  iconName: string;
}

export const APPLIANCES: Appliance[] = [
  // Cooling
  { id: "ceiling-fan", name: "Ceiling Fan", defaultWatts: 75, maxQuantity: 10, category: "Cooling", iconName: "Fan" },
  { id: "ceiling-fan-bldc", name: "BLDC Ceiling Fan", defaultWatts: 30, maxQuantity: 10, category: "Cooling", iconName: "Fan" },
  { id: "table-fan", name: "Table Fan", defaultWatts: 50, maxQuantity: 6, category: "Cooling", iconName: "Fan" },
  { id: "exhaust-fan", name: "Exhaust Fan", defaultWatts: 35, maxQuantity: 6, category: "Cooling", iconName: "Wind" },
  { id: "air-cooler", name: "Air Cooler", defaultWatts: 250, maxQuantity: 4, category: "Cooling", iconName: "Wind" },
  { id: "ac-1-ton", name: "Air Conditioner (1 Ton)", defaultWatts: 1200, maxQuantity: 4, category: "Heavy Appliance", iconName: "Airplay" },
  { id: "ac-15-ton", name: "Air Conditioner (1.5 Ton)", defaultWatts: 1600, maxQuantity: 4, category: "Heavy Appliance", iconName: "Airplay" },
  { id: "ac-2-ton", name: "Air Conditioner (2 Ton)", defaultWatts: 2200, maxQuantity: 2, category: "Heavy Appliance", iconName: "Airplay" },

  // Lighting
  { id: "led-bulb-9w", name: "LED Bulb (9W)", defaultWatts: 9, maxQuantity: 20, category: "Lighting", iconName: "Lightbulb" },
  { id: "led-bulb-12w", name: "LED Bulb (12W)", defaultWatts: 12, maxQuantity: 20, category: "Lighting", iconName: "Lightbulb" },
  { id: "tubelight", name: "LED Tubelight (20W)", defaultWatts: 20, maxQuantity: 10, category: "Lighting", iconName: "Minus" },
  { id: "cfl-bulb", name: "CFL Bulb", defaultWatts: 18, maxQuantity: 10, category: "Lighting", iconName: "Lightbulb" },
  { id: "incandescent-bulb", name: "Incandescent Bulb", defaultWatts: 40, maxQuantity: 10, category: "Lighting", iconName: "Sun" },

  // Entertainment & Office
  { id: "smart-tv", name: "LED Smart TV", defaultWatts: 100, maxQuantity: 4, category: "Office & Utility", iconName: "Tv" },
  { id: "set-top-box", name: "Set-Top Box", defaultWatts: 25, maxQuantity: 4, category: "Office & Utility", iconName: "Radio" },
  { id: "music-system", name: "Music System", defaultWatts: 50, maxQuantity: 2, category: "Office & Utility", iconName: "Speaker" },
  { id: "laptop", name: "Laptop", defaultWatts: 65, maxQuantity: 4, category: "Office & Utility", iconName: "Laptop" },
  { id: "desktop-pc", name: "Desktop Computer", defaultWatts: 200, maxQuantity: 4, category: "Office & Utility", iconName: "Monitor" },
  { id: "monitor", name: "Additional Monitor", defaultWatts: 30, maxQuantity: 4, category: "Office & Utility", iconName: "Monitor" },
  { id: "wifi-router", name: "WiFi Router", defaultWatts: 15, maxQuantity: 4, category: "Office & Utility", iconName: "Wifi" },
  { id: "printer-scanner", name: "Office Printer/Scanner", defaultWatts: 500, maxQuantity: 2, category: "Office & Utility", iconName: "Printer" },

  // Kitchen & Utility
  { id: "refrigerator", name: "Refrigerator (Up to 250L)", defaultWatts: 150, maxQuantity: 2, category: "Kitchen", iconName: "Refrigerator" },
  { id: "microwave", name: "Microwave Oven", defaultWatts: 1200, maxQuantity: 2, category: "Kitchen", iconName: "Box" },
  { id: "mixer-grinder", name: "Mixer Grinder", defaultWatts: 500, maxQuantity: 2, category: "Kitchen", iconName: "Cpu" },
  { id: "water-purifier", name: "Water Purifier (RO)", defaultWatts: 25, maxQuantity: 2, category: "Kitchen", iconName: "Droplet" },
  { id: "washing-machine", name: "Washing Machine", defaultWatts: 500, maxQuantity: 2, category: "Heavy Appliance", iconName: "Disc" },

  // Heavy Motors
  { id: "water-motor", name: "Water Motor Pump (0.5 HP)", defaultWatts: 750, maxQuantity: 2, category: "Motors", iconName: "Gauge" },
  { id: "submersible-pump", name: "Submersible Pump (1.0 HP)", defaultWatts: 1100, maxQuantity: 2, category: "Motors", iconName: "Activity" },
  { id: "projector", name: "Office Projector", defaultWatts: 300, maxQuantity: 2, category: "Office & Utility", iconName: "Maximize" },
  { id: "photo-copier", name: "Heavy Photo Copier", defaultWatts: 1500, maxQuantity: 1, category: "Office & Utility", iconName: "Copy" },
];

export const HOUSE_PRESETS: Record<string, Record<string, number>> = {
  "1 BHK": {
    "ceiling-fan": 2,
    "tubelight": 2,
    "led-bulb-9w": 3,
    "smart-tv": 1,
    "wifi-router": 1,
    "refrigerator": 1,
  },
  "2 BHK": {
    "ceiling-fan": 3,
    "tubelight": 3,
    "led-bulb-9w": 5,
    "smart-tv": 1,
    "wifi-router": 1,
    "refrigerator": 1,
    "mixer-grinder": 1,
    "water-purifier": 1,
  },
  "3 BHK": {
    "ceiling-fan": 4,
    "tubelight": 4,
    "led-bulb-9w": 8,
    "smart-tv": 2,
    "wifi-router": 1,
    "refrigerator": 1,
    "ac-1-ton": 1,
    "washing-machine": 1,
    "water-purifier": 1,
  },
  "4 BHK": {
    "ceiling-fan": 6,
    "tubelight": 6,
    "led-bulb-9w": 12,
    "smart-tv": 2,
    "wifi-router": 1,
    "refrigerator": 1,
    "ac-15-ton": 1,
    "water-motor": 1,
    "washing-machine": 1,
  },
};
