import { useEffect, useState } from 'react';

import { Countdown, getCountdown } from '@/lib/utils/datetime';

// Ticks once per second and returns the live countdown to `targetMs`.
export function useCountdown(targetMs: number): Countdown {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return getCountdown(targetMs, now);
}
