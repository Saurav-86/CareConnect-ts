/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1B4F4F",
        teal: "#2E7D7D",
        coral: "#E25B3F",
        "coral-ink": "#A63A22",
        peach: "#F7CFC0",
        page: "#F4F7F8",
        ink: "#1A2E2E",
        muted: "#4A6060",
        border: "#DCE5E5",
      },
      fontFamily: {
        heading: ["Poppins", "Inter", "ui-sans-serif", "system-ui"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      maxWidth: {
        page: "80rem",
      },
    },
  },
  plugins: [],
};
