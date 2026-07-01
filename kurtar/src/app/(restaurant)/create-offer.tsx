import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Switch, View } from 'react-native';

import { Button, Card, Chip, Input, Loading, Screen, Text } from '@/components/ui';
import { CATEGORIES } from '@/constants/categories';
import { Locale } from '@/constants/config';
import { OfferPhotoPicker } from '@/features/restaurant/OfferPhotoPicker';
import { OnboardingCTA } from '@/features/restaurant/OnboardingCTA';
import { useRestaurantForOwner, useRestaurantOffers } from '@/hooks/useRestaurant';
import { createOffer } from '@/lib/firebase/offers';
import { createOfferTemplate } from '@/lib/firebase/offerTemplates';
import { uploadOfferImage } from '@/lib/firebase/storage';
import { palette } from '@/theme/colors';
import { useAuth } from '@/providers/AuthProvider';
import { ALLERGENS, OfferType } from '@/types/models';

const DURATIONS = [1, 2, 3, 4];
const POST_HOURS = [18, 19, 20, 21, 22];

export default function CreateOffer() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { restaurant, loading } = useRestaurantForOwner(firebaseUser?.uid);
  const { offers } = useRestaurantOffers(restaurant?.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('savory');
  const [type, setType] = useState<OfferType>('item');
  const [original, setOriginal] = useState('');
  const [discounted, setDiscounted] = useState('');
  const [quantity, setQuantity] = useState('5');
  const [hours, setHours] = useState(2);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [repeat, setRepeat] = useState(false);
  const [postHour, setPostHour] = useState(21);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const toggleAllergen = (a: string) =>
    setAllergens((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));

  // Prefill from the most recent deal.
  const duplicateLast = () => {
    const last = offers[0];
    if (!last) return;
    setTitle(last.title);
    setDescription(last.description);
    setCategory(last.category);
    setType(last.type);
    setOriginal(String(last.originalPrice));
    setDiscounted(String(last.discountedPrice));
    setQuantity(String(last.quantityTotal));
    setAllergens(last.allergens);
    setPhotoUri(last.imageUrl ?? null);
  };

  const save = useMutation({
    mutationFn: async () => {
      const now = Date.now();
      const base = {
        restaurantId: restaurant!.id,
        restaurantName: restaurant!.name,
        restaurantLocation: restaurant!.location,
        title: title.trim(),
        description: description.trim(),
        category,
        type,
        originalPrice: Number(original),
        discountedPrice: Number(discounted),
        quantityTotal: Math.floor(Number(quantity)),
        allergens,
      };
      const imageUrl = photoUri ? await uploadOfferImage(photoUri, restaurant!.id) : null;
      await createOffer({
        ...base,
        imageUrl,
        pickupWindow: { start: now, end: now + hours * 3600 * 1000 },
      });
      // Optionally save a recurring template a Cloud Function auto-posts daily.
      if (repeat) {
        await createOfferTemplate({ ...base, durationHours: hours, postHour });
      }
    },
    onSuccess: () => router.back(),
    onError: () => Alert.alert(t('common.appName'), t('errors.generic')),
  });

  if (loading) return <Loading />;
  if (!restaurant) return <OnboardingCTA />;

  const orig = Number(original);
  const disc = Number(discounted);
  const qty = Number(quantity);
  const priceInvalid = orig > 0 && disc > 0 && disc > orig;
  const canSave =
    !!restaurant && title.trim().length >= 2 && orig > 0 && disc > 0 && !priceInvalid && qty >= 1;

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="gap-4 py-4" keyboardShouldPersistTaps="handled">
          <View className="flex-row items-center justify-between">
            <Text variant="display">{t('restaurant.createTitle')}</Text>
            {offers.length > 0 ? (
              <Button
                title={t('restaurant.duplicateLast')}
                variant="ghost"
                size="sm"
                fullWidth={false}
                onPress={duplicateLast}
              />
            ) : null}
          </View>

          <Input label={t('restaurant.form.title')} value={title} onChangeText={setTitle} />
          <Input
            label={t('restaurant.form.description')}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <OfferPhotoPicker value={photoUri} onChange={setPhotoUri} />

          {/* type */}
          <View className="gap-1.5">
            <Text variant="label" color="muted">
              {t('restaurant.form.type')}
            </Text>
            <View className="flex-row gap-2">
              <Chip
                label={t('restaurant.form.item')}
                icon="🍔"
                selected={type === 'item'}
                onPress={() => setType('item')}
              />
              <Chip
                label={t('restaurant.form.surpriseBag')}
                icon="🎁"
                selected={type === 'surprise_bag'}
                onPress={() => setType('surprise_bag')}
              />
            </View>
          </View>

          {/* category */}
          <View className="gap-1.5">
            <Text variant="label" color="muted">
              {t('restaurant.form.category')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((c) => (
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

          {/* prices */}
          <View className="flex-row gap-3">
            <Input
              containerClassName="flex-1"
              label={t('restaurant.form.originalPrice')}
              value={original}
              onChangeText={setOriginal}
              keyboardType="numeric"
            />
            <Input
              containerClassName="flex-1"
              label={t('restaurant.form.discountedPrice')}
              value={discounted}
              onChangeText={setDiscounted}
              keyboardType="numeric"
              error={priceInvalid ? t('restaurant.priceError') : undefined}
            />
          </View>

          <Input
            label={t('restaurant.form.quantity')}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
          />

          {/* duration */}
          <View className="gap-1.5">
            <Text variant="label" color="muted">
              {t('restaurant.form.duration')}
            </Text>
            <View className="flex-row gap-2">
              {DURATIONS.map((h) => (
                <Chip
                  key={h}
                  label={t('restaurant.hours', { h })}
                  selected={hours === h}
                  onPress={() => setHours(h)}
                />
              ))}
            </View>
          </View>

          {/* allergens */}
          <View className="gap-1.5">
            <Text variant="label" color="muted">
              {t('restaurant.form.allergens')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {ALLERGENS.map((a) => (
                <Chip
                  key={a}
                  label={t(`allergen.${a}`)}
                  selected={allergens.includes(a)}
                  onPress={() => toggleAllergen(a)}
                />
              ))}
            </View>
          </View>

          {/* recurring / scheduled */}
          <Card className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text weight="semibold">🔁 {t('restaurant.repeatDaily')}</Text>
              <Switch
                value={repeat}
                onValueChange={setRepeat}
                trackColor={{ true: palette.brand[400] }}
              />
            </View>
            {repeat ? (
              <View className="gap-1.5">
                <Text variant="label" color="muted">
                  {t('restaurant.postHour')}
                </Text>
                <View className="flex-row gap-2">
                  {POST_HOURS.map((h) => (
                    <Chip
                      key={h}
                      label={`${String(h).padStart(2, '0')}:00`}
                      selected={postHour === h}
                      onPress={() => setPostHour(h)}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </Card>

          <Button
            title={t('restaurant.publish')}
            disabled={!canSave || save.isPending}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
