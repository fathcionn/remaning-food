// Seed sample data so you can demo BOTH the customer and restaurant sides.
//
// Usage:
//   1. Firebase console → Project settings → Service accounts → Generate key.
//   2. Save the JSON and point GOOGLE_APPLICATION_CREDENTIALS at it (in .env).
//   3. Enable Email/Password auth in the Firebase console.
//   4. npm run seed
//
// Idempotent: deterministic doc ids mean re-running updates instead of duplicating.

import 'dotenv/config';
import { readFileSync } from 'node:fs';

import admin from 'firebase-admin';

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credPath) {
  console.error('✗ Set GOOGLE_APPLICATION_CREDENTIALS in .env to your service-account JSON path.');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

const db = admin.firestore();
const auth = admin.auth();

const now = Date.now();
const hours = (h) => h * 3600 * 1000;

const CATEGORIES = [
  { id: 'savory', name_tr: 'Tuzlu', name_en: 'Savory', icon: '🍔', color: 'brand' },
  { id: 'sweets', name_tr: 'Tatlı', name_en: 'Sweets', icon: '🍩', color: 'gold' },
  { id: 'bakery', name_tr: 'Fırın', name_en: 'Bakery', icon: '🥖', color: 'brand' },
  { id: 'drinks', name_tr: 'İçecek', name_en: 'Drinks', icon: '🥤', color: 'eco' },
  { id: 'grocery', name_tr: 'Market', name_en: 'Grocery', icon: '🛒', color: 'eco' },
  { id: 'surprise', name_tr: 'Sürpriz Paket', name_en: 'Surprise Bag', icon: '🎁', color: 'brand' },
];

function notificationPrefs() {
  return { enabled: true, categories: [], radiusKm: 5, maxPrice: null, quietHours: null };
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeReferralCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i += 1) out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return out;
}

const CHARITIES = [
  { id: 'ch_tider', name: 'TİDER', description: 'Temel İhtiyaç Derneği — gıda bankacılığı.', phone: '+902120000010', address: 'İstanbul' },
  { id: 'ch_kizilay', name: 'Kızılay Aşevi', description: 'İhtiyaç sahiplerine sıcak yemek.', phone: '+902120000011', address: 'İstanbul' },
];

async function ensureUser(email, password, displayName) {
  try {
    const u = await auth.getUserByEmail(email);
    return u.uid;
  } catch {
    const u = await auth.createUser({ email, password, displayName });
    return u.uid;
  }
}

function customerProfile(uid, name, email) {
  return {
    uid,
    name,
    email,
    phone: null,
    role: 'customer',
    favoriteRestaurants: [],
    pushTokens: [],
    location: { lat: 41.0082, lng: 28.9784 },
    notificationPrefs: notificationPrefs(),
    reliabilityScore: 100,
    mealsSaved: 0,
    moneySaved: 0,
    co2SavedKg: 0,
    loyaltyPoints: 0,
    referralCode: makeReferralCode(),
    referredBy: null,
    createdAt: now,
  };
}

function restaurantUserProfile(uid, name, email) {
  return { ...customerProfile(uid, name, email), role: 'restaurant' };
}

