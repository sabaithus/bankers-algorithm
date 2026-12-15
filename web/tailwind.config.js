/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/{components,sections,hooks,lib}/**/*.{ts,tsx}", "./src/App.tsx"],
  darkMode: ["class"],
  theme: { extend: {
    fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], didone: ["Inter", "system-ui", "sans-serif"], mono: ["JetBrains Mono", "Consolas", "monospace"] },
    colors: { bg: "rgb(var(--bg) / <alpha-value>)", bg2: "rgb(var(--bg2) / <alpha-value>)", soft: "rgb(var(--soft) / <alpha-value>)", band: "rgb(var(--band) / <alpha-value>)", band2: "rgb(var(--band2) / <alpha-value>)", grey: "rgb(var(--grey) / <alpha-value>)", ink: "rgb(var(--ink) / <alpha-value>)",
      dim: "rgb(var(--dim) / <alpha-value>)", line: "rgb(var(--line) / <alpha-value>)", safe: "rgb(var(--safe) / <alpha-value>)",
      bad: "rgb(var(--bad) / <alpha-value>)", warn: "rgb(var(--warn) / <alpha-value>)", acc: "rgb(var(--acc) / <alpha-value>)", vio: "rgb(var(--vio) / <alpha-value>)", bandink: "rgb(var(--bandink) / <alpha-value>)", bandhi: "rgb(var(--bandhi) / <alpha-value>)", mint: "rgb(var(--mint) / <alpha-value>)", edge: "rgb(var(--edge) / var(--edge-a))", stroke: "rgb(var(--stroke) / <alpha-value>)", mintsoft: "rgb(var(--mint-soft) / <alpha-value>)", m0: "rgb(var(--m0) / <alpha-value>)", m1: "rgb(var(--m1) / <alpha-value>)", m2: "rgb(var(--m2) / <alpha-value>)", m3: "rgb(var(--m3) / <alpha-value>)" } } },
  safelist: ["text-safe", "text-bad", "text-acc", "text-warn"],
  plugins: [],
};
