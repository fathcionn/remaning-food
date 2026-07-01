import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/providers/AuthProvider';

export function NotificationBell({ onPress }: { onPress: () => void }) {
  const { firebaseUser } = useAuth();
  const { unreadCount } = useNotifications(firebaseUser?.uid);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="h-10 w-10 items-center justify-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <Text className="text-2xl">🔔</Text>
      {unreadCount > 0 ? (
        <View className="absolute right-0.5 top-0.5 h-4 min-w-[16px] items-center justify-center rounded-full bg-urgent-500 px-1">
          <Text weight="bold" className="text-[10px] text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
