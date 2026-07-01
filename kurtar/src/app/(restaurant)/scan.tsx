import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { useRestaurantForOwner, useRestaurantOrders } from '@/hooks/useRestaurant';
import { haptics } from '@/lib/haptics';
import { confirmPickup } from '@/lib/firebase/orders';
import { useAuth } from '@/providers/AuthProvider';
import { Order } from '@/types/models';

const ACTIVE = new Set<Order['status']>(['reserved', 'paid']);

export default function ScanScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { restaurant } = useRestaurantForOwner(firebaseUser?.uid);
  const { orders } = useRestaurantOrders(restaurant?.id);
  const [permission, requestPermission] = useCameraPermissions();
  const [manual, setManual] = useState('');
  const locked = useRef(false);

  const tryCode = async (raw: string) => {
    if (locked.current) return;
    const code = raw.trim().toUpperCase();
    if (!code) return;
    const order = orders.find((o) => o.pickupCode === code && ACTIVE.has(o.status));
    if (!order) {
      haptics.error();
      Alert.alert(t('common.appName'), t('restaurant.codeNotFound'));
      return;
    }
    locked.current = true;
    try {
      await confirmPickup(order.id);
      haptics.success();
      Alert.alert(t('common.appName'), t('restaurant.pickupConfirmed'), [
        { text: t('common.ok'), onPress: () => router.back() },
      ]);
    } catch {
      haptics.error();
      Alert.alert(t('common.appName'), t('restaurant.codeNotFound'));
      locked.current = false;
    }
  };

  return (
    <Screen padded={false}>
      <View className="gap-3 p-4">
        <Text variant="title">{t('restaurant.scanTitle')}</Text>
        <Text color="muted">{t('restaurant.scanHint')}</Text>
      </View>

      {/* camera */}
      <View className="mx-4 mb-4 h-64 overflow-hidden rounded-2xl bg-ink">
        {permission?.granted ? (
          <CameraView
            style={{ flex: 1 }}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => tryCode(data)}
          />
        ) : (
          <View className="flex-1 items-center justify-center gap-3 p-4">
            <Text className="text-center text-white">{t('restaurant.cameraPermission')}</Text>
            <Button
              title={t('restaurant.grantPermission')}
              fullWidth={false}
              onPress={requestPermission}
            />
          </View>
        )}
      </View>

      {/* manual entry */}
      <View className="gap-3 px-4">
        <Input
          label={t('restaurant.enterCodeManually')}
          autoCapitalize="characters"
          value={manual}
          onChangeText={setManual}
        />
        <Button title={t('restaurant.confirmPickup')} onPress={() => tryCode(manual)} />
      </View>
    </Screen>
  );
}
