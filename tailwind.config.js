/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  prefix: '',
  theme: {
    extend: {
      colors: {
        'cyber-green': {
          50: '#e0f5f3',
          100: '#b3e6e0',
          200: '#80d6cc',
          300: '#4dc6b8',
          400: '#26b9a9',
          500: '#009688',
          600: '#008a7e',
          700: '#007d71',
          800: '#006f64',
          900: '#00574c',
        },
        'cyber-dark': {
          50: '#f5f7fa',
          100: '#e4e9f0',
          200: '#c6d1e0',
          300: '#9daec8',
          400: '#6d85aa',
          500: '#4a5f8f',
          600: '#3b4c75',
          700: '#2e3a5c',
          800: '#1f2937',
          900: '#0f172a',
        },
      },
      backgroundImage: {
        'gradient-cyber': 'linear-gradient(135deg, #009688 0%, #00796b 100%)',
        'gradient-dark': 'linear-gradient(135deg, #1f2937 0%, #0f172a 100%)',
        'gradient-light': 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
      },
      boxShadow: {
        'cyber': '0 4px 14px 0 rgba(0, 150, 136, 0.25)',
        'cyber-lg': '0 10px 30px 0 rgba(0, 150, 136, 0.3)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  important: false,
  plugins: [],
}

