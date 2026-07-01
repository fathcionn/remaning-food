import { effectiveStatus } from '@/lib/firebase/helpers';
import { Offer, Order } from '@/types/models';

export interface RestaurantStats {
  activeDeals: number;
  totalOrders: number;
  todayOrders: number;
  mealsRescued: number;
  revenueRecovered: number;
}

export function computeRestaurantStats(offers: Offer[], orders: Order[]): RestaurantStats {
  const now = Date.now();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const dayStartMs = dayStart.getTime();

  const pickedUp = orders.filter((o) => o.status === 'picked_up');
  return {
    activeDeals: offers.filter((o) => effectiveStatus(o, now) === 'active').length,
    totalOrders: orders.length,
    todayOrders: orders.filter((o) => o.createdAt >= dayStartMs).length,
    mealsRescued: pickedUp.reduce((s, o) => s + o.quantity, 0),
    revenueRecovered: pickedUp.reduce((s, o) => s + o.totalPrice, 0),
  };
}
