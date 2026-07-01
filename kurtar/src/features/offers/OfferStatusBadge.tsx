import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui';
import { effectiveStatus } from '@/lib/firebase/helpers';
import { Offer, OfferStatus } from '@/types/models';

const META: Record<OfferStatus, { tone: 'eco' | 'urgent' | 'neutral'; key: string }> = {
  active: { tone: 'eco', key: 'home.active' },
  soldout: { tone: 'urgent', key: 'home.soldOut' },
  expired: { tone: 'neutral', key: 'home.expired' },
  ended: { tone: 'neutral', key: 'home.ended' },
};

export function OfferStatusBadge({ offer }: { offer: Offer }) {
  const { t } = useTranslation();
  const status = effectiveStatus(offer);
  const m = META[status];
  return <Badge label={t(m.key)} tone={m.tone} />;
}
