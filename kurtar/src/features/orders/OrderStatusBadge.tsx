import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui';
import { OrderStatus } from '@/types/models';

const TONE: Record<OrderStatus, 'brand' | 'eco' | 'urgent' | 'neutral'> = {
  reserved: 'brand',
  paid: 'eco',
  picked_up: 'eco',
  cancelled: 'neutral',
  no_show: 'urgent',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation();
  return <Badge label={t(`orders.status.${status}`)} tone={TONE[status]} />;
}
