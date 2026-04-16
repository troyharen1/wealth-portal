import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base canvas — midnight blue space theme
        canvas: {
          DEFAULT: "#0B1026",
          raised: "#111836",
          elevated: "#182045",
          sunken: "#080D1E",
        },
        hairline: {
          DEFAULT: "rgba(80, 120, 200, 0.22)",
          strong: "rgba(100, 150, 220, 0.32)",
          soft: "rgba(60, 100, 180, 0.15)",
        },
        ink: {
          DEFAULT: "#E8ECF4",
          muted: "#8E97B8",
          faint: "#6B78A0",
          ghost: "#4E5A80",
        },
        champagne: {
          DEFAULT: "#C9A96E",
          50: "#F7F1E1",
          100: "#EFE1C2",
          200: "#E0CB99",
          300: "#D4B483",
          400: "#C9A96E",
          500: "#B6935A",
          600: "#8E7140",
          700: "#5E4A29",
        },
        gain: {
          DEFAULT: "#4ADE80",
          soft: "#1A4D30",
          faint: "rgba(74,222,128,0.10)",
        },
        loss: {
          DEFAULT: "#F87171",
          soft: "#5C1D1D",
          faint: "rgba(248,113,113,0.10)",
        },
      },
      fontFamily: {
        display: ['"Instrument Serif"', "ui-serif", "Georgia", "serif"],
        sans: ['"Geist"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": ["88px", { lineHeight: "0.95", letterSpacing: "-0.03em" }],
        "display-lg": ["64px", { lineHeight: "0.98", letterSpacing: "-0.02em" }],
        "display-md": ["44px", { lineHeight: "1.02", letterSpacing: "-0.01em" }],
      },
      boxShadow: {
        hairline: "inset 0 0 0 1px rgba(25, 55, 110, 0.28)",
        "hairline-strong": "inset 0 0 0 1px rgba(40, 75, 140, 0.35)",
        glow: "0 0 40px rgba(59,130,246,0.08)",
        lift: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.8)",
      },
      backgroundImage: {
        "radial-fade":
          "radial-gradient(1200px 600px at 85% -10%, rgba(201,169,110,0.08), transparent 60%), radial-gradient(800px 500px at 10% 10%, rgba(95,185,143,0.04), transparent 60%)",
        "grid-faint":
          "linear-gradient(to right, rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.015) 1px, transparent 1px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
