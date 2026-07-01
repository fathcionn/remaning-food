import { DEMO_MODE } from '@/lib/firebase/config';
import { PaymentMethod } from '@/types/models';

export interface CardDetails {
  number: string;
  name: string;
  expiry: string; // MM/YY
  cvc: string;
}

export interface PaymentRequest {
  orderId: string;
  amount: number; // TRY
  currency: string; // 'TRY'
  method: PaymentMethod;
  card?: CardDetails; // present for online card payments
}

export interface PaymentResult {
  // 'pending' = collected later (cash on pickup); 'paid' = settled online.
  status: 'paid' | 'pending' | 'failed';
  reference?: string;
}

/**
 * Swap-in point for payments. The order flow only depends on this interface, so a
 * real gateway (iyzico / PayTR / Stripe / Papara) can be added later by writing a
 * new provider and registering it below — no changes to the reservation flow.
 */
export interface PaymentProvider {
  id: string;
  pay(req: PaymentRequest): Promise<PaymentResult>;
}

// Cash on pickup — nothing to charge now; the business collects at handover.
export const cashProvider: PaymentProvider = {
  id: 'cash',
  async pay() {
    return { status: 'pending' };
  },
};

/**
 * Online card payment.
 *
 * In DEMO mode this simulates a successful charge so the full pay-by-card flow is
 * usable end-to-end with no gateway. In production this is where a real provider
 * plugs in — the recommended shape is a Cloud Function that talks to iyzico/PayTR
 * (never put gateway secrets in the app), e.g.:
 *
 *   const fn = httpsCallable(getFunctions(), 'chargeCard');
 *   const { data } = await fn({ orderId: req.orderId, token });
 *   return { status: data.success ? 'paid' : 'failed', reference: data.ref };
 *
 * Until that Cloud Function exists, a non-demo build falls back to 'pending'
 * (treated like cash) so the reservation still completes instead of dead-ending.
 */
export const cardProvider: PaymentProvider = {
  id: 'card',
  async pay(req) {
    if (DEMO_MODE) {
      const ref = `DEMO-${req.orderId.slice(-6).toUpperCase()}`;
      return { status: 'paid', reference: ref };
    }
    return { status: 'pending' };
  },
};

const providers: Record<string, PaymentProvider> = {
  cash: cashProvider,
  card: cardProvider,
};

export function getPaymentProvider(method: PaymentMethod): PaymentProvider {
  return providers[method] ?? cashProvider;
}

// Very light client-side validation for the demo card sheet (real validation +
// tokenization happens in the gateway SDK). Accepts spaced card numbers.
export function isCardComplete(card: Partial<CardDetails>): boolean {
  const digits = (card.number ?? '').replace(/\s+/g, '');
  const expiryOk = /^\d{2}\/\d{2}$/.test((card.expiry ?? '').trim());
  const cvcOk = /^\d{3,4}$/.test((card.cvc ?? '').trim());
  return digits.length >= 12 && cvcOk && expiryOk && (card.name ?? '').trim().length >= 2;
}
