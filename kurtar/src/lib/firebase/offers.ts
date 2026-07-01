import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { Offer } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

const col = () => collection(db, 'offers');
const ref = (id: string) => doc(db, 'offers', id);

// All currently-active offers (time-expiry is filtered client-side via
// effectiveStatus). Used by the customer home list + map.
export function listenActiveOffers(cb: (offers: Offer[]) => void, onError?: (e: Error) => void) {
  if (DEMO_MODE) return demo.listenActiveOffers(cb);
  const q = query(col(), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Offer>(d))), onError);
}

// Every offer for one restaurant (all statuses) — restaurant management view.
export function listenRestaurantOffers(
  restaurantId: string,
  cb: (offers: Offer[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurantOffers(restaurantId, cb);
  const q = query(col(), where('restaurantId', '==', restaurantId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Offer>(d))), onError);
}

export function listenOffer(id: string, cb: (offer: Offer | null) => void, onError?: (e: Error) => void) {
  if (DEMO_MODE) return demo.listenOffer(id, cb);
  return onSnapshot(ref(id), (snap) => cb(snap.exists() ? withId<Offer>(snap) : null), onError);
}

export async function getOffer(id: string): Promise<Offer | null> {
  if (DEMO_MODE) return demo.getOffer(id);
  const snap = await getDoc(ref(id));
  return snap.exists() ? withId<Offer>(snap) : null;
}

export type NewOffer = Omit<Offer, 'id' | 'quantityRemaining' | 'status' | 'createdAt'>;

export async function createOffer(data: NewOffer): Promise<string> {
  if (DEMO_MODE) return demo.createOffer(data);
  const newRef = doc(col());
  const offer: Offer = {
    id: newRef.id,
    quantityRemaining: data.quantityTotal,
    status: 'active',
    createdAt: Date.now(),
    ...data,
  };
  await setDoc(newRef, offer);
  return newRef.id;
}

export async function updateOffer(id: string, patch: Partial<Offer>): Promise<void> {
  if (DEMO_MODE) return demo.updateOffer(id, patch);
  await updateDoc(ref(id), patch);
}

// Restaurant ends a deal before its window closes.
export async function endOfferEarly(id: string): Promise<void> {
  if (DEMO_MODE) return demo.endOfferEarly(id);
  await updateDoc(ref(id), { status: 'ended' });
}

// Adjust total quantity; bump remaining by the delta (never below 0).
export async function adjustQuantity(offer: Offer, newTotal: number): Promise<void> {
  if (DEMO_MODE) return demo.adjustQuantity(offer, newTotal);
  const delta = newTotal - offer.quantityTotal;
  const remaining = Math.max(0, offer.quantityRemaining + delta);
  await updateDoc(ref(offer.id), {
    quantityTotal: newTotal,
    quantityRemaining: remaining,
    status: remaining > 0 && offer.status === 'soldout' ? 'active' : offer.status,
  });
}
