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
        'neo-glow': '0px 0px 12px rgba(204, 255, 0, 0.6), 4px 4px 0px 0px #000000',
        'neo-glow-pink': '0px 0px 12px rgba(255, 42, 122, 0.6), 4px 4px 0px 0px #000000',
        'neo-3d': '8px 8px 0px 0px #000000, 0px 4px 12px rgba(0,0,0,0.3)',
        'neo-inner': 'inset 2px 2px 0px 0px rgba(0,0,0,0.15)',
      },
      fontFamily: {
        'neo': ['monospace'],
      },
      perspective: {
        '500': '500px',
        '1000': '1000px',
        '1500': '1500px',
      },
      rotate: {
        'y-180': '180deg',
      },
      backfaceVisibility: {
        'hidden': 'hidden',
      },
      transformStyle: {
        '3d': 'preserve-3d',
      },
    },
  },
  plugins: [],
};
