import React from 'react';
import {
  FlexWidget,
  ImageWidget,
  ListWidget,
  TextWidget,
  type HexColor,
  type ImageWidgetSource,
} from 'react-native-android-widget';
import { CARD_FACE_IMAGES } from '../data/cardFaceImages';
import { matchHKCardVisual } from '../data/hkCardCatalog';
import { CreditCard, PaymentRecord, WidgetCardItem, WidgetSharedPayload } from '../types/models';
import { getAllCardStatuses } from '../utils/billingCycle';

export const ANDROID_WIDGET_NAMES = {
  SMALL: 'CardDueSmall',
  MEDIUM: 'CardDueMedium',
  STRIP: 'CardDueStrip',
} as const;

export interface StripCardItem {
  id: string;
  bank: string;
  name: string;
  color: string;
  dueDateLabel: string;
  countdownText: string;
  daysRemaining: number;
  isPaid: boolean;
  cardImage?: ImageWidgetSource;
  badgeText: string;
}

interface WidgetProps {
  payload: WidgetSharedPayload;
  theme?: 'light' | 'dark';
}

function toHex(color: string, fallback: HexColor = '#dc2626'): HexColor {
  return color && color.startsWith('#') ? (color as HexColor) : fallback;
}

function resolveWidgetCardImage(
  bank: string,
  name: string,
  color: string,
  imageUrl?: string
): { source?: ImageWidgetSource; badgeText: string; primaryColor: string } {
  const visual = matchHKCardVisual(bank, name, color);
  const trimmed = imageUrl?.trim();

  if (trimmed && (trimmed.startsWith('https://') || trimmed.startsWith('http://'))) {
    return {
      source: trimmed as `https://${string}`,
      badgeText: visual.badge,
      primaryColor: visual.id === 'custom' ? color : visual.primaryColor,
    };
  }

  const localImg = CARD_FACE_IMAGES[visual.id];
  if (localImg !== undefined) {
    return {
      source: localImg,
      badgeText: visual.badge,
      primaryColor: visual.primaryColor,
    };
  }

  return {
    source: undefined,
    badgeText: visual.badge,
    primaryColor: visual.id === 'custom' ? color : visual.primaryColor,
  };
}

/** Build ordered list of ALL cards (unpaid first, then paid) with resolved real card face images */
export function buildStripCardItems(
  cards: CreditCard[],
  payments: PaymentRecord[],
  now: Date = new Date()
): StripCardItem[] {
  const { unpaid, paid } = getAllCardStatuses(cards, payments, now);

  const unpaidItems: StripCardItem[] = unpaid.map((u) => {
    const resolved = resolveWidgetCardImage(
      u.card.bank,
      u.card.name,
      u.card.color,
      u.card.imageUrl
    );
    return {
      id: u.card.id,
      bank: u.card.bank,
      name: u.card.name,
      color: resolved.primaryColor,
      dueDateLabel: u.dueDateLabel,
      countdownText: u.countdownText,
      daysRemaining: u.daysRemaining,
      isPaid: false,
      cardImage: resolved.source,
      badgeText: resolved.badgeText,
    };
  });

  const paidItems: StripCardItem[] = paid.map((p) => {
    const resolved = resolveWidgetCardImage(
      p.card.bank,
      p.card.name,
      p.card.color,
      p.card.imageUrl
    );
    return {
      id: p.card.id,
      bank: p.card.bank,
      name: p.card.name,
      color: resolved.primaryColor,
      dueDateLabel: `下期 ${p.nextDueDateLabel}`,
      countdownText: `尚餘 ${Math.max(0, p.nextDaysRemaining)} 日`,
      daysRemaining: p.nextDaysRemaining,
      isPaid: true,
      cardImage: resolved.source,
      badgeText: resolved.badgeText,
    };
  });

  return [...unpaidItems, ...paidItems];
}

function getPalette(theme: 'light' | 'dark') {
  if (theme === 'dark') {
    return {
      surface: '#111827' as HexColor,
      cardRow: '#1f2937' as HexColor,
      border: '#374151' as HexColor,
      textPrimary: '#f9fafb' as HexColor,
      textMuted: '#9ca3af' as HexColor,
      primaryBg: '#1e3a8a' as HexColor,
      primaryText: '#93c5fd' as HexColor,
      dangerBg: '#450a0a' as HexColor,
      dangerText: '#fca5a5' as HexColor,
      warnBg: '#451a03' as HexColor,
      warnText: '#fcd34d' as HexColor,
      successBg: '#064e3b' as HexColor,
      successText: '#34d399' as HexColor,
      neutralPillBg: '#374151' as HexColor,
    };
  }
  return {
    surface: '#ffffff' as HexColor,
    cardRow: '#f8fafc' as HexColor,
    border: '#e2e8f0' as HexColor,
    textPrimary: '#0f172a' as HexColor,
    textMuted: '#64748b' as HexColor,
    primaryBg: '#dbeafe' as HexColor,
    primaryText: '#1d4ed8' as HexColor,
    dangerBg: '#fee2e2' as HexColor,
    dangerText: '#dc2626' as HexColor,
    warnBg: '#fef3c7' as HexColor,
    warnText: '#d97706' as HexColor,
    successBg: '#d1fae5' as HexColor,
    successText: '#059669' as HexColor,
    neutralPillBg: '#e2e8f0' as HexColor,
  };
}

