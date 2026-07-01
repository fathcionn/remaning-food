/** @type {import('tailwindcss').Config} */
// Kurtar design tokens — warm, appetizing, food-forward, premium.
// Surfaces/text/borders are CSS-variable-backed (see src/global.css) so they flip
// automatically in dark mode. Accent ramps (brand/eco/gold/urgent) are static and
// read well on both themes. Keep accent hexes in sync with src/theme/colors.ts.
const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary — warm "rescue" amber/orange
        brand: {
          50: '#FFF4EC',
          100: '#FFE4D1',
          200: '#FFC7A3',
          300: '#FFA76E',
          400: '#FF8C42',
          500: '#FF7A1A', // primary
          600: '#F26100',
          700: '#C24E00',
          800: '#933C02',
          900: '#5C2600',
        },
        // Eco / impact green
        eco: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        // Urgency — countdown / sold-out red
        urgent: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
        // Savings gold
        gold: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        // Semantic surfaces / neutrals — theme-variable-backed (flip in dark mode).
        cream: withVar('--bg'),
        surface: withVar('--surface'),
        elevated: withVar('--elevated'),
        ink: {
          DEFAULT: withVar('--ink'),
          muted: withVar('--ink-muted'),
          subtle: withVar('--ink-subtle'),
        },
        line: withVar('--line'),
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
      fontFamily: {
        sans: ['PlusJakartaSans_400Regular', 'System'],
        medium: ['PlusJakartaSans_500Medium', 'System'],
        semibold: ['PlusJakartaSans_600SemiBold', 'System'],
        bold: ['PlusJakartaSans_700Bold', 'System'],
        extrabold: ['PlusJakartaSans_800ExtraBold', 'System'],
      },
    },
  },
  plugins: [],
};
