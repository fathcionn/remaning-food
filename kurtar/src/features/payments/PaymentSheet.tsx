import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, View } from 'react-native';

import { Button, Input, Text } from '@/components/ui';
import { CardDetails, isCardComplete } from '@/lib/payments';

/**
 * Bottom-sheet card form for the pay-by-card flow. The parent owns the charge
 * (so the same sheet works for reserve+pay) and passes `processing` while it runs.
 * In demo mode the charge is simulated; see src/lib/payments.
 */
export function PaymentSheet({
  visible,
  amountLabel,
  processing,
  onCancel,
  onPay,
}: {
  visible: boolean;
  amountLabel: string;
  processing: boolean;
  onCancel: () => void;
  onPay: (card: CardDetails) => void;
}) {
  const { t } = useTranslation();
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const card: CardDetails = { number, name, expiry, cvc };
  const complete = isCardComplete(card);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable
        className="flex-1 justify-end bg-black/40"
        onPress={processing ? undefined : onCancel}
      >
        {/* inner Pressable swallows taps so the sheet doesn't close on content tap */}
        <Pressable className="gap-3 rounded-t-3xl bg-surface p-5" onPress={() => {}}>
          <View className="items-center">
            <View className="h-1 w-10 rounded-full bg-line" />
          </View>
          <Text variant="title">{t('payment.cardTitle')}</Text>
          <Text color="muted" className="text-xs">
            {t('payment.secured')}
          </Text>

          <Input
            label={t('payment.cardNumber')}
            keyboardType="number-pad"
            placeholder="4242 4242 4242 4242"
            value={number}
            onChangeText={setNumber}
          />
          <Input
            label={t('payment.cardName')}
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
          />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input
                label={t('payment.expiry')}
                placeholder="12/28"
                value={expiry}
                onChangeText={setExpiry}
              />
            </View>
            <View className="flex-1">
              <Input
                label={t('payment.cvc')}
                keyboardType="number-pad"
                placeholder="123"
                secureTextEntry
                value={cvc}
                onChangeText={setCvc}
              />
            </View>
          </View>

          <Text color="muted" className="text-xs">
            ⚙️ {t('payment.demoNote')}
          </Text>

          <Button
            title={t('payment.pay', { amount: amountLabel })}
            disabled={!complete || processing}
            loading={processing}
            onPress={() => onPay(card)}
          />
          <Button
            title={t('common.cancel')}
            variant="ghost"
            disabled={processing}
            onPress={onCancel}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
