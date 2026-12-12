import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemePalette } from '../theme/palette';
import { WidgetSharedPayload } from '../types/models';

interface WidgetPreviewAndGuideViewProps {
  payload: WidgetSharedPayload;
  palette: ThemePalette;
  onManualSync: () => void;
  syncFeedback: string;
}

export function WidgetPreviewAndGuideView({
  payload,
  palette,
  onManualSync,
  syncFeedback,
}: WidgetPreviewAndGuideViewProps) {
  const top1 = payload.items[0];
  const top2 = payload.items[1];
  const mediumItems = payload.items.slice(0, 3);

  const getBadgeStyle = (days: number) => {
    if (days <= 0) {
      return { bg: palette.dangerSoft, fg: palette.danger };
    }
    if (days <= 3) {
      return { bg: palette.warningSoft, fg: palette.warning };
    }
    return { bg: palette.cardElevated, fg: palette.text };
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Live Sync Header Card */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              桌面小工具 (Home Screen Widget) 即時預覽
            </Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              以下畫面同你電話桌面上嘅小/中尺寸 Widget 完全同步，只列出尚未還款嘅信用卡。
            </Text>
          </View>
          <Pressable
            onPress={onManualSync}
            style={[styles.syncBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primaryTextOnPrimary }}>
              同步桌面 Widget
            </Text>
          </Pressable>
        </View>
        {syncFeedback ? (
          <Text style={{ fontSize: 12, fontWeight: '600', color: palette.success }}>
            {syncFeedback}
          </Text>
        ) : null}
      </View>

      {/* Small Widget (2x2) Live Preview */}
      <View style={{ gap: 6 }}>
        <Text style={[styles.previewLabel, { color: palette.textMuted }]}>
          小尺寸 Widget (Small · 2×2)
        </Text>
        <View
          style={[
            styles.smallWidgetFrame,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          {payload.unpaidCount === 0 ? (
            <>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.textMuted }}>
                  清卡夫
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.success }}>
                  ✓ 已清還
                </Text>
              </View>
              <View style={{ gap: 3 }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: palette.success }}>
                  {payload.paidItems?.[0]?.countdownText ?? '本月已找清'}
                </Text>
                {payload.paidItems?.[0] ? (
                  <Text style={{ fontSize: 12, color: palette.textMuted }} numberOfLines={1}>
                    {payload.paidItems[0].bank} {payload.paidItems[0].name} · 下期{' '}
                    {payload.paidItems[0].dueDateLabel}
                  </Text>
                ) : null}
              </View>
              <Text style={{ fontSize: 11, color: palette.textMuted }}>
                共 {payload.totalCards} 張卡今期已還
              </Text>
            </>
          ) : (
            <>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.textMuted }}>
                  未還信用卡
                </Text>
                <View
                  style={[
                    styles.pill,
                    {
                      backgroundColor:
                        payload.overdueCount > 0 ? palette.dangerSoft : palette.primarySoft,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: payload.overdueCount > 0 ? palette.danger : palette.primary,
                    }}
                  >
                    {payload.unpaidCount} 張未還
                  </Text>
                </View>
              </View>

              {top1 ? (
                <View
                  style={[
                    styles.smallTopCard,
                    {
                      backgroundColor: palette.cardElevated,
                      borderLeftColor: top1.color,
                    },
                  ]}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: '700', color: palette.text }}
                    numberOfLines={1}
                  >
                    {top1.bank} {top1.name}
                  </Text>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontSize: 11, color: palette.textMuted }}>
                      {top1.dueDateLabel}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: getBadgeStyle(top1.daysRemaining).fg,
                      }}
                    >
                      {top1.countdownText}
                    </Text>
                  </View>
                </View>
              ) : null}

              {top2 ? (
                <View style={styles.rowBetween}>
                  <Text
                    style={{ fontSize: 11, color: palette.textMuted, flex: 1 }}
                    numberOfLines={1}
                  >
                    • {top2.bank}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: top2.daysRemaining <= 0 ? '700' : '500',
                      color: top2.daysRemaining <= 0 ? palette.danger : palette.textMuted,
                    }}
                  >
                    {top2.countdownText}
                  </Text>
                </View>
              ) : (
                <Text style={{ fontSize: 11, color: palette.textMuted }}>
                  點擊打開 App 標記已還
                </Text>
              )}
            </>
          )}
        </View>
      </View>

      {/* Medium Widget (4x2) Live Preview */}
      <View style={{ gap: 6 }}>
        <Text style={[styles.previewLabel, { color: palette.textMuted }]}>
          中尺寸 Widget (Medium · 4×2)
        </Text>
        <View
          style={[
            styles.mediumWidgetFrame,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>
                尚未還款信用卡
              </Text>
              {payload.overdueCount > 0 ? (
                <View style={[styles.pill, { backgroundColor: palette.dangerSoft }]}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: palette.danger }}>
                    {payload.overdueCount} 張已逾期
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              共 {payload.unpaidCount} 張待還
            </Text>
          </View>

          {payload.unpaidCount === 0 ? (
            <View style={{ paddingVertical: 8, gap: 6 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.success }}>
                🎉 今期所有信用卡均已還款！
              </Text>
              {(payload.paidItems ?? []).slice(0, 3).map((item) => (
                <View key={item.id} style={styles.rowBetween}>
                  <Text
                    style={{ fontSize: 12, fontWeight: '600', color: palette.text, flex: 1 }}
                    numberOfLines={1}
                  >
                    {item.bank} {item.name}
                  </Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: palette.success }}>
                    {item.dueDateLabel} · ✓{item.countdownText}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 6, marginVertical: 8 }}>
              {mediumItems.map((item) => {
                const b = getBadgeStyle(item.daysRemaining);
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.mediumRow,
                      {
                        backgroundColor: palette.cardElevated,
                        borderLeftColor: item.color,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: palette.text,
                        flex: 1,
                      }}
                      numberOfLines={1}
                    >
                      {item.bank} {item.name}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontSize: 11, color: palette.textMuted }}>
                        {item.dueDateLabel}到期
                      </Text>
                      <View style={[styles.pill, { backgroundColor: b.bg }]}>
                        <Text style={{ fontSize: 11, fontWeight: '700', color: b.fg }}>
                          {item.countdownText}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.rowBetween}>
            <Text style={{ fontSize: 11, color: palette.textMuted }}>
              {payload.unpaidCount > 3
                ? `另有 ${payload.unpaidCount - 3} 張待還信用卡...`
                : '按到期緊急程度排序'}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: palette.primary }}>
              點擊打開記錄還款 →
            </Text>
          </View>
        </View>
      </View>

      {/* How to Add to Home Screen Guide */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          點樣將 Widget 加入電話桌面？
        </Text>

        <View style={{ gap: 10 }}>
          <View
            style={[
              styles.guideBox,
              { backgroundColor: palette.cardElevated, borderColor: palette.border },
            ]}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>
              🍎 iPhone (iOS 17+) 加入桌面步驟
            </Text>
            <Text style={{ fontSize: 12, lineHeight: 18, color: palette.textMuted }}>
              1. 喺 iPhone 主畫面空白位置長按，直到 App 圖示開始晃動。{'\n'}
              2. 點擊左上角「編輯 / ＋」→「加入小工具 (Add Widget)」。{'\n'}
              3. 搜尋「清卡夫」，揀選「小尺寸」或「中尺寸」後撳「加入小工具」即可。
            </Text>
          </View>

          <View
            style={[
              styles.guideBox,
              { backgroundColor: palette.cardElevated, borderColor: palette.border },
            ]}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>
              🤖 Android 加入桌面步驟
            </Text>
            <Text style={{ fontSize: 12, lineHeight: 18, color: palette.textMuted }}>
              1. 喺 Android 桌面空白位置長按 → 點選「小工具 (Widgets)」。{'\n'}
              2. 搵到「清卡夫」，可選擇「小尺寸 2×2」或「中尺寸 4×2」拖拉至桌面。{'\n'}
              3. 支援自由拉動調整大小及跟隨系統深色/淺色模式。
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  syncBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  smallWidgetFrame: {
    width: 200,
    minHeight: 170,
    borderRadius: 24,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
    gap: 8,
  },
  smallTopCard: {
    borderRadius: 10,
    padding: 8,
    borderLeftWidth: 3,
    gap: 4,
  },
  mediumWidgetFrame: {
    width: '100%',
    maxWidth: 420,
    minHeight: 175,
    borderRadius: 24,
    borderWidth: 1,
    padding: 15,
    justifyContent: 'space-between',
  },
  mediumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderLeftWidth: 3,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  guideBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 5,
  },
});
