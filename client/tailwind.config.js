/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces"', '"Inter"', "ui-serif", "Georgia", "serif"],
      },
      colors: {
        // Semantic color tokens using CSS vars for alpha support
        background: "rgb(var(--bg) / <alpha-value>)",
        foreground: "rgb(var(--fg) / <alpha-value>)",
        surface: {
          0: "rgb(var(--surface-0) / <alpha-value>)",
          1: "rgb(var(--surface-1) / <alpha-value>)",
          2: "rgb(var(--surface-2) / <alpha-value>)",
          3: "rgb(var(--surface-3) / <alpha-value>)",
        },
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          // Theme-aware active state colors
          active: "rgb(var(--brand-active) / <alpha-value>)",
          activeStrong: "rgb(var(--brand-active-strong) / <alpha-value>)",
        },
        sky: {
          400: "#82dbf7",
          500: "#38bdf8",
        },
        coral: {
          200: "#ffb4ab",
          400: "#e47a6e",
          500: "#ef5949",
        },
      },
      boxShadow: {
        card: "var(--shadow-card)",
        soft: "var(--shadow-soft)",
        glow: "0 0 0 3px rgb(34 197 94 / 0.18)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        // Used by the mobile drawer — entrance only; we let the drawer
        // unmount immediately on close so no exit keyframe is needed.
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideInLeft: {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
