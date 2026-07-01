// App-wide constants. Keep values that aren't secrets here.

export const APP_NAME = 'Kurtar';

export const SUPPORTED_LOCALES = ['tr', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'tr';

// Currency — Turkish Lira. Both supported languages are LTR (no RTL handling).
export const CURRENCY = 'TRY';
export const CURRENCY_SYMBOL = '₺';

// Distance / discovery.
export const DEFAULT_RADIUS_KM = 5;
export const MAX_RADIUS_KM = 25;
export const RADIUS_OPTIONS_KM = [1, 3, 5, 10, 25] as const;

// Default map region — Istanbul (used until we have the user's location).
export const DEFAULT_REGION = {
  latitude: 41.0082,
  longitude: 28.9784,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
} as const;

// Orders.
export const PICKUP_CODE_LENGTH = 6;

// AsyncStorage keys.
export const STORAGE_KEYS = {
  locale: 'kurtar.locale',
  onboardingSeen: 'kurtar.onboardingSeen',
} as const;
