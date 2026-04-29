/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ieee: {
          blue: {
            DEFAULT: '#00629B',
            50: '#E6F3FA',
            100: '#CDE7F4',
            200: '#9BCFEA',
            300: '#69B7DF',
            400: '#379FD4',
            500: '#0587C9',
            600: '#00629B',
            700: '#004B77',
            800: '#003454',
            900: '#001D30',
          },
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
}

