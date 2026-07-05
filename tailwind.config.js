/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#EDEAE0',
        card: '#F8F6EF',
        ink: '#1C2621',
        'ink-soft': '#4B564F',
        teal: {
          DEFAULT: '#0F4C4C',
          light: '#1B6B6B',
          dark: '#0A3838',
        },
        marigold: {
          DEFAULT: '#E8A33D',
          dark: '#C7842A',
        },
        veg: '#2E7D46',
        nonveg: '#8C3B2E',
        line: '#D9D4C4',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
}
