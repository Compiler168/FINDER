/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: '#090D16',
          elevated: '#0F1524',
        },
        surface: {
          1: '#111827',
          2: '#182135',
          3: '#212C44',
        },
        brand: {
          indigo: '#6366F1',
          indigoLight: '#818CF8',
          cyan: '#22D3EE',
          amber: '#F59E0B',
        },
      },
      boxShadow: {
        'card': '0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 32px -12px rgba(0, 0, 0, 0.55)',
        'glow-indigo': '0 0 28px -6px rgba(99, 102, 241, 0.45)',
        'glow-cyan': '0 0 24px -6px rgba(34, 211, 238, 0.35)',
      },
    },
  },
  plugins: [],
}
