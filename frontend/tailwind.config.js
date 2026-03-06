/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        mist: '#f8fafc',
        panel: '#ffffff',
        brand: '#4f46e5',
        brandDark: '#3730a3',
        accent: '#0f766e',
        success: '#16a34a',
        warning: '#f59e0b',
      },
      boxShadow: {
        soft: '0 18px 50px rgba(15, 23, 42, 0.08)',
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at top left, rgba(79, 70, 229, 0.18), transparent 36%), radial-gradient(circle at top right, rgba(15, 118, 110, 0.18), transparent 28%)',
      },
      fontFamily: {
        sans: ['Segoe UI', 'Trebuchet MS', 'sans-serif'],
        display: ['Trebuchet MS', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

