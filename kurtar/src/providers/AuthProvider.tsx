import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { listenDemoAuth } from '@/lib/demo/backend';
import { signOut as fbSignOut } from '@/lib/firebase/auth';
import { DEMO_MODE, auth, db, isFirebaseConfigured } from '@/lib/firebase/config';
import { AppUser, Role } from '@/types/models';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  status: AuthStatus;
  firebaseUser: FirebaseUser | null;
  profile: AppUser | null;
  role: Role | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  // Track the auth session (Demo backend or Firebase).
  useEffect(() => {
    if (DEMO_MODE) {
      const unsub = listenDemoAuth((p) => {
        setProfile(p);
        setFirebaseUser(p ? ({ uid: p.uid } as unknown as FirebaseUser) : null);
        setStatus(p ? 'authenticated' : 'unauthenticated');
      });
      return unsub;
    }
    if (!isFirebaseConfigured) {
      setStatus('unauthenticated');
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      if (!u) {
        setProfile(null);
        setStatus('unauthenticated');
      } else {
        setStatus('loading'); // wait for the profile doc
      }
    });
    return unsub;
  }, []);

  // Live-subscribe to the user's profile doc (impact stats update in real time).
  useEffect(() => {
    if (DEMO_MODE || !firebaseUser) return;
    const ref = doc(db, 'users', firebaseUser.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as AppUser) : null);
        setStatus('authenticated');
      },
      (err) => {
        console.warn('[Kurtar] profile listen error', err);
        setStatus('authenticated');
      },
    );
    return unsub;
  }, [firebaseUser?.uid]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      firebaseUser,
      profile,
      role: profile?.role ?? null,
      signOut: () => fbSignOut(),
    }),
    [status, firebaseUser, profile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
