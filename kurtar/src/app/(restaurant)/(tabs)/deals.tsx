import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, Switch, View } from 'react-native';

import { Badge, Button, Card, EmptyState, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { OfferStatusBadge } from '@/features/offers/OfferStatusBadge';
import { OnboardingCTA } from '@/features/restaurant/OnboardingCTA';
import { useCharities } from '@/hooks/useCharities';
import {
  useRestaurantForOwner,
  useRestaurantOffers,
  useRestaurantTemplates,
} from '@/hooks/useRestaurant';
import { effectiveStatus } from '@/lib/firebase/helpers';
import { adjustQuantity, endOfferEarly } from '@/lib/firebase/offers';
import { deleteOfferTemplate, setTemplateActive } from '@/lib/firebase/offerTemplates';
import { palette } from '@/theme/colors';
import { formatPickupWindow } from '@/lib/utils/datetime';
import { formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';
import { Charity, Offer, OfferTemplate } from '@/types/models';

function QtyButton({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      className="h-8 w-8 items-center justify-center rounded-full bg-brand-500/15"
      style={({ pressed }) => ({ opacity: pressed || disabled ? 0.5 : 1 })}
    >
      <Text weight="bold" className="text-brand-700 dark:text-brand-300">
        {label}
      </Text>
    </Pressable>
  );
}

function OfferRow({ offer, ccy, charities }: { offer: Offer; ccy: string; charities: Charity[] }) {
  const { t } = useTranslation();
  const fail = () => Alert.alert(t('common.appName'), t('errors.generic'));
  const sold = offer.quantityTotal - offer.quantityRemaining;
  const status = effectiveStatus(offer);
  const isActive = status === 'active';
  const donatedName = offer.donatedTo
    ? charities.find((c) => c.id === offer.donatedTo)?.name
    : null;

  const endEarly = () =>
    Alert.alert(t('restaurant.endEarly'), offer.title, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('restaurant.endEarly'),
        style: 'destructive',
        onPress: () => endOfferEarly(offer.id).catch(fail),
      },
    ]);

  return (
    <Card className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text weight="bold" className="flex-1" numberOfLines={1}>
          {offer.title}
        </Text>
        {donatedName ? <Badge label={`🎗️ ${t('restaurant.donated')}`} tone="eco" /> : <OfferStatusBadge offer={offer} />}
      </View>

      <View className="flex-row items-center justify-between">
        <Text color="muted" className="text-sm">
          {formatCurrency(offer.discountedPrice, ccy)} · {formatPickupWindow(offer.pickupWindow.start, offer.pickupWindow.end)}
        </Text>
        <Badge label={t('restaurant.soldUnits', { n: sold })} tone="neutral" />
      </View>

      {isActive ? (
        <View className="mt-1 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Text variant="label" color="muted">
              {t('restaurant.editQuantity')}
            </Text>
            <QtyButton
              label="–"
              disabled={offer.quantityTotal <= sold}
              onPress={() => adjustQuantity(offer, offer.quantityTotal - 1).catch(fail)}
            />
            <Text weight="bold">
              {offer.quantityRemaining}/{offer.quantityTotal}
            </Text>
            <QtyButton
              label="+"
              onPress={() => adjustQuantity(offer, offer.quantityTotal + 1).catch(fail)}
            />
          </View>
          <Button
            title={t('restaurant.endEarly')}
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={endEarly}
          />
        </View>
      ) : null}
    </Card>
  );
}

function TemplateRow({ template }: { template: OfferTemplate }) {
  const { t } = useTranslation();
  const fail = () => Alert.alert(t('common.appName'), t('errors.generic'));
  const hour = String(template.postHour).padStart(2, '0');
  return (
    <Card className="flex-row items-center justify-between gap-2">
      <View className="flex-1">
        <Text weight="bold" numberOfLines={1}>
          🔁 {template.title}
        </Text>
        <Text color="muted" className="text-sm">
          {t('restaurant.postHour')}: {hour}:00
        </Text>
      </View>
      <Switch
        value={template.active}
        onValueChange={(v) => setTemplateActive(template.id, v).catch(fail)}
        trackColor={{ true: palette.brand[400] }}
      />
      <Pressable onPress={() => deleteOfferTemplate(template.id).catch(fail)} className="ml-1 p-1">
        <Text className="text-lg">🗑️</Text>
      </Pressable>
    </Card>
  );
}

export default function RestaurantDeals() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === ('tr' as Locale) ? 'tr-TR' : 'en-US';
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { restaurant, loading: restLoading } = useRestaurantForOwner(firebaseUser?.uid);
  const { offers, loading } = useRestaurantOffers(restaurant?.id);
  const { templates } = useRestaurantTemplates(restaurant?.id);
  const { charities } = useCharities();

  if (restLoading) return <Loading />;
  if (!restaurant) return <OnboardingCTA />;

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-4 pt-2">
        <Text variant="title">{t('restaurant.activeDeals')}</Text>
        <Button
          title="＋"
          fullWidth={false}
          className="h-10 w-12"
          onPress={() => router.push('/(restaurant)/create-offer' as Href)}
        />
      </View>

      {loading ? (
        <Loading />
      ) : (
        <FlatList
          data={offers}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            templates.length > 0 ? (
              <View className="mb-1 gap-2">
                <Text variant="label" color="muted">
                  {t('restaurant.templates')}
                </Text>
                {templates.map((tpl) => (
                  <TemplateRow key={tpl.id} template={tpl} />
                ))}
                <Text variant="label" color="muted" className="mt-2">
                  {t('restaurant.activeDeals')}
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={<EmptyState emoji="🍱" title={t('restaurant.noActiveDeals')} />}
          renderItem={({ item }) => <OfferRow offer={item} ccy={ccy} charities={charities} />}
        />
      )}
    </Screen>
  );
}
