import { useEffect, useState } from 'react';

import { listenRestaurantOffers } from '@/lib/firebase/offers';
import { listenRestaurantTemplates } from '@/lib/firebase/offerTemplates';
import { listenRestaurantOrders } from '@/lib/firebase/orders';
import { listenRestaurant, listenRestaurantByOwner } from '@/lib/firebase/restaurants';
import { Offer, OfferTemplate, Order, Restaurant } from '@/types/models';

// The restaurant owned by the signed-in restaurant user (null until onboarded).
export function useRestaurantForOwner(ownerUid: string | undefined) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ownerUid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenRestaurantByOwner(ownerUid, (r) => {
      setRestaurant(r);
      setLoading(false);
    });
    return unsub;
  }, [ownerUid]);

  return { restaurant, loading };
}

export function useRestaurant(id: string | undefined) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenRestaurant(id, (r) => {
      setRestaurant(r);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  return { restaurant, loading };
}

export function useRestaurantOffers(restaurantId: string | undefined) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenRestaurantOffers(restaurantId, (list) => {
      setOffers(list);
      setLoading(false);
    });
    return unsub;
  }, [restaurantId]);

  return { offers, loading };
}

export function useRestaurantOrders(restaurantId: string | undefined) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenRestaurantOrders(restaurantId, (list) => {
      setOrders(list);
      setLoading(false);
    });
    return unsub;
  }, [restaurantId]);

  return { orders, loading };
}

export function useRestaurantTemplates(restaurantId: string | undefined) {
  const [templates, setTemplates] = useState<OfferTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenRestaurantTemplates(restaurantId, (list) => {
      setTemplates(list);
      setLoading(false);
    });
    return unsub;
  }, [restaurantId]);

  return { templates, loading };
}
