import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';

import { EmptyState, Input, Screen, Text } from '@/components/ui';
import { OfferCard } from '@/features/offers/OfferCard';
import { OfferListSkeleton } from '@/features/offers/OfferCardSkeleton';
import { useActiveOffers } from '@/hooks/useOffers';
import { useLocation } from '@/hooks/useLocation';

export default function CustomerSearch() {
  const { t } = useTranslation();
  const router = useRouter();
  const { effectiveCoords } = useLocation();
  const { offers, loading, error, reload } = useActiveOffers(effectiveCoords, null);
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const filtered = query
    ? offers.filter((o) => `${o.title} ${o.restaurantName}`.toLowerCase().includes(query))
    : offers;

  return (
    <Screen padded={false}>
      <View className="gap-2 px-4 pt-2">
        <Text variant="title">{t('tabs.search')}</Text>
        <Input
          placeholder={t('common.search')}
          value={q}
          onChangeText={setQ}
          autoCapitalize="none"
        />
      </View>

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
      ) : filtered.length === 0 ? (
        query ? (
          <EmptyState emoji="🔎" title={t('search.noResults', { q })} subtitle={t('search.noResultsHint')} />
        ) : (
          <EmptyState emoji="🌙" title={t('home.noDeals')} subtitle={t('home.noDealsHint')} />
        )
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <OfferCard
              offer={item}
              onPress={() => router.push(`/(customer)/deal/${item.id}` as Href)}
            />
          )}
        />
      )}
    </Screen>
  );
}
