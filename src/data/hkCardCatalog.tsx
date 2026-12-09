import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CARD_FACE_IMAGES } from './cardFaceImages';
import { HK_CARD_CATALOG_DATA } from './hkCardCatalogData';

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

export const HK_CARD_CATALOG: HKCardPreset[] = HK_CARD_CATALOG_DATA;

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
      if (name.trim() && preset.name.toLowerCase().includes(name.trim().toLowerCase())) {
        score += 5;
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

/** 迷你／預覽信用卡視覺元件（優先顯示真實卡面圖片，無圖片時自動降級為銀行專屬配色卡面） */
export function CreditCardVisual({
  bank,
  name,
  last4,
  color,
  imageUrl,
  size = 'mini',
}: {
  bank: string;
  name: string;
  last4?: string;
  color: string;
  imageUrl?: string;
  size?: 'mini' | 'preview';
}) {
  const visual = matchHKCardVisual(bank, name, color);
  const bg = visual.id === 'custom' ? color : visual.primaryColor;

  const trimmedUrl = imageUrl?.trim();
  const localFace = CARD_FACE_IMAGES[visual.id];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [trimmedUrl, visual.id]);

  const resolvedSource = !imgFailed
    ? trimmedUrl
      ? { uri: trimmedUrl }
      : localFace ?? null
    : null;

  if (size === 'mini') {
    if (resolvedSource) {
      return (
        <View style={[cardStyles.miniCard, { backgroundColor: bg }]}>
          <Image
            source={resolvedSource}
            style={cardStyles.fullImage}
            resizeMode="cover"
            onError={() => setImgFailed(true)}
          />
        </View>
      );
    }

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

  if (resolvedSource) {
    return (
      <View style={[cardStyles.previewImageWrap, { backgroundColor: bg }]}>
        <Image
          source={resolvedSource}
          style={cardStyles.fullImage}
          resizeMode="cover"
          onError={() => setImgFailed(true)}
        />
        {last4 ? (
          <View style={cardStyles.previewLast4Pill}>
            <Text style={cardStyles.previewLast4Text}>•••• {last4}</Text>
          </View>
        ) : null}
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
  fullImage: {
    width: '100%',
    height: '100%',
  },
  miniCard: {
    width: 60,
    height: 38,
    borderRadius: 7,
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
  previewImageWrap: {
    width: '100%',
    aspectRatio: 1.586,
    maxHeight: 190,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
  },
  previewLast4Pill: {
    position: 'absolute',
    right: 12,
    bottom: 10,
    backgroundColor: 'rgba(0,0,0,0.58)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  previewLast4Text: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  previewCard: {
    width: '100%',
    height: 138,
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
