import { useEffect, useMemo, useState } from 'react';

import { listenNotifications } from '@/lib/firebase/notifications';
import { AppNotification } from '@/types/models';

export function useNotifications(userUid: string | undefined) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userUid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenNotifications(userUid, (items) => {
      setNotifications(items);
      setLoading(false);
    });
    return unsub;
  }, [userUid]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  return { notifications, loading, unreadCount };
}
