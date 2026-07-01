import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { Button, Chip, Input, Screen, Text } from '@/components/ui';
import { CATEGORIES } from '@/constants/categories';
import { Locale } from '@/constants/config';
import { useLocation } from '@/hooks/useLocation';
import { createRestaurant } from '@/lib/firebase/restaurants';
import { useAuth } from '@/providers/AuthProvider';

export default function RestaurantOnboarding() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { effectiveCoords } = useLocation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('savory');

  const save = useMutation({
    mutationFn: () =>
      createRestaurant(firebaseUser!.uid, {
        name: name.trim(),
        description: description.trim(),
        category,
        logoUrl: null,
        coverUrl: null,
        location: effectiveCoords,
        address: address.trim(),
        openingHours: {},
        phone: phone.trim(),
      }),
    onSuccess: () => router.back(),
    onError: () => Alert.alert(t('common.appName'), t('errors.generic')),
  });

  const canSave = name.trim().length >= 2 && address.trim().length >= 2;

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="gap-4 py-4" keyboardShouldPersistTaps="handled">
          <Text variant="display">{t('restaurant.onboarding.title')}</Text>

          <Input label={t('restaurant.onboarding.name')} value={name} onChangeText={setName} />
          <Input
            label={t('restaurant.onboarding.description')}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View className="gap-1.5">
            <Text variant="label" color="muted">
              {t('restaurant.onboarding.category')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.filter((c) => c.id !== 'surprise').map((c) => (
                <Chip
                  key={c.id}
                  label={locale === 'tr' ? c.name_tr : c.name_en}
                  icon={c.icon}
                  selected={category === c.id}
                  onPress={() => setCategory(c.id)}
                />
              ))}
            </View>
          </View>

          <Input label={t('restaurant.onboarding.address')} value={address} onChangeText={setAddress} />
          <Input
            label={t('restaurant.onboarding.phone')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Pressable className="flex-row items-center gap-2 self-start rounded-full bg-eco-500/15 px-3 py-2">
            <Text>📍</Text>
            <Text weight="semibold" className="text-eco-700 dark:text-eco-300">
              {t('restaurant.onboarding.locationSet')}
            </Text>
          </Pressable>

          <Button
            title={t('restaurant.onboarding.save')}
            disabled={!canSave || save.isPending}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
