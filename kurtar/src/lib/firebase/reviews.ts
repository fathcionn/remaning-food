import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { Review } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

export type NewReview = Omit<Review, 'id' | 'createdAt'>;

export async function addReview(data: NewReview): Promise<string> {
  if (DEMO_MODE) return demo.addReview(data);
  const ref = doc(collection(db, 'reviews'));
  const review: Review = { id: ref.id, createdAt: Date.now(), ...data };
  // The onReviewCreated Cloud Function updates the restaurant's rating aggregate.
  await setDoc(ref, review);
  return ref.id;
}

// Whether this order has already been reviewed (prevents double-rating without
// needing to write a flag onto the order doc).
export async function hasReviewForOrder(orderId: string): Promise<boolean> {
  if (DEMO_MODE) return demo.hasReviewForOrder(orderId);
  const q = query(collection(db, 'reviews'), where('orderId', '==', orderId), limit(1));
  const snap = await getDocs(q);
  return !snap.empty;
}

export function listenRestaurantReviews(
  restaurantId: string,
  cb: (reviews: Review[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurantReviews(restaurantId, cb);
  const q = query(
    collection(db, 'reviews'),
    where('restaurantId', '==', restaurantId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Review>(d))), onError);
}
