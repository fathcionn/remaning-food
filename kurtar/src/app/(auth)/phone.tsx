import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { sendPhoneCode, verifyPhoneCode } from '@/lib/firebase/auth';
import { DEMO_MODE } from '@/lib/firebase/config';

const PHONE_RE = /^\+?\d[\d\s]{7,}$/;

export default function PhoneLogin() {
  const { t } = useTranslation();
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setError(null);
    if (!PHONE_RE.test(phone.trim())) {
      setError('auth.invalidPhone');
      return;
    }
    setBusy(true);
    try {
      await sendPhoneCode(phone.trim());
      setStep('code');
    } catch (e) {
      setError((e as Error).message === 'phone-dev-build' ? 'auth.phoneAuthDevBuild' : 'errors.generic');
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError(null);
    if (!/^\d{6}$/.test(code.trim())) {
      setError('auth.invalidCode');
      return;
    }
    setBusy(true);
    try {
      await verifyPhoneCode(phone.trim(), code.trim(), 'customer');
      // AuthProvider + the root guard navigate to the home tab on success.
    } catch (e) {
      setError((e as Error).message === 'phone-dev-build' ? 'auth.phoneAuthDevBuild' : 'errors.generic');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center gap-5 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-1">
            <Text variant="display">{t('auth.phoneTitle')}</Text>
            <Text color="muted">{t('common.tagline')}</Text>
          </View>

          {step === 'phone' ? (
            <>
              <Input
                label={t('auth.phoneNumber')}
                placeholder={t('auth.phoneHint')}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              {DEMO_MODE ? null : (
                <Text color="muted" className="text-xs">
                  {t('auth.phoneAuthDevBuild')}
                </Text>
              )}
              {error ? <Text className="text-urgent-600">{t(error)}</Text> : null}
              <Button
                title={t('auth.sendCode')}
                loading={busy}
                disabled={!DEMO_MODE}
                onPress={send}
              />
            </>
          ) : (
            <>
              <Text color="muted">{t('auth.enterCodeHint', { phone: phone.trim() })}</Text>
              <Input
                label={t('auth.smsCode')}
                keyboardType="number-pad"
                maxLength={6}
                value={code}
                onChangeText={setCode}
              />
              <Text color="muted" className="text-xs">
                {t('auth.codeDemoHint')}
              </Text>
              {error ? <Text className="text-urgent-600">{t(error)}</Text> : null}
              <Button title={t('auth.verifyCode')} loading={busy} onPress={verify} />
              <Button
                title={t('auth.changeNumber')}
                variant="ghost"
                onPress={() => {
                  setStep('phone');
                  setCode('');
                  setError(null);
                }}
              />
            </>
          )}

          <View className="flex-row items-center justify-center gap-2">
            <Text color="muted">{t('auth.or')}</Text>
            <Button
              title={t('auth.continueWithEmail')}
              variant="ghost"
              fullWidth={false}
              className="h-auto px-0"
              onPress={() => router.replace('/(auth)/login' as Href)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
