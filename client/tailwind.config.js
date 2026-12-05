/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#102D27',
        emerald: {
          brand: '#26745B',
        },
        champagne: '#D9C6A0',
        ivory: '#F7F3E9',
        'deep-text': '#171A18',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        editorial: '0 20px 50px -15px rgba(16, 45, 39, 0.14)',
        'editorial-lg': '0 30px 70px -20px rgba(16, 45, 39, 0.24)',
        champagne: '0 10px 30px -10px rgba(217, 198, 160, 0.35)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
