import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13201d",
        forest: "#174c3c",
        mint: "#e9f4ed",
        paper: "#f8f8f4",
        gold: "#d8a84e",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
      boxShadow: {
        card: "0 12px 40px rgba(19, 32, 29, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
