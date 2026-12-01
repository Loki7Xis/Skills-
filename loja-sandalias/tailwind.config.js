/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF8F3',
        cream: '#F4EEE4',
        sand: '#E8DDCC',
        linen: '#D9CAB3',
        taupe: '#A89580',
        mocha: '#7A6250',
        espresso: '#3B2E26',
        ink: '#2A211B',
        gold: { DEFAULT: '#B8955A', soft: '#D8C29A', deep: '#9A7843' },
        blush: '#E9D3CB',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Jost', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { luxe: '0.22em' },
      boxShadow: {
        soft: '0 10px 40px -18px rgba(59,46,38,0.25)',
        lift: '0 24px 60px -28px rgba(59,46,38,0.35)',
      },
    },
  },
  plugins: [],
}
