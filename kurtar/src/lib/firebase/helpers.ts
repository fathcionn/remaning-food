import { DocumentSnapshot, QueryDocumentSnapshot } from 'firebase/firestore';

import { PICKUP_CODE_LENGTH } from '@/constants/config';
import { Offer, OfferStatus } from '@/types/models';

// Attach the Firestore doc id to the document data.
export function withId<T>(snap: QueryDocumentSnapshot | DocumentSnapshot): T {
  return { id: snap.id, ...(snap.data() as object) } as T;
}

// Unambiguous code alphabet (no 0/O, 1/I) for easy reading at the counter.
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generatePickupCode(len = PICKUP_CODE_LENGTH): string {
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

// Display status — treat a stored 'active' offer as expired once its pickup
// window has ended (a scheduled Cloud Function persists this later).
export function effectiveStatus(offer: Offer, now = Date.now()): OfferStatus {
  if (offer.status === 'ended' || offer.status === 'expired') return offer.status;
  if (now > offer.pickupWindow.end) return 'expired';
  if (offer.quantityRemaining <= 0) return 'soldout';
  return offer.status;
}

export function isOfferAvailable(offer: Offer, now = Date.now()): boolean {
  return effectiveStatus(offer, now) === 'active';
}

// CO₂ avoided per rescued meal (kg CO₂e) — common industry estimate.
export const CO2_PER_MEAL_KG = 2.5;
