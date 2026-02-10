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
        primary: {
          50: "#f0f4ff",
          100: "#dbe4ff",
          200: "#bac8ff",
          300: "#91a7ff",
          400: "#748ffc",
          500: "#5c7cfa",
          600: "#4c6ef5",
          700: "#4263eb",
          800: "#3b5bdb",
          900: "#364fc7",
        },
        accent: {
          50: "#fff4e6",
          100: "#ffe8cc",
          200: "#ffc078",
          300: "#ffa94d",
          400: "#ff922b",
          500: "#fd7e14",
          600: "#f76707",
          700: "#e8590c",
          800: "#d9480f",
          900: "#c92a2a",
        },
        dark: {
          50: "#c1c2c5",
          100: "#a6a7ab",
          200: "#909296",
          300: "#5c5f66",
          400: "#373a40",
          500: "#2c2e33",
          600: "#25262b",
          700: "#1a1b1e",
          800: "#141517",
          900: "#101113",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "bounce-sm": "bounce-sm 0.3s ease-in-out",
        "glow": "glow 2s ease-in-out infinite alternate",
        "shake": "shake 0.5s ease-in-out",
        "tap": "tap 0.15s ease-in-out",
      },
      keyframes: {
        "bounce-sm": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.95)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(92, 124, 250, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(92, 124, 250, 0.6)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-5px)" },
          "75%": { transform: "translateX(5px)" },
        },
        tap: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.92)" },
          "100%": { transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
