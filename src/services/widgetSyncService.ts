import React from 'react';
import { Platform } from 'react-native';
import { CreditCard, PaymentRecord } from '../types/models';
import { buildWidgetPayload, getAllCardStatuses } from '../utils/billingCycle';
import {
  ANDROID_WIDGET_NAMES,
  CardDueMediumWidget,
  CardDueSmallWidget,
  CardDueStripWidget,
  type StripCardItem,
} from '../widgets/AndroidCardWidgets';

export const IOS_APP_GROUP_ID = 'group.com.antigravity.cardduetracker';

/**
 * Synchronizes the latest unpaid cards & cycle statuses to native home screen widgets
 * on both iOS (WidgetKit via App Group ExtensionStorage) and Android (AppWidget via requestWidgetUpdate).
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
      const { unpaid, paid } = getAllCardStatuses(cards, payments, now);
      const stripCards: StripCardItem[] = [
        ...unpaid.map((u) => ({
          id: u.card.id,
          bank: u.card.bank,
          name: u.card.name,
          color: u.card.color,
          dueDateLabel: u.dueDateLabel,
          countdownText: u.countdownText,
          daysRemaining: u.daysRemaining,
          isPaid: false,
        })),
        ...paid.map((p) => ({
          id: p.card.id,
          bank: p.card.bank,
          name: p.card.name,
          color: p.card.color,
          dueDateLabel: p.nextDueDateLabel,
          countdownText: '已還',
          daysRemaining: 99,
          isPaid: true,
        })),
      ];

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
            light: React.createElement(CardDueStripWidget, {
              allCards: stripCards,
              page: 0,
              theme: 'light',
            }),
            dark: React.createElement(CardDueStripWidget, {
              allCards: stripCards,
              page: 0,
              theme: 'dark',
            }),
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
      // Save both pre-computed snapshot and raw cards/payments so SwiftUI TimelineProvider
      // can also recalculate remaining days & auto-reset on midnight rollovers without opening the app!
      storage.set('cards_json', JSON.stringify(cards));
      storage.set('payments_json', JSON.stringify(payments));
      storage.set('widget_payload_json', JSON.stringify(payload));
      ExtensionStorage.reloadWidget();
    } catch {
      // Gracefully ignore when running inside Expo Go before native prebuild
    }
  }
}
