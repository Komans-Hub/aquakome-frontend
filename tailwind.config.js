/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pond: {
          deep: '#10312C',   // primary dark background — still water at depth
          reed: '#2F5D4F',   // mid green — pond-edge vegetation
          surface: '#3E6F5E',
        },
        ochre: {
          DEFAULT: '#D9A441', // the "seal" accent — provenance stamp color
          dark: '#B7842E',
        },
        paper: '#F2EDE1',    // light background for the public trace page (ledger paper)
        ink: '#16201C',
        rust: '#B54A2C',     // alerts / locked-state indicator
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
