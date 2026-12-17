/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f5fa',
          100: '#dce7f3',
          600: '#1d4f82',
          700: '#163f69',
          800: '#102f50',
          900: '#0b2138',
        },
      },
    },
  },
  plugins: [],
};
