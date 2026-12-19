/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d7e1f1',
          200: '#b3c6e4',
          300: '#81a0d1',
          400: '#4e75b7',
          500: '#31589c',
          600: '#244480',
          700: '#1c3566',
          800: '#14264b',
          900: '#0b1936',
          950: '#060f22',
        },
        teal: {
          50: '#effcfb',
          100: '#d5f6f3',
          200: '#aeeee8',
          300: '#76dfd7',
          400: '#38c5bd',
          500: '#14a8a0',
          600: '#0d8882',
          700: '#0d6d69',
          800: '#0f5754',
          900: '#114846',
          950: '#042a29',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 15px -3px rgba(11, 25, 54, 0.06), 0 4px 6px -4px rgba(11, 25, 54, 0.04)',
        card: '0 8px 30px -12px rgba(11, 25, 54, 0.12)',
        elevated: '0 20px 40px -15px rgba(11, 25, 54, 0.18)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out forwards',
        'slide-up': 'slide-up 0.45s ease-out forwards',
        'scale-in': 'scale-in 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
};
