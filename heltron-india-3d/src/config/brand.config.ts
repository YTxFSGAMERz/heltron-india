/** Human-readable records also consumed directly by the offline label printer. */
export const brand = {
  name: "HELTRON",
  title: "Heltron India",
  studio: "HELTRON Power Technologies",
  origin: "https://www.heltronindia.com",
  wordmark: "/finder/heltron-wordmark.png",
  logo: "/images/brand/heltron-logo-red.jpg",
  whatsapp: "917975319194",
  heritage: 1999,
  area: "Kaggalipura, Bengaluru, Karnataka",
  showroom: null as null | { address: string; latitude: number; longitude: number },
  colors: {
    primary: "#DF041A",
    dark: "#A80000",
    secondary: "#0048A8",
    navy: "#0B1B3D",
    gold: "#F59E0B",
    theme: "#E31B23",
    slate: "#2B3E4B",
    ink: "#253745",
    footer: "#1A2A36",
  },
  TODO_VERIFY: {
    showroom: "Exact Kaggalipura showroom street address, latitude and longitude.",
    whatsapp: "Confirm the published WhatsApp support contact also handles sales quotations.",
    legalName: "Registered legal name behind Heltron Power Technologies and Heltron Batteries India.",
    foundingDate:
      "Experience since 1999 is documented. About says 2008 and previous organization metadata says 2018.",
  },
} as const;

export function whatsappLink(message = "") {
  return "https://wa.me/" + brand.whatsapp + (message ? "?text=" + encodeURIComponent(message) : "");
}
