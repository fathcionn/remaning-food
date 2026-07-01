import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Badge, Card, PressableScale, Text } from '@/components/ui';
import { OfferWithDistance } from '@/hooks/useOffers';
import { cn } from '@/lib/utils/cn';
import { discountPercent, formatCurrency, formatDistance } from '@/lib/utils/format';

import { CountdownPill } from './CountdownPill';
import { OfferImage } from './OfferImage';

export function OfferCard({
  offer,
  onPress,
}: {
  offer: OfferWithDistance;
  onPress: () => void;
}) {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === 'tr' ? 'tr-TR' : 'en-US';
  const off = discountPercent(offer.originalPrice, offer.discountedPrice);
  const low = offer.quantityRemaining <= 2;

  return (
    <PressableScale onPress={onPress} haptic="light" scaleTo={0.97}>
      <Card className="overflow-hidden rounded-3xl p-0">
        <View>
          <OfferImage url={offer.imageUrl} category={offer.category} type={offer.type} height={160} />
          <View className="absolute left-2.5 top-2.5 flex-row gap-1.5">
            {offer.type === 'surprise_bag' ? (
              <Badge label={`🎁 ${t('home.surpriseBag')}`} tone="brand" />
            ) : null}
            {off > 0 ? <Badge label={`-${off}%`} tone="eco" /> : null}
          </View>
          <View className="absolute right-2.5 top-2.5">
            <CountdownPill targetMs={offer.pickupWindow.end} />
          </View>
        </View>

        <View className="gap-1 p-3.5">
          <View className="flex-row items-center justify-between gap-2">
            <Text weight="bold" className="flex-1 text-base" numberOfLines={1}>
              {offer.title}
            </Text>
            <Badge
              label={t('home.leftOf', {
                remaining: offer.quantityRemaining,
                total: offer.quantityTotal,
              })}
              tone={low ? 'urgent' : 'neutral'}
            />
          </View>

          <Text color="muted" className="text-sm" numberOfLines={1}>
            {offer.restaurantName}
          </Text>

          <View className="mt-1.5 flex-row items-center justify-between">
            <View className="flex-row items-end gap-2">
              <Text weight="extrabold" className="text-xl text-brand-600">
                {formatCurrency(offer.discountedPrice, ccy)}
              </Text>
              <Text color="muted" className={cn('mb-0.5 text-sm line-through')}>
                {formatCurrency(offer.originalPrice, ccy)}
              </Text>
            </View>
            {Number.isFinite(offer.distanceKm) ? (
              <Text color="muted" className="text-xs">
                📍 {formatDistance(offer.distanceKm)}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>
    </PressableScale>
  );
}
