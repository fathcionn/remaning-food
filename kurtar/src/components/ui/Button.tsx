import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { HapticKind } from '@/lib/haptics';
import { cn } from '@/lib/utils/cn';

import { PressableScale, PressableScaleProps } from './PressableScale';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableScaleProps, 'children'> {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  className?: string;
}

// Gradient fills for the prominent variants; solid/outline for the rest.
const gradients: Partial<Record<Variant, [string, string]>> = {
  primary: ['#FF9D5C', '#F26100'],
  secondary: ['#34D399', '#059669'],
  danger: ['#F87171', '#DC2626'],
};

const solid: Record<Variant, string> = {
  primary: '',
  secondary: '',
  danger: '',
  outline: 'border-2 border-brand-500 bg-transparent',
  ghost: 'bg-transparent',
};

const textColor: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'text-white',
  danger: 'text-white',
  outline: 'text-brand-600',
  ghost: 'text-brand-600',
};

const sizeContainer: Record<Size, string> = {
  sm: 'h-11 px-4 rounded-xl',
  md: 'h-[52px] px-5 rounded-2xl',
  lg: 'h-[58px] px-6 rounded-2xl',
};

const sizeText: Record<Size, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const shadowColor: Partial<Record<Variant, string>> = {
  primary: '#F26100',
  secondary: '#059669',
  danger: '#DC2626',
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = true,
  leftIcon,
  disabled,
  haptic,
  className,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const gradient = gradients[variant];
  const onLight = variant === 'outline' || variant === 'ghost';
  const defaultHaptic: HapticKind | undefined = onLight ? undefined : 'light';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      haptic={haptic ?? defaultHaptic}
      scaleTo={0.97}
      style={[
        gradient && !isDisabled
          ? {
              shadowColor: shadowColor[variant],
              shadowOpacity: 0.3,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              elevation: 5,
            }
          : null,
        { opacity: isDisabled ? 0.5 : 1 },
        style,
      ]}
      className={cn(
        'flex-row items-center justify-center overflow-hidden',
        sizeContainer[size],
        solid[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      {loading ? (
        <ActivityIndicator color={onLight ? '#F26100' : '#fff'} />
      ) : (
        <View className="flex-row items-center gap-2">
          {leftIcon}
          <Text weight="bold" className={cn(sizeText[size], textColor[variant])}>
            {title}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}
