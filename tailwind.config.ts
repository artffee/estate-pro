import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#08070a",
          800: "#0d0c0f",
          700: "#131216",
          600: "#1a1a1c",
          500: "#26262a",
        },
        gold: {
          50: "#fbf6e8",
          100: "#f3e7c0",
          200: "#e7cf85",
          300: "#d8b557",
          400: "#c49a3c",
          500: "#a37f2c",
          600: "#7d6121",
          700: "#5a4517",
        },
        cream: {
          50: "#fbf9f4",
          100: "#f4f0e6",
          200: "#e8dfcb",
          300: "#cfc1a0",
        },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.045em",
      },
    },
  },
  plugins: [],
};

export default config;
