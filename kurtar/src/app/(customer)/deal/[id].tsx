import { useMutation } from '@tanstack/react-query';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Button, Chip, Loading, Text } from '@/components/ui';
import { CURRENCY, Locale } from '@/constants/config';
import { CountdownPill } from '@/features/offers/CountdownPill';
import { OfferImage } from '@/features/offers/OfferImage';
import { PaymentSheet } from '@/features/payments/PaymentSheet';
import { FollowButton } from '@/features/restaurant/FollowButton';
import { useOffer } from '@/hooks/useOffers';
import { useRestaurant } from '@/hooks/useRestaurant';
import { haptics } from '@/lib/haptics';
import { effectiveStatus } from '@/lib/firebase/helpers';
import { ReserveError, cancelOrder, markOrderPaid, reserveOffer } from '@/lib/firebase/orders';
import { CardDetails, getPaymentProvider } from '@/lib/payments';
import { formatPickupWindow } from '@/lib/utils/datetime';
import { discountPercent, formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';
import { PaymentMethod } from '@/types/models';

const MAX_PER_ORDER = 10;

export default function DealDetail() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === 'tr' ? 'tr-TR' : 'en-US';
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { firebaseUser } = useAuth();
  const { offer, loading } = useOffer(id);
  const { restaurant } = useRestaurant(offer?.restaurantId);
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [sheetOpen, setSheetOpen] = useState(false);

  const reserve = useMutation({
    mutationFn: async (vars: { method: PaymentMethod; quantity: number; card?: CardDetails }) => {
      const order = await reserveOffer({
        offerId: id,
        customerUid: firebaseUser!.uid,
        quantity: vars.quantity,
        paymentMethod: vars.method,
      });
      // Payment goes through the PaymentProvider interface: cash is collected on
      // pickup (no-op now); card settles online (simulated in demo). A real
      // iyzico/PayTR gateway plugs in behind getPaymentProvider('card').
      const result = await getPaymentProvider(vars.method).pay({
        orderId: order.id,
        amount: order.totalPrice,
        currency: CURRENCY,
        method: vars.method,
        card: vars.card,
      });
      if (result.status === 'failed') {
        // Release the reservation so inventory isn't stuck on a failed charge.
        await cancelOrder(order.id).catch(() => undefined);
        throw new Error('payment-failed');
      }
      if (result.status === 'paid') await markOrderPaid(order.id, result.reference);
      return order;
    },
    onSuccess: (order) => {
      setSheetOpen(false);
      haptics.success();
      router.replace(`/(customer)/order/${order.id}` as Href);
    },
    onError: (e) => {
      haptics.warning();
      if ((e as Error).message === 'payment-failed') {
        Alert.alert(t('common.appName'), t('payment.failed'));
        return;
      }
      const key =
        e instanceof ReserveError && e.reason === 'sold-out' ? 'errors.soldOut' : 'deal.reserveError';
      Alert.alert(t('common.appName'), t(key));
    },
  });

  const confirmReserve = () => {
    if (method === 'card') {
      setSheetOpen(true);
      return;
    }
    reserve.mutate({ method: 'cash', quantity: clampedQty });
  };

  if (loading) return <Loading />;
  if (!offer) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream">
        <Text>{t('errors.notFound')}</Text>
      </SafeAreaView>
    );
  }

  const status = effectiveStatus(offer);
  const available = status === 'active';
  const off = discountPercent(offer.originalPrice, offer.discountedPrice);
  const maxQty = Math.min(offer.quantityRemaining, MAX_PER_ORDER);
  const clampedQty = Math.min(qty, Math.max(1, maxQty));
  const total = offer.discountedPrice * clampedQty;

  return (
    <View className="flex-1 bg-cream">
      <ScrollView contentContainerClassName="pb-4" showsVerticalScrollIndicator={false}>
        <View>
          <OfferImage url={offer.imageUrl} category={offer.category} type={offer.type} height={240} />
          <SafeAreaView edges={['top']} className="absolute left-0 right-0">
            <Pressable
              onPress={() => router.back()}
              className="m-3 h-10 w-10 items-center justify-center rounded-full bg-surface"
              style={{ elevation: 3 }}
            >
              <Text className="text-lg">‹</Text>
            </Pressable>
          </SafeAreaView>
        </View>

        <View className="gap-3 p-4">
          <View className="flex-row flex-wrap items-center gap-2">
            {offer.type === 'surprise_bag' ? (
              <Badge label={`🎁 ${t('home.surpriseBag')}`} tone="brand" />
            ) : null}
            {off > 0 ? <Badge label={`-${off}%`} tone="eco" /> : null}
            {available ? (
              <CountdownPill targetMs={offer.pickupWindow.end} />
            ) : (
              <Badge
                label={status === 'soldout' ? t('home.soldOut') : t('home.expired')}
                tone="urgent"
              />
            )}
          </View>

          <Text variant="display">{offer.title}</Text>

          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <Text color="muted">{offer.restaurantName}</Text>
              {restaurant ? (
                <Text color="muted" className="text-sm">
                  📍 {restaurant.address}
                  {restaurant.totalRatings > 0 ? `  ·  ⭐ ${restaurant.rating.toFixed(1)}` : ''}
                </Text>
              ) : null}
            </View>
            {offer.restaurantId ? <FollowButton restaurantId={offer.restaurantId} /> : null}
          </View>

          {/* price */}
          <View className="flex-row items-end gap-3">
            <Text variant="title" className="text-brand-600">
              {formatCurrency(offer.discountedPrice, ccy)}
            </Text>
            <Text color="muted" className="mb-1 line-through">
              {formatCurrency(offer.originalPrice, ccy)}
            </Text>
          </View>

          {/* pickup + quantity left */}
          <View className="flex-row items-center justify-between rounded-2xl bg-surface p-3">
            <View>
              <Text variant="label" color="muted">
                {t('deal.pickupWindow')}
              </Text>
              <Text weight="semibold">
                {formatPickupWindow(offer.pickupWindow.start, offer.pickupWindow.end)}
              </Text>
            </View>
            <Badge
              label={t('home.leftOf', {
                remaining: offer.quantityRemaining,
                total: offer.quantityTotal,
              })}
              tone={offer.quantityRemaining <= 2 ? 'urgent' : 'neutral'}
            />
          </View>

          {offer.description ? <Text>{offer.description}</Text> : null}

          {/* allergens */}
          {offer.allergens.length > 0 ? (
            <View className="gap-1">
              <Text variant="label" color="muted">
                {t('deal.allergens')}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {offer.allergens.map((a) => (
                  <Badge key={a} label={t(`allergen.${a}`)} tone="gold" />
                ))}
              </View>
            </View>
          ) : null}

          <Text color="muted" className="text-xs">
            ⚠️ {t('deal.foodSafetyDisclaimer')}
          </Text>
        </View>
      </ScrollView>

      {/* bottom reserve bar */}
      <SafeAreaView edges={['bottom']} className="border-t border-line bg-surface">
        <View className="gap-3 p-4">
          {available ? (
            <View className="flex-row items-center justify-between">
              <Text variant="label" color="muted">
                {t('deal.selectQuantity')}
              </Text>
              <View className="flex-row items-center gap-4">
                <Stepper
                  value={clampedQty}
                  min={1}
                  max={maxQty}
                  onChange={setQty}
                />
              </View>
            </View>
          ) : null}

          {available ? (
            <View className="gap-2">
              <Text variant="label" color="muted">
                {t('payment.choose')}
              </Text>
              <View className="flex-row gap-2">
                <Chip
                  label={`💵 ${t('payment.cash')}`}
                  selected={method === 'cash'}
                  onPress={() => setMethod('cash')}
                />
                <Chip
                  label={`💳 ${t('payment.card')}`}
                  selected={method === 'card'}
                  onPress={() => setMethod('card')}
                />
              </View>
            </View>
          ) : null}

          <Button
            title={
              available
                ? `${method === 'card' ? t('payment.card') : t('deal.confirmReserve')} · ${formatCurrency(total, ccy)}`
                : status === 'soldout'
                  ? t('home.soldOut')
                  : t('home.expired')
            }
            disabled={!available || reserve.isPending}
            loading={reserve.isPending && !sheetOpen}
            onPress={confirmReserve}
          />
        </View>
      </SafeAreaView>

      <PaymentSheet
        visible={sheetOpen}
        amountLabel={formatCurrency(total, ccy)}
        processing={reserve.isPending}
        onCancel={() => {
          if (!reserve.isPending) setSheetOpen(false);
        }}
        onPay={(card) => reserve.mutate({ method: 'card', quantity: clampedQty, card })}
      />
    </View>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const btn = 'h-9 w-9 items-center justify-center rounded-full bg-brand-500/15';
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        className={btn}
        disabled={value <= min}
        style={({ pressed }) => ({ opacity: pressed || value <= min ? 0.5 : 1 })}
        onPress={() => onChange(Math.max(min, value - 1))}
      >
        <Text weight="bold" className="text-lg text-brand-700 dark:text-brand-300">
          –
        </Text>
      </Pressable>
      <Text weight="bold" className="w-6 text-center text-lg">
        {value}
      </Text>
      <Pressable
        className={btn}
        disabled={value >= max}
        style={({ pressed }) => ({ opacity: pressed || value >= max ? 0.5 : 1 })}
        onPress={() => onChange(Math.min(max, value + 1))}
      >
        <Text weight="bold" className="text-lg text-brand-700 dark:text-brand-300">
          +
        </Text>
      </Pressable>
    </View>
  );
}
