import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Chip, Input, Text } from '@/components/ui';
import { CATEGORIES } from '@/constants/categories';
import { DEFAULT_RADIUS_KM, Locale, RADIUS_OPTIONS_KM } from '@/constants/config';
import { updateUserProfile } from '@/lib/firebase/users';
import { palette } from '@/theme/colors';
import { useAuth } from '@/providers/AuthProvider';
import { NotificationPrefs } from '@/types/models';

export default function NotificationPrefsScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { firebaseUser, profile } = useAuth();
  const prefs = profile?.notificationPrefs;

  const [enabled, setEnabled] = useState(prefs?.enabled ?? true);
  const [categories, setCategories] = useState<string[]>(prefs?.categories ?? []);
  const [radiusKm, setRadiusKm] = useState(prefs?.radiusKm ?? DEFAULT_RADIUS_KM);
  const [maxPrice, setMaxPrice] = useState(prefs?.maxPrice != null ? String(prefs.maxPrice) : '');
  const [quietOn, setQuietOn] = useState(!!prefs?.quietHours);
  const [quietStart, setQuietStart] = useState(String(prefs?.quietHours?.start ?? 22));
  const [quietEnd, setQuietEnd] = useState(String(prefs?.quietHours?.end ?? 8));

  const toggleCategory = (id: string) =>
    setCategories((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const save = useMutation({
    mutationFn: () => {
      const next: NotificationPrefs = {
        enabled,
        categories,
        radiusKm,
        maxPrice: maxPrice.trim() ? Number(maxPrice) : null,
        quietHours: quietOn
          ? { start: Number(quietStart) || 0, end: Number(quietEnd) || 0 }
          : null,
      };
      return updateUserProfile(firebaseUser!.uid, { notificationPrefs: next });
    },
    onSuccess: () => router.back(),
  });

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'bottom']}>
      <View className="flex-row items-center gap-2 px-3 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Text className="text-lg">‹</Text>
        </Pressable>
        <Text variant="subtitle" className="flex-1">
          {t('notifPrefs.title')}
        </Text>
      </View>

      <ScrollView contentContainerClassName="gap-4 p-4" showsVerticalScrollIndicator={false}>
        <Card className="flex-row items-center justify-between">
          <Text weight="semibold">{t('notifPrefs.enabled')}</Text>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            trackColor={{ true: palette.brand[400] }}
          />
        </Card>

        <View className="gap-2">
          <Text variant="label" color="muted">
            {t('notifPrefs.categories')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                label={locale === 'tr' ? c.name_tr : c.name_en}
                icon={c.icon}
                selected={categories.includes(c.id)}
                onPress={() => toggleCategory(c.id)}
              />
            ))}
          </View>
          <Text color="muted" className="text-xs">
            {t('notifPrefs.categoriesHint')}
          </Text>
        </View>

        <View className="gap-2">
          <Text variant="label" color="muted">
            {t('notifPrefs.radius')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {RADIUS_OPTIONS_KM.map((r) => (
              <Chip
                key={r}
                label={`${r} km`}
                selected={radiusKm === r}
                onPress={() => setRadiusKm(r)}
              />
            ))}
          </View>
        </View>

        <Input
          label={t('notifPrefs.maxPrice')}
          placeholder={t('notifPrefs.anyPrice')}
          keyboardType="numeric"
          value={maxPrice}
          onChangeText={setMaxPrice}
        />

        <Card className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text weight="semibold">{t('notifPrefs.quietHours')}</Text>
            <Switch
              value={quietOn}
              onValueChange={setQuietOn}
              trackColor={{ true: palette.brand[400] }}
            />
          </View>
          {quietOn ? (
            <View className="flex-row gap-3">
              <Input
                containerClassName="flex-1"
                label={t('notifPrefs.quietStart')}
                placeholder="00–23"
                keyboardType="numeric"
                value={quietStart}
                onChangeText={setQuietStart}
              />
              <Input
                containerClassName="flex-1"
                label={t('notifPrefs.quietEnd')}
                placeholder="00–23"
                keyboardType="numeric"
                value={quietEnd}
                onChangeText={setQuietEnd}
              />
            </View>
          ) : null}
          <Text color="muted" className="text-xs">
            {t('notifPrefs.quietHoursHint')}
          </Text>
        </Card>

        <Button title={t('notifPrefs.save')} loading={save.isPending} onPress={() => save.mutate()} />
      </ScrollView>
    </SafeAreaView>
  );
}
