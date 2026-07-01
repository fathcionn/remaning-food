// Demo Mode backend — mirrors the Firestore repositories using the in-memory
// store, including the side-effects the Cloud Functions normally perform
// (notifications, loyalty, reliability, restock, rating, referral).

import { DEFAULT_RADIUS_KM } from '@/constants/config';
import { effectiveStatus, generatePickupCode } from '@/lib/firebase/helpers';
import i18n from '@/lib/i18n';
import { distanceKm } from '@/lib/utils/geo';
import {
  AppNotification,
  AppUser,
  Charity,
  Offer,
  OfferTemplate,
  Order,
  PaymentMethod,
  Restaurant,
  Review,
} from '@/types/models';

type NewRestaurantData = Omit<
  Restaurant,
  | 'id'
  | 'ownerUid'
  | 'rating'
  | 'totalRatings'
  | 'isActive'
  | 'totalMealsRescued'
  | 'revenueRecovered'
  | 'createdAt'
>;

import { findById, getAll, insert, patch, remove, subscribe } from './store';

const rid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const byNewest = <T extends { createdAt: number }>(a: T, b: T) => b.createdAt - a.createdAt;

function withReason(reason: string) {
  const e = new Error(reason) as Error & { reason: string };
  e.reason = reason;
  return e;
}

