import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface HKCardPreset {
  id: string;
  bank: string;
  bankShort: string;
  name: string;
  keywords: string[];
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  network: 'VISA' | 'MC' | 'UP' | 'AMEX';
  badge: string;
}

export const HK_CARD_CATALOG: HKCardPreset[] = [
  // HSBC 滙豐
  { id: 'hsbc_red', bank: 'HSBC 滙豐', bankShort: 'HSBC', name: 'Red 信用卡', keywords: ['hsbc', '滙豐', '匯豐', 'red'], primaryColor: '#db0011', secondaryColor: '#99000c', accentColor: '#ff4d4f', textColor: '#ffffff', network: 'MC', badge: 'RED' },
  { id: 'hsbc_vs', bank: 'HSBC 滙豐', bankShort: 'HSBC', name: 'Visa Signature', keywords: ['hsbc', '滙豐', 'vs', 'signature'], primaryColor: '#1f2937', secondaryColor: '#111827', accentColor: '#d4af37', textColor: '#ffffff', network: 'VISA', badge: 'VS' },
  { id: 'hsbc_everymile', bank: 'HSBC 滙豐', bankShort: 'HSBC', name: 'EveryMile', keywords: ['hsbc', '滙豐', 'everymile', 'mile'], primaryColor: '#0f172a', secondaryColor: '#1e3a8a', accentColor: '#38bdf8', textColor: '#ffffff', network: 'VISA', badge: 'MILE' },
  { id: 'hsbc_pulse', bank: 'HSBC 滙豐', bankShort: 'HSBC', name: 'Pulse 銀聯雙幣', keywords: ['hsbc', '滙豐', 'pulse', '銀聯'], primaryColor: '#111827', secondaryColor: '#374151', accentColor: '#ef4444', textColor: '#ffffff', network: 'UP', badge: 'PULSE' },

  // 渣打 Standard Chartered
  { id: 'sc_simplycash', bank: '渣打銀行', bankShort: 'SC', name: 'Simply Cash Visa', keywords: ['渣打', 'sc', 'standard chartered', 'simply', 'cash'], primaryColor: '#047857', secondaryColor: '#064e3b', accentColor: '#34d399', textColor: '#ffffff', network: 'VISA', badge: 'SC' },
  { id: 'sc_cathay', bank: '渣打銀行', bankShort: 'SC', name: '國泰 Mastercard', keywords: ['渣打', 'sc', 'cathay', '國泰', 'cx'], primaryColor: '#006564', secondaryColor: '#004241', accentColor: '#5eead4', textColor: '#ffffff', network: 'MC', badge: 'CX' },
  { id: 'sc_smart', bank: '渣打銀行', bankShort: 'SC', name: 'Smart 信用卡', keywords: ['渣打', 'sc', 'smart'], primaryColor: '#0284c7', secondaryColor: '#0369a1', accentColor: '#7dd3fc', textColor: '#ffffff', network: 'VISA', badge: 'SMART' },

  // 恒生 Hang Seng
  { id: 'hsb_mmpower', bank: '恒生銀行', bankShort: '恒生', name: 'MMPOWER World', keywords: ['恒生', '恆生', 'hang seng', 'mmpower', 'mm'], primaryColor: '#15803d', secondaryColor: '#14532d', accentColor: '#86efac', textColor: '#ffffff', network: 'MC', badge: 'MM' },
  { id: 'hsb_enjoy', bank: '恒生銀行', bankShort: '恒生', name: 'enJoy 卡', keywords: ['恒生', '恆生', 'enjoy'], primaryColor: '#0d9488', secondaryColor: '#115e59', accentColor: '#5eead4', textColor: '#ffffff', network: 'VISA', badge: 'enJoy' },
  { id: 'hsb_travelplus', bank: '恒生銀行', bankShort: '恒生', name: 'Travel+ Visa', keywords: ['恒生', '恆生', 'travel'], primaryColor: '#047857', secondaryColor: '#0f172a', accentColor: '#fbbf24', textColor: '#ffffff', network: 'VISA', badge: 'TRV+' },

  // Citi 花旗
  { id: 'citi_cashback', bank: 'Citi 花旗', bankShort: 'Citi', name: 'Cash Back 信用卡', keywords: ['citi', '花旗', 'cash back', 'cashback'], primaryColor: '#003b70', secondaryColor: '#002244', accentColor: '#38bdf8', textColor: '#ffffff', network: 'MC', badge: 'CITI' },
  { id: 'citi_rewards', bank: 'Citi 花旗', bankShort: 'Citi', name: 'Rewards 信用卡', keywords: ['citi', '花旗', 'rewards'], primaryColor: '#1d4ed8', secondaryColor: '#1e3a8a', accentColor: '#93c5fd', textColor: '#ffffff', network: 'MC', badge: 'RWD' },
  { id: 'citi_pm', bank: 'Citi 花旗', bankShort: 'Citi', name: 'PremierMiles', keywords: ['citi', '花旗', 'premier', 'miles'], primaryColor: '#0f172a', secondaryColor: '#1e293b', accentColor: '#60a5fa', textColor: '#ffffff', network: 'VISA', badge: 'PM' },

  // 中銀 BOC
  { id: 'boc_chill', bank: '中銀香港', bankShort: '中銀', name: 'Chill Card', keywords: ['中銀', 'boc', 'chill'], primaryColor: '#7c3aed', secondaryColor: '#4c1d95', accentColor: '#c4b5fd', textColor: '#ffffff', network: 'MC', badge: 'CHILL' },
  { id: 'boc_cheers', bank: '中銀香港', bankShort: '中銀', name: 'Cheers Visa', keywords: ['中銀', 'boc', 'cheers'], primaryColor: '#9f1239', secondaryColor: '#4c0519', accentColor: '#fda4af', textColor: '#ffffff', network: 'VISA', badge: 'BOC' },
  { id: 'boc_sogo', bank: '中銀香港', bankShort: '中銀', name: '崇光 Visa', keywords: ['中銀', 'boc', 'sogo', '崇光'], primaryColor: '#b91c1c', secondaryColor: '#7f1d1d', accentColor: '#fca5a5', textColor: '#ffffff', network: 'VISA', badge: 'SOGO' },

  // DBS 星展
  { id: 'dbs_black', bank: 'DBS 星展', bankShort: 'DBS', name: 'Black World', keywords: ['dbs', '星展', 'black'], primaryColor: '#18181b', secondaryColor: '#09090b', accentColor: '#ef4444', textColor: '#ffffff', network: 'MC', badge: 'BLACK' },
  { id: 'dbs_livefresh', bank: 'DBS 星展', bankShort: 'DBS', name: 'Live Fresh', keywords: ['dbs', '星展', 'live', 'fresh'], primaryColor: '#dc2626', secondaryColor: '#991b1b', accentColor: '#fca5a5', textColor: '#ffffff', network: 'VISA', badge: 'LIVE' },
  { id: 'dbs_eminent', bank: 'DBS 星展', bankShort: 'DBS', name: 'Eminent Visa', keywords: ['dbs', '星展', 'eminent'], primaryColor: '#334155', secondaryColor: '#0f172a', accentColor: '#e2e8f0', textColor: '#ffffff', network: 'VISA', badge: 'DBS' },

  // 東亞 / AEON / 虛擬銀行 / 安信 / AE
  { id: 'bea_world', bank: '東亞銀行', bankShort: 'BEA', name: 'World Mastercard', keywords: ['東亞', 'bea', 'world', '顯卓'], primaryColor: '#b91c1c', secondaryColor: '#450a0a', accentColor: '#fbbf24', textColor: '#ffffff', network: 'MC', badge: 'BEA' },
  { id: 'aeon_waku', bank: 'AEON', bankShort: 'AEON', name: 'WAKUWAKU', keywords: ['aeon', 'waku', 'wakuwaku'], primaryColor: '#9333ea', secondaryColor: '#581c87', accentColor: '#f472b6', textColor: '#ffffff', network: 'VISA', badge: 'WAKU' },
  { id: 'mox_credit', bank: 'Mox Bank', bankShort: 'Mox', name: 'Mox Credit', keywords: ['mox'], primaryColor: '#0284c7', secondaryColor: '#0c4a6e', accentColor: '#38bdf8', textColor: '#ffffff', network: 'MC', badge: 'MOX' },
  { id: 'za_card', bank: 'ZA Bank', bankShort: 'ZA', name: 'ZA Card', keywords: ['za', '眾安'], primaryColor: '#10b981', secondaryColor: '#065f46', accentColor: '#a7f3d0', textColor: '#ffffff', network: 'VISA', badge: 'ZA' },
  { id: 'wewa', bank: '安信 PrimeCredit', bankShort: '安信', name: 'WeWa / EarnMORE', keywords: ['安信', 'wewa', 'earnmore'], primaryColor: '#ea580c', secondaryColor: '#9a3412', accentColor: '#fdba74', textColor: '#ffffff', network: 'UP', badge: 'WEWA' },
  { id: 'amex_explorer', bank: 'American Express', bankShort: 'AE', name: 'Explorer 信用卡', keywords: ['ae', 'amex', 'american express', 'explorer'], primaryColor: '#0f766e', secondaryColor: '#134e4a', accentColor: '#cbd5e1', textColor: '#ffffff', network: 'AMEX', badge: 'AMEX' },
];

