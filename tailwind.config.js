/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vnit: {
          blue: "#1E40AF",   // Deep VNIT blue for headers and accents
          orange: "#F97316", // VNIT orange highlight
          light: "#F9FAFB",  // Light background
          gray: "#6B7280",   // Neutral gray for text
        },
      },
      boxShadow: {
        card: "0 4px 12px rgba(0,0,0,0.06)",  // smooth card shadows
        glow: "0 0 10px rgba(30, 64, 175, 0.3)", // blue glow hover
      },
      borderRadius: {
        xl: "1rem",
      },
      transitionDuration: {
        400: "400ms",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
