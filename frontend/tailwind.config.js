/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        hunt: {
          black: '#050507',
          ink: '#0d0d12',
          iron: '#a7abb4',
          silver: '#d9dde6',
          gold: '#d6a84f',
          ember: '#9d1f23',
          blood: '#4e0b12'
        }
      },
      boxShadow: {
        glow: '0 0 32px rgba(214,168,79,0.25)',
        redglow: '0 0 32px rgba(157,31,35,0.3)'
      }
    }
  },
  plugins: []
};
