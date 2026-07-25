/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral surface — a cool stone, not the default warm-cream AI look.
        chalk: {
          50: '#F9F9F7',
          100: '#F1F2ED',
          200: '#E4E5DE',
          300: '#CBCDC1',
        },
        ink: {
          900: '#12151C',
          800: '#171B26',
          700: '#242938',
          500: '#4B5163',
        },
        // Primary accent — deep forest teal, stands in for growth & progress.
        forest: {
          400: '#2BA37B',
          500: '#1F6F5C',
          600: '#155B49',
          700: '#0F4A3B',
        },
        // Secondary accent — muted marigold, used sparingly for achievement
        // moments (certificates, streaks, ratings).
        marigold: {
          300: '#F2B94B',
          400: '#E2A63B',
          500: '#C98C24',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        body: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
