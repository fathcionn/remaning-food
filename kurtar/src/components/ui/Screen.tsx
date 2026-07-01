import { View, ViewProps } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils/cn';

export interface ScreenProps extends ViewProps {
  edges?: Edge[];
  padded?: boolean;
  className?: string;
}

// Standard screen wrapper: safe-area aware, warm cream background.
export function Screen({
  edges = ['top', 'left', 'right'],
  padded = true,
  className,
  children,
  ...rest
}: ScreenProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-cream">
      <View className={cn('flex-1', padded && 'px-4', className)} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}
