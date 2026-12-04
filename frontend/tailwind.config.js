/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#121A33', 50: '#F3F4F7', 100: '#E6E8EF', 200: '#C9CDDB', 300: '#9AA1B8', 400: '#6B7391', 500: '#4A526F', 600: '#343B57', 700: '#232A44', 800: '#171E36', 900: '#0E1326', 950: '#0A0E1C' },
        cobalt: { 50: '#EEF0FD', 100: '#DDE1FB', 200: '#BAC2F7', 300: '#8E9BF0', 400: '#6271E6', 500: '#3346D3', 600: '#2837B4', 700: '#212D90', 800: '#1D2773', 900: '#1A235E' },
        marker: { DEFAULT: '#FFD84D', soft: '#FFF1B8', deep: '#E8B800' },
        mint: { DEFAULT: '#0F9D7A', soft: '#D9F4EC' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,26,51,.05), 0 4px 16px -6px rgba(18,26,51,.10)',
        lift: '0 2px 4px rgba(18,26,51,.06), 0 18px 40px -12px rgba(18,26,51,.22)',
        page: '0 1px 3px rgba(18,26,51,.10), 0 24px 60px -20px rgba(18,26,51,.35)',
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        swipe: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        rise: 'rise .7s cubic-bezier(.2,.7,.2,1) both',
        swipe: 'swipe .6s cubic-bezier(.6,0,.2,1) both',
      },
    },
  },
  plugins: [],
};
