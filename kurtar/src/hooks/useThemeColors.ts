import { useColorScheme } from 'react-native';

import { darkColors, lightColors, palette, ThemeColors } from '@/theme/colors';

export interface AppColors extends ThemeColors {
  scheme: 'light' | 'dark';
  brand: typeof palette.brand;
  eco: typeof palette.eco;
  gold: typeof palette.gold;
  urgent: typeof palette.urgent;
}

// Scheme-aware colors for style props that can't use className
// (placeholderTextColor, StatusBar, root background, gradients, markers).
export function useThemeColors(): AppColors {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? darkColors : lightColors;
  return {
    ...base,
    scheme,
    brand: palette.brand,
    eco: palette.eco,
    gold: palette.gold,
    urgent: palette.urgent,
  };
}
