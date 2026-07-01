import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { DEFAULT_RADIUS_KM } from '@/constants/config';
import { AppUser, NotificationPrefs, Role } from '@/types/models';

import { DEMO_MODE, db } from './config';

export function defaultNotificationPrefs(): NotificationPrefs {
  return {
    enabled: true,
    categories: [], // [] = all categories
    radiusKm: DEFAULT_RADIUS_KM,
    maxPrice: null,
    quietHours: null,
  };
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeReferralCode(len = 6): string {
  let out = '';
  for (let i = 0; i < len; i += 1) out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return out;
}

// Resolve a referral code to the referrer's uid (null if not found).
export async function resolveReferralCode(code: string): Promise<string | null> {
  if (DEMO_MODE) return demo.resolveReferralCode(code);
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return null;
  const q = query(collection(db, 'users'), where('referralCode', '==', trimmed), limit(1));
  const snap = await getDocs(q);
  return snap.empty ? null : snap.docs[0].id;
}

// Stored shape mirrors the domain type (timestamps = epoch ms, coords = {lat,lng}),
// so no Firestore Timestamp/GeoPoint conversion is needed.
export async function createUserProfile(params: {
  uid: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: Role;
  referredBy?: string | null;
}): Promise<void> {
  if (DEMO_MODE) return demo.createUserProfile();
  const ref = doc(db, 'users', params.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return; // don't overwrite an existing profile

  const user: AppUser = {
    uid: params.uid,
    name: params.name,
    email: params.email,
    phone: params.phone,
    role: params.role,
    favoriteRestaurants: [],
    pushTokens: [],
    location: null,
    notificationPrefs: defaultNotificationPrefs(),
    reliabilityScore: 100,
    mealsSaved: 0,
    moneySaved: 0,
    co2SavedKg: 0,
    loyaltyPoints: 0,
    referralCode: makeReferralCode(),
    referredBy: params.referredBy ?? null,
    createdAt: Date.now(),
  };
  await setDoc(ref, user);
}

export async function fetchUserProfile(uid: string): Promise<AppUser | null> {
  if (DEMO_MODE) return demo.fetchUserProfile(uid);
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as AppUser) : null;
}

export async function updateUserProfile(uid: string, patch: Partial<AppUser>): Promise<void> {
  if (DEMO_MODE) return demo.updateUserProfile(uid, patch);
  await updateDoc(doc(db, 'users', uid), patch);
}

// Follow / unfollow a restaurant (drives smart "new deal" notifications).
export async function setFavorite(
  uid: string,
  restaurantId: string,
  favorite: boolean,
): Promise<void> {
  if (DEMO_MODE) return demo.setFavorite(uid, restaurantId, favorite);
  await updateDoc(doc(db, 'users', uid), {
    favoriteRestaurants: favorite ? arrayUnion(restaurantId) : arrayRemove(restaurantId),
  });
}
