import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { CATEGORY_BY_ID } from '@/constants/categories';
import { OfferType } from '@/types/models';

interface Props {
  url: string | null;
  category: string;
  type: OfferType;
  height?: number;
}

// The seller's real photo when available, otherwise a clean gradient placeholder
// labelled with the category (no emoji).
export function OfferImage({ url, category, type, height = 150 }: Props) {
  const { t, i18n } = useTranslation();

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: '100%', height }}
        contentFit="cover"
        transition={250}
      />
    );
  }

  const cat = CATEGORY_BY_ID[category];
  const label =
    type === 'surprise_bag'
      ? t('home.surpriseBag')
      : (i18n.language === 'tr' ? cat?.name_tr : cat?.name_en) ?? '';

  return (
    <View style={{ width: '100%', height }} className="items-center justify-center overflow-hidden">
      <LinearGradient
        colors={['#FFE9D6', '#FFC7A3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text
        weight="extrabold"
        className="uppercase tracking-wide text-brand-700/70"
        style={{ fontSize: Math.max(15, height * 0.15) }}
      >
        {label}
      </Text>
    </View>
  );
}
