import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  updateDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { Offer, Order, PaymentMethod } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { effectiveStatus, generatePickupCode, withId } from './helpers';

export type ReserveReason = 'not-found' | 'not-available' | 'sold-out';
export class ReserveError extends Error {
  constructor(public reason: ReserveReason) {
    super(reason);
    this.name = 'ReserveError';
  }
}

/**
 * Atomically reserve `quantity` units of an offer. The Firestore transaction
 * guarantees two customers can't claim the same last item (no overselling):
 * if quantity hits 0 the offer flips to `soldout` in the same atomic write.
 */
export async function reserveOffer(params: {
  offerId: string;
  customerUid: string;
  quantity: number;
  paymentMethod: PaymentMethod;
}): Promise<Order> {
  if (DEMO_MODE) {
    try {
      return await demo.reserveOffer(params);
    } catch (e) {
      throw new ReserveError(((e as { reason?: ReserveReason }).reason ?? 'not-available'));
    }
  }
  const { offerId, customerUid, quantity, paymentMethod } = params;
  return runTransaction(db, async (tx) => {
    const offerRef = doc(db, 'offers', offerId);
    const offerSnap = await tx.get(offerRef);
    if (!offerSnap.exists()) throw new ReserveError('not-found');

    const offer = withId<Offer>(offerSnap);
    const now = Date.now();
    if (effectiveStatus(offer, now) !== 'active') throw new ReserveError('not-available');
    if (offer.quantityRemaining < quantity) throw new ReserveError('sold-out');

    const remaining = offer.quantityRemaining - quantity;
    tx.update(offerRef, {
      quantityRemaining: remaining,
      status: remaining === 0 ? 'soldout' : 'active',
    });

    const orderRef = doc(collection(db, 'orders'));
    const order: Order = {
      id: orderRef.id,
      offerId: offer.id,
      restaurantId: offer.restaurantId,
      customerUid,
      offerTitle: offer.title,
      restaurantName: offer.restaurantName ?? '',
      category: offer.category,
      quantity,
      totalPrice: offer.discountedPrice * quantity,
      savings: Math.max(0, offer.originalPrice - offer.discountedPrice) * quantity,
      status: 'reserved',
      pickupCode: generatePickupCode(),
      paymentMethod,
      pickupWindow: offer.pickupWindow,
      createdAt: now,
      pickedUpAt: null,
    };
    tx.set(orderRef, order);
    return order;
  });
}

export function listenCustomerOrders(
  customerUid: string,
  cb: (orders: Order[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenCustomerOrders(customerUid, cb);
  const q = query(
    collection(db, 'orders'),
    where('customerUid', '==', customerUid),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Order>(d))), onError);
}

export function listenRestaurantOrders(
  restaurantId: string,
  cb: (orders: Order[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurantOrders(restaurantId, cb);
  const q = query(
    collection(db, 'orders'),
    where('restaurantId', '==', restaurantId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Order>(d))), onError);
}

export function listenOrder(id: string, cb: (order: Order | null) => void, onError?: (e: Error) => void) {
  if (DEMO_MODE) return demo.listenOrder(id, cb);
  return onSnapshot(
    doc(db, 'orders', id),
    (snap) => cb(snap.exists() ? withId<Order>(snap) : null),
    onError,
  );
}

export async function getOrder(id: string): Promise<Order | null> {
  if (DEMO_MODE) return demo.getOrder(id);
  const snap = await getDoc(doc(db, 'orders', id));
  return snap.exists() ? withId<Order>(snap) : null;
}

export type PickupReason = 'not-found' | 'already-done' | 'invalid';
export class PickupError extends Error {
  constructor(public reason: PickupReason) {
    super(reason);
    this.name = 'PickupError';
  }
}

// Restaurant confirms a pickup (the UI matches a scanned/typed code to an order).
export async function confirmPickup(orderId: string): Promise<Order> {
  if (DEMO_MODE) return demo.confirmPickup(orderId);
  return runTransaction(db, async (tx) => {
    const orderRef = doc(db, 'orders', orderId);
    const snap = await tx.get(orderRef);
    if (!snap.exists()) throw new PickupError('not-found');
    const order = withId<Order>(snap);
    if (order.status === 'picked_up') throw new PickupError('already-done');
    if (order.status === 'cancelled' || order.status === 'no_show') {
      throw new PickupError('invalid');
    }
    const pickedUpAt = Date.now();
    tx.update(orderRef, { status: 'picked_up', pickedUpAt });
    return { ...order, status: 'picked_up', pickedUpAt };
  });
}

// Flip an order to 'paid' after an online charge settles. In demo this updates
// the in-memory order; in production the gateway confirms server-side (webhook →
// Cloud Function), so the client does not write the status here.
export async function markOrderPaid(orderId: string, reference?: string): Promise<void> {
  if (DEMO_MODE) return demo.markOrderPaid(orderId, reference);
}

// Restaurant marks a reserved order as a no-show (a Cloud Function lowers the
// customer's reliability score).
export async function markNoShow(orderId: string): Promise<void> {
  if (DEMO_MODE) return demo.markNoShow(orderId);
  await updateDoc(doc(db, 'orders', orderId), { status: 'no_show' });
}

// Customer cancels a reservation. We only release the order here (security rules
// forbid customers raising an offer's quantity). An `onOrderCancelled` Cloud
// Function restocks the offer's inventory server-side.
export async function cancelOrder(orderId: string): Promise<void> {
  if (DEMO_MODE) return demo.cancelOrder(orderId);
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, 'orders', orderId);
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists()) return;
    const order = withId<Order>(orderSnap);
    if (order.status !== 'reserved' && order.status !== 'paid') return;
    tx.update(orderRef, { status: 'cancelled' });
  });
}
