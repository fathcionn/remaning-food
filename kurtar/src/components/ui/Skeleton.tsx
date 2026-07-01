import { useEffect } from 'react';
import { ViewProps } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { cn } from '@/lib/utils/cn';

// A single shimmering placeholder block. Theme-aware (bg-ink/10 reads on both
// light and dark) with a gentle opacity pulse.
export function Skeleton({ className, style, ...rest }: ViewProps & { className?: string }) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.9, { duration: 850, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[animatedStyle, style]}
      className={cn('rounded-xl bg-ink/10', className)}
      {...rest}
    />
  );
}
