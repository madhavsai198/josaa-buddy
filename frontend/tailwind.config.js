/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // High-end premium custom dark/light theme colors
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae2fd',
          300: '#7cc8fc',
          400: '#38a9fa',
          500: '#0e8eed',
          600: '#0270c9',
          700: '#0359a3',
          800: '#074c86',
          900: '#0c406e',
          950: '#082949',
        },
        navy: {
          50: '#f4f6fa',
          100: '#e8ecf5',
          200: '#cbd5e9',
          300: '#9fb2d8',
          400: '#6c88c2',
          500: '#4763a6',
          600: '#364b85',
          700: '#2d3c6c',
          800: '#27335a',
          900: '#232c4d',
          950: '#151a30',
        },
        darkBg: '#090D1A',
        darkCard: '#11182C',
        darkBorder: '#1E2943',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.15)',
        'glow-brand': '0 0 20px rgba(14, 142, 237, 0.25)',
      }
    },
  },
  plugins: [],
}
