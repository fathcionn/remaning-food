import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  // getReactNativePersistence exists at runtime but is missing from the public
  // type surface in some firebase versions — hence the ts-expect-error below.
  // @ts-expect-error - not in published types for this version
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { Functions, getFunctions } from 'firebase/functions';
import { FirebaseStorage, getStorage } from 'firebase/storage';

interface FirebaseExtra {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const firebaseConfig = (Constants.expoConfig?.extra?.firebase ?? {}) as Partial<FirebaseExtra>;

// True only when the env has been filled in. Lets the app run (browseable UI)
// without keys instead of crashing — Firebase network calls are only made once
// the user signs in, which requires real keys.
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// When Firebase isn't configured, the whole app runs on the in-memory Demo
// backend (src/lib/demo) so it's fully usable with pre-made accounts + data.
export const DEMO_MODE = !isFirebaseConfigured;

if (!isFirebaseConfigured && __DEV__) {
  console.warn(
    '[Kurtar] Firebase is not configured. Copy .env.example → .env and fill in your keys.',
  );
}

// Placeholder used when no real keys are present. A non-empty apiKey keeps
// initializeApp/initializeAuth from throwing auth/invalid-api-key on startup;
// nothing hits the network until the user actually authenticates.
const PLACEHOLDER_CONFIG: FirebaseExtra = {
  apiKey: 'AIzaPlaceholderNotConfigured0000000000',
  authDomain: 'kurtar-not-configured.firebaseapp.com',
  projectId: 'kurtar-not-configured',
  storageBucket: 'kurtar-not-configured.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000000000',
};

const effectiveConfig: FirebaseExtra = isFirebaseConfigured
  ? (firebaseConfig as FirebaseExtra)
  : PLACEHOLDER_CONFIG;

const app = getApps().length ? getApp() : initializeApp(effectiveConfig);

// Auth with AsyncStorage persistence so sessions survive app restarts. On Fast
// Refresh initializeAuth throws "already-initialized" — fall back to getAuth.
let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch {
  auth = getAuth(app);
}

const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);
const functions: Functions = getFunctions(app);

export { app, auth, db, functions, storage };
