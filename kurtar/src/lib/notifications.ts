import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { arrayUnion, doc, updateDoc } from 'firebase/firestore';

import { DEMO_MODE, db } from './firebase/config';

// How notifications appear while the app is foregrounded (SDK 56 shape).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Best-effort: registers an Expo push token and saves it to the user doc.
// No-ops on simulators and when a projectId isn't configured (run `eas init`).
export async function registerPushToken(uid: string): Promise<void> {
  try {
    if (DEMO_MODE || !Device.isDevice) return;

    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== 'granted') return;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      (Constants as { easConfig?: { projectId?: string } }).easConfig?.projectId;
    const token = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );

    await updateDoc(doc(db, 'users', uid), { pushTokens: arrayUnion(token.data) });
  } catch (e) {
    console.warn('[Kurtar] push registration skipped:', e);
  }
}
