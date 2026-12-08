import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemePalette } from '../theme/palette';
import { CreditCard, PaymentRecord, PaymentStatisticsSummary } from '../types/models';
import { formatCurrency } from '../utils/billingCycle';

interface StatsAndHistoryViewProps {
  cards: CreditCard[];
  payments: PaymentRecord[];
  stats: PaymentStatisticsSummary;
  currencySymbol: string;
  palette: ThemePalette;
  currentYear: number;
  onEditPayment: (payment: PaymentRecord) => void;
  onDeletePayment: (paymentId: string) => void;
}

export function StatsAndHistoryView({
  cards,
  payments,
  stats,
  currencySymbol,
  palette,
  currentYear,
  onEditPayment,
  onDeletePayment,
}: StatsAndHistoryViewProps) {
  const [selectedCardId, setSelectedCardId] = useState<string>('ALL');

  const maxMonthlyAmount = useMemo(
    () => Math.max(...stats.monthlyTrend.map((m) => m.totalAmount), 1),
    [stats.monthlyTrend]
  );

  const filteredPayments = useMemo(() => {
    return payments
      .filter((p) => selectedCardId === 'ALL' || p.cardId === selectedCardId)
      .slice()
      .sort((a, b) => `${b.cycleKey}_${b.paidAt}`.localeCompare(`${a.cycleKey}_${a.paidAt}`));
  }, [payments, selectedCardId]);

  const cardLookup = useMemo(() => {
    const map = new Map<string, CreditCard>();
    cards.forEach((c) => map.set(c.id, c));
    return map;
  }, [cards]);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* KPI Grid */}
      <View style={styles.kpiGrid}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: palette.textMuted }]}>累計總還款額</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>
            {formatCurrency(stats.allTimeTotal, currencySymbol)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: palette.textMuted }]}>
            {currentYear} 年累計還款
          </Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>
            {formatCurrency(stats.thisYearTotal, currencySymbol)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: palette.textMuted }]}>平均每月卡數</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>
            {formatCurrency(Math.round(stats.monthlyAverage), currencySymbol)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: palette.textMuted }]}>已記錄還款筆數</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>
            {stats.totalRecordCount} 筆
          </Text>
        </View>
      </View>

      {/* 6-Month Bar Chart */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>近 6 個月總還款額趨勢</Text>
          <Text style={[styles.sectionHint, { color: palette.textMuted }]}>
            標記「已還」時自動累計
          </Text>
        </View>

        <View style={styles.chartRow}>
          {stats.monthlyTrend.map((point) => {
            const barHeight =
              point.totalAmount > 0
                ? Math.max(8, Math.round((point.totalAmount / maxMonthlyAmount) * 86))
                : 3;
            const shortAmt =
              point.totalAmount >= 1000
                ? `${Math.round(point.totalAmount / 100) / 10}k`
                : point.totalAmount > 0
                ? String(Math.round(point.totalAmount))
                : '0';

            return (
              <View key={point.cycleKey} style={styles.barColumn}>
                <Text style={[styles.barValueLabel, { color: palette.textMuted }]}>
                  {shortAmt}
                </Text>
                <View style={[styles.barTrack, { backgroundColor: palette.cardElevated }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: barHeight,
                        backgroundColor:
                          point.totalAmount > 0 ? palette.primary : palette.border,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barMonthLabel, { color: palette.text }]}>
                  {point.monthLabel}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Per-Card Statistics Ranking */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            每張信用卡還款額統計
          </Text>
          <Text style={[styles.sectionHint, { color: palette.textMuted }]}>
            點選卡片可篩選下方記錄
          </Text>
        </View>

        {stats.perCardStats.length === 0 ? (
          <Text style={{ fontSize: 13, color: palette.textMuted }}>暫未新增信用卡。</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {stats.perCardStats.map((item) => {
              const isSelected = selectedCardId === item.card.id;
              return (
                <Pressable
                  key={item.card.id}
                  onPress={() =>
                    setSelectedCardId(isSelected ? 'ALL' : item.card.id)
                  }
                  style={[
                    styles.perCardBox,
                    {
                      backgroundColor: palette.cardElevated,
                      borderColor: isSelected ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <View style={styles.perCardTopRow}>
                    <View style={styles.cardNameGroup}>
                      <View
                        style={[styles.dot, { backgroundColor: item.card.color }]}
                      />
                      <Text
                        style={[styles.perCardTitle, { color: palette.text }]}
                        numberOfLines={1}
                      >
                        {item.card.bank} {item.card.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: palette.textMuted }}>
                        ({item.paymentCount} 期)
                      </Text>
                    </View>
                    <Text style={[styles.perCardTotal, { color: palette.text }]}>
                      {formatCurrency(item.totalAmount, currencySymbol)} ({item.sharePercent}%)
                    </Text>
                  </View>

                  {/* Share Progress Bar */}
                  <View style={[styles.progressTrack, { backgroundColor: palette.border }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(100, item.sharePercent)}%`,
                          backgroundColor: item.card.color,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.perCardMetaRow}>
                    <Text style={{ fontSize: 12, color: palette.textMuted }}>
                      平均每期：{formatCurrency(Math.round(item.averageAmount), currencySymbol)}
                    </Text>
                    <Text style={{ fontSize: 12, color: palette.textMuted }}>
                      最高單期：{formatCurrency(item.maxAmount, currencySymbol)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Filterable Payment Records Log */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text }]}>歷次還款金額記錄明細</Text>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingVertical: 4 }}
        >
          <Pressable
            onPress={() => setSelectedCardId('ALL')}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  selectedCardId === 'ALL' ? palette.primary : palette.cardElevated,
                borderColor: selectedCardId === 'ALL' ? palette.primary : palette.border,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color:
                  selectedCardId === 'ALL' ? palette.primaryTextOnPrimary : palette.textMuted,
              }}
            >
              全部信用卡 ({payments.length})
            </Text>
          </Pressable>
          {cards.map((c) => {
            const active = selectedCardId === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setSelectedCardId(c.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? palette.primary : palette.cardElevated,
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: active ? palette.primaryTextOnPrimary : palette.textMuted,
                  }}
                >
                  {c.bank} {c.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredPayments.length === 0 ? (
          <Text style={{ fontSize: 13, color: palette.textMuted, paddingVertical: 8 }}>
            暫無符合篩選條件嘅還款記錄。
          </Text>
        ) : (
          <View style={{ gap: 8 }}>
            {filteredPayments.map((record) => {
              const card = cardLookup.get(record.cardId);
              if (!card) return null;
              return (
                <View
                  key={record.id}
                  style={[
                    styles.historyRow,
                    { backgroundColor: palette.cardElevated, borderColor: palette.border },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={[styles.dot, { backgroundColor: card.color }]} />
                      <Text
                        style={{ fontSize: 13, fontWeight: '700', color: palette.text }}
                        numberOfLines={1}
                      >
                        {card.bank} {card.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: palette.textMuted }}>
                        ({record.cycleKey} 期)
                      </Text>
                    </View>
                    <Text style={{ fontSize: 12, color: palette.textMuted }}>
                      還款日期：{record.paidAt}
                      {record.note ? ` · ${record.note}` : ''}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: palette.success }}>
                      {formatCurrency(record.amount, currencySymbol)}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable onPress={() => onEditPayment(record)}>
                        <Text style={{ fontSize: 12, color: palette.primary, fontWeight: '600' }}>
                          修改
                        </Text>
                      </Pressable>
                      <Pressable onPress={() => onDeletePayment(record.id)}>
                        <Text style={{ fontSize: 12, color: palette.danger, fontWeight: '600' }}>
                          刪除
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    flexGrow: 1,
    flexBasis: '46%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 4,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  kpiValue: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionHint: {
    fontSize: 12,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 8,
    gap: 8,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  barValueLabel: {
    fontSize: 11,
  },
  barTrack: {
    width: '100%',
    maxWidth: 34,
    height: 90,
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barMonthLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  perCardBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  perCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardNameGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 99,
  },
  perCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  perCardTotal: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  perCardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
});
