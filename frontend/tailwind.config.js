/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#FFF6EE', 2: '#FFEBDC' },
        plum: { DEFAULT: '#4A2C4F', 600: '#6A4470' },
        peach: '#FBD0B8',
        coral: '#EE8F68',
        butter: '#F6C94C',
        sage: '#CBD9C6',
        lavender: '#C9B8E6',
      },
      fontFamily: {
        display: ['"Bree Serif"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        body: ['Manrope', '"Noto Sans Devanagari"', '"Segoe UI"', 'sans-serif'],
        accent: ['Lora', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
      },
      boxShadow: {
        pop: '5px 5px 0 0 rgba(74,44,79,0.14)',
        'pop-lg': '8px 8px 0 0 #4A2C4F',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        wiggle: { '0%,100%': { transform: 'rotate(-6deg)' }, '50%': { transform: 'rotate(6deg)' } },
        pop: { '0%': { transform: 'scale(.9)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
      animation: { float: 'float 3.2s ease-in-out infinite', wiggle: 'wiggle 2.4s ease-in-out infinite', pop: 'pop .35s ease-out both' },
    },
  },
  plugins: [],
};
