/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#FFFFFF',
        subtle: '#FAFAFA',
        brand: { DEFAULT: '#F4C430', hover: '#E5B522', soft: '#FFF7D6', deep: '#946C00' },
        ink: '#252525',
        muted: '#777777',
        line: '#EAEAEA',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        brand: '0 8px 20px -6px rgba(244, 196, 48, 0.55)',
        card: '0 8px 30px -8px rgba(37, 37, 37, 0.08), 0 1px 3px rgba(37, 37, 37, 0.04)',
        soft: '0 2px 10px -2px rgba(37, 37, 37, 0.05)',
      },
    },
  },
  plugins: [],
};
