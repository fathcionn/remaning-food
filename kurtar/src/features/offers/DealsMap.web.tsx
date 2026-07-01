import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/ui';

// react-native-maps isn't supported on web; the list view covers web.
export function DealsMap() {
  const { t } = useTranslation();
  return <EmptyState emoji="🗺️" title={t('home.mapWebUnavailable')} />;
}
