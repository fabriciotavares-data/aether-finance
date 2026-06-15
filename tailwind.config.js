/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-black': '#05070f',
        'cyber-void': '#0b0f19',
        'cyber-gray': 'rgba(22, 31, 48, 0.7)',
        'cyber-teal': '#00F2FE',
        'cyber-violet': '#7F00FF',
        'cyber-crimson': '#FF2A54',
        'pure-snow': '#F8FAFC',
        'muted-silver': '#94A3B8',
        'border-steel': '#24354F',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'teal-glow': '0 0 20px rgba(0, 242, 254, 0.35)',
        'violet-glow': '0 0 20px rgba(127, 0, 255, 0.35)',
        'crimson-glow': '0 0 20px rgba(255, 42, 84, 0.35)',
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
