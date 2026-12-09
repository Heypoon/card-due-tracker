import React from 'react';
import { Platform } from 'react-native';
import { CreditCard, PaymentRecord } from '../types/models';
import { buildWidgetPayload } from '../utils/billingCycle';
import {
  ANDROID_WIDGET_NAMES,
  buildStripCardItems,
  CardDueMediumWidget,
  CardDueSmallWidget,
  CardDueStripWidget,
} from '../widgets/AndroidCardWidgets';

export const IOS_APP_GROUP_ID = 'group.com.antigravity.cardduetracker';

/**
 * Synchronizes the latest cards & cycle statuses to native home screen widgets
 * on both iOS (WidgetKit via App Group ExtensionStorage) and Android (Small 2x2, Medium 4x2, Strip 4x1).
 */
export async function syncHomeScreenWidgets(
  cards: CreditCard[],
  payments: PaymentRecord[]
): Promise<void> {
  const now = new Date();
  const payload = buildWidgetPayload(cards, payments, now);

  if (Platform.OS === 'android') {
    try {
      const { requestWidgetUpdate } = await import('react-native-android-widget');
      const allStripCards = buildStripCardItems(cards, payments, now);

      await Promise.all([
        requestWidgetUpdate({
          widgetName: ANDROID_WIDGET_NAMES.SMALL,
          renderWidget: () => ({
            light: React.createElement(CardDueSmallWidget, { payload, theme: 'light' }),
            dark: React.createElement(CardDueSmallWidget, { payload, theme: 'dark' }),
          }),
          widgetNotFound: () => {},
        }),
        requestWidgetUpdate({
          widgetName: ANDROID_WIDGET_NAMES.MEDIUM,
          renderWidget: () => ({
            light: React.createElement(CardDueMediumWidget, { payload, theme: 'light' }),
            dark: React.createElement(CardDueMediumWidget, { payload, theme: 'dark' }),
          }),
          widgetNotFound: () => {},
        }),
        requestWidgetUpdate({
          widgetName: ANDROID_WIDGET_NAMES.STRIP,
          renderWidget: () => ({
            light: React.createElement(CardDueStripWidget, { allCards: allStripCards, theme: 'light' }),
            dark: React.createElement(CardDueStripWidget, { allCards: allStripCards, theme: 'dark' }),
          }),
          widgetNotFound: () => {},
        }),
      ]);
    } catch {
      // Gracefully ignore when running inside Expo Go before native prebuild
    }
  } else if (Platform.OS === 'ios') {
    try {
      const { ExtensionStorage } = await import('@bacons/apple-targets');
      const storage = new ExtensionStorage(IOS_APP_GROUP_ID);
      storage.set('cards_json', JSON.stringify(cards));
      storage.set('payments_json', JSON.stringify(payments));
      storage.set('widget_payload_json', JSON.stringify(payload));
      ExtensionStorage.reloadWidget();
    } catch {
      // Gracefully ignore when running inside Expo Go before native prebuild
    }
  }
}
