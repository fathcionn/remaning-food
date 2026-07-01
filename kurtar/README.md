# Kurtar — End-of-Day Food Deals 🥖

Kurtar is a marketplace for **last-minute, discounted food**: restaurants, bakeries,
and cafés sell what they have left before they close at a reduced price, and nearby
customers grab good food for much less — while businesses recover revenue on leftover
stock.

> Built for the Turkey market: **Turkish (default) + English**, both LTR, prices in
> **Turkish Lira (₺ / TRY)**. Cash-on-pickup now, online payments pluggable later.

---

## Tech stack

| Area            | Choice                                                            |
| --------------- | ----------------------------------------------------------------- |
| App             | React Native + **Expo SDK 56** (TypeScript), **Expo Router**      |
| Backend         | **Firebase** — Auth, Firestore, Storage, Cloud Functions, FCM     |
| UI              | **NativeWind 4** (Tailwind for RN)                                 |
| Server state    | **TanStack Query**                                                |
| UI/local state  | **Zustand**                                                       |
| Forms           | **react-hook-form** + **zod**                                     |
| i18n            | **i18next** (tr default + en)                                     |
| Maps / location | **react-native-maps** + **expo-location**                         |
| Payments        | `PaymentProvider` interface → cash now, iyzico/PayTR/Stripe later |

---

## Project status

Built **phase by phase**. Implemented:

- ✅ **Foundation** — Expo + Router + TS, NativeWind theming, i18n (tr/en), env-driven
  Firebase config, providers (Query/Auth/SafeArea), reusable UI kit.
- ✅ **Auth + role-based routing** — email/password, customer vs restaurant areas,
  live profile listener.
- ✅ **Data model + security rules + indexes + seed** — Firestore repositories,
  rules (customers can't edit offers, restaurants manage only their own data,
  server-validated prices/quantities), and a seed script with demo data.
- ✅ **Customer** — home **list + map** with distance sort, category filter, live
  countdowns and "X of Y left" badges; deal detail; **atomic reserve** (Firestore
  transaction → no overselling); QR/pickup code; My Orders (active + history) with
  cancel; a savings tracker (deals bought / ₺ saved).
- ✅ **Restaurant** — onboarding; dashboard with live stats; create/edit deals
  (item **or** surprise bag, duplicate-last, allergens, pickup duration); manage
  deals (adjust quantity, end early); incoming orders; **scan/confirm pickup** (QR
  camera + manual code); stats.
- ✅ **Cloud Functions** — new-offer → followers, new-order → restaurant, pickup
  reminders, **auto-expiry**, restock-on-cancel, review-rating aggregation
  (notifications via Expo Push).
- ✅ **Reviews & ratings**, **follow/favorites** + favorites feed.
- ✅ **In-app notifications inbox** + **smart notification preferences** (categories,
  radius, max price, quiet hours) matched server-side.
- ✅ **Reliability score** (no-show penalty), **loyalty points**, **referral program**
  (share code → both earn points), **charity hand-off** for unsold deals.
- ✅ **Scheduled / recurring deals** (auto-posted daily by a Cloud Function).
- ✅ **PaymentProvider** interface (cash now; iyzico/PayTR/Stripe pluggable).
- ✅ **EAS build config** (`eas.json`) + **one-click `start.bat`**.

Needs your accounts to finish wiring (not code): real **online-payment** gateway
(iyzico/PayTR merchant keys) and **phone-OTP** auth (Firebase Phone + a dev build).

## Demo logins

After running the seed (below), password for all is **`kurtar123`**:

| Role       | Email                | Notes              |
| ---------- | -------------------- | ------------------ |
| Customer   | `customer@kurtar.app`| Browse & reserve   |
| Restaurant | `firin@kurtar.app`   | Altın Fırın        |
| Restaurant | `burger@kurtar.app`  | Şahin Burger       |
| Restaurant | `tatli@kurtar.app`   | Tatlı Dünyası      |

## Backend (rules · functions · seed)

```bash
# one-time: install Firebase CLI and log in
npm i -g firebase-tools && firebase login
firebase use --add            # pick your project

# deploy Firestore rules + indexes + Storage rules
npm run deploy:rules

# deploy Cloud Functions (needs the Blaze plan)
cd functions && npm install && npm run deploy && cd ..

# seed demo categories, restaurants, offers + demo users
#   1) put a service-account JSON path in .env (GOOGLE_APPLICATION_CREDENTIALS)
#   2) enable Email/Password auth in the console
npm run seed
```

