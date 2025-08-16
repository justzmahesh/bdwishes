/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      backgroundImage: {
        'party-gradient': 'linear-gradient(120deg,#0f172a,#1e293b)'
      },
      boxShadow: {
        glow: '0 0 24px rgba(255,255,255,0.25)'
      }
    },
  },
  plugins: [],
}
