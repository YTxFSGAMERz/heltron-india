export interface Dealer {
  id: string;
  name: string;
  type: "dealer" | "service_center" | "both";
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  landline?: string;
  timing: string;
  services: string[];
}

export const DEALERS: Dealer[] = [
  {
    id: "heltron-hq-bengaluru",
    name: "Heltron Care & Authorized Experience Center (Headquarters)",
    type: "both",
    address: "Plot 42, Nelamangala Industrial Hub, NH 48, Bengaluru Rural",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "562130",
    phone: "+91 79753 19194",
    landline: "+91 79753 19194",
    timing: "Mon - Sat: 9:00 AM - 7:30 PM",
    services: ["Live Battery Testing", "Warranty Replacement", "Solar Consultation", "Immediate Dispatch"]
  },
  {
    id: "heltron-south-bengaluru",
    name: "Heltron Power Zone - Bengaluru South",
    type: "both",
    address: "24th Main, JP Nagar 6th Phase, Near Ring Road, Bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560078",
    phone: "+91 79753 19194",
    landline: "+91 79753 19194",
    timing: "Mon - Sun: 9:30 AM - 8:00 PM",
    services: ["Inverter-Battery Installation", "On-site Home Service", "Old Battery Buyback / Exchange"]
  },
  {
    id: "heltron-mysuru-center",
    name: "Heltron Authorized Dealer & Service Center - Mysuru",
    type: "both",
    address: "Sayyaji Rao Road, Near KSRTC Suburban Stand, Mysuru",
    city: "Mysuru",
    state: "Karnataka",
    pincode: "570001",
    phone: "+91 79753 19194",
    timing: "Mon - Sat: 10:00 AM - 7:00 PM",
    services: ["Tubular Battery Sales", "Solar Inverter Servicing", "Acid Topping & Health Check"]
  },
  {
    id: "heltron-hubli-hub",
    name: "Heltron North Karnataka Hub - Hubballi",
    type: "both",
    address: "Station Road, Deshpande Nagar, Hubballi",
    city: "Hubballi",
    state: "Karnataka",
    pincode: "580020",
    phone: "+91 9448004899",
    timing: "Mon - Sat: 9:30 AM - 7:00 PM",
    services: ["E-Rickshaw Traction Care", "Commercial UPS Sales", "Fast Warranty Claims"]
  },
  {
    id: "heltron-delhi-experience",
    name: "Heltron Power Hub - Delhi NCR",
    type: "dealer",
    address: "Plot 88, Okhla Industrial Area Phase-III, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110020",
    phone: "+91 79753 19194",
    timing: "Mon - Sat: 9:30 AM - 7:00 PM",
    services: ["Solar Solutions", "Tubular Batteries", "Corporate Inquiries"]
  }
];
