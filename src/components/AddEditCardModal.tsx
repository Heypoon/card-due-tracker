import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CreditCardVisual,
  HK_BANK_LIST,
  HK_CARD_CATALOG,
  matchHKCardVisual,
} from '../data/hkCardCatalog';
import { CARD_COLORS } from '../services/storageService';
import { ThemePalette } from '../theme/palette';
import { CreditCard } from '../types/models';

interface AddEditCardModalProps {
  visible: boolean;
  editingCard: CreditCard | null;
  palette: ThemePalette;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    bank: string;
    name: string;
    last4: string;
    dueDay: number;
    color: string;
    imageUrl: string;
  }) => void;
  onDelete?: (cardId: string) => void;
}

export function AddEditCardModal({
  visible,
  editingCard,
  palette,
  onClose,
  onSave,
  onDelete,
}: AddEditCardModalProps) {
  const [bank, setBank] = useState('');
  const [name, setName] = useState('');
  const [dueDayText, setDueDayText] = useState('15');
  const [last4, setLast4] = useState('');
  const [color, setColor] = useState(CARD_COLORS[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (visible) {
      if (editingCard) {
        setBank(editingCard.bank);
        setName(editingCard.name);
        setDueDayText(String(editingCard.dueDay));
        setLast4(editingCard.last4 ?? '');
        setColor(editingCard.color);
        setImageUrl(editingCard.imageUrl ?? '');
      } else {
        setBank('');
        setName('');
        setDueDayText('15');
        setLast4('');
        setColor(CARD_COLORS[0]);
        setImageUrl('');
      }
      setErrorMsg('');
    }
  }, [visible, editingCard]);

  const suggestedCards = useMemo(() => {
    if (!bank.trim()) return [];
    return HK_CARD_CATALOG.filter((c) =>
      c.bank.toLowerCase().includes(bank.trim().toLowerCase())
    );
  }, [bank]);

  const handleBankChange = (text: string) => {
    setBank(text);
    const matched = matchHKCardVisual(text, name, color);
    if (matched.id !== 'custom') setColor(matched.primaryColor);
  };

  const handleNameChange = (text: string) => {
    setName(text);
    const matched = matchHKCardVisual(bank, text, color);
    if (matched.id !== 'custom') setColor(matched.primaryColor);
  };

  const handleSubmit = () => {
    if (!bank.trim() || !name.trim()) {
      setErrorMsg('請填寫發卡銀行及信用卡名稱');
      return;
    }
    const parsedDay = parseInt(dueDayText, 10);
    if (Number.isNaN(parsedDay) || parsedDay < 1 || parsedDay > 31) {
      setErrorMsg('每月還款日請輸入 1 至 31 之間的數字');
      return;
    }

    onSave({
      id: editingCard?.id,
      bank: bank.trim(),
      name: name.trim(),
      last4: last4.trim(),
      dueDay: parsedDay,
      color,
      imageUrl: imageUrl.trim(),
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
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            <View>
              <Text style={[styles.title, { color: palette.text }]}>
                {editingCard ? '編輯信用卡設定' : '新增信用卡'}
              </Text>
              <Text style={[styles.subtitle, { color: palette.textMuted }]}>
                支援自動配對內建真實卡面，或貼上銀行卡面圖片網址即時套用
              </Text>
            </View>

            <CreditCardVisual
              bank={bank}
              name={name}
              last4={last4}
              color={color}
              imageUrl={imageUrl}
              size="preview"
            />

            <View style={{ gap: 6 }}>
              <Text style={[styles.label, { color: palette.textMuted }]}>香港銀行快選：</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6 }}
              >
                {HK_BANK_LIST.map((bankName) => {
                  const firstPreset = HK_CARD_CATALOG.find((c) => c.bank === bankName)!;
                  const active = bank === bankName;
                  return (
                    <Pressable
                      key={bankName}
                      onPress={() => {
                        setBank(bankName);
                        if (!name.trim()) setName(firstPreset.name);
                        setColor(firstPreset.primaryColor);
                      }}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor: active ? palette.primarySoft : palette.cardElevated,
                          borderColor: active ? palette.primary : palette.border,
                        },
                      ]}
                    >
                      <View
                        style={[styles.smallDot, { backgroundColor: firstPreset.primaryColor }]}
                      />
                      <Text style={[styles.presetText, { color: palette.text }]}>
                        {bankName}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {suggestedCards.length > 0 ? (
              <View style={{ gap: 6 }}>
                <Text style={[styles.label, { color: palette.textMuted }]}>熱門卡種快選：</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6 }}
                >
                  {suggestedCards.map((cardPreset) => {
                    const active = name === cardPreset.name;
                    return (
                      <Pressable
                        key={cardPreset.id}
                        onPress={() => {
                          setName(cardPreset.name);
                          setColor(cardPreset.primaryColor);
                        }}
                        style={[
                          styles.presetChip,
                          {
                            backgroundColor: active ? palette.primarySoft : palette.cardElevated,
                            borderColor: active ? palette.primary : palette.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.presetText,
                            { color: active ? palette.primary : palette.text },
                          ]}
                        >
                          {cardPreset.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            <View style={styles.row2}>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={[styles.label, { color: palette.text }]}>發卡銀行</Text>
                <TextInput
                  value={bank}
                  onChangeText={handleBankChange}
                  placeholder="例如：恒生銀行"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={[styles.label, { color: palette.text }]}>信用卡名稱</Text>
                <TextInput
                  value={name}
                  onChangeText={handleNameChange}
                  placeholder="例如：enJoy 卡"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={[styles.label, { color: palette.text }]}>每月還款日 (1–31)</Text>
                <TextInput
                  value={dueDayText}
                  onChangeText={setDueDayText}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="15"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={[styles.label, { color: palette.text }]}>卡尾四位（選填）</Text>
                <TextInput
                  value={last4}
                  onChangeText={setLast4}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="例如：8821"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Real Card Face Image URL */}
            <View style={{ gap: 5 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.label, { color: palette.text }]}>
                  真實卡面圖片網址（選填）
                </Text>
                {imageUrl.trim() ? (
                  <Pressable onPress={() => setImageUrl('')}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: palette.danger }}>
                      清除網址
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <TextInput
                value={imageUrl}
                onChangeText={setImageUrl}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                placeholder="貼上銀行官網卡面圖片連結 (https://...)"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.inputBg,
                    borderColor: palette.border,
                    color: palette.text,
                  },
                ]}
              />
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {[1, 5, 10, 15, 20, 25, 28].map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDueDayText(String(d))}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor:
                        dueDayText === String(d) ? palette.primarySoft : palette.cardElevated,
                      borderColor: dueDayText === String(d) ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: dueDayText === String(d) ? palette.primary : palette.textMuted,
                    }}
                  >
                    每月 {d} 號
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={{ gap: 6 }}>
              <Text style={[styles.label, { color: palette.text }]}>備用標籤顏色</Text>
              <View style={styles.colorsRow}>
                {CARD_COLORS.map((c) => {
                  const selected = color === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setColor(c)}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: c,
                          borderWidth: selected ? 3 : 0,
                          borderColor: palette.text,
                        },
                      ]}
                    />
                  );
                })}
              </View>
            </View>

            {errorMsg ? (
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.danger }}>
                {errorMsg}
              </Text>
            ) : null}

            <View style={styles.actionsRow}>
              {editingCard && onDelete ? (
                <Pressable
                  onPress={() => {
                    onDelete(editingCard.id);
                    onClose();
                  }}
                  style={[
                    styles.deleteBtn,
                    { backgroundColor: palette.dangerSoft, borderColor: palette.danger },
                  ]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.danger }}>
                    刪除此卡
                  </Text>
                </Pressable>
              ) : (
                <View />
              )}

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={onClose}
                  style={[styles.cancelBtn, { borderColor: palette.border }]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: palette.textMuted }}>
                    取消
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSubmit}
                  style={[styles.saveBtn, { backgroundColor: palette.primary }]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: palette.primaryTextOnPrimary,
                    }}
                  >
                    儲存信用卡
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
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
    maxWidth: 460,
    maxHeight: '92%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  title: { fontSize: 19, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 3 },
  label: { fontSize: 12, fontWeight: '600' },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  smallDot: { width: 8, height: 8, borderRadius: 99 },
  presetText: { fontSize: 12, fontWeight: '600' },
  row2: { flexDirection: 'row', gap: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  dayChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  colorsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 28, height: 28, borderRadius: 99 },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  deleteBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 11, borderWidth: 1 },
  cancelBtn: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 11, borderWidth: 1 },
  saveBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 11 },
});
