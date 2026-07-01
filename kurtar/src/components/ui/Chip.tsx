import { cn } from '@/lib/utils/cn';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  icon?: string; // emoji
  selected?: boolean;
  onPress?: () => void;
  className?: string;
}

// Selectable filter pill — springy press + selection haptic, brand fill when on.
export function Chip({ label, icon, selected = false, onPress, className }: ChipProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      haptic="selection"
      scaleTo={0.93}
      style={
        selected
          ? {
              shadowColor: '#F26100',
              shadowOpacity: 0.25,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
              elevation: 3,
            }
          : undefined
      }
      className={cn(
        'flex-row items-center gap-1.5 rounded-full border px-4 py-2.5',
        selected ? 'border-brand-500 bg-brand-500' : 'border-line bg-surface',
        className,
      )}
    >
      {icon ? <Text className="text-base">{icon}</Text> : null}
      <Text weight="semibold" className={cn('text-sm', selected ? 'text-white' : 'text-ink')}>
        {label}
      </Text>
    </PressableScale>
  );
}
