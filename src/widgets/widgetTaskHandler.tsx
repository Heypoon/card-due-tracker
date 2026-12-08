import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadPersistedState } from '../services/storageService';
import { buildWidgetPayload } from '../utils/billingCycle';
import {
  ANDROID_WIDGET_NAMES,
  CardDueMediumWidget,
  CardDueSmallWidget,
} from './AndroidCardWidgets';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetAction === 'WIDGET_DELETED') {
    return;
  }

  const { cards, payments } = await loadPersistedState();
  // Always compute against `new Date()` so periodic background WIDGET_UPDATE automatically
  // updates day countdowns and resets paid cards to unpaid when a new month begins!
  const payload = buildWidgetPayload(cards, payments, new Date());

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
