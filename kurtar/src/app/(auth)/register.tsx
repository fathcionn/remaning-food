import { zodResolver } from '@hookform/resolvers/zod';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button, Chip, Input, Screen, Text } from '@/components/ui';
import { RegisterForm, registerSchema } from '@/features/auth/schemas';
import { authErrorKey, signUpWithEmail } from '@/lib/firebase/auth';
import { Role } from '@/types/models';

export default function Register() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState<Role>(params.role === 'restaurant' ? 'restaurant' : 'customer');
  const [referral, setReferral] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', phone: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    try {
      await signUpWithEmail({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role,
        phone: values.phone?.trim() || undefined,
        referralCode: referral.trim() || undefined,
      });
      // AuthProvider + root guard navigate to the role's home on success.
    } catch (e) {
      setServerError(authErrorKey((e as { code?: string }).code));
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow justify-center gap-4 py-8" keyboardShouldPersistTaps="handled">
          <Text variant="display">{t('auth.createAccount')}</Text>

          <View className="flex-row gap-2">
            <Chip
              label={t('auth.iAmCustomer')}
              selected={role === 'customer'}
              onPress={() => setRole('customer')}
            />
            <Chip
              label={t('auth.iAmRestaurant')}
              selected={role === 'restaurant'}
              onPress={() => setRole('restaurant')}
            />
          </View>

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.name')}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name ? t(errors.name.message ?? '') : undefined}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.email')}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email ? t(errors.email.message ?? '') : undefined}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.phone')}
                placeholder={t('auth.phoneHint')}
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.password')}
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password ? t(errors.password.message ?? '') : undefined}
              />
            )}
          />

          {role === 'customer' ? (
            <Input
              label={t('auth.referralCode')}
              autoCapitalize="characters"
              value={referral}
              onChangeText={setReferral}
            />
          ) : null}

          {serverError ? <Text className="text-urgent-600">{t(serverError)}</Text> : null}

          <Button
            title={t('auth.createAccount')}
            loading={isSubmitting}
            onPress={handleSubmit(onSubmit)}
          />

          <View className="flex-row items-center justify-center gap-2">
            <Text color="muted">{t('auth.haveAccount')}</Text>
            <Button
              title={t('auth.signIn')}
              variant="ghost"
              fullWidth={false}
              className="h-auto px-0"
              onPress={() => router.push('/(auth)/login' as Href)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
