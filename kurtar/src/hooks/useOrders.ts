import { useEffect, useState } from 'react';

import { listenCustomerOrders, listenOrder } from '@/lib/firebase/orders';
import { Order } from '@/types/models';

export function useMyOrders(customerUid: string | undefined) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!customerUid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenCustomerOrders(customerUid, (list) => {
      setOrders(list);
      setLoading(false);
    });
    return unsub;
  }, [customerUid]);

  return { orders, loading };
}

export function useOrder(id: string | undefined) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = listenOrder(id, (o) => {
      setOrder(o);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  return { order, loading };
}
