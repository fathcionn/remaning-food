import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Input, Loading, Text } from '@/components/ui';
import { useOrder } from '@/hooks/useOrders';
import { addReview, hasReviewForOrder } from '@/lib/firebase/reviews';
import { useAuth } from '@/providers/AuthProvider';

export default function ReviewScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { order, loading } = useOrder(orderId);
  const { firebaseUser, profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [checking, setChecking] = useState(true);
  const [done, setDone] = useState(false);

  // Don't let an order be reviewed twice (e.g. navigating back to this screen).
  useEffect(() => {
    let active = true;
    hasReviewForOrder(orderId)
      .then((has) => active && (setDone(has), setChecking(false)))
      .catch(() => active && setChecking(false));
    return () => {
      active = false;
    };
  }, [orderId]);

  const submit = useMutation({
    mutationFn: () =>
      addReview({
        orderId,
        restaurantId: order!.restaurantId,
        customerUid: firebaseUser!.uid,
        customerName: profile?.name ?? '',
        rating,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      setDone(true);
      Alert.alert(t('common.appName'), t('review.thanks'), [
        { text: t('common.ok'), onPress: () => router.back() },
      ]);
    },
    onError: () => Alert.alert(t('common.appName'), t('errors.generic')),
  });

  if (loading || checking) return <Loading />;
  if (!order) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream">
        <Text>{t('errors.notFound')}</Text>
      </SafeAreaView>
    );
  }

  if (done) {
    return (
      <SafeAreaView className="flex-1 bg-cream" edges={['top', 'bottom']}>
        <View className="flex-row items-center gap-2 px-3 py-2">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full bg-surface"
          >
            <Text className="text-lg">‹</Text>
          </Pressable>
          <Text variant="subtitle">{t('review.title')}</Text>
        </View>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-6xl">⭐</Text>
          <Text variant="subtitle">{t('review.thanks')}</Text>
          <Button title={t('common.done')} fullWidth={false} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'bottom']}>
      <View className="flex-row items-center gap-2 px-3 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Text className="text-lg">‹</Text>
        </Pressable>
        <Text variant="subtitle">{t('review.title')}</Text>
      </View>

      <View className="gap-4 p-4">
        <Card className="items-center gap-3">
          <Text weight="bold">{order.restaurantName}</Text>
          <Text color="muted">{order.offerTitle}</Text>

          <Text variant="label" color="muted">
            {t('review.yourRating')}
          </Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setRating(n)}>
                <Text style={{ fontSize: 36 }}>{n <= rating ? '⭐' : '☆'}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Input
          label={t('review.comment')}
          value={comment}
          onChangeText={setComment}
          multiline
          containerClassName="min-h-[80px]"
        />

        <Button
          title={t('review.submit')}
          loading={submit.isPending}
          onPress={() => submit.mutate()}
        />
      </View>
    </SafeAreaView>
  );
}
