/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: ["./index.html", "./src/**/*.{ts,tsx}"],
  },
  theme: {
    extend: {
      boxShadow: {
        glow: "0 0 0 1px rgba(129, 140, 248, 0.15), 0 20px 60px -20px rgba(79, 70, 229, 0.35)",
      },
    },
  },
  plugins: [],
};
