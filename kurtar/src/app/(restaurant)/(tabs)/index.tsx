import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { Button, Card, Loading, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { NotificationBell } from '@/features/notifications/NotificationBell';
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

export default function RestaurantDashboard() {
  const { t, i18n } = useTranslation();
  const ccy = i18n.language === ('tr' as Locale) ? 'tr-TR' : 'en-US';
  const router = useRouter();
  const { firebaseUser, profile } = useAuth();
  const { restaurant, loading } = useRestaurantForOwner(firebaseUser?.uid);
  const { offers } = useRestaurantOffers(restaurant?.id);
  const { orders } = useRestaurantOrders(restaurant?.id);

  if (loading) return <Loading />;

  // Restaurant user without a business profile yet → onboarding CTA.
  if (!restaurant) return <OnboardingCTA />;

  const stats = computeRestaurantStats(offers, orders);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerClassName="gap-4 p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text variant="title">{restaurant.name}</Text>
            <Text color="muted">{profile?.email ?? t('restaurant.dashboard')}</Text>
          </View>
          <NotificationBell onPress={() => router.push('/(restaurant)/notifications' as Href)} />
        </View>

        <View className="flex-row gap-3">
          <Button
            title={`＋ ${t('restaurant.postDeal')}`}
            onPress={() => router.push('/(restaurant)/create-offer' as Href)}
          />
        </View>

        <View className="flex-row gap-3">
          <StatCard emoji="🍱" value={String(stats.activeDeals)} label={t('restaurant.activeCount')} />
          <StatCard emoji="📥" value={String(stats.todayOrders)} label={t('restaurant.todayOrders')} />
        </View>
        <View className="flex-row gap-3">
          <StatCard emoji="🍽️" value={String(stats.mealsRescued)} label={t('restaurant.mealsRescued')} />
          <StatCard
            emoji="💵"
            value={formatCurrency(stats.revenueRecovered, ccy)}
            label={t('restaurant.revenueRecovered')}
          />
        </View>

        <Button
          title={`📷 ${t('restaurant.scanCode')}`}
          variant="secondary"
          onPress={() => router.push('/(restaurant)/scan' as Href)}
        />
      </ScrollView>
    </Screen>
  );
}
