import { Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button, EmptyState, Screen } from '@/components/ui';

export default function NotFound() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen className="justify-center gap-6">
      <EmptyState emoji="🧭" title={t('errors.notFound')} />
      <Button title={t('common.back')} onPress={() => router.replace('/' as Href)} />
    </Screen>
  );
}
