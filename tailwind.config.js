/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Lexend Variable"', "system-ui", "sans-serif"] },
      // Same palette as the Al Mairaaj landing page, plus a darker "abyss"
      // for the space behind the 3D scenes.
      colors: {
        abyss: "#041b1c",
        deep: "#0b3b3a",
        sea: "#0f766e",
        mist: "#eaf3f1",
        haze: "#a9c6c2",
        marigold: "#f2b441",
        coral: "#ff8f73",
      },
    },
  },
  plugins: [],
};
