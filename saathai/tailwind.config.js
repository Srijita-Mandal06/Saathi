/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        saffron: {
          50:  '#FFF8F0',
          100: '#FFECD4',
          200: '#FFD49E',
          300: '#FFB347',
          400: '#F59500',
          500: '#D97800',
          600: '#B05C00',
          700: '#8A4400',
          800: '#6B3200',
          900: '#4A2200',
        },
        teal: {
          50:  '#E8FAF5',
          100: '#C2F0E0',
          200: '#7FE0C2',
          300: '#3DCCAA',
          400: '#1AB08C',
          500: '#0E8F70',
          600: '#077057',
          700: '#045240',
          800: '#02382C',
          900: '#012019',
        },
        cream: {
          50:  '#FDFBF7',
          100: '#FAF6EE',
          200: '#F3EBDA',
          300: '#EAD9BB',
          400: '#D9C094',
        },
        rust: {
          400: '#C0452A',
          500: '#9E3520',
          600: '#7D2818',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
