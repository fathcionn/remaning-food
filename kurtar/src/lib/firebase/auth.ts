import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';

import * as demo from '@/lib/demo/backend';
import { Role } from '@/types/models';

import { DEMO_MODE, auth } from './config';
import { createUserProfile, resolveReferralCode } from './users';

export async function signUpWithEmail(params: {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  referralCode?: string;
}) {
  // Resolve a referral code to the referrer (customers only); a Cloud Function
  // (or the demo backend) awards loyalty points to both.
  let referredBy: string | null = null;
  if (params.role === 'customer' && params.referralCode) {
    referredBy = await resolveReferralCode(params.referralCode);
  }
  // Canonicalize (strip all whitespace) so a phone entered here matches the
  // phone-login lookup in demoVerifyPhone, which strips whitespace too.
  const phone = params.phone?.replace(/\s+/g, '') || null;

  if (DEMO_MODE) {
    await demo.demoSignUp({ name: params.name, email: params.email, role: params.role, phone, referredBy });
    return;
  }

  const cred = await createUserWithEmailAndPassword(auth, params.email, params.password);
  await updateProfile(cred.user, { displayName: params.name });
  await createUserProfile({
    uid: cred.user.uid,
    name: params.name,
    email: params.email,
    phone,
    role: params.role,
    referredBy,
  });
  return cred.user;
}

export async function signInWithEmail(email: string, password: string) {
  if (DEMO_MODE) return demo.demoSignIn(email);
  return signInWithEmailAndPassword(auth, email, password);
}

// Phone OTP. Fully functional in demo (any 6-digit code is accepted). With real
// Firebase, phone auth needs reCAPTCHA + a native dev build, so the screen keeps
// users on email until that build exists; these throw a recognizable error then.
export async function sendPhoneCode(_phone: string): Promise<void> {
  if (DEMO_MODE) return;
  throw new Error('phone-dev-build');
}

export async function verifyPhoneCode(phone: string, _code: string, role: Role): Promise<void> {
  if (DEMO_MODE) return demo.demoVerifyPhone(phone, role);
  throw new Error('phone-dev-build');
}

export async function sendPasswordReset(email: string): Promise<void> {
  if (DEMO_MODE) throw new Error('reset-demo');
  await sendPasswordResetEmail(auth, email);
}

export function signOut() {
  if (DEMO_MODE) return demo.demoSignOut();
  return fbSignOut(auth);
}

// Map Firebase auth error codes to our i18n keys (resolved by the screen).
export function authErrorKey(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'auth.invalidCredentials';
    case 'auth/email-already-in-use':
      return 'auth.emailInUse';
    case 'auth/network-request-failed':
      return 'errors.network';
    default:
      return 'errors.generic';
  }
}
