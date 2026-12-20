export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        kubiq: {
          black: '#0B0B0C',
          surface: '#111113',
          elevated: '#17171A',
          hover: '#202024',
          border: '#242427',
          lightbg: '#F5F5F7',
          lightcard: '#FFFFFF',
          lightmuted: '#EFEFF1',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tight: '-0.025em',
        widest: '0.14em',
        superwide: '0.24em',
      },
      boxShadow: {
        'studio-card': '0 12px 40px -16px rgba(0, 0, 0, 0.75)',
        'pill-white': '0 4px 18px -6px rgba(255, 255, 255, 0.25)',
      },
    },
  },
  plugins: [],
};
