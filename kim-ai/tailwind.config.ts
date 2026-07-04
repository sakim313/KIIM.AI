import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // KIM AI palette — deep indigo "night desk" base with a warm amber
        // "beacon" accent, evoking a lamp of insight over dark water.
        ink: "#0E1320",       // primary background
        "ink-soft": "#151B2C", // panel background
        "ink-line": "#232B42", // hairline borders
        mist: "#AEB6CC",      // secondary text
        paper: "#F3F1EA",     // primary text on dark
        beacon: "#E3A857",    // warm amber accent (the "insight" signal)
        "beacon-dim": "#8A6A38",
        signal: "#5FBF9F",    // retrieval / success green-teal
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        pulse-dot: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        scan: "scan 1.6s ease-in-out infinite",
        "pulse-dot": "pulse-dot 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
