import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils/cn';
import { formatCountdown } from '@/lib/utils/datetime';

const URGENT_MS = 30 * 60 * 1000; // under 30 min → red

// Frosted pill so it stays legible over photos and on both themes.
export function CountdownPill({ targetMs, className }: { targetMs: number; className?: string }) {
  const { i18n } = useTranslation();
  const c = useCountdown(targetMs);
  const urgent = c.total < URGENT_MS;

  return (
    <View
      className={cn(
        'flex-row items-center gap-1 rounded-full px-2.5 py-1',
        urgent ? 'bg-urgent-500' : 'bg-black/60',
        className,
      )}
    >
      <Text className="text-xs">⏰</Text>
      <Text weight="bold" className="text-xs text-white">
        {formatCountdown(c, i18n.language as Locale)}
      </Text>
    </View>
  );
}
