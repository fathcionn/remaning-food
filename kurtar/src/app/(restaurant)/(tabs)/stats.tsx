import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { Card, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { OnboardingCTA } from '@/features/restaurant/OnboardingCTA';
import { computeRestaurantStats } from '@/features/restaurant/stats';
import { useRestaurantForOwner, useRestaurantOffers, useRestaurantOrders } from '@/hooks/useRestaurant';
import { formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';

function StatCard({ emoji, value, label }: { emoji: string; value: string; label: string }) {
  return (
    <Card className="flex-1">
      <Text className="text-2xl">{emoji}</Text>
      <Text variant="title" className="mt-1">
        {value}
      </Text>
      <Text color="muted" className="text-xs">
        {label}
      </Text>
    </Card>
  );
}

export default function RestaurantStats() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === ('tr' as Locale) ? 'tr-TR' : 'en-US';
  const { firebaseUser } = useAuth();
  const { restaurant, loading } = useRestaurantForOwner(firebaseUser?.uid);
  const { offers } = useRestaurantOffers(restaurant?.id);
  const { orders } = useRestaurantOrders(restaurant?.id);

  if (loading) return <Loading />;
  if (!restaurant) return <OnboardingCTA />;
  const stats = computeRestaurantStats(offers, orders);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Text variant="title">{t('restaurant.stats')}</Text>

        <Card className="items-center gap-1 border-eco-500/20 bg-eco-500/10">
          <Text className="text-4xl">🌍</Text>
          <Text variant="display" className="text-eco-700 dark:text-eco-300">
            {stats.mealsRescued}
          </Text>
          <Text color="muted">{t('restaurant.mealsRescued')}</Text>
        </Card>

        <View className="flex-row gap-3">
          <StatCard
            emoji="💵"
            value={formatCurrency(stats.revenueRecovered, ccy)}
            label={t('restaurant.revenueRecovered')}
          />
          <StatCard emoji="🧾" value={String(stats.totalOrders)} label={t('restaurant.totalOrders')} />
        </View>
        <View className="flex-row gap-3">
          <StatCard emoji="🍱" value={String(stats.activeDeals)} label={t('restaurant.activeCount')} />
          <StatCard
            emoji="⭐"
            value={restaurant ? restaurant.rating.toFixed(1) : '0.0'}
            label={t('restaurant.rating')}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
