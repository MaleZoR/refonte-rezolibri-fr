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
          navy: '#410483',
          royal: '#5C06B9',
          violet: '#7607ED',
          medium: '#9F4AF9',
          lavender: '#C49FFF',
          soft: '#F0E5FF',
          pink: '#FF4DBF',
          pinkHover: '#FF0AA5',
          pinkLight: '#FF7AD9',
          pinkSoft: '#FFE1F9',
          lime: '#A9FE00',
          limeHover: '#88CC00',
          limeSoft: '#F7FFE6',
          cream: '#FCFAF7',
          ink: '#232034',
          dark: '#16072B',
          // Aliases pour compatibilité classes existantes
          electric: '#7607ED',
          blue: '#5C06B9',
          deep: '#410483',
          cyan: '#FF4DBF',
          teal: '#FF0AA5',
        },
      },
      fontFamily: {
        sans: ['Figtree', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 10px 35px -10px rgba(65, 4, 131, 0.12)',
        glow: '0 12px 30px -6px rgba(255, 77, 191, 0.42)',
      },
    },
  },
  plugins: [],
}