function getUrgencyColors(item: WidgetCardItem, palette: ReturnType<typeof getPalette>) {
  if (item.daysRemaining <= 0) {
    return { bg: palette.dangerBg, text: palette.dangerText };
  }
  if (item.daysRemaining <= 3) {
    return { bg: palette.warnBg, text: palette.warnText };
  }
  return { bg: palette.neutralPillBg, text: palette.textPrimary };
}

export function CardDueSmallWidget({ payload, theme = 'light' }: WidgetProps): React.JSX.Element {
  const p = getPalette(theme);
  const nextUp = payload.paidItems?.[0];

  if (payload.unpaidCount === 0) {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: p.surface,
          borderRadius: 22,
          padding: 14,
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderWidth: 1,
          borderColor: p.border,
        }}
      >
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <TextWidget text="清卡夫" style={{ fontSize: 12, fontWeight: '600', color: p.textMuted }} />
          <TextWidget text="✓ 已清還" style={{ fontSize: 12, fontWeight: 'bold', color: p.successText }} />
        </FlexWidget>

        {nextUp ? (
          <FlexWidget style={{ flexDirection: 'column', flexGap: 3 }}>
            <TextWidget text={nextUp.countdownText} style={{ fontSize: 17, fontWeight: 'bold', color: p.successText }} />
            <TextWidget
              text={`${nextUp.bank} ${nextUp.name}`}
              style={{ fontSize: 12, fontWeight: 'bold', color: p.textPrimary }}
              maxLines={1}
              truncate="END"
            />
            <TextWidget text={`下期還款日 ${nextUp.dueDateLabel}`} style={{ fontSize: 11, color: p.textMuted }} />
          </FlexWidget>
        ) : (
          <TextWidget text="本月已找清" style={{ fontSize: 18, fontWeight: 'bold', color: p.successText }} />
        )}

        <TextWidget
          text={`共 ${payload.totalCards} 張卡今期已還`}
          style={{ fontSize: 11, color: p.textMuted }}
          maxLines={1}
        />
      </FlexWidget>
    );
  }

  const top1 = payload.items[0];
  const top2 = payload.items[1];
  const top1Colors = getUrgencyColors(top1, p);

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: p.surface,
        borderRadius: 22,
        padding: 13,
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: p.border,
      }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextWidget text="未還信用卡" style={{ fontSize: 12, fontWeight: '600', color: p.textMuted }} />
        <FlexWidget
          style={{
            backgroundColor: payload.overdueCount > 0 ? p.dangerBg : p.primaryBg,
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 6,
          }}
        >
          <TextWidget
            text={`${payload.unpaidCount} 張未還`}
            style={{
              fontSize: 11,
              fontWeight: 'bold',
              color: payload.overdueCount > 0 ? p.dangerText : p.primaryText,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget
        style={{
          width: 'match_parent',
          backgroundColor: p.cardRow,
          borderRadius: 10,
          padding: 8,
          flexDirection: 'column',
          flexGap: 4,
          borderLeftWidth: 3,
          borderLeftColor: toHex(top1.color),
        }}
      >
        <TextWidget
          text={`${top1.bank} ${top1.name}`}
          style={{ fontSize: 12, fontWeight: 'bold', color: p.textPrimary }}
          maxLines={1}
          truncate="END"
        />
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <TextWidget text={top1.dueDateLabel} style={{ fontSize: 11, color: p.textMuted }} />
          <TextWidget
            text={top1.countdownText}
            style={{ fontSize: 11, fontWeight: 'bold', color: top1Colors.text }}
          />
        </FlexWidget>
      </FlexWidget>

      {top2 ? (
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <TextWidget
            text={`• ${top2.bank}`}
            style={{ fontSize: 11, color: p.textMuted }}
            maxLines={1}
            truncate="END"
          />
          <TextWidget
            text={top2.countdownText}
            style={{
              fontSize: 11,
              fontWeight: top2.daysRemaining <= 0 ? 'bold' : 'normal',
              color: top2.daysRemaining <= 0 ? p.dangerText : p.textMuted,
            }}
          />
        </FlexWidget>
      ) : (
        <TextWidget text="點擊打開標記已還" style={{ fontSize: 11, color: p.textMuted }} />
      )}
    </FlexWidget>
  );
}

