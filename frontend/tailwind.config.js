/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral dark surface palette
        surface: {
          900: '#0f1117',
          800: '#161b27',
          700: '#1e2536',
          600: '#2a3347',
        },
        accent: {
          DEFAULT: '#3b82f6', // blue-500
          hover: '#2563eb',
        },
      },
    },
  },
  plugins: [],
};
