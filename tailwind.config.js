/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: '#FCFAF7',
          100: '#F7F4EE',
          200: '#EFEAE0',
          300: '#E2DACB',
          400: '#C9BEA9',
        },
        editorial: {
          dark: '#141413',
          charcoal: '#21201D',
          muted: '#615F59',
          border: '#E7E2D8',
          accent: '#A64B2A', // Warm terracotta red / rust editorial ink
          amber: '#8B6A2B',
          sepia: '#F5EFE6',
        }
      },
      fontFamily: {
        serif: ['"Newsreader"', '"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        display: ['"Cinzel"', '"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      lineHeight: {
        'relaxed-reading': '1.85',
        'spacious': '2.0',
      },
      maxWidth: {
        'editorial-prose': '68ch',
      }
    },
  },
  plugins: [],
}
