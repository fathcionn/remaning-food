import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE, Locale, STORAGE_KEYS, SUPPORTED_LOCALES } from '@/constants/config';

import en from './locales/en.json';
import tr from './locales/tr.json';

const resources = {
  tr: { translation: tr },
  en: { translation: en },
} as const;

export function getDeviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode ?? '';
  return (SUPPORTED_LOCALES as readonly string[]).includes(code) ? (code as Locale) : DEFAULT_LOCALE;
}

// Synchronous init so the very first render already has a language. The persisted
// preference (if any) is applied asynchronously by initI18n().
i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
  fallbackLng: 'en',
  defaultNS: 'translation',
  interpolation: { escapeValue: false },
  returnNull: false,
  compatibilityJSON: 'v4',
});

// Apply the user's saved choice, or fall back to the device locale.
export async function initI18n(): Promise<void> {
  try {
    const saved = (await AsyncStorage.getItem(STORAGE_KEYS.locale)) as Locale | null;
    const lng = saved ?? getDeviceLocale();
    if (i18n.language !== lng) await i18n.changeLanguage(lng);
  } catch {
    // keep the default language
  }
}

export async function setLocale(lng: Locale): Promise<void> {
  await i18n.changeLanguage(lng);
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.locale, lng);
  } catch {
    // non-fatal — language still changes for this session
  }
}

export default i18n;
