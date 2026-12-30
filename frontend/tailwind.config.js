/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: '#131210',
        panel: '#1c1a17',
        raised: '#27241f',
        field: '#0f0e0c',
        rule: '#37332c',
        edge: '#857c6f',
        ink: '#f5f1ea',
        soft: '#b5aca0',
        'on-accent': '#1d0f04',
        brand: {
          50: '#24180f',
          100: '#342217',
          400: '#ffab6e',
          500: '#ff9142',
          600: '#ff9142',
          900: '#1d0f04',
        },
        risk: {
          high: '#ef4444',
          medium: '#f59e0b',
          low: '#22c55e',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}