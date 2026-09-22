/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0A0D12',
          surface: '#111620',
          elevated: '#161D2B',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        accent: {
          DEFAULT: '#0D9488', // Clinical teal / bio-emerald
          light: '#14B8A6',
          hover: '#0F766E',
          muted: 'rgba(13, 148, 136, 0.15)',
        },
        danger: {
          DEFAULT: '#E5566B', // Class 0 Major / Adverse interaction
          muted: 'rgba(229, 86, 107, 0.15)',
        },
        safe: {
          DEFAULT: '#10B981', // Class 1 Neutral / No adverse interaction
          muted: 'rgba(16, 185, 129, 0.15)',
        },
        minor: {
          DEFAULT: '#F59E0B', // Class 2 Minor / Moderate interaction
          muted: 'rgba(245, 158, 11, 0.15)',
        },
        stone: {
          DEFAULT: '#7A8494',
          light: '#A0ABC0',
          dark: '#4A5568',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        editorial: '0.22em',
      },
    },
  },
  plugins: [],
};
