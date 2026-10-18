import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        heltron: {
          red: {
            DEFAULT: "#DF041A",
            dark: "#A80000",
            hover: "#C00316",
            light: "#FFF1F2",
          },
          blue: {
            DEFAULT: "#0048A8",
            dark: "#0B1B3D",
            light: "#E0EDFF",
          },
          gold: {
            DEFAULT: "#F59E0B",
            light: "#FEF3C7",
          },
          charcoal: {
            DEFAULT: "#1F2428",
            light: "#4B5563",
          },
          surface: "#F8F9FA",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 25px rgba(223, 4, 26, 0.25)",
        card: "0 4px 20px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
