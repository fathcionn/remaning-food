// In-memory store powering Demo Mode (used when Firebase isn't configured).
// Gives the app pre-made accounts + seeded deals so it's fully usable with no
// backend. Data lives for the session and resets on a full reload.

import { AppUser, Charity, NotificationPrefs, Offer, Order, Restaurant, Review } from '@/types/models';

function demoPrefs(): NotificationPrefs {
  return { enabled: true, categories: [], radiusKm: 5, maxPrice: null, quietHours: null };
}

export type Coll =
  | 'users'
  | 'restaurants'
  | 'offers'
  | 'orders'
  | 'reviews'
  | 'notifications'
  | 'charities'
  | 'offerTemplates';

const data: Record<Coll, Record<string, unknown>[]> = {
  users: [],
  restaurants: [],
  offers: [],
  orders: [],
  reviews: [],
  notifications: [],
  charities: [],
  offerTemplates: [],
};

const subs: Record<Coll, Set<() => void>> = {
  users: new Set(),
  restaurants: new Set(),
  offers: new Set(),
  orders: new Set(),
  reviews: new Set(),
  notifications: new Set(),
  charities: new Set(),
  offerTemplates: new Set(),
};

function emit(c: Coll) {
  subs[c].forEach((cb) => cb());
}

export function getAll<T>(c: Coll): T[] {
  return data[c] as unknown as T[];
}

export function findById<T>(c: Coll, id: string): T | null {
  return (data[c].find((d) => keyOf(c, d) === id) ?? null) as T | null;
}

// The `users` collection is keyed by `uid`; every other collection by `id`.
// (AppUser has no `id` field — matching on `id` would silently never find a user.)
function keyOf(c: Coll, d: Record<string, unknown>): unknown {
  return c === 'users' ? d.uid : d.id;
}

export function insert(c: Coll, doc: object) {
  data[c] = [doc as Record<string, unknown>, ...data[c]];
  emit(c);
}

export function patch(c: Coll, id: string, p: object) {
  data[c] = data[c].map((d) =>
    keyOf(c, d) === id ? { ...d, ...(p as Record<string, unknown>) } : d,
  );
  emit(c);
}

export function remove(c: Coll, id: string) {
  data[c] = data[c].filter((d) => keyOf(c, d) !== id);
  emit(c);
}

