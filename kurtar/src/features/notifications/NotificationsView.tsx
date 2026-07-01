import { formatDistanceToNow } from 'date-fns';
import { enUS, tr } from 'date-fns/locale';
import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, View } from 'react-native';

import { EmptyState, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { useNotifications } from '@/hooks/useNotifications';
import { markNotificationRead } from '@/lib/firebase/notifications';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/AuthProvider';
import { AppNotification } from '@/types/models';

const ICON: Record<AppNotification['type'], string> = {
  new_offer: '🍽️',
  new_order: '🛍️',
  pickup_reminder: '⏰',
  order_status: '📦',
  system: '🔔',
};

export function NotificationsView({ onOpen }: { onOpen?: (n: AppNotification) => void }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { notifications, loading } = useNotifications(firebaseUser?.uid);

  const handle = (n: AppNotification) => {
    if (!n.read) markNotificationRead(n.id);
    if (onOpen) {
      onOpen(n);
      return;
    }
    if (n.data?.offerId) router.push(`/(customer)/deal/${n.data.offerId}` as Href);
    else if (n.data?.orderId) router.push(`/(customer)/order/${n.data.orderId}` as Href);
  };

  return (
    <Screen padded={false}>
      <View className="flex-row items-center gap-2 px-3 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Text className="text-lg">‹</Text>
        </Pressable>
        <Text variant="title">{t('notifications.title')}</Text>
      </View>

      {loading ? (
        <Loading />
      ) : notifications.length === 0 ? (
        <EmptyState emoji="🔔" title={t('notifications.empty')} subtitle={t('notifications.emptyHint')} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(n) => n.id}
          contentContainerClassName="gap-2 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handle(item)}
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
              className={cn(
                'flex-row gap-3 rounded-2xl border p-3',
                item.read ? 'border-line bg-surface' : 'border-brand-500/30 bg-brand-500/10',
              )}
            >
              <Text className="text-2xl">{ICON[item.type] ?? '🔔'}</Text>
              <View className="flex-1">
                <Text weight="bold" numberOfLines={1}>
                  {item.title}
                </Text>
                <Text color="muted" className="text-sm" numberOfLines={2}>
                  {item.body}
                </Text>
                <Text color="muted" className="mt-0.5 text-xs">
                  {formatDistanceToNow(new Date(item.createdAt), {
                    addSuffix: true,
                    locale: locale === 'tr' ? tr : enUS,
                  })}
                </Text>
              </View>
              {!item.read ? <View className="mt-1 h-2 w-2 rounded-full bg-brand-500" /> : null}
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}
