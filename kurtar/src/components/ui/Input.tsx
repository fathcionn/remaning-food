import { forwardRef, useState } from 'react';
import { TextInput, TextInputProps, View } from 'react-native';

import { useThemeColors } from '@/hooks/useThemeColors';
import { cn } from '@/lib/utils/cn';

import { Text } from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

// Controlled text input that plugs straight into react-hook-form's Controller.
// Filled surface, thicker border that turns brand + glows on focus, theme-aware
// placeholder + font.
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, containerClassName, className, onFocus, onBlur, multiline, style, ...rest },
  ref,
) {
  const colors = useThemeColors();
  const [focused, setFocused] = useState(false);
  const borderClass = error
    ? 'border-urgent-500'
    : focused
      ? 'border-brand-500'
      : 'border-line';

  return (
    <View className={cn('w-full gap-1.5', containerClassName)}>
      {label ? (
        <Text variant="label" color="muted">
          {label}
        </Text>
      ) : null}
      <TextInput
        ref={ref}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor={colors.inkSubtle}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          { fontFamily: 'PlusJakartaSans_500Medium' },
          focused && !error
            ? {
                shadowColor: '#F26100',
                shadowOpacity: 0.18,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
              }
            : null,
          style,
        ]}
        className={cn(
          'rounded-2xl border-2 bg-surface px-4 text-base text-ink',
          multiline ? 'min-h-[96px] py-3' : 'h-14',
          borderClass,
          className,
        )}
        {...rest}
      />
      {error ? <Text className="text-xs text-urgent-600">{error}</Text> : null}
    </View>
  );
});
