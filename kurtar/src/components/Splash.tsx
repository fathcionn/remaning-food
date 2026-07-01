import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/components/ui';

// Brand splash shown while auth status / i18n resolve.
export function Splash() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-brand-500">
      <Text className="text-6xl">🥖</Text>
      <Text variant="display" className="text-white">
        Kurtar
      </Text>
      <ActivityIndicator color="#fff" />
    </View>
  );
}
