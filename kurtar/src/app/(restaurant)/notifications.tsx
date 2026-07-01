import { Href, useRouter } from 'expo-router';

import { NotificationsView } from '@/features/notifications/NotificationsView';

export default function RestaurantNotifications() {
  const router = useRouter();
  // New-order notifications take the owner to their incoming orders.
  return (
    <NotificationsView
      onOpen={(n) => {
        if (n.type === 'new_order') router.push('/(restaurant)/(tabs)/orders' as Href);
      }}
    />
  );
}
