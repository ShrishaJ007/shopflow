/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBF7EF",
        paperDim: "#F1EBDC",
        ink: "#1C2B2E",
        inkFaint: "#5B6B6D",
        teal: {
          DEFAULT: "#0F6E6E",
          dark: "#0A4F4F",
          light: "#E4F2F1",
        },
        cash: {
          DEFAULT: "#1E7A4C",
          light: "#E4F3EA",
        },
        amber: {
          DEFAULT: "#C97A1A",
          light: "#FBEBD6",
        },
        rose: {
          DEFAULT: "#B23A48",
          light: "#F8E6E7",
        },
      },
      fontFamily: {
        display: ["Zilla Slab", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
