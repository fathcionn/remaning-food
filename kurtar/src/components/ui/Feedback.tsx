import { ActivityIndicator, View } from 'react-native';

import { palette } from '@/theme/colors';

import { Button } from './Button';
import { Text } from './Text';

export function Loading({ label }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-6">
      <ActivityIndicator size="large" color={palette.brand[500]} />
      {label ? (
        <Text color="muted" className="text-center">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  emoji = '🍽️',
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  emoji?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-2 p-8">
      <Text className="text-5xl">{emoji}</Text>
      <Text variant="subtitle" className="text-center">
        {title}
      </Text>
      {subtitle ? (
        <Text color="muted" className="text-center">
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          variant="outline"
          fullWidth={false}
          className="mt-2"
          onPress={onAction}
        />
      ) : null}
    </View>
  );
}