// 3 restaurants around central Istanbul, each with a few offers.
const DATA = [
  {
    id: 'rest_firin',
    ownerEmail: 'firin@kurtar.app',
    ownerName: 'Altın Fırın',
    restaurant: {
      name: 'Altın Fırın',
      description: 'Mahallenin taze ekmek ve poğaça fırını.',
      category: 'bakery',
      logoUrl: null,
      coverUrl: null,
      location: { lat: 41.015, lng: 28.975 },
      address: 'Beyoğlu, İstanbul',
      openingHours: { 0: '08:00-20:00', 1: '07:00-21:00', 2: '07:00-21:00', 3: '07:00-21:00', 4: '07:00-21:00', 5: '07:00-21:00', 6: '08:00-20:00' },
      phone: '+902120000001',
    },
    offers: [
      { id: 'firin_o1', title: 'Günün Ekmek Sürprizi', description: 'Gün sonu kalan çeşitli ekmek ve poğaçalar.', category: 'bakery', type: 'surprise_bag', originalPrice: 80, discountedPrice: 30, quantityTotal: 8, allergens: ['gluten', 'sesame'], end: hours(2) },
      { id: 'firin_o2', title: 'Taze Simit x6', description: '6 adet taze susamlı simit.', category: 'bakery', type: 'item', originalPrice: 60, discountedPrice: 25, quantityTotal: 5, allergens: ['gluten', 'sesame'], end: hours(1.5) },
    ],
  },
  {
    id: 'rest_burger',
    ownerEmail: 'burger@kurtar.app',
    ownerName: 'Şahin Burger',
    restaurant: {
      name: 'Şahin Burger',
      description: 'El yapımı burger ve çıtır patates.',
      category: 'savory',
      logoUrl: null,
      coverUrl: null,
      location: { lat: 41.005, lng: 28.985 },
      address: 'Şişli, İstanbul',
      openingHours: { 0: '12:00-23:00', 1: '12:00-23:00', 2: '12:00-23:00', 3: '12:00-23:00', 4: '12:00-00:00', 5: '12:00-00:00', 6: '12:00-00:00' },
      phone: '+902120000002',
    },
    offers: [
      { id: 'burger_o1', title: '2 Cheeseburger Menü', description: '2 cheeseburger + patates + içecek.', category: 'savory', type: 'item', originalPrice: 220, discountedPrice: 99, quantityTotal: 6, allergens: ['gluten', 'dairy'], end: hours(1) },
      { id: 'burger_o2', title: 'Sürpriz Burger Paketi', description: 'Akşamdan kalan burgerler, sürpriz içerik.', category: 'surprise', type: 'surprise_bag', originalPrice: 180, discountedPrice: 75, quantityTotal: 4, allergens: ['gluten', 'dairy', 'sesame'], end: hours(1.5) },
    ],
  },
  {
    id: 'rest_tatli',
    ownerEmail: 'tatli@kurtar.app',
    ownerName: 'Tatlı Dünyası',
    restaurant: {
      name: 'Tatlı Dünyası',
      description: 'Baklava, donut ve sütlü tatlılar.',
      category: 'sweets',
      logoUrl: null,
      coverUrl: null,
      location: { lat: 41.003, lng: 28.97 },
      address: 'Fatih, İstanbul',
      openingHours: { 0: '09:00-22:00', 1: '09:00-22:00', 2: '09:00-22:00', 3: '09:00-22:00', 4: '09:00-22:00', 5: '09:00-23:00', 6: '09:00-23:00' },
      phone: '+902120000003',
    },
    offers: [
      { id: 'tatli_o1', title: 'Karışık Tatlı Kutusu', description: 'Günün karışık tatlıları, sürpriz seçim.', category: 'surprise', type: 'surprise_bag', originalPrice: 150, discountedPrice: 60, quantityTotal: 5, allergens: ['gluten', 'dairy', 'eggs', 'nuts'], end: hours(3) },
      { id: 'tatli_o2', title: 'Donut x4', description: '4 adet çeşni donut.', category: 'sweets', type: 'item', originalPrice: 100, discountedPrice: 40, quantityTotal: 10, allergens: ['gluten', 'dairy', 'eggs'], end: hours(2) },
      { id: 'tatli_o3', title: 'Baklava 500g', description: 'Antep fıstıklı taze baklava.', category: 'sweets', type: 'item', originalPrice: 200, discountedPrice: 110, quantityTotal: 3, allergens: ['gluten', 'nuts'], end: hours(4) },
    ],
  },
];

async function main() {
  console.log('Seeding categories…');
  for (const c of CATEGORIES) {
    await db.collection('categories').doc(c.id).set(c);
  }

  console.log('Seeding charities…');
  for (const ch of CHARITIES) {
    await db.collection('charities').doc(ch.id).set(ch);
  }

  console.log('Seeding demo customer…');
  const customerUid = await ensureUser('customer@kurtar.app', 'kurtar123', 'Demo Müşteri');
  await db.collection('users').doc(customerUid).set(customerProfile(customerUid, 'Demo Müşteri', 'customer@kurtar.app'), { merge: true });

  for (const r of DATA) {
    console.log(`Seeding restaurant: ${r.restaurant.name}…`);
    const ownerUid = await ensureUser(r.ownerEmail, 'kurtar123', r.ownerName);
    await db.collection('users').doc(ownerUid).set(restaurantUserProfile(ownerUid, r.ownerName, r.ownerEmail), { merge: true });

    await db.collection('restaurants').doc(r.id).set({
      id: r.id,
      ownerUid,
      ...r.restaurant,
      rating: 0,
      totalRatings: 0,
      isActive: true,
      totalMealsRescued: 0,
      revenueRecovered: 0,
      createdAt: now,
    });

    for (const o of r.offers) {
      await db.collection('offers').doc(o.id).set({
        id: o.id,
        restaurantId: r.id,
        restaurantName: r.restaurant.name,
        restaurantLocation: r.restaurant.location,
        title: o.title,
        description: o.description,
        category: o.category,
        type: o.type,
        originalPrice: o.originalPrice,
        discountedPrice: o.discountedPrice,
        quantityTotal: o.quantityTotal,
        quantityRemaining: o.quantityTotal,
        imageUrl: null,
        pickupWindow: { start: now, end: now + o.end },
        allergens: o.allergens,
        status: 'active',
        createdAt: now,
      });
    }
  }

  console.log('\n✅ Seed complete.\n');
  console.log('Demo logins (password for all: kurtar123):');
  console.log('  Customer:   customer@kurtar.app');
  console.log('  Restaurant: firin@kurtar.app  (Altın Fırın)');
  console.log('  Restaurant: burger@kurtar.app (Şahin Burger)');
  console.log('  Restaurant: tatli@kurtar.app  (Tatlı Dünyası)');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
