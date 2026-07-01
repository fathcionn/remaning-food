import { ConfigContext, ExpoConfig } from 'expo/config';

// Dynamic Expo config. The static parts live in app.json (passed in as `config`);
// here we layer in env-driven secrets and the native permission/plugin setup.
// Expo auto-loads `.env` at the project root — see `.env.example` for required keys.
//
// NOTE: Firebase web config values are public identifiers (not secrets); access is
// secured by Firestore Security Rules. We still source them from env so nothing is
// hardcoded and so different builds can target different Firebase projects.

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Kurtar',
  slug: 'kurtar',
  scheme: 'kurtar',
  plugins: [
    ...(config.plugins ?? []),
    'expo-localization',
    'expo-secure-store',
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'Kurtar yakınınızdaki fırsatları göstermek için konumunuzu kullanır.',
        locationWhenInUsePermission:
          'Kurtar yakınınızdaki fırsatları göstermek için konumunuzu kullanır.',
      },
    ],
    [
      'expo-notifications',
      {
        // Default notification icon/color; swap for your own asset later.
        color: '#FF7A1A',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Kurtar teslim kodlarını okutmak için kameranızı kullanır.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Kurtar, sattığınız ürünün fotoğrafını eklemek için galerinize erişir.',
      },
    ],
  ],
  ios: {
    ...config.ios,
    supportsTablet: true,
    bundleIdentifier: 'com.kurtar.app',
    config: {
      ...(config.ios?.config ?? {}),
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
    },
    infoPlist: {
      ...(config.ios?.infoPlist ?? {}),
      // Phone-number auth via Firebase falls back to a web reCAPTCHA flow.
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    ...config.android,
    package: 'com.kurtar.app',
    config: {
      ...(config.android?.config ?? {}),
      googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY ?? '' },
    },
    permissions: [
      'ACCESS_COARSE_LOCATION',
      'ACCESS_FINE_LOCATION',
      'CAMERA',
      'POST_NOTIFICATIONS',
    ],
  },
  extra: {
    ...config.extra,
    firebase: {
      apiKey: process.env.FIREBASE_API_KEY ?? '',
      authDomain: process.env.FIREBASE_AUTH_DOMAIN ?? '',
      projectId: process.env.FIREBASE_PROJECT_ID ?? '',
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? '',
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID ?? '',
      appId: process.env.FIREBASE_APP_ID ?? '',
    },
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? '',
  },
});
