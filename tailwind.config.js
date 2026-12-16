/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#003388',
          royal: '#003399',
          violet: '#7A00DF',
          electric: '#3858E9',
          blue: '#2145E6',
          deep: '#183AD6',
          cyan: '#007CBA',
          teal: '#006BA1',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 35px -10px rgba(0, 51, 136, 0.14)',
        glow: '0 12px 32px -6px rgba(122, 0, 223, 0.35)',
      },
    },
  },
  plugins: [],
}
