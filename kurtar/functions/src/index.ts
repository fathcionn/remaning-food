import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as logger from 'firebase-functions/logger';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';

import { ExpoMessage, sendExpoPush } from './expoPush';

initializeApp();
const db = getFirestore();

const LOYALTY_PER_MEAL = 10;
const REFERRAL_BONUS = 50;
const NO_SHOW_PENALTY = 10;
const TIME_ZONE = 'Europe/Istanbul';

interface Coords {
  lat: number;
  lng: number;
}

function distanceKm(a: Coords, b: Coords): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// Is `hour` within [start, end), handling windows that wrap past midnight?
function inQuietHours(hour: number, start: number, end: number): boolean {
  if (start === end) return false;
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}

function istanbulHour(): number {
  return Number(
    new Intl.DateTimeFormat('en-US', { hour: '2-digit', hour12: false, timeZone: TIME_ZONE }).format(
      new Date(),
    ),
  );
}

interface NotifyPayload {
  type: 'new_offer' | 'new_order' | 'pickup_reminder' | 'order_status' | 'system';
  title: string;
  body: string;
  data?: Record<string, string>;
}

// Create in-app notification docs + send Expo push, honoring users' opt-out.
async function notifyUsers(userIds: string[], payload: NotifyPayload): Promise<void> {
  const unique = [...new Set(userIds)].filter(Boolean);
  if (unique.length === 0) return;

  const messages: ExpoMessage[] = [];
  const batch = db.batch();

  for (const uid of unique) {
    const snap = await db.collection('users').doc(uid).get();
    if (!snap.exists) continue;
    const user = snap.data() as FirebaseFirestore.DocumentData;
    if (user.notificationPrefs && user.notificationPrefs.enabled === false) continue;

    const notifRef = db.collection('notifications').doc();
    batch.set(notifRef, {
      id: notifRef.id,
      userUid: uid,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      data: payload.data ?? {},
      read: false,
      createdAt: Date.now(),
    });

    for (const token of (user.pushTokens as string[] | undefined) ?? []) {
      messages.push({ to: token, title: payload.title, body: payload.body, data: payload.data });
    }
  }

  await batch.commit();
  await sendExpoPush(messages);
}

// New offer → smart-notify followers + users whose preferences match
// (category, radius, max price, quiet hours).
export const onOfferCreated = onDocumentCreated('offers/{offerId}', async (event) => {
  const offer = event.data?.data();
  if (!offer) return;

  const hour = istanbulHour();
  const recipients = new Set<string>();
  const passesQuiet = (p: FirebaseFirestore.DocumentData) =>
    !(p?.quietHours && inQuietHours(hour, p.quietHours.start, p.quietHours.end));

  // Followers explicitly opted in to this restaurant.
  const followers = await db
    .collection('users')
    .where('favoriteRestaurants', 'array-contains', offer.restaurantId)
    .get();
  followers.docs.forEach((d) => {
    const u = d.data();
    if (u.notificationPrefs?.enabled === false) return;
    if (!passesQuiet(u.notificationPrefs ?? {})) return;
    recipients.add(d.id);
  });

  // Users whose smart preferences match this deal.
  const enabledUsers = await db
    .collection('users')
    .where('notificationPrefs.enabled', '==', true)
    .get();
  for (const d of enabledUsers.docs) {
    const u = d.data();
    if (u.role !== 'customer') continue;
    const p = u.notificationPrefs ?? {};
    if (Array.isArray(p.categories) && p.categories.length > 0 && !p.categories.includes(offer.category)) continue;
    if (p.maxPrice != null && offer.discountedPrice > p.maxPrice) continue;
    if (u.location && offer.restaurantLocation && distanceKm(u.location, offer.restaurantLocation) > (p.radiusKm ?? 5)) continue;
    if (!passesQuiet(p)) continue;
    recipients.add(d.id);
  }

  await notifyUsers([...recipients], {
    type: 'new_offer',
    title: offer.restaurantName || 'Yeni fırsat',
    body: `${offer.title} • ₺${offer.discountedPrice}`,
    data: { offerId: event.params.offerId, type: 'new_offer' },
  });
});

// Award referral bonus to both users when a referred profile is created.
export const onUserCreated = onDocumentCreated('users/{uid}', async (event) => {
  const user = event.data?.data();
  if (!user?.referredBy) return;
  const referrerRef = db.collection('users').doc(user.referredBy);
  const newUserRef = db.collection('users').doc(event.params.uid);
  await Promise.all([
    referrerRef.update({ loyaltyPoints: FieldValue.increment(REFERRAL_BONUS) }).catch(() => undefined),
    newUserRef.update({ loyaltyPoints: FieldValue.increment(REFERRAL_BONUS) }).catch(() => undefined),
  ]);
});

// New order → notify the restaurant owner.
export const onOrderCreated = onDocumentCreated('orders/{orderId}', async (event) => {
  const order = event.data?.data();
  if (!order) return;

  const rest = await db.collection('restaurants').doc(order.restaurantId).get();
  if (!rest.exists) return;
  const ownerUid = (rest.data() as FirebaseFirestore.DocumentData).ownerUid as string;

  await notifyUsers([ownerUid], {
    type: 'new_order',
    title: 'Yeni sipariş 🎉',
    body: `${order.offerTitle} ×${order.quantity}`,
    data: { orderId: event.params.orderId, type: 'new_order' },
  });
});

