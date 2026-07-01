import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';

import { EmptyState, Screen, Text } from '@/components/ui';
import { OfferCard } from '@/features/offers/OfferCard';
import { OfferListSkeleton } from '@/features/offers/OfferCardSkeleton';
import { useActiveOffers } from '@/hooks/useOffers';
import { useLocation } from '@/hooks/useLocation';
import { useAuth } from '@/providers/AuthProvider';

export default function CustomerFavorites() {
  const { t } = useTranslation();
  const router = useRouter();
  const { profile } = useAuth();
  const { effectiveCoords } = useLocation();
  const { offers, loading, error, reload } = useActiveOffers(effectiveCoords, null);

  const favs = profile?.favoriteRestaurants ?? [];
  const favOffers = offers.filter((o) => favs.includes(o.restaurantId));

  return (
    <Screen padded={false}>
      <Text variant="title" className="px-4 pt-2">
        {t('favorites.title')}
      </Text>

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
      ) : favs.length === 0 || favOffers.length === 0 ? (
        <EmptyState emoji="❤️" title={t('favorites.empty')} subtitle={t('favorites.emptyHint')} />
      ) : (
        <FlatList
          data={favOffers}
          keyExtractor={(o) => o.id}
          contentContainerClassName="gap-3 px-4 py-3 pb-6"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <OfferCard offer={item} onPress={() => router.push(`/(customer)/deal/${item.id}` as Href)} />
          )}
        />
      )}
    </Screen>
  );
}
