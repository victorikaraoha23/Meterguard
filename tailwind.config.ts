import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: "#DF1377",
          hover: "#C20E66",
          soft: "#F9D5E5",
          on: "#FFFFFF",
        },
        surface: {
          bg: "#F7F6F2",
          card: "#ECEAE4",
        },
        border: "#DCD9D0",
        text: {
          DEFAULT: "#161614",
          muted: "#5A5854",
        },
        accent: "#C58A20",
        danger: "#D04444",
        success: "#16865B",
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)'],
        mono: ['var(--font-geist-mono)'],
      },
    },
  },
  plugins: [],
};

export default config;
