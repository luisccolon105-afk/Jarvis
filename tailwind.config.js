/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'arc-cyan': '#00d4ff',
        'arc-blue': '#0066ff',
        'arc-white': '#e8f4ff',
        'arc-orange': '#ff6b35',
        'arc-dark': '#020810',
        'arc-panel': '#030f1a',
        'arc-glow': '#00aaff',
      },
      fontFamily: {
        'jarvis': ['Orbitron', 'monospace'],
        'mono': ['Share Tech Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'spin-reverse': 'spin-reverse 6s linear infinite',
        'ping-slow': 'ping 2s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-in forwards',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 4s linear infinite',
      },
      keyframes: {
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        fadeIn: {
          from: { opacity: 0, transform: 'translateY(10px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      boxShadow: {
        'arc': '0 0 40px rgba(0, 212, 255, 0.4), 0 0 80px rgba(0, 100, 255, 0.2)',
        'arc-lg': '0 0 60px rgba(0, 212, 255, 0.6), 0 0 120px rgba(0, 100, 255, 0.3)',
        'arc-pulse': '0 0 100px rgba(0, 212, 255, 0.8), 0 0 200px rgba(0, 100, 255, 0.4)',
        'glow-text': '0 0 10px rgba(0, 212, 255, 0.8)',
      },
    },
  },
  plugins: [],
}
