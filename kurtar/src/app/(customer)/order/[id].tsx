import { useMutation } from '@tanstack/react-query';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Loading, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge';
import { useCountdown } from '@/hooks/useCountdown';
import { useOrder } from '@/hooks/useOrders';
import { cancelOrder } from '@/lib/firebase/orders';
import { formatCountdown, formatPickupWindow } from '@/lib/utils/datetime';
import { formatCurrency } from '@/lib/utils/format';

export default function OrderDetail() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === 'tr' ? 'tr-TR' : 'en-US';
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { order, loading } = useOrder(id);
  const cd = useCountdown(order?.pickupWindow.end ?? Date.now());

  const cancel = useMutation({
    mutationFn: () => cancelOrder(id),
  });

  if (loading) return <Loading />;
  if (!order) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream">
        <Text>{t('errors.notFound')}</Text>
      </SafeAreaView>
    );
  }

  const active = order.status === 'reserved' || order.status === 'paid';
  const pickedUp = order.status === 'picked_up';

  const confirmCancel = () =>
    Alert.alert(t('orders.cancelConfirmTitle'), t('orders.cancelConfirmBody'), [
      { text: t('common.no'), style: 'cancel' },
      { text: t('common.yes'), style: 'destructive', onPress: () => cancel.mutate() },
    ]);

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'bottom']}>
      <View className="flex-row items-center gap-2 px-3 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Text className="text-lg">‹</Text>
        </Pressable>
        <Text variant="subtitle">{order.offerTitle}</Text>
      </View>

      <ScrollView contentContainerClassName="gap-4 p-4" showsVerticalScrollIndicator={false}>
        <Card className="items-center gap-3">
          <OrderStatusBadge status={order.status} />

          {active ? (
            <>
              <Text color="muted" className="text-center">
                {t('orders.showCode')}
              </Text>
              <View className="rounded-2xl bg-white p-4">
                <QRCode value={order.pickupCode} size={180} />
              </View>
              <Text variant="label" color="muted">
                {t('orders.pickupCode')}
              </Text>
              <Text variant="display" className="tracking-[8px] text-brand-600">
                {order.pickupCode}
              </Text>
            </>
          ) : pickedUp ? (
            <View className="items-center gap-2 py-4">
              <Text className="text-6xl">✅</Text>
              <Text variant="subtitle">{t('orders.status.picked_up')}</Text>
            </View>
          ) : (
            <View className="items-center gap-2 py-4">
              <Text className="text-6xl">🚫</Text>
              <Text variant="subtitle">{t(`orders.status.${order.status}`)}</Text>
            </View>
          )}
        </Card>

        <Card className="gap-2">
          <Row label={t('deal.aboutRestaurant')} value={order.restaurantName} />
          <Row
            label={t('deal.pickupWindow')}
            value={formatPickupWindow(order.pickupWindow.start, order.pickupWindow.end)}
          />
          {active ? (
            <Row label="⏰" value={formatCountdown(cd, i18n.language as Locale)} />
          ) : null}
          <Row label={t('deal.quantity')} value={String(order.quantity)} />
          <Row label={t('orders.total')} value={formatCurrency(order.totalPrice, ccy)} />
          <Row
            label={t('deal.save')}
            value={formatCurrency(order.savings, ccy)}
            valueClassName="text-eco-700 dark:text-eco-300"
          />
          <Row
            label={t('payment.method')}
            value={
              order.paymentMethod === 'card'
                ? order.status === 'paid'
                  ? `💳 ${t('payment.paidByCard')}`
                  : `💳 ${t('payment.card')}`
                : `💵 ${t('payment.cash')}`
            }
          />
        </Card>

        {active ? (
          <Button
            title={t('orders.cancelOrder')}
            variant="outline"
            loading={cancel.isPending}
            onPress={confirmCancel}
          />
        ) : null}

        {pickedUp ? (
          <Button
            title={`⭐ ${t('review.rate')}`}
            variant="secondary"
            onPress={() => router.push(`/(customer)/review/${order.id}` as Href)}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <Text color="muted">{label}</Text>
      <Text weight="semibold" className={valueClassName}>
        {value}
      </Text>
    </View>
  );
}
