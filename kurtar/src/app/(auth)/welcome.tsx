import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Button, Card, Screen, Text } from '@/components/ui';
import { isFirebaseConfigured } from '@/lib/firebase/config';

export default function Welcome() {
  const { t } = useTranslation();
  const router = useRouter();

  const goRegister = (role: 'customer' | 'restaurant') =>
    router.push(`/(auth)/register?role=${role}` as Href);

  return (
    <Screen className="justify-between py-6">
      <View className="flex-row items-center justify-between">
        <Text variant="title" color="brand">
          {t('common.appName')}
        </Text>
        <LanguageToggle />
      </View>

      <View className="items-center gap-3">
        <Text className="text-7xl">🥐</Text>
        <Text variant="display" className="text-center">
          {t('auth.welcomeTitle')}
        </Text>
        <Text color="muted" className="text-center text-base">
          {t('auth.welcomeSubtitle')}
        </Text>
      </View>

      <View className="gap-3">
        <Text variant="label" color="muted" className="mb-1">
          {t('auth.chooseRole')}
        </Text>

        <Pressable onPress={() => goRegister('customer')}>
          <Card className="flex-row items-center gap-3">
            <Text className="text-3xl">🛍️</Text>
            <View className="flex-1">
              <Text variant="subtitle">{t('auth.iAmCustomer')}</Text>
              <Text color="muted" className="text-sm">
                {t('roles.customerDesc')}
              </Text>
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={() => goRegister('restaurant')}>
          <Card className="flex-row items-center gap-3">
            <Text className="text-3xl">🍳</Text>
            <View className="flex-1">
              <Text variant="subtitle">{t('auth.iAmRestaurant')}</Text>
              <Text color="muted" className="text-sm">
                {t('roles.restaurantDesc')}
              </Text>
            </View>
          </Card>
        </Pressable>

        <View className="mt-2 flex-row items-center justify-center gap-2">
          <Text color="muted">{t('auth.haveAccount')}</Text>
          <Button
            title={t('auth.signIn')}
            variant="ghost"
            fullWidth={false}
            className="h-auto px-0"
            onPress={() => router.push('/(auth)/login' as Href)}
          />
        </View>

        {!isFirebaseConfigured ? (
          <View className="rounded-2xl bg-eco-500/10 p-3">
            <Text className="text-center text-xs text-eco-700 dark:text-eco-300">
              ✨ {t('demo.title')} — {t('demo.hint')}
            </Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
