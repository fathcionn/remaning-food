// Countdown / pickup-window helpers. Pure functions — the live ticking hook
// lives in src/hooks/use-countdown.ts.

export interface Countdown {
  total: number; // ms remaining (clamped at 0)
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export function getCountdown(targetMs: number, nowMs: number): Countdown {
  const total = Math.max(0, targetMs - nowMs);
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor(total / 1000 / 60 / 60);
  return { total, hours, minutes, seconds, expired: total <= 0 };
}

// Compact label, e.g. "1s 05dk" (tr) / "1h 05m" (en), or "05:32" under an hour.
export function formatCountdown(c: Countdown, locale: 'tr' | 'en' = 'tr'): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  if (c.expired) return locale === 'tr' ? 'Süre doldu' : 'Expired';
  if (c.hours > 0) {
    const hUnit = locale === 'tr' ? 's' : 'h';
    const mUnit = locale === 'tr' ? 'dk' : 'm';
    return `${c.hours}${hUnit} ${pad(c.minutes)}${mUnit}`;
  }
  return `${pad(c.minutes)}:${pad(c.seconds)}`;
}

// Pickup window label, e.g. "18:00 – 19:00".
export function formatPickupWindow(startMs: number, endMs: number): string {
  const fmt = (ms: number) => {
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  return `${fmt(startMs)} – ${fmt(endMs)}`;
}
