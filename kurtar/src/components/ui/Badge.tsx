import { View } from 'react-native';

import { cn } from '@/lib/utils/cn';

import { Text } from './Text';

type Tone = 'brand' | 'eco' | 'urgent' | 'gold' | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: Tone;
  className?: string;
}

// Alpha tints of the accent (not the light -100 shades) so the pill reads on
// both light and dark surfaces; text gets a dark/light pair per theme.
const toneContainer: Record<Tone, string> = {
  brand: 'bg-brand-500/15',
  eco: 'bg-eco-500/15',
  urgent: 'bg-urgent-500/15',
  gold: 'bg-gold-500/20',
  neutral: 'bg-ink/10',
};

const toneText: Record<Tone, string> = {
  brand: 'text-brand-700 dark:text-brand-300',
  eco: 'text-eco-700 dark:text-eco-300',
  urgent: 'text-urgent-700 dark:text-urgent-300',
  gold: 'text-gold-600 dark:text-gold-400',
  neutral: 'text-ink-muted',
};

// Small pill — used for "X left", status, surprise-bag, etc.
export function Badge({ label, tone = 'neutral', className }: BadgeProps) {
  return (
    <View className={cn('self-start rounded-full px-2.5 py-1', toneContainer[tone], className)}>
      <Text weight="bold" className={cn('text-xs', toneText[tone])}>
        {label}
      </Text>
    </View>
  );
}
