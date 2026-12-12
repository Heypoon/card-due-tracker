import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AddEditCardModal } from './src/components/AddEditCardModal';
import { PayCardModal } from './src/components/PayCardModal';
import { ReminderSettingsView } from './src/components/ReminderSettingsView';
import { StatsAndHistoryView } from './src/components/StatsAndHistoryView';
import { WidgetPreviewAndGuideView } from './src/components/WidgetPreviewAndGuideView';
import { CreditCardVisual } from './src/data/hkCardCatalog';
import {
  buildUpcomingReminders,
  configureNotificationForegroundHandler,
  sendTestReminderNotification,
  syncScheduledNotifications,
} from './src/services/notificationService';
import {
  createSampleDataset,
  DEFAULT_SETTINGS,
  loadPersistedState,
  saveCards,
  savePayments,
  saveSettings,
} from './src/services/storageService';
import { syncHomeScreenWidgets } from './src/services/widgetSyncService';
import { getThemePalette } from './src/theme/palette';
import { AppSettings, CreditCard, PaymentRecord } from './src/types/models';
import {
  buildWidgetPayload,
  computePaymentStatistics,
  findPaymentForCycle,
  formatCurrency,
  getAllCardStatuses,
  getCycleKey,
} from './src/utils/billingCycle';

type ActiveTab = 'cards' | 'stats' | 'widget' | 'settings';