function addNotification(
  userUid: string,
  type: AppNotification['type'],
  title: string,
  body: string,
  data: Record<string, string>,
) {
  insert('notifications', {
    id: rid('n'),
    userUid,
    type,
    title,
    body,
    data,
    read: false,
    createdAt: Date.now(),
  });
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
let currentUid: string | null = null;
const authListeners = new Set<() => void>();
const emitAuth = () => authListeners.forEach((cb) => cb());

export function demoCurrentUid() {
  return currentUid;
}

export function listenDemoAuth(cb: (profile: AppUser | null) => void): () => void {
  const fire = () => cb(currentUid ? findById<AppUser>('users', currentUid) : null);
  authListeners.add(fire);
  const unsubUsers = subscribe('users', fire); // reflect live profile edits
  fire();
  return () => {
    authListeners.delete(fire);
    unsubUsers();
  };
}

export async function demoSignIn(email: string): Promise<void> {
  const user = getAll<AppUser>('users').find((u) => u.email === email.toLowerCase());
  if (!user) throw Object.assign(new Error('invalid'), { code: 'auth/invalid-credential' });
  currentUid = user.uid;
  emitAuth();
}

export async function demoSignUp(p: {
  name: string;
  email: string;
  role: AppUser['role'];
  phone?: string | null;
  referredBy?: string | null;
}): Promise<void> {
  const email = p.email.toLowerCase();
  if (getAll<AppUser>('users').some((u) => u.email === email)) {
    throw Object.assign(new Error('exists'), { code: 'auth/email-already-in-use' });
  }
  const uid = rid('demo');
  const user: AppUser = {
    uid,
    name: p.name,
    email,
    phone: p.phone ?? null,
    role: p.role,
    favoriteRestaurants: [],
    pushTokens: [],
    location: { lat: 41.0082, lng: 28.9784 },
    notificationPrefs: { enabled: true, categories: [], radiusKm: 5, maxPrice: null, quietHours: null },
    reliabilityScore: 100,
    mealsSaved: 0,
    moneySaved: 0,
    co2SavedKg: 0,
    loyaltyPoints: 0,
    referralCode: rid('REF').toUpperCase().slice(0, 6),
    referredBy: p.referredBy ?? null,
    createdAt: Date.now(),
  };
  insert('users', user);
  if (p.referredBy) {
    const ref = findById<AppUser>('users', p.referredBy);
    if (ref) patch('users', ref.uid, { loyaltyPoints: ref.loyaltyPoints + 50 });
    patch('users', uid, { loyaltyPoints: 50 });
  }
  currentUid = uid;
  emitAuth();
}

export async function demoSignOut(): Promise<void> {
  currentUid = null;
  emitAuth();
}

// Demo phone login: any 6-digit code is accepted. Signs in an existing user with
// this phone, or creates a new account (defaults to customer) on first use.
export async function demoVerifyPhone(phone: string, role: AppUser['role']): Promise<void> {
  const normalized = phone.replace(/\s+/g, '');
  let user = getAll<AppUser>('users').find((u) => u.phone === normalized);
  if (!user) {
    const uid = rid('demo');
    user = {
      uid,
      name: normalized,
      email: null,
      phone: normalized,
      role,
      favoriteRestaurants: [],
      pushTokens: [],
      location: { lat: 41.0082, lng: 28.9784 },
      notificationPrefs: { enabled: true, categories: [], radiusKm: 5, maxPrice: null, quietHours: null },
      reliabilityScore: 100,
      mealsSaved: 0,
      moneySaved: 0,
      co2SavedKg: 0,
      loyaltyPoints: 0,
      referralCode: rid('REF').toUpperCase().slice(0, 6),
      referredBy: null,
      createdAt: Date.now(),
    };
    insert('users', user);
  }
  currentUid = user.uid;
  emitAuth();
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
export async function createUserProfile(): Promise<void> {
  // Demo sign-up already inserts the user; nothing to do.
}

export async function fetchUserProfile(uid: string): Promise<AppUser | null> {
  return findById<AppUser>('users', uid);
}

export async function updateUserProfile(uid: string, p: Partial<AppUser>): Promise<void> {
  patch('users', uid, p as Record<string, unknown>);
}

export async function setFavorite(uid: string, restaurantId: string, favorite: boolean): Promise<void> {
  const u = findById<AppUser>('users', uid);
  if (!u) return;
  const set = new Set(u.favoriteRestaurants ?? []);
  if (favorite) set.add(restaurantId);
  else set.delete(restaurantId);
  patch('users', uid, { favoriteRestaurants: [...set] });
}

export async function resolveReferralCode(code: string): Promise<string | null> {
  const c = code.trim().toUpperCase();
  return getAll<AppUser>('users').find((u) => u.referralCode === c)?.uid ?? null;
}

// ---------------------------------------------------------------------------
// Restaurants
// ---------------------------------------------------------------------------
export async function getRestaurant(id: string): Promise<Restaurant | null> {
  return findById<Restaurant>('restaurants', id);
}
export function listenRestaurant(id: string, cb: (r: Restaurant | null) => void) {
  return subscribe('restaurants', () => cb(findById<Restaurant>('restaurants', id)));
}
export function listenRestaurantByOwner(ownerUid: string, cb: (r: Restaurant | null) => void) {
  return subscribe('restaurants', () =>
    cb(getAll<Restaurant>('restaurants').find((r) => r.ownerUid === ownerUid) ?? null),
  );
}
export async function getRestaurantByOwner(ownerUid: string): Promise<Restaurant | null> {
  return getAll<Restaurant>('restaurants').find((r) => r.ownerUid === ownerUid) ?? null;
}
export async function createRestaurant(ownerUid: string, data: NewRestaurantData): Promise<string> {
  const id = rid('rest');
  insert('restaurants', {
    id,
    ownerUid,
    rating: 0,
    totalRatings: 0,
    isActive: true,
    totalMealsRescued: 0,
    revenueRecovered: 0,
    createdAt: Date.now(),
    ...data,
  });
  return id;
}
export async function updateRestaurant(id: string, p: Partial<Restaurant>) {
  patch('restaurants', id, p as Record<string, unknown>);
}

// ---------------------------------------------------------------------------
// Offers
// ---------------------------------------------------------------------------
export function listenActiveOffers(cb: (offers: Offer[]) => void) {
  return subscribe('offers', () =>
    cb(getAll<Offer>('offers').filter((o) => o.status === 'active').sort(byNewest)),
  );
}
export function listenRestaurantOffers(restaurantId: string, cb: (offers: Offer[]) => void) {
  return subscribe('offers', () =>
    cb(getAll<Offer>('offers').filter((o) => o.restaurantId === restaurantId).sort(byNewest)),
  );
}
export function listenOffer(id: string, cb: (o: Offer | null) => void) {
  return subscribe('offers', () => cb(findById<Offer>('offers', id)));
}
export async function getOffer(id: string) {
  return findById<Offer>('offers', id);
}
export async function createOffer(data: Omit<Offer, 'id' | 'quantityRemaining' | 'status' | 'createdAt'>) {
  const id = rid('offer');
  insert('offers', {
    id,
    quantityRemaining: data.quantityTotal,
    status: 'active',
    createdAt: Date.now(),
    ...data,
  });
  notifyNewOffer(id, data);
  return id;
}

// Mirrors the onOfferCreated Cloud Function: notify explicit followers AND any
// customer whose notification preferences (category / max price / radius) match.
function notifyNewOffer(offerId: string, data: Omit<Offer, 'id' | 'quantityRemaining' | 'status' | 'createdAt'>) {
  const recipients = new Set<string>();
  getAll<AppUser>('users').forEach((u) => {
    const follows = (u.favoriteRestaurants ?? []).includes(data.restaurantId);
    if (follows) {
      recipients.add(u.uid);
      return;
    }
    if (u.role !== 'customer') return;
    const p = u.notificationPrefs;
    if (!p || p.enabled === false) return;
    if (p.categories.length > 0 && !p.categories.includes(data.category)) return;
    if (p.maxPrice != null && data.discountedPrice > p.maxPrice) return;
    if (
      u.location &&
      data.restaurantLocation &&
      distanceKm(u.location, data.restaurantLocation) > (p.radiusKm ?? DEFAULT_RADIUS_KM)
    ) {
      return;
    }
    recipients.add(u.uid);
  });

  const title = i18n.t('notif.newOfferTitle', { restaurant: data.restaurantName ?? '' });
  const body = i18n.t('notif.newOfferBody', { title: data.title, price: `₺${data.discountedPrice}` });
  recipients.forEach((uid) => addNotification(uid, 'new_offer', title, body, { offerId, type: 'new_offer' }));
}
export async function updateOffer(id: string, p: Partial<Offer>) {
  patch('offers', id, p as Record<string, unknown>);
}
export async function endOfferEarly(id: string) {
  patch('offers', id, { status: 'ended' });
}
export async function adjustQuantity(offer: Offer, newTotal: number) {
  const delta = newTotal - offer.quantityTotal;
  const remaining = Math.max(0, offer.quantityRemaining + delta);
  patch('offers', offer.id, {
    quantityTotal: newTotal,
    quantityRemaining: remaining,
    status: remaining > 0 && offer.status === 'soldout' ? 'active' : offer.status,
  });
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export async function reserveOffer(p: {
  offerId: string;
  customerUid: string;
  quantity: number;
  paymentMethod: PaymentMethod;
}): Promise<Order> {
  const offer = findById<Offer>('offers', p.offerId);
  if (!offer) throw withReason('not-found');
  if (effectiveStatus(offer) !== 'active') throw withReason('not-available');
  if (offer.quantityRemaining < p.quantity) throw withReason('sold-out');

  const remaining = offer.quantityRemaining - p.quantity;
  patch('offers', offer.id, { quantityRemaining: remaining, status: remaining === 0 ? 'soldout' : 'active' });

  const order: Order = {
    id: rid('order'),
    offerId: offer.id,
    restaurantId: offer.restaurantId,
    customerUid: p.customerUid,
    offerTitle: offer.title,
    restaurantName: offer.restaurantName ?? '',
    category: offer.category,
    quantity: p.quantity,
    totalPrice: offer.discountedPrice * p.quantity,
    savings: Math.max(0, offer.originalPrice - offer.discountedPrice) * p.quantity,
    status: 'reserved',
    pickupCode: generatePickupCode(),
    paymentMethod: p.paymentMethod,
    pickupWindow: offer.pickupWindow,
    createdAt: Date.now(),
    pickedUpAt: null,
  };
  insert('orders', order);

  const rest = findById<{ ownerUid: string }>('restaurants', offer.restaurantId);
  if (rest) {
    addNotification(
      rest.ownerUid,
      'new_order',
      i18n.t('notif.newOrderTitle'),
      i18n.t('notif.newOrderBody', { title: offer.title, qty: p.quantity }),
      { orderId: order.id, type: 'new_order' },
    );
  }
  return order;
}

export function listenCustomerOrders(customerUid: string, cb: (orders: Order[]) => void) {
  return subscribe('orders', () =>
    cb(getAll<Order>('orders').filter((o) => o.customerUid === customerUid).sort(byNewest)),
  );
}
export function listenRestaurantOrders(restaurantId: string, cb: (orders: Order[]) => void) {
  return subscribe('orders', () =>
    cb(getAll<Order>('orders').filter((o) => o.restaurantId === restaurantId).sort(byNewest)),
  );
}
export function listenOrder(id: string, cb: (o: Order | null) => void) {
  return subscribe('orders', () => cb(findById<Order>('orders', id)));
}
export async function getOrder(id: string) {
  return findById<Order>('orders', id);
}

export async function confirmPickup(orderId: string): Promise<Order> {
  const order = findById<Order>('orders', orderId);
  if (!order) throw withReason('not-found');
  if (order.status === 'picked_up') return order;
  patch('orders', orderId, { status: 'picked_up', pickedUpAt: Date.now() });

  const u = findById<AppUser>('users', order.customerUid);
  if (u) {
    patch('users', u.uid, {
      loyaltyPoints: u.loyaltyPoints + 10 * order.quantity,
      mealsSaved: u.mealsSaved + order.quantity,
      moneySaved: u.moneySaved + order.savings,
      co2SavedKg: Math.round((u.co2SavedKg + order.quantity * 2.5) * 10) / 10,
      reliabilityScore: Math.min(100, u.reliabilityScore + 1),
    });
  }
  return findById<Order>('orders', orderId) as Order;
}

export async function markOrderPaid(orderId: string, _reference?: string): Promise<void> {
  const order = findById<Order>('orders', orderId);
  if (!order || order.status !== 'reserved') return;
  patch('orders', orderId, { status: 'paid' });
}

export async function markNoShow(orderId: string): Promise<void> {
  const order = findById<Order>('orders', orderId);
  if (!order) return;
  patch('orders', orderId, { status: 'no_show' });
  const u = findById<AppUser>('users', order.customerUid);
  if (u) patch('users', u.uid, { reliabilityScore: Math.max(0, u.reliabilityScore - 10) });
}

export async function cancelOrder(orderId: string): Promise<void> {
  const order = findById<Order>('orders', orderId);
  if (!order || (order.status !== 'reserved' && order.status !== 'paid')) return;
  patch('orders', orderId, { status: 'cancelled' });
  const offer = findById<Offer>('offers', order.offerId);
  if (offer) {
    const remaining = offer.quantityRemaining + order.quantity;
    const restock = offer.status === 'soldout' && remaining > 0 && Date.now() < offer.pickupWindow.end;
    patch('offers', offer.id, { quantityRemaining: remaining, status: restock ? 'active' : offer.status });
  }
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function addReview(data: Omit<Review, 'id' | 'createdAt'>): Promise<string> {
  const id = rid('rev');
  insert('reviews', { id, createdAt: Date.now(), ...data });
  const r = findById<{ rating: number; totalRatings: number }>('restaurants', data.restaurantId);
  if (r) {
    const total = (r.totalRatings ?? 0) + 1;
    const rating = ((r.rating ?? 0) * (r.totalRatings ?? 0) + data.rating) / total;
    patch('restaurants', data.restaurantId, { totalRatings: total, rating: Math.round(rating * 10) / 10 });
  }
  return id;
}
export async function hasReviewForOrder(orderId: string): Promise<boolean> {
  return getAll<Review>('reviews').some((r) => r.orderId === orderId);
}
export function listenRestaurantReviews(restaurantId: string, cb: (reviews: Review[]) => void) {
  return subscribe('reviews', () =>
    cb(getAll<Review>('reviews').filter((r) => r.restaurantId === restaurantId).sort(byNewest)),
  );
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export function listenNotifications(userUid: string, cb: (items: AppNotification[]) => void) {
  return subscribe('notifications', () =>
    cb(getAll<AppNotification>('notifications').filter((n) => n.userUid === userUid).sort(byNewest)),
  );
}
export async function markNotificationRead(id: string) {
  patch('notifications', id, { read: true });
}

// ---------------------------------------------------------------------------
// Charities
// ---------------------------------------------------------------------------
export function listenCharities(cb: (items: Charity[]) => void) {
  return subscribe('charities', () => cb(getAll<Charity>('charities')));
}
export async function donateOffer(offerId: string, charityId: string) {
  patch('offers', offerId, { donatedTo: charityId, status: 'ended' });
}

// ---------------------------------------------------------------------------
// Offer templates
// ---------------------------------------------------------------------------
export async function createOfferTemplate(data: Omit<OfferTemplate, 'id' | 'createdAt' | 'active'>) {
  const id = rid('tpl');
  insert('offerTemplates', { id, active: true, createdAt: Date.now(), ...data });
  return id;
}
export function listenRestaurantTemplates(restaurantId: string, cb: (templates: OfferTemplate[]) => void) {
  return subscribe('offerTemplates', () =>
    cb(getAll<OfferTemplate>('offerTemplates').filter((t) => t.restaurantId === restaurantId).sort(byNewest)),
  );
}
export async function setTemplateActive(id: string, active: boolean) {
  patch('offerTemplates', id, { active });
}
export async function deleteOfferTemplate(id: string) {
  remove('offerTemplates', id);
}
