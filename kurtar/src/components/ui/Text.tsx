import { Text as RNText, TextProps as RNTextProps } from 'react-native';

import { cn } from '@/lib/utils/cn';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'label';
type Color = 'default' | 'muted' | 'brand' | 'inverse' | 'danger' | 'success';
type Weight = 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: Color;
  weight?: Weight;
  className?: string;
}

// Size + tracking only — weight is applied via an explicit Plus Jakarta font
// family below (React Native can't synthesize weights from a single face).
const variantClasses: Record<Variant, string> = {
  display: 'text-3xl tracking-tight',
  title: 'text-2xl tracking-tight',
  subtitle: 'text-lg',
  body: 'text-base',
  caption: 'text-sm',
  label: 'text-xs uppercase tracking-wide',
};

const variantWeight: Record<Variant, number> = {
  display: 800,
  title: 700,
  subtitle: 600,
  body: 400,
  caption: 400,
  label: 600,
};

const weightValue: Record<Weight, number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
};

const fontByWeight: Record<number, string> = {
  400: 'PlusJakartaSans_400Regular',
  500: 'PlusJakartaSans_500Medium',
  600: 'PlusJakartaSans_600SemiBold',
  700: 'PlusJakartaSans_700Bold',
  800: 'PlusJakartaSans_800ExtraBold',
};

const colorClasses: Record<Color, string> = {
  default: 'text-ink',
  muted: 'text-ink-muted',
  brand: 'text-brand-600',
  inverse: 'text-white',
  danger: 'text-urgent-600',
  success: 'text-eco-600',
};

export function Text({
  variant = 'body',
  color = 'default',
  weight,
  className,
  style,
  ...rest
}: TextProps) {
  const w = weight ? weightValue[weight] : variantWeight[variant];
  const fontFamily = fontByWeight[w];

  return (
    <RNText
      style={[{ fontFamily }, style]}
      className={cn(variantClasses[variant], colorClasses[color], className)}
      {...rest}
    />
  );
}
