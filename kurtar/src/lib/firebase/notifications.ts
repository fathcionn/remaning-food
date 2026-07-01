import { collection, doc, onSnapshot, orderBy, query, updateDoc, where } from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { AppNotification } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

export function listenNotifications(
  userUid: string,
  cb: (items: AppNotification[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenNotifications(userUid, cb);
  const q = query(
    collection(db, 'notifications'),
    where('userUid', '==', userUid),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<AppNotification>(d))), onError);
}

export async function markNotificationRead(id: string): Promise<void> {
  if (DEMO_MODE) return demo.markNotificationRead(id);
  await updateDoc(doc(db, 'notifications', id), { read: true });
}
