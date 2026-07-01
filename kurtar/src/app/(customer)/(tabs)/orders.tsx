import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, View } from 'react-native';

import { Card, Chip, EmptyState, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge';
import { useCountdown } from '@/hooks/useCountdown';
import { useMyOrders } from '@/hooks/useOrders';
import { formatCountdown } from '@/lib/utils/datetime';
import { formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';
import { Order } from '@/types/models';

const ACTIVE = new Set<Order['status']>(['reserved', 'paid']);

export default function CustomerOrders() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { orders, loading } = useMyOrders(firebaseUser?.uid);
  const [tab, setTab] = useState<'active' | 'history'>('active');

  const list = orders.filter((o) => (tab === 'active' ? ACTIVE.has(o.status) : !ACTIVE.has(o.status)));

  return (
    <Screen padded={false}>
      <View className="gap-3 px-4 pt-2">
        <Text variant="title">{t('tabs.orders')}</Text>
        <View className="flex-row gap-2">
          <Chip label={t('orders.active')} selected={tab === 'active'} onPress={() => setTab('active')} />
          <Chip label={t('orders.history')} selected={tab === 'history'} onPress={() => setTab('history')} />
        </View>
      </View>

      {loading ? (
        <Loading />
      ) : list.length === 0 ? (
        <EmptyState
          emoji="🧾"
          title={tab === 'active' ? t('orders.noActive') : t('orders.noHistory')}
        />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/(customer)/order/${item.id}` as Href)}
              style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
            >
              <Card className="gap-2">
                <View className="flex-row items-center justify-between gap-2">
                  <Text weight="bold" className="flex-1" numberOfLines={1}>
                    {item.offerTitle}
                  </Text>
                  <OrderStatusBadge status={item.status} />
                </View>
                <Text color="muted" className="text-sm" numberOfLines={1}>
                  {item.restaurantName}
                </Text>
                <View className="flex-row items-center justify-between">
                  <Text weight="bold" className="text-brand-600">
                    {formatCurrency(item.totalPrice, locale === 'tr' ? 'tr-TR' : 'en-US')}
                  </Text>
                  {ACTIVE.has(item.status) ? (
                    <OrderCountdown end={item.pickupWindow.end} locale={locale} />
                  ) : null}
                </View>
              </Card>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

// Live-ticking pickup countdown for an active order row.
function OrderCountdown({ end, locale }: { end: number; locale: Locale }) {
  const cd = useCountdown(end);
  return (
    <Text color="muted" className="text-xs">
      ⏰ {formatCountdown(cd, locale)}
    </Text>
  );
}
