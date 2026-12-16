/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0E1A',
        card: '#151B2E',
        primary: '#FF6A3D',
        accent: '#22D3EE',
        purple: '#A78BFA',
        t1: '#F1F5F9',
        t2: '#8A93A6',
        muscle: {
          chest: '#F87171',
          back: '#60A5FA',
          leg: '#34D399',
          shoulder: '#FF6A3D',
          core: '#A78BFA',
          cardio: '#22D3EE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
