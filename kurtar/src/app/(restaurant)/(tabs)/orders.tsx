import { useMutation } from '@tanstack/react-query';
import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, View } from 'react-native';

import { Button, Card, EmptyState, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge';
import { OnboardingCTA } from '@/features/restaurant/OnboardingCTA';
import { useRestaurantForOwner, useRestaurantOrders } from '@/hooks/useRestaurant';
import { confirmPickup, markNoShow } from '@/lib/firebase/orders';
import { formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';
import { Order } from '@/types/models';

const ACTIVE = new Set<Order['status']>(['reserved', 'paid']);

function OrderRow({ order, ccy }: { order: Order; ccy: string }) {
  const { t } = useTranslation();
  const fail = () => Alert.alert(t('common.appName'), t('errors.generic'));
  const confirm = useMutation({ mutationFn: () => confirmPickup(order.id), onError: fail });
  const noShow = useMutation({ mutationFn: () => markNoShow(order.id), onError: fail });
  const active = ACTIVE.has(order.status);

  return (
    <Card className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text weight="bold" className="flex-1" numberOfLines={1}>
          {order.offerTitle}
        </Text>
        <OrderStatusBadge status={order.status} />
      </View>
      <View className="flex-row items-center justify-between">
        <Text color="muted" className="text-sm">
          {t('deal.quantity')}: {order.quantity} · {formatCurrency(order.totalPrice, ccy)}
        </Text>
        <Text weight="bold" className="tracking-widest text-brand-600">
          {order.pickupCode}
        </Text>
      </View>
      {active ? (
        <View className="flex-row gap-2">
          <Button
            title={t('restaurant.confirmPickup')}
            size="sm"
            fullWidth={false}
            className="flex-1"
            loading={confirm.isPending}
            onPress={() => confirm.mutate()}
          />
          <Button
            title={t('restaurant.noShow')}
            size="sm"
            variant="outline"
            fullWidth={false}
            className="flex-1"
            loading={noShow.isPending}
            onPress={() => noShow.mutate()}
          />
        </View>
      ) : null}
    </Card>
  );
}

export default function RestaurantOrders() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === ('tr' as Locale) ? 'tr-TR' : 'en-US';
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { restaurant, loading: restLoading } = useRestaurantForOwner(firebaseUser?.uid);
  const { orders, loading } = useRestaurantOrders(restaurant?.id);

  if (restLoading) return <Loading />;
  if (!restaurant) return <OnboardingCTA />;

  // Pending pickups first, then the rest (already date-sorted by the query).
  const sorted = [...orders].sort(
    (a, b) => (ACTIVE.has(b.status) ? 1 : 0) - (ACTIVE.has(a.status) ? 1 : 0),
  );

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-4 pt-2">
        <Text variant="title">{t('restaurant.incomingOrders')}</Text>
        <Button
          title={`📷 ${t('restaurant.scanCode')}`}
          variant="secondary"
          size="sm"
          fullWidth={false}
          onPress={() => router.push('/(restaurant)/scan' as Href)}
        />
      </View>

      {loading ? (
        <Loading />
      ) : sorted.length === 0 ? (
        <EmptyState emoji="📥" title={t('restaurant.noIncomingOrders')} />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <OrderRow order={item} ccy={ccy} />}
        />
      )}
    </Screen>
  );
}
