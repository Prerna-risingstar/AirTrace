/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0B1120',
          800: '#0F172A',
          700: '#1E293B',
          600: '#334155',
          500: '#475569',
        },
        brand: {
          cyan: '#06B6D4',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
          indigo: '#6366F1',
          sky: '#38BDF8',
        }
      },
      animation: {
        'fly-cloud': 'flyCloud 20s linear infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'lightning': 'lightningFlash 4s ease-in-out infinite',
      },
      keyframes: {
        flyCloud: {
          '0%': { transform: 'translateX(-10%)' },
          '100%': { transform: 'translateX(110%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', filter: 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.4))' },
          '50%': { opacity: '0.9', filter: 'drop-shadow(0 0 25px rgba(56, 189, 248, 0.8))' },
        },
        lightningFlash: {
          '0%, 90%, 100%': { opacity: '0' },
          '92%': { opacity: '0.8' },
          '94%': { opacity: '0.2' },
          '96%': { opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