export const HK_BANK_LIST = Array.from(new Set(HK_CARD_CATALOG.map((c) => c.bank)));

/** 根據銀行與卡名關鍵字自動配對香港信用卡樣式 */
export function matchHKCardVisual(
  bank: string,
  name: string,
  fallbackColor = '#2563eb'
): HKCardPreset {
  const combined = `${bank} ${name}`.toLowerCase().trim();
  if (combined) {
    let bestMatch: HKCardPreset | null = null;
    let bestScore = 0;

    for (const preset of HK_CARD_CATALOG) {
      let score = 0;
      for (const kw of preset.keywords) {
        if (combined.includes(kw)) {
          score += kw.length >= 4 ? 3 : 2;
        }
      }
      if (bank.trim() && preset.bank.toLowerCase().includes(bank.trim().toLowerCase())) {
        score += 2;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = preset;
      }
    }

    if (bestMatch && bestScore >= 2) {
      return bestMatch;
    }
  }

  return {
    id: 'custom',
    bank: bank || '自訂銀行',
    bankShort: (bank || 'CARD').slice(0, 4).toUpperCase(),
    name: name || '信用卡',
    keywords: [],
    primaryColor: fallbackColor,
    secondaryColor: '#0f172a',
    accentColor: '#ffffff',
    textColor: '#ffffff',
    network: 'VISA',
    badge: (bank || 'CARD').slice(0, 4).toUpperCase(),
  };
}

