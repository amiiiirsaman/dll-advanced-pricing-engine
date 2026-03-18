/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'dll-navy':   '#002B5C',
        'dll-orange': '#E87722',
        'dll-light':  '#F4F6F9',
      },
    },
  },
  plugins: [],
};
