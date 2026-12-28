import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f6f5f1',
        surface: '#ffffff',
        line: '#e6e3da',
        ink: {
          DEFAULT: '#1c2521',
          muted: '#5f6d67',
          subtle: '#87948e',
        },
        primary: {
          50: '#eef6f1',
          100: '#d8ebe1',
          200: '#b2d7c4',
          300: '#82bba1',
          400: '#4f9b7d',
          500: '#2f7f61',
          600: '#1f6850',
          700: '#1a5440',
          800: '#174435',
          900: '#14382c',
          DEFAULT: '#1f6850',
        },
        success: {
          DEFAULT: '#1f8a5b',
          soft: '#e8f4ee',
        },
        warning: {
          DEFAULT: '#b87410',
          soft: '#fbf3e2',
        },
        critical: {
          DEFAULT: '#c2453f',
          soft: '#fbecea',
        },
        info: {
          DEFAULT: '#3b6f8f',
          soft: '#eaf1f5',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '0.875rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 37, 33, 0.04), 0 1px 3px rgba(28, 37, 33, 0.05)',
        popover: '0 12px 32px -12px rgba(28, 37, 33, 0.28), 0 4px 12px rgba(28, 37, 33, 0.06)',
      },
      maxWidth: {
        content: '90rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