// Subscribe to a collection; the callback fires immediately and after each change.
export function subscribe(c: Coll, cb: () => void): () => void {
  subs[c].add(cb);
  cb();
  return () => {
    subs[c].delete(cb);
  };
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------
const now = Date.now();
const hours = (n: number) => n * 3600 * 1000;

function makeUser(
  uid: string,
  name: string,
  email: string,
  role: AppUser['role'],
  referralCode: string,
): AppUser {
  return {
    uid,
    name,
    email,
    phone: null,
    role,
    favoriteRestaurants: [],
    pushTokens: [],
    location: { lat: 41.0082, lng: 28.9784 },
    notificationPrefs: demoPrefs(),
    reliabilityScore: 100,
    mealsSaved: 0,
    moneySaved: 0,
    co2SavedKg: 0,
    loyaltyPoints: 0,
    referralCode,
    referredBy: null,
    createdAt: now,
  };
}

const CHARITIES: Charity[] = [
  { id: 'ch_tider', name: 'TİDER', description: 'Temel İhtiyaç Derneği — gıda bankacılığı.', phone: '+902120000010', address: 'İstanbul' },
  { id: 'ch_kizilay', name: 'Kızılay Aşevi', description: 'İhtiyaç sahiplerine sıcak yemek.', phone: '+902120000011', address: 'İstanbul' },
];

const RESTAURANTS: { restaurant: Restaurant; offers: Offer[] }[] = [];

function addRestaurant(
  id: string,
  ownerUid: string,
  name: string,
  category: string,
  address: string,
  location: { lat: number; lng: number },
  offers: Array<Partial<Offer> & { id: string; title: string; type: Offer['type']; originalPrice: number; discountedPrice: number; quantityTotal: number; endIn: number; allergens: string[]; category: string }>,
) {
  const restaurant: Restaurant = {
    id,
    ownerUid,
    name,
    description: '',
    category,
    logoUrl: null,
    coverUrl: null,
    location,
    address,
    openingHours: {},
    phone: '+902120000000',
    rating: 0,
    totalRatings: 0,
    isActive: true,
    totalMealsRescued: 0,
    revenueRecovered: 0,
    createdAt: now,
  };
  const builtOffers: Offer[] = offers.map((o) => ({
    id: o.id,
    restaurantId: id,
    restaurantName: name,
    restaurantLocation: location,
    title: o.title,
    description: o.description ?? '',
    category: o.category,
    type: o.type,
    originalPrice: o.originalPrice,
    discountedPrice: o.discountedPrice,
    quantityTotal: o.quantityTotal,
    quantityRemaining: o.quantityTotal,
    imageUrl: null,
    pickupWindow: { start: now, end: now + o.endIn },
    allergens: o.allergens,
    status: 'active',
    createdAt: now,
  }));
  RESTAURANTS.push({ restaurant, offers: builtOffers });
}

addRestaurant('rest_firin', 'demo_firin', 'Altın Fırın', 'bakery', 'Beyoğlu, İstanbul', { lat: 41.015, lng: 28.975 }, [
  { id: 'firin_o1', title: 'Günün Ekmek Sürprizi', description: 'Gün sonu kalan çeşitli ekmek ve poğaçalar.', category: 'bakery', type: 'surprise_bag', originalPrice: 80, discountedPrice: 30, quantityTotal: 8, allergens: ['gluten', 'sesame'], endIn: hours(2) },
  { id: 'firin_o2', title: 'Taze Simit x6', description: '6 adet taze susamlı simit.', category: 'bakery', type: 'item', originalPrice: 60, discountedPrice: 25, quantityTotal: 5, allergens: ['gluten', 'sesame'], endIn: hours(1.5) },
]);
addRestaurant('rest_burger', 'demo_burger', 'Şahin Burger', 'savory', 'Şişli, İstanbul', { lat: 41.005, lng: 28.985 }, [
  { id: 'burger_o1', title: '2 Cheeseburger Menü', description: '2 cheeseburger + patates + içecek.', category: 'savory', type: 'item', originalPrice: 220, discountedPrice: 99, quantityTotal: 6, allergens: ['gluten', 'dairy'], endIn: hours(1) },
  { id: 'burger_o2', title: 'Sürpriz Burger Paketi', description: 'Akşamdan kalan burgerler, sürpriz içerik.', category: 'surprise', type: 'surprise_bag', originalPrice: 180, discountedPrice: 75, quantityTotal: 4, allergens: ['gluten', 'dairy', 'sesame'], endIn: hours(1.5) },
]);
addRestaurant('rest_tatli', 'demo_tatli', 'Tatlı Dünyası', 'sweets', 'Fatih, İstanbul', { lat: 41.003, lng: 28.97 }, [
  { id: 'tatli_o1', title: 'Karışık Tatlı Kutusu', description: 'Günün karışık tatlıları, sürpriz seçim.', category: 'surprise', type: 'surprise_bag', originalPrice: 150, discountedPrice: 60, quantityTotal: 5, allergens: ['gluten', 'dairy', 'eggs', 'nuts'], endIn: hours(3) },
  { id: 'tatli_o2', title: 'Donut x4', description: '4 adet çeşni donut.', category: 'sweets', type: 'item', originalPrice: 100, discountedPrice: 40, quantityTotal: 10, allergens: ['gluten', 'dairy', 'eggs'], endIn: hours(2) },
  { id: 'tatli_o3', title: 'Baklava 500g', description: 'Antep fıstıklı taze baklava.', category: 'sweets', type: 'item', originalPrice: 200, discountedPrice: 110, quantityTotal: 3, allergens: ['gluten', 'nuts'], endIn: hours(4) },
]);

data.charities = CHARITIES as unknown as Record<string, unknown>[];
data.users = [
  makeUser('demo_customer', 'Demo Müşteri', 'customer@kurtar.app', 'customer', 'DEMO01'),
  makeUser('demo_firin', 'Altın Fırın', 'firin@kurtar.app', 'restaurant', 'DEMO02'),
  makeUser('demo_burger', 'Şahin Burger', 'burger@kurtar.app', 'restaurant', 'DEMO03'),
  makeUser('demo_tatli', 'Tatlı Dünyası', 'tatli@kurtar.app', 'restaurant', 'DEMO04'),
] as unknown as Record<string, unknown>[];
data.restaurants = RESTAURANTS.map((r) => r.restaurant) as unknown as Record<string, unknown>[];
data.offers = RESTAURANTS.flatMap((r) => r.offers) as unknown as Record<string, unknown>[];

// --- Seed a little activity so no screen is empty on first login ---------------
// One completed (cash) order + one paid (card) order for the demo customer, a
// review, matching impact stats, and a couple of notifications.
const allOffers = data.offers as unknown as Offer[];
const findOffer = (id: string) => allOffers.find((o) => o.id === id) as Offer;
const o1 = findOffer('firin_o1'); // Altın Fırın — picked up (cash)
const o2 = findOffer('burger_o1'); // Şahin Burger — paid (card), awaiting pickup
o1.quantityRemaining = o1.quantityTotal - 1;
o2.quantityRemaining = o2.quantityTotal - 1;

const order1: Order = {
  id: 'order_seed1',
  offerId: o1.id,
  restaurantId: o1.restaurantId,
  customerUid: 'demo_customer',
  offerTitle: o1.title,
  restaurantName: o1.restaurantName ?? '',
  category: o1.category,
  quantity: 1,
  totalPrice: o1.discountedPrice,
  savings: o1.originalPrice - o1.discountedPrice,
  status: 'picked_up',
  pickupCode: 'KURT01',
  paymentMethod: 'cash',
  pickupWindow: o1.pickupWindow,
  createdAt: now - hours(2),
  pickedUpAt: now - hours(1),
  reviewed: true,
};
const order2: Order = {
  id: 'order_seed2',
  offerId: o2.id,
  restaurantId: o2.restaurantId,
  customerUid: 'demo_customer',
  offerTitle: o2.title,
  restaurantName: o2.restaurantName ?? '',
  category: o2.category,
  quantity: 1,
  totalPrice: o2.discountedPrice,
  savings: o2.originalPrice - o2.discountedPrice,
  status: 'paid',
  pickupCode: 'KURT02',
  paymentMethod: 'card',
  pickupWindow: o2.pickupWindow,
  createdAt: now - hours(0.5),
  pickedUpAt: null,
};
data.orders = [order2, order1] as unknown as Record<string, unknown>[];

const review1: Review = {
  id: 'rev_seed1',
  orderId: order1.id,
  restaurantId: o1.restaurantId,
  customerUid: 'demo_customer',
  customerName: 'Demo Müşteri',
  rating: 5,
  comment: 'Çok taze ve uygun fiyat — tekrar alırım!',
  createdAt: now - hours(1),
};
data.reviews = [review1] as unknown as Record<string, unknown>[];

// Reflect the picked-up order on the restaurant's rating + the customer's impact.
const firin = (data.restaurants as unknown as Restaurant[]).find((r) => r.id === 'rest_firin');
if (firin) {
  firin.rating = 5;
  firin.totalRatings = 1;
  firin.totalMealsRescued = 1;
  firin.revenueRecovered = order1.totalPrice;
}
const cust = (data.users as unknown as AppUser[]).find((u) => u.uid === 'demo_customer');
if (cust) {
  cust.mealsSaved = 1;
  cust.moneySaved = order1.savings;
  cust.co2SavedKg = 2.5;
  cust.loyaltyPoints = 10;
}

data.notifications = [
  {
    id: 'n_seed1',
    userUid: 'demo_customer',
    type: 'new_offer',
    title: 'Tatlı Dünyası',
    body: 'Yeni fırsat: Karışık Tatlı Kutusu • ₺60',
    data: { offerId: 'tatli_o1', type: 'new_offer' },
    read: false,
    createdAt: now - hours(0.2),
  },
  {
    id: 'n_seed2',
    userUid: 'demo_burger',
    type: 'new_order',
    title: 'Yeni sipariş 🎉',
    body: '2 Cheeseburger Menü ×1',
    data: { orderId: 'order_seed2', type: 'new_order' },
    read: false,
    createdAt: now - hours(0.5),
  },
] as unknown as Record<string, unknown>[];

// Demo login accounts (any password works in demo mode).
export const DEMO_ACCOUNTS = [
  { email: 'customer@kurtar.app', label: 'Müşteri / Customer' },
  { email: 'firin@kurtar.app', label: 'Altın Fırın (işletme)' },
  { email: 'burger@kurtar.app', label: 'Şahin Burger (işletme)' },
  { email: 'tatli@kurtar.app', label: 'Tatlı Dünyası (işletme)' },
];
