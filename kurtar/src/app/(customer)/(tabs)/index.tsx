import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';

import { Chip, EmptyState, Screen, Text } from '@/components/ui';
import { CATEGORIES } from '@/constants/categories';
import { Locale } from '@/constants/config';
import { DealsMap } from '@/features/offers/DealsMap';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { OfferCard } from '@/features/offers/OfferCard';
import { OfferListSkeleton } from '@/features/offers/OfferCardSkeleton';
import { useActiveOffers } from '@/hooks/useOffers';
import { useLocation } from '@/hooks/useLocation';
import { useFilterStore } from '@/stores/useFilterStore';

export default function CustomerHome() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { effectiveCoords, status } = useLocation();
  const { category, setCategory, viewMode, toggleViewMode } = useFilterStore();
  const { offers, loading, error, reload } = useActiveOffers(effectiveCoords, category);

  const openDeal = (id: string) => router.push(`/(customer)/deal/${id}` as Href);

  return (
    <Screen padded={false}>
      <View className="px-4 pt-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text variant="title">{t('home.title')}</Text>
            <Text color="muted" className="text-sm">
              {t('home.results', { count: offers.length })}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Chip
              label={viewMode === 'list' ? t('home.mapView') : t('home.listView')}
              icon={viewMode === 'list' ? '🗺️' : '📋'}
              onPress={toggleViewMode}
            />
            <NotificationBell onPress={() => router.push('/(customer)/notifications' as Href)} />
          </View>
        </View>
      </View>

      <View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: null as string | null, name_tr: 'Tümü', name_en: 'All', icon: '✨' }, ...CATEGORIES]}
          keyExtractor={(c) => c.id ?? 'all'}
          contentContainerClassName="gap-2 px-4 py-3"
          renderItem={({ item }) => (
            <Chip
              label={item.id === null ? t('common.all') : locale === 'tr' ? item.name_tr : item.name_en}
              icon={item.id === null ? undefined : item.icon}
              selected={category === item.id}
              onPress={() => setCategory(item.id)}
            />
          )}
        />
      </View>

      {status === 'denied' ? (
        <Text color="muted" className="px-4 pb-1 text-xs">
          {t('home.locationHint')}
        </Text>
      ) : null}

      {loading ? (
        <OfferListSkeleton />
      ) : error ? (
        <EmptyState
          emoji="⚠️"
          title={t('errors.generic')}
          subtitle={t('errors.network')}
          actionLabel={t('common.retry')}
          onAction={reload}
        />
      ) : viewMode === 'map' ? (
        <DealsMap offers={offers} origin={effectiveCoords} onSelect={openDeal} />
      ) : offers.length === 0 ? (
        <EmptyState emoji="🌙" title={t('home.noDeals')} subtitle={t('home.noDealsHint')} />
      ) : (
        <FlatList
          data={offers}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <OfferCard offer={item} onPress={() => openDeal(item.id)} />}
        />
      )}
    </Screen>
  );
}
