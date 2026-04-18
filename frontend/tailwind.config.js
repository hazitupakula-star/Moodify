/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spotify: {
          green: '#1db954',
          dark: '#121212',
          base: '#191414',
          light: '#282828',
          hover: '#3E3E3E'
        }
      }
    },
  },
  plugins: [],
}