export function CardDueMediumWidget({ payload, theme = 'light' }: WidgetProps): React.JSX.Element {
  const p = getPalette(theme);
  const paidPreview = (payload.paidItems ?? []).slice(0, 3);

  if (payload.unpaidCount === 0) {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: p.surface,
          borderRadius: 22,
          padding: 14,
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderWidth: 1,
          borderColor: p.border,
        }}
      >
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <TextWidget text="信用卡待還清單" style={{ fontSize: 13, fontWeight: 'bold', color: p.textPrimary }} />
          <TextWidget text="✓ 今期已全部還清" style={{ fontSize: 12, fontWeight: 'bold', color: p.successText }} />
        </FlexWidget>

        {paidPreview.length > 0 ? (
          <FlexWidget style={{ width: 'match_parent', flexDirection: 'column', flexGap: 4 }}>
            {paidPreview.map((item) => (
              <FlexWidget
                key={item.id}
                style={{
                  width: 'match_parent',
                  backgroundColor: p.cardRow,
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeftWidth: 3,
                  borderLeftColor: toHex(item.color),
                }}
              >
                <TextWidget
                  text={`${item.bank} ${item.name}`}
                  style={{ fontSize: 11, fontWeight: 'bold', color: p.textPrimary }}
                  maxLines={1}
                  truncate="END"
                />
                <TextWidget
                  text={`${item.dueDateLabel} · ✓${item.countdownText}`}
                  style={{ fontSize: 11, fontWeight: 'bold', color: p.successText }}
                />
              </FlexWidget>
            ))}
          </FlexWidget>
        ) : (
          <FlexWidget style={{ flexDirection: 'column', alignItems: 'center', flexGap: 4 }}>
            <TextWidget
              text="🎉 今期所有信用卡均已還款！"
              style={{ fontSize: 15, fontWeight: 'bold', color: p.successText }}
            />
          </FlexWidget>
        )}

        <TextWidget
          text={`共管理 ${payload.totalCards} 張信用卡`}
          style={{ fontSize: 11, color: p.textMuted, textAlign: 'right' }}
        />
      </FlexWidget>
    );
  }

  const visibleItems = payload.items.slice(0, 3);

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: p.surface,
        borderRadius: 22,
        padding: 14,
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: p.border,
      }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', flexGap: 6 }}>
          <TextWidget
            text="尚未還款信用卡"
            style={{ fontSize: 13, fontWeight: 'bold', color: p.textPrimary }}
          />
          {payload.overdueCount > 0 ? (
            <FlexWidget
              style={{
                backgroundColor: p.dangerBg,
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 6,
              }}
            >
              <TextWidget
                text={`${payload.overdueCount} 逾期`}
                style={{ fontSize: 11, fontWeight: 'bold', color: p.dangerText }}
              />
            </FlexWidget>
          ) : null}
        </FlexWidget>
        <TextWidget
          text={`共 ${payload.unpaidCount} 張待還`}
          style={{ fontSize: 12, color: p.textMuted }}
        />
      </FlexWidget>

      <FlexWidget style={{ width: 'match_parent', flexDirection: 'column', flexGap: 5 }}>
        {visibleItems.map((item) => {
          const badge = getUrgencyColors(item, p);
          return (
            <FlexWidget
              key={item.id}
              style={{
                width: 'match_parent',
                backgroundColor: p.cardRow,
                borderRadius: 9,
                paddingHorizontal: 9,
                paddingVertical: 6,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderLeftWidth: 3,
                borderLeftColor: toHex(item.color),
              }}
            >
              <TextWidget
                text={`${item.bank} ${item.name}`}
                style={{ fontSize: 12, fontWeight: 'bold', color: p.textPrimary }}
                maxLines={1}
                truncate="END"
              />
              <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', flexGap: 6 }}>
                <TextWidget
                  text={`${item.dueDateLabel}到期`}
                  style={{ fontSize: 11, color: p.textMuted }}
                />
                <FlexWidget
                  style={{
                    backgroundColor: badge.bg,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 6,
                  }}
                >
                  <TextWidget
                    text={item.countdownText}
                    style={{ fontSize: 11, fontWeight: 'bold', color: badge.text }}
                  />
                </FlexWidget>
              </FlexWidget>
            </FlexWidget>
          );
        })}
      </FlexWidget>

      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextWidget
          text={
            payload.unpaidCount > 3
              ? `另有 ${payload.unpaidCount - 3} 張待還信用卡...`
              : '按到期緊急程度排序'
          }
          style={{ fontSize: 11, color: p.textMuted }}
        />
        <TextWidget text="點擊記錄還款 →" style={{ fontSize: 11, color: p.primaryText }} />
      </FlexWidget>
    </FlexWidget>
  );
}

