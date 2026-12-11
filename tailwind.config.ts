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
        canvas: "#FAF8F5",
        ink: "#18181B",
        cyan: {
          electric: "#00B4D8",
        },
        amber: {
          highlighter: "#FFB703",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        hand: ["var(--font-caveat)", "cursive"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        brutal: "4px 4px 0px #18181B",
        "brutal-lg": "6px 6px 0px #18181B",
        "brutal-sm": "2px 2px 0px #18181B",
        "brutal-cyan": "4px 4px 0px #00B4D8",
        "brutal-amber": "4px 4px 0px #FFB703",
      },
    },
  },
  plugins: [],
};

export default config;
