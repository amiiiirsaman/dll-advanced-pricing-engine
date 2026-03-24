/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // DLL Brand Colors (from brandfetch.com/bancodll.com.br)
        'dll-primary':       '#0099FF',  // Azure Radiance - main brand blue
        'dll-primary-dark':  '#0077CC',  // Darker shade for hover states
        'dll-primary-light': '#33ADFF',  // Lighter shade for backgrounds
        'dll-white':         '#FFFFFF',  // Pure white
        'dll-black':         '#000000',  // Pure black
        'dll-light':         '#F0F8FF',  // Alice blue for light backgrounds
        'dll-red':           '#DC2626',  // Action button red (red-600)
        // Legacy aliases mapped to DLL brand colors
        'dll-navy':          '#0077CC',  // Mapped to DLL primary dark
        'dll-orange':        '#0099FF',  // Mapped to DLL primary
      },
    },
  },
  plugins: [],
};