/**
 * 4x1 Android Home Screen Widget
 * Uses native scrollable ListWidget (no buttons) displaying ALL cards with real card face thumbnails (2 cards per row).
 */
export function CardDueStripWidget({
  allCards,
  theme = 'light',
}: {
  allCards: StripCardItem[];
  theme?: 'light' | 'dark';
}): React.JSX.Element {
  const p = getPalette(theme);

  if (allCards.length === 0) {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: p.surface,
          borderRadius: 18,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: p.border,
        }}
      >
        <TextWidget
          text="尚未新增信用卡，點擊打開 App 新增"
          style={{ fontSize: 12, color: p.textMuted }}
        />
      </FlexWidget>
    );
  }

  // Group into pairs (2 cards side-by-side per scrollable row)
  const rows: StripCardItem[][] = [];
  for (let i = 0; i < allCards.length; i += 2) {
    rows.push(allCards.slice(i, i + 2));
  }

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: p.surface,
        borderRadius: 18,
        paddingHorizontal: 6,
        paddingVertical: 5,
        borderWidth: 1,
        borderColor: p.border,
      }}
    >
      <ListWidget
        style={{
          height: 'match_parent',
          width: 'match_parent',
        }}
      >
        {rows.map((pair, rowIndex) => (
          <FlexWidget
            key={`row_${rowIndex}`}
            style={{
              width: 'match_parent',
              flexDirection: 'row',
              alignItems: 'center',
              flexGap: 6,
              paddingVertical: 3,
            }}
          >
            {pair.map((item) => {
              const badgeBg = item.isPaid
                ? p.successBg
                : item.daysRemaining <= 0
                ? p.dangerBg
                : item.daysRemaining <= 3
                ? p.warnBg
                : p.neutralPillBg;
              const badgeFg = item.isPaid
                ? p.successText
                : item.daysRemaining <= 0
                ? p.dangerText
                : item.daysRemaining <= 3
                ? p.warnText
                : p.textPrimary;

              return (
                <FlexWidget
                  key={item.id}
                  clickAction="OPEN_APP"
                  style={{
                    flex: 1,
                    backgroundColor: p.cardRow,
                    borderRadius: 11,
                    paddingHorizontal: 7,
                    paddingVertical: 6,
                    flexDirection: 'row',
                    alignItems: 'center',
                    flexGap: 7,
                  }}
                >
                  {/* 真實信用卡縮圖（無圖片時顯示銀行色塊標誌） */}
                  {item.cardImage ? (
                    <ImageWidget
                      image={item.cardImage}
                      imageWidth={44}
                      imageHeight={28}
                      radius={5}
                    />
                  ) : (
                    <FlexWidget
                      style={{
                        width: 44,
                        height: 28,
                        borderRadius: 5,
                        backgroundColor: toHex(item.color),
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <TextWidget
                        text={item.badgeText}
                        style={{ fontSize: 9, fontWeight: 'bold', color: '#ffffff' }}
                        maxLines={1}
                      />
                    </FlexWidget>
                  )}

                  {/* 卡名 + 到期日與狀態 */}
                  <FlexWidget
                    style={{
                      flex: 1,
                      flexDirection: 'column',
                      justifyContent: 'center',
                      flexGap: 2,
                    }}
                  >
                    <TextWidget
                      text={`${item.bank} ${item.name}`}
                      style={{ fontSize: 11, fontWeight: 'bold', color: p.textPrimary }}
                      maxLines={1}
                      truncate="END"
                    />
                    <FlexWidget
                      style={{
                        width: 'match_parent',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <TextWidget
                        text={item.dueDateLabel}
                        style={{ fontSize: 10, color: p.textMuted }}
                      />
                      <FlexWidget
                        style={{
                          backgroundColor: badgeBg,
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                          borderRadius: 5,
                        }}
                      >
                        <TextWidget
                          text={item.isPaid ? `✓${item.countdownText}` : item.countdownText}
                          style={{ fontSize: 9, fontWeight: 'bold', color: badgeFg }}
                        />
                      </FlexWidget>
                    </FlexWidget>
                  </FlexWidget>
                </FlexWidget>
              );
            })}
            {pair.length === 1 ? <FlexWidget style={{ flex: 1 }} /> : null}
          </FlexWidget>
        ))}
      </ListWidget>
    </FlexWidget>
  );
}
