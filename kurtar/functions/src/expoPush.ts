// Send push notifications via Expo's push service. Tokens are collected on the
// client by expo-notifications (ExponentPushToken[...]). Expo relays to FCM/APNs.

export interface ExpoMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function sendExpoPush(messages: ExpoMessage[]): Promise<void> {
  const valid = messages.filter((m) => m.to && m.to.startsWith('ExponentPushToken'));
  if (valid.length === 0) return;

  // Expo accepts up to 100 messages per request.
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100).map((m) => ({ ...m, sound: 'default' as const }));
    try {
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(chunk),
      });
    } catch (e) {
      console.error('Expo push error', e);
    }
  }
}
