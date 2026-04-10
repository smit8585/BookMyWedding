import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50:  '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
        },
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #881337 0%, #be123c 40%, #e11d48 70%, #f43f5e 100%)',
        'card-gradient': 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
      },
      boxShadow: {
        'card': '0 4px 24px -2px rgba(190, 18, 60, 0.08)',
        'card-hover': '0 8px 40px -4px rgba(190, 18, 60, 0.18)',
      },
    },
  },
  plugins: [],
}

export default config
