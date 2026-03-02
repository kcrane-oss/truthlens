import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0a0a0f',
          surface: '#12121a',
          elevated: '#1a1a26',
          border: '#1e1e2e',
        },
        primary: {
          DEFAULT: '#00d4aa',
          dim: '#00a882',
          glow: 'rgba(0, 212, 170, 0.15)',
        },
        accent: {
          DEFAULT: '#7c3aed',
          dim: '#6d28d9',
          glow: 'rgba(124, 58, 237, 0.15)',
        },
        warning: {
          DEFAULT: '#f59e0b',
          dim: '#d97706',
        },
        danger: {
          DEFAULT: '#ef4444',
          dim: '#dc2626',
          glow: 'rgba(239, 68, 68, 0.15)',
        },
        text: {
          primary: '#f0f0f5',
          secondary: '#8888aa',
          muted: '#44445a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(0, 212, 170, 0.3)',
        'glow-accent': '0 0 20px rgba(124, 58, 237, 0.3)',
        'glow-danger': '0 0 20px rgba(239, 68, 68, 0.3)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 212, 170, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 212, 170, 0.6)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
