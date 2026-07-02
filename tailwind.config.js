/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'qp-primary': '#2B1B3D',
        'qp-emphasis': '#FF2A7A',
        'qp-contrast': '#CCFF00',
        'qp-text': '#F5F5F5',
      },
      boxShadow: {
        'neo': '4px 4px 0px 0px #000000',
        'neo-sm': '2px 2px 0px 0px #000000',
        'neo-lg': '6px 6px 0px 0px #000000',
        'neo-xl': '8px 8px 0px 0px #000000',
      },
      fontFamily: {
        'neo': ['monospace'],
      },
    },
  },
  plugins: [],
};
