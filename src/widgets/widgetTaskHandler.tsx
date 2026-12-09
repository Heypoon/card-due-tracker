import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadPersistedState } from '../services/storageService';
import { buildWidgetPayload } from '../utils/billingCycle';
import {
  ANDROID_WIDGET_NAMES,
  buildStripCardItems,
  CardDueMediumWidget,
  CardDueSmallWidget,
  CardDueStripWidget,
} from './AndroidCardWidgets';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetAction === 'WIDGET_DELETED') {
    return;
  }

  const now = new Date();
  const { cards, payments } = await loadPersistedState();

  if (props.widgetInfo.widgetName === ANDROID_WIDGET_NAMES.STRIP) {
    const allCards = buildStripCardItems(cards, payments, now);
    props.renderWidget({
      light: <CardDueStripWidget allCards={allCards} theme="light" />,
      dark: <CardDueStripWidget allCards={allCards} theme="dark" />,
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