// New review → recompute the restaurant's rating aggregate (clients can't write
// to another business's doc, so this runs server-side).
export const onReviewCreated = onDocumentCreated('reviews/{reviewId}', async (event) => {
  const review = event.data?.data();
  if (!review) return;

  const restRef = db.collection('restaurants').doc(review.restaurantId);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(restRef);
    if (!snap.exists) return;
    const r = snap.data() as FirebaseFirestore.DocumentData;
    const prevCount = r.totalRatings ?? 0;
    const total = prevCount + 1;
    const rating = ((r.rating ?? 0) * prevCount + review.rating) / total;
    tx.update(restRef, { totalRatings: total, rating: Math.round(rating * 10) / 10 });
  });
});

// Order status changes drive inventory + loyalty/reliability.
export const onOrderUpdated = onDocumentUpdated('orders/{orderId}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status === after.status) return;

  const customerRef = db.collection('users').doc(after.customerUid);
  const qty = after.quantity ?? 1;

  if (after.status === 'cancelled') {
    // Restock the offer's inventory (clients can't raise quantity safely).
    const offerRef = db.collection('offers').doc(after.offerId);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(offerRef);
      if (!snap.exists) return;
      const offer = snap.data() as FirebaseFirestore.DocumentData;
      const remaining = (offer.quantityRemaining ?? 0) + qty;
      const restock =
        offer.status === 'soldout' && remaining > 0 && Date.now() < offer.pickupWindow.end;
      tx.update(offerRef, { quantityRemaining: remaining, status: restock ? 'active' : offer.status });
    });
  } else if (after.status === 'picked_up') {
    // Reward the customer: loyalty points, impact counters, small reliability bump.
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(customerRef);
      if (!snap.exists) return;
      const u = snap.data() as FirebaseFirestore.DocumentData;
      tx.update(customerRef, {
        loyaltyPoints: (u.loyaltyPoints ?? 0) + LOYALTY_PER_MEAL * qty,
        mealsSaved: (u.mealsSaved ?? 0) + qty,
        moneySaved: (u.moneySaved ?? 0) + (after.savings ?? 0),
        co2SavedKg: Math.round(((u.co2SavedKg ?? 0) + qty * 2.5) * 10) / 10,
        reliabilityScore: Math.min(100, (u.reliabilityScore ?? 100) + 1),
      });
    });
  } else if (after.status === 'no_show') {
    // Penalize reliability (protects restaurants from repeat no-shows).
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(customerRef);
      if (!snap.exists) return;
      const u = snap.data() as FirebaseFirestore.DocumentData;
      tx.update(customerRef, {
        reliabilityScore: Math.max(0, (u.reliabilityScore ?? 100) - NO_SHOW_PENALTY),
      });
    });
  }
});

// Auto-expire offers whose pickup window has ended.
export const expireOffers = onSchedule('every 15 minutes', async () => {
  const now = Date.now();
  const snap = await db.collection('offers').where('status', '==', 'active').get();
  const batch = db.batch();
  let count = 0;
  snap.docs.forEach((d) => {
    const o = d.data();
    if (o.pickupWindow?.end && o.pickupWindow.end < now) {
      batch.update(d.ref, { status: 'expired' });
      count += 1;
    }
  });
  if (count > 0) await batch.commit();
  logger.info(`Expired ${count} offers`);
});

// Remind customers ~30 min before their pickup window closes (once).
export const pickupReminders = onSchedule('every 15 minutes', async () => {
  const now = Date.now();
  const soon = now + 30 * 60 * 1000;
  const snap = await db.collection('orders').where('status', '==', 'reserved').get();

  for (const d of snap.docs) {
    const o = d.data();
    if (o.reminded) continue;
    if (o.pickupWindow?.end && o.pickupWindow.end > now && o.pickupWindow.end <= soon) {
      await d.ref.update({ reminded: true });
      await notifyUsers([o.customerUid], {
        type: 'pickup_reminder',
        title: 'Teslim zamanı yaklaşıyor ⏰',
        body: `${o.offerTitle} — kod: ${o.pickupCode}`,
        data: { orderId: d.id, type: 'pickup_reminder' },
      });
    }
  }
});

// Hourly: post a fresh offer from each active recurring template scheduled for
// the current Istanbul hour.
export const postScheduledOffers = onSchedule(
  { schedule: 'every 1 hours', timeZone: TIME_ZONE },
  async () => {
    const hour = istanbulHour();
    const snap = await db
      .collection('offerTemplates')
      .where('active', '==', true)
      .where('postHour', '==', hour)
      .get();

    const now = Date.now();
    let count = 0;
    for (const d of snap.docs) {
      const tpl = d.data();
      const ref = db.collection('offers').doc();
      await ref.set({
        id: ref.id,
        restaurantId: tpl.restaurantId,
        restaurantName: tpl.restaurantName,
        restaurantLocation: tpl.restaurantLocation,
        title: tpl.title,
        description: tpl.description,
        category: tpl.category,
        type: tpl.type,
        originalPrice: tpl.originalPrice,
        discountedPrice: tpl.discountedPrice,
        quantityTotal: tpl.quantityTotal,
        quantityRemaining: tpl.quantityTotal,
        imageUrl: null,
        pickupWindow: { start: now, end: now + (tpl.durationHours ?? 2) * 3600 * 1000 },
        allergens: tpl.allergens ?? [],
        status: 'active',
        createdAt: now,
      });
      count += 1;
    }
    logger.info(`Posted ${count} scheduled offers for hour ${hour}`);
  },
);
