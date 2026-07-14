import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        linen: "#FAF7F2",
        ivory: "#FFFDF9",
        parchment: "#EDE4D8",
        rose: "#D8B4A0",
        sage: "#A5AD97",
        gold: "#B89A5E",
        cocoa: "#665348",
        ink: "#302B28",
        muted: "#766B64",
        graphite: "#2F3133",
        pearl: "#F6F3EE"
      },
      boxShadow: {
        soft: "0 18px 55px rgba(48, 43, 40, 0.10)",
        glow: "0 16px 45px rgba(184, 154, 94, 0.20)"
      },
      borderRadius: {
        card: "8px"
      }
    }
  },
  plugins: []
};

export default config;
