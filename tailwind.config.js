/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0f14',
        'bg-grad': '#0f1722',
        card: '#121820',
        muted: '#8aa0b2',
        text: '#e8f0f6',
        accent: '#4da3ff',
        good: '#22c55e',
        bad: '#ef4444',
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,.35)'
      }
    },
  },
  plugins: [],
}
