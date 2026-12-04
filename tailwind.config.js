export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          light: 'var(--primary-light)',
        },
        accent: 'var(--accent)',
        canvas: 'var(--background)',
        surface: 'var(--surface)',
        sidebar: 'var(--sidebar)',
        line: 'var(--border)',
        disabled: 'var(--disabled)',
        ink: { DEFAULT: 'var(--text-primary)', soft: 'var(--text-secondary)' },
        success: { DEFAULT: 'var(--success)', text: 'var(--success-text)', bg: 'var(--success-bg)' },
        warning: { DEFAULT: 'var(--warning)', text: 'var(--warning-text)', bg: 'var(--warning-bg)' },
        error: { DEFAULT: 'var(--error)', text: 'var(--error-text)', bg: 'var(--error-bg)' },
        info: { DEFAULT: 'var(--info)', text: 'var(--info-text)', bg: 'var(--info-bg)' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '12px' },
    },
  },
  plugins: [],
};