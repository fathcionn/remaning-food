import { View, ViewProps } from 'react-native';

import { cn } from '@/lib/utils/cn';

export interface CardProps extends ViewProps {
  className?: string;
}

// Rounded surface card. Soft shadow on light; the hairline border carries the
// definition in dark mode (where shadows are invisible). bg-surface/border-line
// are theme-variable-backed, so this flips automatically.
export function Card({ className, style, ...rest }: CardProps) {
  return (
    <View
      className={cn('rounded-2xl border border-line bg-surface p-4', className)}
      style={[
        {
          shadowColor: '#1A140C',
          shadowOpacity: 0.05,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}
      {...rest}
    />
  );
}
