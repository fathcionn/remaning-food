import { Href, router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { registerPushToken } from '@/lib/notifications';

interface NotifData {
  type?: string;
  offerId?: string;
  orderId?: string;
}

// Registers the push token for the signed-in user and routes notification taps.
export function usePushNotifications(uid: string | undefined) {
  useEffect(() => {
    if (!uid) return;
    registerPushToken(uid);

    const sub = Notifications.addNotificationResponseReceivedListener((resp) => {
      const data = resp.notification.request.content.data as NotifData;
      if (data?.type === 'new_order') {
        router.push('/(restaurant)/(tabs)/orders' as Href);
      } else if (data?.orderId) {
        router.push(`/(customer)/order/${data.orderId}` as Href);
      } else if (data?.offerId) {
        router.push(`/(customer)/deal/${data.offerId}` as Href);
      }
    });
    return () => sub.remove();
  }, [uid]);
}
