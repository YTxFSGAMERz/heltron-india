export interface PincodeInfo {
  pincode: string;
  district: string;
  city: string;
  state: string;
  isServiceable: boolean;
  deliveryDays: number;
  codAvailable: boolean;
  freeDelivery: boolean;
  freeInstallation?: boolean;
  hub?: string;
}

export const PINCODES: Record<string, PincodeInfo> = {
  // Karnataka (Headquarters & Primary Hub)
  "562130": { pincode: "562130", district: "Nelamangala / Bengaluru Rural", city: "Nelamangala", state: "Karnataka", isServiceable: true, deliveryDays: 1, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Nelamangala Plant" },
  "560082": { pincode: "560082", district: "Bengaluru South", city: "Bengaluru", state: "Karnataka", isServiceable: true, deliveryDays: 1, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "JP Nagar Hub" },
  "560001": { pincode: "560001", district: "Bengaluru Central", city: "Bengaluru", state: "Karnataka", isServiceable: true, deliveryDays: 1, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Central Bengaluru" },
  "560034": { pincode: "560034", district: "Koramangala, Bengaluru", city: "Bengaluru", state: "Karnataka", isServiceable: true, deliveryDays: 1, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Koramangala Hub" },
  "560066": { pincode: "560066", district: "Whitefield, Bengaluru", city: "Bengaluru", state: "Karnataka", isServiceable: true, deliveryDays: 1, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Whitefield Hub" },
  "570001": { pincode: "570001", district: "Mysuru", city: "Mysuru", state: "Karnataka", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Mysuru Branch" },
  "580020": { pincode: "580020", district: "Hubballi-Dharwad", city: "Hubballi", state: "Karnataka", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Hubballi Branch" },

  // Pan-India Metros
  "110001": { pincode: "110001", district: "Central Delhi", city: "Delhi", state: "Delhi", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Delhi Hub" },
  "110020": { pincode: "110020", district: "South Delhi", city: "Delhi", state: "Delhi", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Okhla Hub" },
  "400001": { pincode: "400001", district: "Mumbai South", city: "Mumbai", state: "Maharashtra", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Mumbai Hub" },
  "411001": { pincode: "411001", district: "Pune", city: "Pune", state: "Maharashtra", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Pune Hub" },
  "600001": { pincode: "600001", district: "Chennai", city: "Chennai", state: "Tamil Nadu", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Chennai Hub" },
  "500001": { pincode: "500001", district: "Hyderabad", city: "Hyderabad", state: "Telangana", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Secunderabad Hub" },
  "700001": { pincode: "700001", district: "Kolkata", city: "Kolkata", state: "West Bengal", isServiceable: true, deliveryDays: 3, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Kolkata Hub" },
  "302001": { pincode: "302001", district: "Jaipur", city: "Jaipur", state: "Rajasthan", isServiceable: true, deliveryDays: 3, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Jaipur Hub" },
  "226001": { pincode: "226001", district: "Lucknow", city: "Lucknow", state: "Uttar Pradesh", isServiceable: true, deliveryDays: 3, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Lucknow Hub" },
  "201301": { pincode: "201301", district: "Noida", city: "Noida", state: "Uttar Pradesh", isServiceable: true, deliveryDays: 2, codAvailable: true, freeDelivery: true, freeInstallation: true, hub: "Noida Hub" },
};

// Aliases
export const PINCODE_DIRECTORY = PINCODES;

export function lookupPincode(pin: string): PincodeInfo {
  const trimmed = pin.trim();
  if (PINCODES[trimmed]) {
    return PINCODES[trimmed];
  }
  // Fallback for valid 6-digit Indian pincodes
  if (/^[1-9][0-9]{5}$/.test(trimmed)) {
    return {
      pincode: trimmed,
      district: "Verified Serviceable District",
      city: "Serviceable City",
      state: "India (Pan-India Logistics)",
      isServiceable: true,
      deliveryDays: 3,
      codAvailable: true,
      freeDelivery: true,
      freeInstallation: true,
      hub: "Regional Hub",
    };
  }
  return {
    pincode: trimmed,
    district: "Unknown",
    city: "Unknown",
    state: "Unknown",
    isServiceable: false,
    deliveryDays: 0,
    codAvailable: false,
    freeDelivery: false,
    freeInstallation: false,
    hub: "N/A",
  };
}
