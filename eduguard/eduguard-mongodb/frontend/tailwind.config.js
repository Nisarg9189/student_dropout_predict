module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          300: '#7dd8ab',
          400: '#48be86',
          500: '#25a36c',
          600: '#178457',
          900: '#104532',
        },
      },
    },
  },
  plugins: [],
};