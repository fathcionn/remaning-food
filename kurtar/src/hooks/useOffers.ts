import { useEffect, useMemo, useState } from 'react';

import { isOfferAvailable } from '@/lib/firebase/helpers';
import { listenActiveOffers, listenOffer } from '@/lib/firebase/offers';
import { distanceKm } from '@/lib/utils/geo';
import { GeoCoords, Offer } from '@/types/models';

export interface OfferWithDistance extends Offer {
  distanceKm: number;
}

// Live nearby offers: available-only, optional category filter, distance-sorted.
export function useActiveOffers(origin: GeoCoords, category: string | null) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = listenActiveOffers(
      (list) => {
        setOffers(list);
        setLoading(false);
      },
      (e) => {
        setError(e);
        setLoading(false);
      },
    );
    return unsub;
  }, [nonce]);

  const reload = () => setNonce((n) => n + 1);

  const enriched = useMemo<OfferWithDistance[]>(() => {
    const now = Date.now();
    return offers
      .filter((o) => isOfferAvailable(o, now))
      .filter((o) => !category || o.category === category)
      .map((o) => ({
        ...o,
        distanceKm: o.restaurantLocation ? distanceKm(origin, o.restaurantLocation) : Number.POSITIVE_INFINITY,
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [offers, category, origin.lat, origin.lng]);

  return { offers: enriched, loading, error, reload };
}

export function useOffer(id: string | undefined) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenOffer(id, (o) => {
      setOffer(o);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  return { offer, loading };
}
