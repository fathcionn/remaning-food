// JS mirror of the Tailwind palette in tailwind.config.js.
// Use these where className isn't available: map markers, StatusBar, SVG, charts.
// Keep in sync with tailwind.config.js.

export const palette = {
  brand: {
    50: '#FFF4EC',
    100: '#FFE4D1',
    200: '#FFC7A3',
    300: '#FFA76E',
    400: '#FF8C42',
    500: '#FF7A1A',
    600: '#F26100',
    700: '#C24E00',
    800: '#933C02',
    900: '#5C2600',
  },
  eco: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    300: '#6EE7B7',
    500: '#10B981',
    600: '#059669',
    700: '#047857',
  },
  urgent: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
  },
  gold: { 400: '#FBBF24', 500: '#F59E0B', 600: '#D97706' },
  cream: '#FFFBF7',
  surface: '#FFFFFF',
  ink: '#1A1A1A',
  inkMuted: '#6B7280',
  inkSubtle: '#9CA3AF',
  line: '#ECE7E1',
  white: '#FFFFFF',
} as const;

// Theme-aware semantic colors for places where className isn't available
// (placeholderTextColor, StatusBar, root background, map markers, gradients).
// Keep in sync with the CSS variables in src/global.css.
export interface ThemeColors {
  bg: string;
  surface: string;
  elevated: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  line: string;
}

export const lightColors: ThemeColors = {
  bg: '#FFFBF7',
  surface: '#FFFFFF',
  elevated: '#FFFFFF',
  ink: '#1A1A1A',
  inkMuted: '#6B7280',
  inkSubtle: '#9CA3AF',
  line: '#ECE7E1',
};

export const darkColors: ThemeColors = {
  bg: '#12100E',
  surface: '#1E1B18',
  elevated: '#26221E',
  ink: '#F5F1EC',
  inkMuted: '#A8A29A',
  inkSubtle: '#78726A',
  line: '#332E28',
};

// Semantic aliases used across the app.
export const theme = {
  primary: palette.brand[500],
  primaryDark: palette.brand[600],
  background: palette.cream,
  surface: palette.surface,
  text: palette.ink,
  textMuted: palette.inkMuted,
  border: palette.line,
  success: palette.eco[600],
  danger: palette.urgent[500],
  warning: palette.gold[500],
} as const;