> The core app (browse, reserve, confirm pickup) works on the **free Spark** plan via
> client-side Firestore transactions. Push notifications, auto-expiry and restock run
> in **Cloud Functions** (Blaze plan).

---

## Prerequisites

- **Node 20+** and npm
- **Expo Go** app on your phone (for quick testing), or an Android/iOS simulator
- A **Firebase project** (free Spark plan is enough to start)
- A **Google Maps API key** (Maps SDK for Android/iOS) for the map view

> Native maps and phone-number OTP need a **dev build** (`npx expo run:android` /
> `run:ios` or EAS), not Expo Go. Everything else — list view, email auth, the full
> UI — runs in **Expo Go**.

---

## Quick start (Windows — one click)

Double-click **`start.bat`** in this folder. It installs dependencies on first run and
launches the Expo dev server. Then scan the QR with **Expo Go**, or press `w` for the
web browser / `a` for Android.

### 🎮 Demo Mode (no Firebase needed)

If `.env` has no Firebase keys, the app automatically runs in **Demo Mode** — a
built-in, in-memory backend with seeded restaurants/deals and ready-made accounts.
Everything works (browse, reserve, pickup, post deals, etc.) with no setup. On the
login screen, just **tap a demo account**:

| Account | Role |
| --- | --- |
| Müşteri / Customer | browse + reserve |
| Altın Fırın | restaurant (bakery) |
| Şahin Burger | restaurant (savory) |
| Tatlı Dünyası | restaurant (sweets) |

Any password works in Demo Mode. Data resets when you fully reload the app. To switch
to a real cloud backend, fill in your Firebase keys (step 2 below).

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the template and fill in your keys:

```bash
cp .env.example .env
```

| Variable                         | Where to find it                                          |
| -------------------------------- | --------------------------------------------------------- |
| `FIREBASE_*`                     | Firebase console → Project settings → Your apps → Web app |
| `GOOGLE_MAPS_API_KEY`            | Google Cloud console → Maps SDK for Android/iOS           |
| `GOOGLE_APPLICATION_CREDENTIALS` | Service-account JSON (used only by the seed script)       |

`.env` is git-ignored. **Never commit it.** Firebase web keys are public client
identifiers — real security is enforced by Firestore Rules.

### 3. Enable Firebase services

In the Firebase console for your project:

1. **Authentication** → enable **Email/Password** (and **Phone** later for OTP).
2. **Firestore Database** → create in production mode (rules ship in a later phase).
3. **Storage** → enable (for deal photos).

### 4. Run the app

```bash
npx expo start
```

Press `a` (Android), `i` (iOS), or scan the QR with **Expo Go**.

---

## Project structure

```
src/
  app/                     # Expo Router routes (file-based)
    _layout.tsx            # providers + role-based redirect guard
    index.tsx              # entry splash → redirected by role
    (auth)/                # welcome, login, register
    (customer)/            # tabs: home, search, orders, favorites, profile
    (restaurant)/          # tabs: dashboard, deals, orders, stats, settings
  components/
    ui/                    # Button, Card, Badge, Chip, Input, Screen, Text…
  constants/               # config, categories
  features/                # feature-scoped logic (auth schemas, …)
  lib/
    firebase/              # config, auth, users
    i18n/                  # i18next init + tr/en locale JSON
    query/                 # TanStack Query client
    utils/                 # cn, format (TRY), geo (haversine), datetime
  providers/               # AuthProvider (Firebase session + profile)
  stores/                  # Zustand UI stores (home filters)
  theme/                   # JS color palette (mirrors tailwind.config.js)
  types/                   # Firestore domain models
```

---

## Conventions

- **All user-facing text is i18n** — no hardcoded strings (`useTranslation` + `t()`).
- **Timestamps** are stored as epoch-ms numbers; **coordinates** as `{ lat, lng }`
  maps (not Firestore `Timestamp`/`GeoPoint`) so domain types match storage 1:1.
- **Money** is in TRY via `formatCurrency()`.
- Secrets live in **env vars** only.

## Disclaimer

Food safety, ingredient and allergen information are the **responsibility of each
business**. The app surfaces allergen fields and a disclaimer at the point of order.