/** 迷你／預覽信用卡視覺元件 */
export function CreditCardVisual({
  bank,
  name,
  last4,
  color,
  size = 'mini',
}: {
  bank: string;
  name: string;
  last4?: string;
  color: string;
  size?: 'mini' | 'preview';
}) {
  const visual = matchHKCardVisual(bank, name, color);
  const bg = visual.id === 'custom' ? color : visual.primaryColor;

  if (size === 'mini') {
    return (
      <View style={[cardStyles.miniCard, { backgroundColor: bg }]}>
        <View style={[cardStyles.miniAccent, { backgroundColor: visual.secondaryColor }]} />
        <Text style={[cardStyles.miniBadge, { color: visual.textColor }]} numberOfLines={1}>
          {visual.badge}
        </Text>
        <View style={cardStyles.miniFooter}>
          <View style={[cardStyles.miniChip, { backgroundColor: visual.accentColor }]} />
          <Text style={[cardStyles.miniNet, { color: visual.textColor }]}>{visual.network}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[cardStyles.previewCard, { backgroundColor: bg }]}>
      <View style={[cardStyles.previewGlow, { backgroundColor: visual.secondaryColor }]} />
      <View style={cardStyles.previewTop}>
        <Text style={[cardStyles.previewBank, { color: visual.textColor }]} numberOfLines={1}>
          {bank || visual.bank}
        </Text>
        <Text style={[cardStyles.previewNetwork, { color: visual.accentColor }]}>
          {visual.network}
        </Text>
      </View>
      <View style={cardStyles.previewMid}>
        <View style={[cardStyles.previewChip, { borderColor: visual.accentColor }]} />
        <Text style={[cardStyles.previewName, { color: visual.textColor }]} numberOfLines={1}>
          {name || '信用卡名稱'}
        </Text>
      </View>
      <Text style={[cardStyles.previewNumber, { color: visual.textColor }]}>
        ••••  ••••  ••••  {last4 || '8888'}
      </Text>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  miniCard: {
    width: 58,
    height: 38,
    borderRadius: 8,
    padding: 5,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  miniAccent: {
    position: 'absolute',
    right: -12,
    bottom: -12,
    width: 36,
    height: 36,
    borderRadius: 99,
    opacity: 0.45,
  },
  miniBadge: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  miniFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniChip: {
    width: 10,
    height: 7,
    borderRadius: 2,
    opacity: 0.85,
  },
  miniNet: {
    fontSize: 7,
    fontWeight: '800',
    opacity: 0.9,
  },
  previewCard: {
    width: '100%',
    height: 132,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  previewGlow: {
    position: 'absolute',
    right: -30,
    bottom: -40,
    width: 160,
    height: 160,
    borderRadius: 99,
    opacity: 0.45,
  },
  previewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewBank: {
    fontSize: 15,
    fontWeight: '800',
  },
  previewNetwork: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  previewMid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewChip: {
    width: 28,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  previewName: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  previewNumber: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.5,
    opacity: 0.9,
  },
});
