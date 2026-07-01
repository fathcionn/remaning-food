import '@/global.css';

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { QueryClientProvider } from '@tanstack/react-query';
import { Href, Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Splash } from '@/components/Splash';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useThemeColors } from '@/hooks/useThemeColors';
import { initI18n } from '@/lib/i18n';
import { queryClient } from '@/lib/query/client';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';

// Redirects the user to the right route group based on auth status + role.
function RootNavigator() {
  const { status, role, firebaseUser } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [i18nReady, setI18nReady] = useState(false);
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  usePushNotifications(firebaseUser?.uid);

  useEffect(() => {
    initI18n().finally(() => setI18nReady(true));
  }, []);

  useEffect(() => {
    if (status === 'loading' || !i18nReady) return;

    const group = segments[0]; // '(auth)' | '(customer)' | '(restaurant)' | undefined
    const inAuth = group === '(auth)';
    const go = (href: string) => router.replace(href as Href);

    if (status === 'unauthenticated') {
      if (!inAuth) go('/(auth)/welcome');
      return;
    }

    // Authenticated — route by role (admin uses the customer area for now).
    if (role === 'restaurant') {
      if (group !== '(restaurant)') go('/(restaurant)');
    } else {
      if (group !== '(customer)') go('/(customer)');
    }
  }, [status, role, segments, i18nReady, router]);

  if (status === 'loading' || !i18nReady || !fontsLoaded) {
    return <Splash />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(customer)" />
      <Stack.Screen name="(restaurant)" />
    </Stack>
  );
}

export default function RootLayout() {
  const colors = useThemeColors();
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <StatusBar style="auto" />
            <RootNavigator />
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
