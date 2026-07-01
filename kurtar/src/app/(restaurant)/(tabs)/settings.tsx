import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Button, Card, Screen, Text } from '@/components/ui';
import { useRestaurantForOwner } from '@/hooks/useRestaurant';
import { useAuth } from '@/providers/AuthProvider';

export default function RestaurantSettings() {
  const { t } = useTranslation();
  const { firebaseUser, profile, signOut } = useAuth();
  const { restaurant } = useRestaurantForOwner(firebaseUser?.uid);

  return (
    <Screen>
      <View className="gap-4 pt-2">
        <Text variant="title">{t('tabs.settings')}</Text>

        {restaurant ? (
          <Card className="gap-1">
            <Text weight="bold">{restaurant.name}</Text>
            <Text color="muted" className="text-sm">
              📍 {restaurant.address}
            </Text>
            <Text color="muted" className="text-sm">
              📞 {restaurant.phone}
            </Text>
          </Card>
        ) : null}

        <Card className="flex-row items-center justify-between">
          <Text weight="semibold">{t('profile.language')}</Text>
          <LanguageToggle />
        </Card>

        {profile?.email ? (
          <Card>
            <Text color="muted" className="text-sm">
              {profile.email}
            </Text>
          </Card>
        ) : null}

        <Button title={t('profile.logout')} variant="outline" onPress={() => signOut()} />
      </View>
    </Screen>
  );
}
