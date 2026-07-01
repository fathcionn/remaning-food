// Domain models — the app-facing shape of Firestore documents.
//
// Convention: timestamps are epoch milliseconds (number) in the domain layer.
// The Firestore data-access layer converts Firestore Timestamp <-> number and
// GeoPoint <-> GeoCoords at the boundary, so UI code never touches Firestore types.

export type Role = 'customer' | 'restaurant' | 'admin';

export type OfferType = 'item' | 'surprise_bag';

// 'active' → live; 'soldout' → quantity hit 0; 'expired' → pickup window ended;
// 'ended' → restaurant ended it early.
export type OfferStatus = 'active' | 'soldout' | 'expired' | 'ended';

export type OrderStatus =
  | 'reserved'
  | 'paid'
  | 'picked_up'
  | 'cancelled'
  | 'no_show';

export type PaymentMethod = 'cash' | 'card' | 'wallet';

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface PickupWindow {
  start: number; // epoch ms
  end: number; // epoch ms
}

export interface NotificationPrefs {
  enabled: boolean;
  categories: string[]; // category ids the user wants alerts for ([] = all)
  radiusKm: number;
  maxPrice: number | null;
  quietHours: { start: number; end: number } | null; // hour-of-day 0–23
}

export interface AppUser {
  uid: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: Role;
  favoriteRestaurants: string[];
  pushTokens: string[];
  location: GeoCoords | null;
  notificationPrefs: NotificationPrefs;
  reliabilityScore: number; // 0–100, drops on no-shows
  mealsSaved: number;
  moneySaved: number; // TRY
  co2SavedKg: number;
  loyaltyPoints: number;
  referralCode: string; // share this; friends enter it at sign-up
  referredBy: string | null; // uid of the referrer
  createdAt: number;
}

export interface OpeningHours {
  // 0 = Sunday … 6 = Saturday → "HH:mm-HH:mm" or null when closed
  [day: number]: string | null;
}

export interface Restaurant {
  id: string;
  ownerUid: string;
  name: string;
  description: string;
  category: string; // primary category id
  logoUrl: string | null;
  coverUrl: string | null;
  location: GeoCoords;
  address: string;
  openingHours: OpeningHours;
  phone: string;
  rating: number; // 0–5 average
  totalRatings: number;
  isActive: boolean;
  totalMealsRescued: number;
  revenueRecovered: number; // TRY
  createdAt: number;
}

export interface Offer {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  category: string; // category id
  type: OfferType;
  originalPrice: number;
  discountedPrice: number;
  quantityTotal: number;
  quantityRemaining: number;
  imageUrl: string | null;
  pickupWindow: PickupWindow;
  allergens: string[];
  status: OfferStatus;
  createdAt: number;
  donatedTo?: string | null; // charity id, when handed off instead of sold
  // Denormalized for fast list/map rendering without a second read:
  restaurantName?: string;
  restaurantLocation?: GeoCoords;
}

// A reusable/recurring deal. A scheduled Cloud Function posts an Offer from each
// active template once per day at `postHour`.
export interface OfferTemplate {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantLocation: GeoCoords;
  title: string;
  description: string;
  category: string;
  type: OfferType;
  originalPrice: number;
  discountedPrice: number;
  quantityTotal: number;
  allergens: string[];
  durationHours: number; // pickup window length once posted
  postHour: number; // 0–23, local hour to auto-post
  active: boolean;
  createdAt: number;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  phone: string;
  address: string;
}

export interface Order {
  id: string;
  offerId: string;
  restaurantId: string;
  customerUid: string;
  offerTitle: string; // denormalized snapshot
  restaurantName: string; // denormalized snapshot
  category: string; // denormalized from the offer
  quantity: number;
  totalPrice: number; // discounted total paid
  savings: number; // (original - discounted) * quantity
  status: OrderStatus;
  pickupCode: string;
  paymentMethod: PaymentMethod;
  pickupWindow: PickupWindow; // snapshot from the offer
  createdAt: number;
  pickedUpAt: number | null;
  reviewed?: boolean; // set true once the customer leaves a review
}

export interface Review {
  id: string;
  orderId: string;
  restaurantId: string;
  customerUid: string;
  customerName: string;
  rating: number; // 1–5
  comment: string;
  createdAt: number;
}

export interface AppNotification {
  id: string;
  userUid: string;
  type: 'new_offer' | 'new_order' | 'pickup_reminder' | 'order_status' | 'system';
  title: string;
  body: string;
  data: Record<string, string>;
  read: boolean;
  createdAt: number;
}

// Common allergen ids (UI maps these to localized labels).
export const ALLERGENS = [
  'gluten',
  'dairy',
  'eggs',
  'nuts',
  'peanuts',
  'soy',
  'sesame',
  'fish',
  'shellfish',
] as const;
export type Allergen = (typeof ALLERGENS)[number];
