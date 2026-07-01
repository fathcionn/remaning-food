import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { Text } from '@/components/ui';
import { setFavorite } from '@/lib/firebase/users';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/AuthProvider';

export function FollowButton({ restaurantId }: { restaurantId: string }) {
  const { t } = useTranslation();
  const { firebaseUser, profile } = useAuth();
  const following = profile?.favoriteRestaurants?.includes(restaurantId) ?? false;

  const toggle = useMutation({
    mutationFn: () => setFavorite(firebaseUser!.uid, restaurantId, !following),
  });

  return (
    <Pressable
      onPress={() => toggle.mutate()}
      disabled={toggle.isPending}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className={cn(
        'flex-row items-center gap-1 rounded-full border px-3 py-1.5',
        following ? 'border-brand-500 bg-brand-500' : 'border-line bg-surface',
      )}
    >
      <Text>{following ? '❤️' : '🤍'}</Text>
      <Text weight="semibold" className={cn('text-sm', following ? 'text-white' : 'text-ink')}>
        {following ? t('favorites.following') : t('favorites.follow')}
      </Text>
    </Pressable>
  );
}
