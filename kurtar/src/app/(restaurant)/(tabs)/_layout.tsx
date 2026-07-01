import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

import { useThemeColors } from '@/hooks/useThemeColors';

function TabEmoji({ emoji }: { emoji: string }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>;
}

export default function RestaurantTabsLayout() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand[600],
        tabBarInactiveTintColor: colors.inkSubtle,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: '#000',
          shadowOpacity: colors.scheme === 'dark' ? 0 : 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: 'PlusJakartaSans_600SemiBold' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.dashboard'), tabBarIcon: () => <TabEmoji emoji="📊" /> }}
      />
      <Tabs.Screen
        name="deals"
        options={{ title: t('tabs.deals'), tabBarIcon: () => <TabEmoji emoji="🍱" /> }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: t('tabs.incoming'), tabBarIcon: () => <TabEmoji emoji="📥" /> }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: t('tabs.stats'), tabBarIcon: () => <TabEmoji emoji="📈" /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t('tabs.settings'), tabBarIcon: () => <TabEmoji emoji="⚙️" /> }}
      />
    </Tabs>
  );
}
