import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { Restaurant } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

const col = () => collection(db, 'restaurants');
const ref = (id: string) => doc(db, 'restaurants', id);

export async function getRestaurant(id: string): Promise<Restaurant | null> {
  if (DEMO_MODE) return demo.getRestaurant(id);
  const snap = await getDoc(ref(id));
  return snap.exists() ? withId<Restaurant>(snap) : null;
}

export function listenRestaurant(
  id: string,
  cb: (r: Restaurant | null) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurant(id, cb);
  return onSnapshot(ref(id), (snap) => cb(snap.exists() ? withId<Restaurant>(snap) : null), onError);
}

export function listenRestaurantByOwner(
  ownerUid: string,
  cb: (r: Restaurant | null) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurantByOwner(ownerUid, cb);
  const q = query(col(), where('ownerUid', '==', ownerUid), limit(1));
  return onSnapshot(q, (snap) => cb(snap.empty ? null : withId<Restaurant>(snap.docs[0])), onError);
}

export async function getRestaurantByOwner(ownerUid: string): Promise<Restaurant | null> {
  if (DEMO_MODE) return demo.getRestaurantByOwner(ownerUid);
  const q = query(col(), where('ownerUid', '==', ownerUid), limit(1));
  const snap = await getDocs(q);
  return snap.empty ? null : withId<Restaurant>(snap.docs[0]);
}

export type NewRestaurant = Omit<
  Restaurant,
  'id' | 'ownerUid' | 'rating' | 'totalRatings' | 'isActive' | 'totalMealsRescued' | 'revenueRecovered' | 'createdAt'
>;

export async function createRestaurant(ownerUid: string, data: NewRestaurant): Promise<string> {
  if (DEMO_MODE) return demo.createRestaurant(ownerUid, data);
  const newRef = doc(col());
  const restaurant: Restaurant = {
    id: newRef.id,
    ownerUid,
    rating: 0,
    totalRatings: 0,
    isActive: true,
    totalMealsRescued: 0,
    revenueRecovered: 0,
    createdAt: Date.now(),
    ...data,
  };
  await setDoc(newRef, restaurant);
  return newRef.id;
}

export async function updateRestaurant(id: string, patch: Partial<Restaurant>): Promise<void> {
  if (DEMO_MODE) return demo.updateRestaurant(id, patch);
  await updateDoc(ref(id), patch);
}
