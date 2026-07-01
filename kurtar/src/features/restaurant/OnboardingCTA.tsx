import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';

// Shown on every restaurant tab when the owner hasn't created a business profile
// yet, so each tab funnels them to onboarding instead of a blank/zero state.
export function OnboardingCTA() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen>
      <View className="flex-1 justify-center gap-4">
        <Text className="text-center text-6xl">🏪</Text>
        <Text variant="title" className="text-center">
          {t('restaurant.completeProfile')}
        </Text>
        <Text color="muted" className="text-center">
          {t('restaurant.completeProfileHint')}
        </Text>
        <Button
          title={t('restaurant.onboarding.title')}
          onPress={() => router.push('/(restaurant)/onboarding' as Href)}
        />
      </View>
    </Screen>
  );
}
