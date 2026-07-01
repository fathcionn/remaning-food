import { zodResolver } from '@hookform/resolvers/zod';
import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button, Card, Input, Screen, Text } from '@/components/ui';
import { LoginForm, loginSchema } from '@/features/auth/schemas';
import { DEMO_ACCOUNTS } from '@/lib/demo/store';
import { authErrorKey, sendPasswordReset, signInWithEmail } from '@/lib/firebase/auth';
import { DEMO_MODE } from '@/lib/firebase/config';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { t } = useTranslation();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoBusy, setDemoBusy] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      await signInWithEmail(values.email.trim(), values.password);
      // AuthProvider + root guard handle navigation on success.
    } catch (e) {
      setServerError(authErrorKey((e as { code?: string }).code));
    }
  };

  const demoLogin = async (email: string) => {
    setServerError(null);
    setDemoBusy(email);
    try {
      await signInWithEmail(email, 'demo');
    } catch (e) {
      setServerError(authErrorKey((e as { code?: string }).code));
      setDemoBusy(null);
    }
  };

  const onForgotPassword = async () => {
    setServerError(null);
    const email = getValues('email').trim();
    if (!EMAIL_RE.test(email)) {
      setServerError('auth.emailRequired');
      return;
    }
    try {
      await sendPasswordReset(email);
      Alert.alert(t('common.appName'), t('auth.resetSent'));
    } catch (e) {
      const msg = (e as Error).message === 'reset-demo' ? t('auth.resetDemo') : t('errors.generic');
      Alert.alert(t('common.appName'), msg);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow justify-center gap-5 py-8" keyboardShouldPersistTaps="handled">
          <View className="gap-1">
            <Text variant="display">{t('auth.login')}</Text>
            <Text color="muted">{t('common.tagline')}</Text>
          </View>

          {DEMO_MODE ? (
            <Card className="gap-2 border-eco-500/20 bg-eco-500/10">
              <Text weight="bold" className="text-eco-700 dark:text-eco-300">
                ✨ {t('demo.title')}
              </Text>
              <Text color="muted" className="text-sm">
                {t('demo.hint')}
              </Text>
              <Text variant="label" color="muted" className="mt-1">
                {t('demo.loginAs')}
              </Text>
              <View className="gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <Button
                    key={acc.email}
                    title={acc.label}
                    variant="outline"
                    size="sm"
                    loading={demoBusy === acc.email}
                    disabled={!!demoBusy}
                    onPress={() => demoLogin(acc.email)}
                  />
                ))}
              </View>
            </Card>
          ) : null}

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

          {serverError ? <Text className="text-urgent-600">{t(serverError)}</Text> : null}

          <Button title={t('auth.signIn')} loading={isSubmitting} onPress={handleSubmit(onSubmit)} />

          <Button
            title={t('auth.forgotPassword')}
            variant="ghost"
            fullWidth={false}
            className="h-auto self-center px-0"
            onPress={onForgotPassword}
          />

          <View className="flex-row items-center gap-3">
            <View className="h-px flex-1 bg-line" />
            <Text color="muted" className="text-xs">
              {t('auth.or')}
            </Text>
            <View className="h-px flex-1 bg-line" />
          </View>

          <Button
            title={`📱 ${t('auth.continueWithPhone')}`}
            variant="outline"
            onPress={() => router.push('/(auth)/phone' as Href)}
          />

          <View className="flex-row items-center justify-center gap-2">
            <Text color="muted">{t('auth.noAccount')}</Text>
            <Button
              title={t('auth.signUp')}
              variant="ghost"
              fullWidth={false}
              className="h-auto px-0"
              onPress={() => router.push('/(auth)/register?role=customer' as Href)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
