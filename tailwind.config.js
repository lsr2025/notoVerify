/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef6ff',
          100: '#d9ecff',
          200: '#bbdcfe',
          500: '#2c7ef5',
          600: '#1660ea',
          700: '#1550d8',
          800: '#1742af',
          900: '#193b89',
        },
        navy: {
          800: '#1e2a4a',
          900: '#131d35',
          950: '#0b1120',
        },
        bee: {
          green: '#16a34a',
          gold:  '#ca8a04',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