export default function App() {
  const colorScheme = useColorScheme();
  const palette = useMemo(() => getThemePalette(colorScheme), [colorScheme]);

  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [now, setNow] = useState<Date>(() => new Date());

  const [activeTab, setActiveTab] = useState<ActiveTab>('cards');

  const [payModalState, setPayModalState] = useState<{
    visible: boolean;
    card: CreditCard | null;
    cycleKey: string;
    existingPayment: PaymentRecord | null;
  }>({
    visible: false,
    card: null,
    cycleKey: '',
    existingPayment: null,
  });

  const [cardModalState, setCardModalState] = useState<{
    visible: boolean;
    editingCard: CreditCard | null;
  }>({
    visible: false,
    editingCard: null,
  });

  const [widgetSyncFeedback, setWidgetSyncFeedback] = useState('');
  const [settingsStatusBanner, setSettingsStatusBanner] = useState('');

  useEffect(() => {
    configureNotificationForegroundHandler();

    (async () => {
      try {
        const persisted = await loadPersistedState();
        setCards(persisted.cards);
        setPayments(persisted.payments);
        setSettings(persisted.settings);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNow(new Date());
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (loading) return;
    void syncHomeScreenWidgets(cards, payments);
    void syncScheduledNotifications(cards, payments, settings);
  }, [loading, cards, payments, settings]);

  const { unpaid, paid } = useMemo(
    () => getAllCardStatuses(cards, payments, now),
    [cards, payments, now]
  );

  const widgetPayload = useMemo(
    () => buildWidgetPayload(cards, payments, now),
    [cards, payments, now]
  );

  const stats = useMemo(
    () => computePaymentStatistics(cards, payments, now),
    [cards, payments, now]
  );

  const upcomingReminders = useMemo(
    () => buildUpcomingReminders(cards, payments, settings, now),
    [cards, payments, settings, now]
  );

  const openMarkPaidModal = useCallback(
    (card: CreditCard, cycleKey: string) => {
      const existing = findPaymentForCycle(payments, card.id, cycleKey);
      setPayModalState({
        visible: true,
        card,
        cycleKey,
        existingPayment: existing,
      });
    },
    [payments]
  );

  const getLastPaidAmountForCard = useCallback(
    (cardId: string | undefined): number | null => {
      if (!cardId) return null;
      const history = payments
        .filter((p) => p.cardId === cardId)
        .sort((a, b) => a.cycleKey.localeCompare(b.cycleKey));
      return history.length > 0 ? history[history.length - 1].amount : null;
    },
    [payments]
  );

  const handleConfirmPayment = useCallback(
    async (params: {
      cardId: string;
      cycleKey: string;
      amount: number;
      note: string;
      paidAt: string;
    }) => {
      setPayments((prev) => {
        const existingIdx = prev.findIndex(
          (p) => p.cardId === params.cardId && p.cycleKey === params.cycleKey
        );
        let next: PaymentRecord[];
        if (existingIdx >= 0) {
          next = prev.slice();
          next[existingIdx] = {
            ...next[existingIdx],
            amount: params.amount,
            note: params.note,
            paidAt: params.paidAt,
          };
        } else {
          next = [
            ...prev,
            {
              id: `pay_${Date.now()}`,
              cardId: params.cardId,
              cycleKey: params.cycleKey,
              amount: params.amount,
              paidAt: params.paidAt,
              note: params.note,
            },
          ];
        }
        void savePayments(next);
        return next;
      });
      setPayModalState((s) => ({ ...s, visible: false }));
    },
    []
  );

  const handleUndoOrDeletePayment = useCallback((paymentId: string) => {
    setPayments((prev) => {
      const next = prev.filter((p) => p.id !== paymentId);
      void savePayments(next);
      return next;
    });
  }, []);

  const handleSaveCard = useCallback(
    (data: {
      id?: string;
      bank: string;
      name: string;
      last4: string;
      dueDay: number;
      color: string;
      imageUrl: string;
    }) => {
      setCards((prev) => {
        let next: CreditCard[];
        if (data.id) {
          next = prev.map((c) =>
            c.id === data.id
              ? {
                  ...c,
                  bank: data.bank,
                  name: data.name,
                  last4: data.last4 || undefined,
                  dueDay: data.dueDay,
                  color: data.color,
                  imageUrl: data.imageUrl || undefined,
                }
              : c
          );
        } else {
          const createdCycle = getCycleKey(now.getFullYear(), now.getMonth() + 1);
          next = [
            ...prev,
            {
              id: `card_${Date.now()}`,
              bank: data.bank,
              name: data.name,
              last4: data.last4 || undefined,
              dueDay: data.dueDay,
              color: data.color,
              createdCycle,
              imageUrl: data.imageUrl || undefined,
            },
          ];
        }
        void saveCards(next);
        return next;
      });
      setCardModalState({ visible: false, editingCard: null });
    },
    [now]
  );

  const handleDeleteCard = useCallback((cardId: string) => {
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== cardId);
      void saveCards(next);
      return next;
    });
    setPayments((prev) => {
      const next = prev.filter((p) => p.cardId !== cardId);
      void savePayments(next);
      return next;
    });
  }, []);

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    void saveSettings(next);
    setSettingsStatusBanner('✓ 已更新提醒設定並重新排程通知');
    setTimeout(() => setSettingsStatusBanner(''), 3000);
  }, []);

  const handleManualWidgetSync = useCallback(async () => {
    await syncHomeScreenWidgets(cards, payments);
    setWidgetSyncFeedback('✓ 已同步最新待還清單至桌面小工具');
    setTimeout(() => setWidgetSyncFeedback(''), 3000);
  }, [cards, payments]);

  const handleSendTestNotification = useCallback(async () => {
    if (Platform.OS === 'web') {
      setSettingsStatusBanner('網頁預覽模式唔支援原生系統推送，喺 iOS / Android 手機安裝後會於 2 秒後收到測試通知。');
      return;
    }
    const ok = await sendTestReminderNotification();
    setSettingsStatusBanner(
      ok
        ? '✓ 已發送測試通知（2 秒內彈出）！'
        : '⚠️ 尚未開啟通知權限，請到手機系統設定開啟通知。'
    );
    setTimeout(() => setSettingsStatusBanner(''), 4000);
  }, []);

  const handleResetSampleData = useCallback(async () => {
    const sample = createSampleDataset(new Date());
    setCards(sample.cards);
    setPayments(sample.payments);
    await Promise.all([saveCards(sample.cards), savePayments(sample.payments)]);
    setSettingsStatusBanner('✓ 已重載示範信用卡與歷史還款記錄');
    setTimeout(() => setSettingsStatusBanner(''), 3000);
  }, []);

  const overdueCount = unpaid.filter((u) => u.daysRemaining < 0).length;

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loadingWrap, { backgroundColor: palette.bg }]}>
          <ActivityIndicator size="large" color={palette.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safeRoot, { backgroundColor: palette.bg }]}>
        <StatusBar style={palette.isDark ? 'light' : 'dark'} />

        {/* App Top Header */}
        <View
          style={[
            styles.topBar,
            { backgroundColor: palette.card, borderBottomColor: palette.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.appTitle, { color: palette.text }]}>清卡夫</Text>
            <Text style={[styles.appSubtitle, { color: palette.textMuted }]}>
              {now.getFullYear()}年{now.getMonth() + 1}月{now.getDate()}日 · 每月新週期自動重設
            </Text>
          </View>
          <Pressable
            onPress={() => setCardModalState({ visible: true, editingCard: null })}
            style={[styles.addCardBtn, { backgroundColor: palette.primary }]}
          >
            <Text
              style={{ fontSize: 13, fontWeight: '700', color: palette.primaryTextOnPrimary }}
            >
              ＋ 新增信用卡
            </Text>
          </Pressable>
        </View>

        {/* Main Content Area */}
        <View style={{ flex: 1 }}>
          {activeTab === 'cards' ? (
            <ScrollView
              contentContainerStyle={styles.cardsScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Summary Strip */}
              <View style={styles.summaryRow}>
                <View
                  style={[
                    styles.summaryBox,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>尚未還款</Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '800',
                      color: overdueCount > 0 ? palette.danger : palette.text,
                    }}
                  >
                    {unpaid.length} 張
                    {overdueCount > 0 ? (
                      <Text style={{ fontSize: 12 }}> ({overdueCount} 逾期)</Text>
                    ) : null}
                  </Text>
                </View>

                <View
                  style={[
                    styles.summaryBox,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>今期已還</Text>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: palette.success }}>
                    {paid.length} 張
                  </Text>
                </View>

                <View
                  style={[
                    styles.summaryBox,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>本月已還總額</Text>
                  <Text
                    style={{ fontSize: 16, fontWeight: '800', color: palette.text }}
                    numberOfLines={1}
                  >
                    {formatCurrency(stats.thisMonthTotal, settings.currencySymbol)}
                  </Text>
                </View>
              </View>

              {/* Section 1: Unpaid Cards */}
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
                    尚未還款（同步顯示於桌面 Widget）
                  </Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    {unpaid.length} 張待找數
                  </Text>
                </View>

                {unpaid.length === 0 ? (
                  <View
                    style={[
                      styles.emptyCard,
                      { backgroundColor: palette.card, borderColor: palette.border },
                    ]}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '700', color: palette.success }}>
                      🎉 今期所有信用卡都已經找清喇！
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: palette.textMuted,
                        textAlign: 'center',
                        marginTop: 4,
                      }}
                    >
                      踏入下個月新帳單週期時，各卡會自動重設為「尚未還款」並繼續發送到期前 3 日、1 日及當日提醒。
                    </Text>
                  </View>
                ) : (
                  unpaid.map((item) => {
                    const isOverdueOrToday = item.daysRemaining <= 0;
                    const isSoon = item.daysRemaining > 0 && item.daysRemaining <= 3;
                    const badgeBg = isOverdueOrToday
                      ? palette.dangerSoft
                      : isSoon
                      ? palette.warningSoft
                      : palette.cardElevated;
                    const badgeFg = isOverdueOrToday
                      ? palette.danger
                      : isSoon
                      ? palette.warning
                      : palette.text;

                    return (
                      <View
                        key={`${item.card.id}_${item.cycleKey}`}
                        style={[
                          styles.cardRow,
                          {
                            backgroundColor: palette.card,
                            borderColor: isOverdueOrToday ? palette.danger : palette.border,
                            borderWidth: isOverdueOrToday ? 1.5 : 1,
                          },
                        ]}
                      >
                        <View style={styles.cardRowTop}>
                          <CreditCardVisual
                            bank={item.card.bank}
                            name={item.card.name}
                            last4={item.card.last4}
                            color={item.card.color}
                            imageUrl={item.card.imageUrl}
                            size="mini"
                          />
                          <View style={{ flex: 1, gap: 4 }}>
                            <View style={styles.titleLine}>
                              <Text
                                style={[styles.cardTitle, { color: palette.text }]}
                                numberOfLines={1}
                              >
                                {item.card.bank} {item.card.name}
                              </Text>
                              <View style={[styles.statusPill, { backgroundColor: badgeBg }]}>
                                <Text
                                  style={{ fontSize: 11, fontWeight: '800', color: badgeFg }}
                                >
                                  {item.countdownText}
                                </Text>
                              </View>
                            </View>

                            <Text style={{ fontSize: 12, color: palette.textMuted }}>
                              到期日：
                              <Text style={{ fontWeight: '700', color: palette.text }}>
                                {item.dueDateLabel}
                              </Text>
                              {item.card.last4 ? ` · •••• ${item.card.last4}` : ''} · 帳單{' '}
                              {item.cycleKey}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.cardActionsRow}>
                          <Pressable
                            onPress={() =>
                              setCardModalState({ visible: true, editingCard: item.card })
                            }
                            style={[
                              styles.secondaryBtn,
                              { borderColor: palette.border, backgroundColor: palette.cardElevated },
                            ]}
                          >
                            <Text
                              style={{ fontSize: 12, fontWeight: '600', color: palette.textMuted }}
                            >
                              設定
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => openMarkPaidModal(item.card, item.cycleKey)}
                            style={[styles.primaryPayBtn, { backgroundColor: palette.primary }]}
                          >
                            <Text
                              style={{
                                fontSize: 13,
                                fontWeight: '700',
                                color: palette.primaryTextOnPrimary,
                              }}
                            >
                              標記已還 + 記帳
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              {/* Section 2: Paid Cards in Current Cycle */}
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
                    今期已還款（下月週期自動重設為未還）
                  </Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    {paid.length} 張已完成
                  </Text>
                </View>

                {paid.length === 0 ? (
                  <Text style={{ fontSize: 13, color: palette.textMuted, paddingVertical: 6 }}>
                    今期暫時未有已還款信用卡。
                  </Text>
                ) : (
                  paid.map((item) => (
                    <View
                      key={`${item.card.id}_${item.cycleKey}`}
                      style={[
                        styles.paidRow,
                        { backgroundColor: palette.card, borderColor: palette.border },
                      ]}
                    >
                      <View style={styles.cardRowTop}>
                        <CreditCardVisual
                          bank={item.card.bank}
                          name={item.card.name}
                          last4={item.card.last4}
                          color={item.card.color}
                          imageUrl={item.card.imageUrl}
                          size="mini"
                        />
                        <View style={{ flex: 1, gap: 4 }}>
                          <View style={styles.titleLine}>
                            <Text style={{ fontSize: 14, fontWeight: '700', color: palette.text }}>
                              {item.card.bank} {item.card.name}
                            </Text>
                            <View
                              style={[styles.statusPill, { backgroundColor: palette.successSoft }]}
                            >
                              <Text
                                style={{ fontSize: 11, fontWeight: '800', color: palette.success }}
                              >
                                ✓ {item.countdownText}
                              </Text>
                            </View>
                          </View>

                          <Text style={{ fontSize: 12, color: palette.textMuted }}>
                            下期還款日：{item.nextDueDateLabel} · 今期已還{' '}
                            {formatCurrency(item.payment?.amount ?? 0, settings.currencySymbol)}
                            {' '}（{item.payment?.paidAt}）
                            {item.payment?.note ? ` · ${item.payment.note}` : ''}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.paidBtnsRow}>
                        <Pressable
                          onPress={() =>
                            setCardModalState({ visible: true, editingCard: item.card })
                          }
                          style={[styles.miniBtn, { borderColor: palette.border }]}
                        >
                          <Text style={{ fontSize: 12, color: palette.textMuted }}>設定</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => openMarkPaidModal(item.card, item.cycleKey)}
                          style={[styles.miniBtn, { borderColor: palette.border }]}
                        >
                          <Text
                            style={{ fontSize: 12, fontWeight: '600', color: palette.primary }}
                          >
                            修改金額
                          </Text>
                        </Pressable>
                        {item.payment ? (
                          <Pressable
                            onPress={() => handleUndoOrDeletePayment(item.payment!.id)}
                            style={[styles.miniBtn, { borderColor: palette.border }]}
                          >
                            <Text style={{ fontSize: 12, color: palette.danger }}>還原未還</Text>
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          ) : null}

          {activeTab === 'stats' ? (
            <StatsAndHistoryView
              cards={cards}
              payments={payments}
              stats={stats}
              currencySymbol={settings.currencySymbol}
              palette={palette}
              currentYear={now.getFullYear()}
              onEditPayment={(record) => {
                const targetCard = cards.find((c) => c.id === record.cardId) ?? null;
                if (targetCard) {
                  setPayModalState({
                    visible: true,
                    card: targetCard,
                    cycleKey: record.cycleKey,
                    existingPayment: record,
                  });
                }
              }}
              onDeletePayment={handleUndoOrDeletePayment}
            />
          ) : null}

          {activeTab === 'widget' ? (
            <WidgetPreviewAndGuideView
              payload={widgetPayload}
              palette={palette}
              onManualSync={handleManualWidgetSync}
              syncFeedback={widgetSyncFeedback}
            />
          ) : null}

          {activeTab === 'settings' ? (
            <ReminderSettingsView
              settings={settings}
              upcomingReminders={upcomingReminders}
              palette={palette}
              statusBanner={settingsStatusBanner}
              onUpdateSettings={handleUpdateSettings}
              onSendTestNotification={handleSendTestNotification}
              onResetSampleData={handleResetSampleData}
            />
          ) : null}
        </View>

        {/* Bottom Navigation Tab Bar */}
        <View
          style={[
            styles.bottomTabs,
            { backgroundColor: palette.card, borderTopColor: palette.border },
          ]}
        >
          {(
            [
              { key: 'cards', label: '卡數清單', badge: unpaid.length },
              { key: 'stats', label: '統計及記錄' },
              { key: 'widget', label: '桌面 Widget' },
              { key: 'settings', label: '提醒設定' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[
                  styles.tabButton,
                  selected ? { backgroundColor: palette.primarySoft } : null,
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: selected ? '700' : '600',
                      color: selected ? palette.primary : palette.textMuted,
                    }}
                  >
                    {tab.label}
                  </Text>
                  {'badge' in tab && tab.badge > 0 ? (
                    <View
                      style={[
                        styles.tabBadge,
                        {
                          backgroundColor:
                            overdueCount > 0 ? palette.danger : palette.primary,
                        },
                      ]}
                    >
                      <Text style={styles.tabBadgeText}>{tab.badge}</Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Modals */}
        <PayCardModal
          visible={payModalState.visible}
          card={payModalState.card}
          cycleKey={payModalState.cycleKey}
          existingPayment={payModalState.existingPayment}
          lastCardPaymentAmount={getLastPaidAmountForCard(payModalState.card?.id)}
          currencySymbol={settings.currencySymbol}
          palette={palette}
          onClose={() => setPayModalState((s) => ({ ...s, visible: false }))}
          onConfirm={handleConfirmPayment}
        />

        <AddEditCardModal
          visible={cardModalState.visible}
          editingCard={cardModalState.editingCard}
          palette={palette}
          onClose={() => setCardModalState({ visible: false, editingCard: null })}
          onSave={handleSaveCard}
          onDelete={handleDeleteCard}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeRoot: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  appSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  addCardBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  cardsScroll: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 11,
    gap: 4,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  cardRow: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  cardRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 7,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  primaryPayBtn: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
  },
  paidRow: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  paidBtnsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  miniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  bottomTabs: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
});
