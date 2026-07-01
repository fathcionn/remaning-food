import { CURRENCY, CURRENCY_SYMBOL } from '@/constants/config';

// Format a TRY amount, e.g. 45 -> "₺45,00". Uses Intl when available, with a
// manual fallback (some RN engines lack full Intl number formatting).
export function formatCurrency(amount: number, locale = 'tr-TR'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: CURRENCY,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    const fixed = amount.toFixed(2).replace('.', ',');
    return `${CURRENCY_SYMBOL}${fixed}`;
  }
}

// Discount percentage off, e.g. (100, 40) -> 60.
export function discountPercent(original: number, discounted: number): number {
  if (original <= 0) return 0;
  return Math.round((1 - discounted / original) * 100);
}

// Human distance: 0.4 -> "400 m", 2.6 -> "2,6 km".
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}
