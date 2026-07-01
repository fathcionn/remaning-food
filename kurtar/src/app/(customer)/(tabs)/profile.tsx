import { Href, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Share, View } from 'react-native';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Button, Card, Screen, Text } from '@/components/ui';
import { Locale } from '@/constants/config';
import { computeBadges } from '@/features/impact/badges';
import { cn } from '@/lib/utils/cn';
import { useMyOrders } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/utils/format';
import { useAuth } from '@/providers/AuthProvider';

function StatCard({
  emoji,
  value,
  label,
}: {
  emoji: string;
  value: string;
  label: string;
}) {
  return (
    <Card className="flex-1">
      <Text className="text-2xl">{emoji}</Text>
      <Text variant="title" className="mt-1">
        {value}
      </Text>
      <Text color="muted" className="text-sm">
        {label}
      </Text>
    </Card>
  );
}

export default function CustomerProfile() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const { profile, firebaseUser, signOut } = useAuth();
  const { orders } = useMyOrders(firebaseUser?.uid);

  const shareReferral = () => {
    if (!profile?.referralCode) return;
    Share.share({
      message:
        locale === 'tr'
          ? `Kurtar'da harika yemek fırsatları seni bekliyor! Davet kodum: ${profile.referralCode}`
          : `Great last-minute food deals on Kurtar! My referral code: ${profile.referralCode}`,
    });
  };

  // Savings tracker computed live from picked-up orders.
  const impact = useMemo(() => {
    const done = orders.filter((o) => o.status === 'picked_up');
    const deals = done.length;
    const money = done.reduce((s, o) => s + o.savings, 0);
    return { deals, money };
  }, [orders]);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerClassName="gap-4 p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text variant="title">{profile?.name ?? t('profile.title')}</Text>
            {profile?.email ? (
              <Text color="muted" className="text-sm">
                {profile.email}
              </Text>
            ) : null}
          </View>
          <LanguageToggle />
        </View>

        <Text variant="label" color="muted">
          {t('profile.savings')}
        </Text>

        <View className="flex-row gap-3">
          <StatCard emoji="🛍️" value={String(impact.deals)} label={t('profile.dealsBought')} />
          <StatCard
            emoji="💰"
            value={formatCurrency(impact.money, locale === 'tr' ? 'tr-TR' : 'en-US')}
            label={t('profile.moneySaved')}
          />
          <StatCard
            emoji="⭐"
            value={`${profile?.reliabilityScore ?? 100}`}
            label={t('profile.reliability')}
          />
        </View>

        <Text variant="label" color="muted">
          {t('badges.title')}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {computeBadges(impact).map((b) => (
            <View
              key={b.id}
              className={cn(
                'flex-row items-center gap-1.5 rounded-full border px-3 py-2',
                b.earned ? 'border-gold-400 bg-gold-400/20' : 'border-line bg-line/40',
              )}
            >
              <Text className={cn('text-base', !b.earned && 'opacity-40')}>
                {b.earned ? b.emoji : '🔒'}
              </Text>
              <Text
                weight="semibold"
                className={cn('text-sm', b.earned ? 'text-ink' : 'text-ink-subtle')}
              >
                {t(`badges.${b.id}`)}
              </Text>
            </View>
          ))}
        </View>

        {/* Loyalty + referral */}
        <Card className="flex-row items-center justify-between bg-gold-400/15">
          <View>
            <Text variant="title" className="text-gold-600">
              {profile?.loyaltyPoints ?? 0}
            </Text>
            <Text color="muted" className="text-sm">
              {t('profile.loyaltyPoints')}
            </Text>
          </View>
          <Text className="text-3xl">🎯</Text>
        </Card>

        <Card className="gap-2">
          <Text weight="bold">🎁 {t('profile.invite')}</Text>
          <View className="flex-row items-center justify-between">
            <Text variant="title" className="tracking-[4px] text-brand-600">
              {profile?.referralCode ?? '—'}
            </Text>
            <Button
              title={t('profile.share')}
              size="sm"
              fullWidth={false}
              onPress={shareReferral}
            />
          </View>
          <Text color="muted" className="text-xs">
            {t('auth.referralHint')}
          </Text>
        </Card>

        {/* Settings */}
        <Pressable onPress={() => router.push('/(customer)/notification-prefs' as Href)}>
          <Card className="flex-row items-center justify-between">
            <Text weight="semibold">🔔 {t('profile.notificationPrefs')}</Text>
            <Text color="muted">›</Text>
          </Card>
        </Pressable>

        <Button title={t('profile.logout')} variant="outline" onPress={() => signOut()} />
      </ScrollView>
    </Screen>
  );
}
