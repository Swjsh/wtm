/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Brand tokens — design/2026-05-03_visual_identity_and_ui_stack.md
        primary: {
          DEFAULT: '#556B2F', // olive — primary CTAs, locked-group highlights
          soft: '#7A8F58',
          dark: '#3F5021',
        },
        surface: {
          base: '#FAF7F2', // warm cream — Designer to refine
          glass: 'rgba(255, 252, 246, 0.72)',
        },
        text: {
          primary: '#2A2520', // warm near-black
          secondary: '#7A6F62',
        },
        accent: {
          warm: '#C4663E', // terracotta — locked-group / AN highlights
        },
        error: {
          DEFAULT: '#B14A38', // warm red, not pure
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
