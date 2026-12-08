import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ThemePalette } from '../theme/palette';
import { CreditCard, PaymentRecord } from '../types/models';
import { formatCurrency, formatYMD } from '../utils/billingCycle';

interface PayCardModalProps {
  visible: boolean;
  card: CreditCard | null;
  cycleKey: string;
  existingPayment: PaymentRecord | null;
  lastCardPaymentAmount: number | null;
  currencySymbol: string;
  palette: ThemePalette;
  onClose: () => void;
  onConfirm: (params: {
    cardId: string;
    cycleKey: string;
    amount: number;
    note: string;
    paidAt: string;
  }) => void;
}

const QUICK_NOTES = ['FPS 轉數快', 'e-Banking', '自動轉帳', 'PPS 繳費靈'];

export function PayCardModal({
  visible,
  card,
  cycleKey,
  existingPayment,
  lastCardPaymentAmount,
  currencySymbol,
  palette,
  onClose,
  onConfirm,
}: PayCardModalProps) {
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (visible && card) {
      setAmountText(existingPayment ? String(existingPayment.amount) : '');
      setNote(existingPayment?.note ?? '');
      setErrorMsg('');
    }
  }, [visible, card, existingPayment]);

  if (!card) {
    return null;
  }

  const handleSave = () => {
    const cleaned = amountText.replace(/,/g, '').trim();
    const parsed = cleaned === '' ? NaN : Number(cleaned);
    if (Number.isNaN(parsed) || parsed < 0) {
      setErrorMsg('請輸入有效嘅還款金額（例如 3250 或 0）');
      return;
    }

    onConfirm({
      cardId: card.id,
      cycleKey,
      amount: Math.round(parsed * 100) / 100,
      note: note.trim(),
      paidAt: existingPayment?.paidAt ?? formatYMD(new Date()),
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: palette.text }]}>
                {existingPayment ? '修改已還款金額' : '標記「已還」並記錄金額'}
              </Text>
              <View style={styles.cardTagRow}>
                <View style={[styles.colorDot, { backgroundColor: card.color }]} />
                <Text style={[styles.subtitle, { color: palette.textMuted }]}>
                  {card.bank} {card.name} · {cycleKey} 帳單期（每月 {card.dueDay} 號到期）
                </Text>
              </View>
            </View>
          </View>

          {/* Amount Input */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: palette.text }]}>
              今期還款金額 ({currencySymbol})
            </Text>
            <TextInput
              value={amountText}
              onChangeText={(txt) => {
                setAmountText(txt);
                if (errorMsg) setErrorMsg('');
              }}
              keyboardType="decimal-pad"
              placeholder="例如：4280.50"
              placeholderTextColor={palette.textMuted}
              autoFocus
              style={[
                styles.amountInput,
                {
                  backgroundColor: palette.inputBg,
                  borderColor: errorMsg ? palette.danger : palette.border,
                  color: palette.text,
                },
              ]}
            />
            {errorMsg ? (
              <Text style={[styles.errorText, { color: palette.danger }]}>{errorMsg}</Text>
            ) : null}

            {/* Quick Amount Suggestions */}
            <View style={styles.chipsRow}>
              {lastCardPaymentAmount !== null ? (
                <Pressable
                  onPress={() => setAmountText(String(lastCardPaymentAmount))}
                  style={[
                    styles.chip,
                    { backgroundColor: palette.primarySoft, borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: palette.primary }]}>
                    套用上期 {formatCurrency(lastCardPaymentAmount, currencySymbol)}
                  </Text>
                </Pressable>
              ) : null}
              {[1500, 3000, 5000].map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => setAmountText(String(preset))}
                  style={[
                    styles.chip,
                    { backgroundColor: palette.cardElevated, borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: palette.textMuted }]}>
                    {formatCurrency(preset, currencySymbol)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Memo / Payment Method */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: palette.text }]}>還款方式 / 備註（選填）</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="例如：FPS 轉數快全數找清"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.noteInput,
                {
                  backgroundColor: palette.inputBg,
                  borderColor: palette.border,
                  color: palette.text,
                },
              ]}
            />
            <View style={styles.chipsRow}>
              {QUICK_NOTES.map((qn) => (
                <Pressable
                  key={qn}
                  onPress={() => setNote(qn)}
                  style={[
                    styles.chip,
                    { backgroundColor: palette.cardElevated, borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: palette.textMuted }]}>{qn}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Info Notice */}
          <View
            style={[
              styles.infoBox,
              { backgroundColor: palette.cardElevated, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.infoText, { color: palette.textMuted }]}>
              確認後：此卡會即時從桌面「尚未還款 Widget」移除、計入此卡累計統計、取消今期剩餘提醒，並於下月新週期自動重設為「未還」。
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={onClose}
              style={[styles.cancelBtn, { borderColor: palette.border }]}
            >
              <Text style={[styles.cancelBtnText, { color: palette.textMuted }]}>取消</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.confirmBtn, { backgroundColor: palette.primary }]}
            >
              <Text style={[styles.confirmBtnText, { color: palette.primaryTextOnPrimary }]}>
                確認已還並記錄
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  cardTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  colorDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
  },
  subtitle: {
    fontSize: 12,
    flexShrink: 1,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  amountInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 20,
    fontWeight: '700',
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  confirmBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
