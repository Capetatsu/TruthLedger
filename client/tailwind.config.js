/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: ["./index.html", "./src/**/*.{ts,tsx}"],
  },
  theme: {
    extend: {
      colors: {
        ember: "#ff5900",
        abyss: "#000710",
        carbon: "#15191e",
        ink: "#000000",
        paper: "#ffffff",
        fog: "#f3f3f7",
        mist: "#b9bbc6",
        steel: "#8b8d98",
        pewter: "#6f737b",
        graphite: "#60646c",
        casepaper: "#f6f3ec",
        caseink: "#15191e",
        cardpaper: "#fffdf8",
        hairline: "#d8d2c4",
        stamp: "#c4271c",
        verified: "#2f6b46",
        claimed: "#a96a12",
        missing: "#9b2c2c",
        approve: {
          DEFAULT: "#16794a",
          soft: "#edf7f0",
          border: "#b7ddc4",
        },
        reject: {
          DEFAULT: "#b42318",
          soft: "#fdf0ee",
          border: "#f0c4bf",
        },
        request: {
          DEFAULT: "#a15c07",
          soft: "#fff6e5",
          border: "#efd49f",
        },
        escalate: {
          DEFAULT: "#6d28d9",
          soft: "#f4efff",
          border: "#d8c7f7",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: ["Fraunces", "Georgia", "Times New Roman", "serif"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      borderRadius: {
        chip: "6px",
        card: "12px",
      },
      letterSpacing: {
        "tight-xs": "-0.01em",
        "tight-sm": "-0.02em",
        "tight-md": "-0.025em",
        "tight-lg": "-0.03em",
      },
    },
  },
  plugins: [],
};
