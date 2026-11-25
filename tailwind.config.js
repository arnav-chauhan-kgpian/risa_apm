/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#070D1E",
          900: "#0B132B",
          850: "#111C3D",
          800: "#1C2541",
          700: "#2B3A67",
        },
        brand: {
          blue: "#1D4ED8",
          indigo: "#4338CA",
          sky: "#0284C7",
        },
      },
    },
  },
  plugins: [],
};
