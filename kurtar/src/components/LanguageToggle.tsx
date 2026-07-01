import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';
import { Locale, SUPPORTED_LOCALES } from '@/constants/config';
import { setLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils/cn';

// Compact TR | EN switch. i18n change triggers a re-render via useTranslation.
export function LanguageToggle({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const current = i18n.language as Locale;

  return (
    <View className={cn('flex-row rounded-full border border-line bg-surface p-1', className)}>
      {SUPPORTED_LOCALES.map((lng) => {
        const active = current === lng;
        return (
          <Pressable
            key={lng}
            onPress={() => setLocale(lng)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className={cn('rounded-full px-3 py-1', active && 'bg-brand-500')}
          >
            <Text weight="bold" className={cn('text-xs', active ? 'text-white' : 'text-ink-muted')}>
              {lng.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
