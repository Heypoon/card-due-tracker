import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadPersistedState } from '../services/storageService';
import { buildWidgetPayload, getAllCardStatuses } from '../utils/billingCycle';
import {
  ANDROID_WIDGET_NAMES,
  CardDueMediumWidget,
  CardDueSmallWidget,
  CardDueStripWidget,
  type StripCardItem,
} from './AndroidCardWidgets';

const STRIP_PAGE_KEY = 'widget_strip_page_v1';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetAction === 'WIDGET_DELETED') {
    return;
  }

  const now = new Date();
  const { cards, payments } = await loadPersistedState();

  if (props.widgetInfo.widgetName === ANDROID_WIDGET_NAMES.STRIP) {
    const { unpaid, paid } = getAllCardStatuses(cards, payments, now);
    const allCards: StripCardItem[] = [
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

    const totalPages = Math.max(1, Math.ceil(allCards.length / 2));
    const savedRaw = await AsyncStorage.getItem(STRIP_PAGE_KEY);
    let page = savedRaw ? parseInt(savedRaw, 10) || 0 : 0;

    if (props.widgetAction === 'WIDGET_CLICK') {
      if (props.clickAction === 'STRIP_NEXT') {
        page = (page + 1) % totalPages;
        await AsyncStorage.setItem(STRIP_PAGE_KEY, String(page));
      } else if (props.clickAction === 'STRIP_PREV') {
        page = (page - 1 + totalPages) % totalPages;
        await AsyncStorage.setItem(STRIP_PAGE_KEY, String(page));
      }
    }

    props.renderWidget({
      light: <CardDueStripWidget allCards={allCards} page={page} theme="light" />,
      dark: <CardDueStripWidget allCards={allCards} page={page} theme="dark" />,
    });
    return;
  }

  const payload = buildWidgetPayload(cards, payments, now);
  const isSmall =
    props.widgetInfo.widgetName === ANDROID_WIDGET_NAMES.SMALL ||
    (props.widgetInfo.width > 0 && props.widgetInfo.width < 220);

  if (isSmall) {
    props.renderWidget({
      light: <CardDueSmallWidget payload={payload} theme="light" />,
      dark: <CardDueSmallWidget payload={payload} theme="dark" />,
    });
  } else {
    props.renderWidget({
      light: <CardDueMediumWidget payload={payload} theme="light" />,
      dark: <CardDueMediumWidget payload={payload} theme="dark" />,
    });
  }
}
