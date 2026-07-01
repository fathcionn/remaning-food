import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';

import { Text } from '@/components/ui';

// Lets a seller attach a real photo of the dish/item from camera or gallery.
export function OfferPhotoPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (uri: string | null) => void;
}) {
  const { t } = useTranslation();

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('common.appName'), t('restaurant.photoPermission'));
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.9,
    });
    if (!res.canceled && res.assets[0]) onChange(res.assets[0].uri);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('common.appName'), t('restaurant.photoPermission'));
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.9,
    });
    if (!res.canceled && res.assets[0]) onChange(res.assets[0].uri);
  };

  const choose = () =>
    Alert.alert(t('restaurant.form.photo'), undefined, [
      { text: t('restaurant.takePhoto'), onPress: takePhoto },
      { text: t('restaurant.chooseFromGallery'), onPress: pickFromGallery },
      { text: t('common.cancel'), style: 'cancel' },
    ]);

  return (
    <View className="gap-1.5">
      <Text variant="label" color="muted">
        {t('restaurant.form.photo')}
      </Text>

      {value ? (
        <View className="gap-2">
          <View className="overflow-hidden rounded-2xl border border-line">
            <Image source={{ uri: value }} style={{ width: '100%', height: 180 }} contentFit="cover" />
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={choose}
              className="flex-1 items-center rounded-xl border border-line bg-surface py-2.5"
            >
              <Text weight="semibold" className="text-sm">
                {t('restaurant.changePhoto')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onChange(null)}
              className="flex-1 items-center rounded-xl border border-urgent-200 bg-urgent-500/10 py-2.5"
            >
              <Text weight="semibold" className="text-sm text-urgent-600">
                {t('restaurant.removePhoto')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={choose}
          className="items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line bg-surface py-8"
        >
          <Text className="text-3xl">📷</Text>
          <Text weight="semibold">{t('restaurant.addPhoto')}</Text>
          <Text color="muted" className="text-xs">
            {t('restaurant.photoHint')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
