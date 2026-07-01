import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { DEFAULT_REGION } from '@/constants/config';
import { GeoCoords } from '@/types/models';

export type LocationStatus = 'loading' | 'granted' | 'denied';

const FALLBACK: GeoCoords = { lat: DEFAULT_REGION.latitude, lng: DEFAULT_REGION.longitude };

// Requests foreground location once. `effectiveCoords` always returns something
// usable (the city-center fallback) so distance sorting works even when denied.
export function useLocation() {
  const [coords, setCoords] = useState<GeoCoords | null>(null);
  const [status, setStatus] = useState<LocationStatus>('loading');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status: perm } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;
        if (perm !== 'granted') {
          setStatus('denied');
          return;
        }
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!mounted) return;
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus('granted');
      } catch {
        if (mounted) setStatus('denied');
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { coords, effectiveCoords: coords ?? FALLBACK, status };
}
