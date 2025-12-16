/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0f0f12",
        panel: "#16161a",
        border: "#262626",
        muted: "#9ca3af",
        accent: "#4f46e5",
        danger: "#ef4444",
      },
    },
  },
  plugins: [],
};
