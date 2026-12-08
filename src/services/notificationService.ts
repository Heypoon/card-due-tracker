import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AppSettings, CreditCard, PaymentRecord } from '../types/models';
import {
  findPaymentForCycle,
  getDueDateForCycle,
  pad2,
  shiftMonth,
} from '../utils/billingCycle';

export const NOTIFICATION_CHANNEL_ID = 'credit-card-due-reminders';

export interface ScheduledReminderPreview {
  key: string;
  card: CreditCard;
  cycleKey: string;
  stageOffsetDays: 3 | 1 | 0;
  stageLabel: string;
  fireDate: Date;
  fireDateLabel: string;
  dueDateLabel: string;
  title: string;
  body: string;
}

const REMINDER_STAGES: Array<{
  daysBefore: 3 | 1 | 0;
  label: string;
  buildMessage: (card: CreditCard, dueDateLabel: string) => { title: string; body: string };
}> = [
  {
    daysBefore: 3,
    label: '還款日前 3 日',
    buildMessage: (card, dueDateLabel) => ({
      title: `⏰ 信用卡還款提醒（尚餘 3 日）`,
      body: `${card.bank} ${card.name} 將於 ${dueDateLabel} 到期，記得準備找卡數！`,
    }),
  },
  {
    daysBefore: 1,
    label: '還款日前 1 日',
    buildMessage: (card, dueDateLabel) => ({
      title: `⚠️ 明日到期還款提醒`,
      body: `${card.bank} ${card.name} 聽日（${dueDateLabel}）就係最後還款日，請盡快還款！`,
    }),
  },
  {
    daysBefore: 0,
    label: '還款日當日',
    buildMessage: (card, dueDateLabel) => ({
      title: `🚨 今日最後還款日！`,
      body: `${card.bank} ${card.name} 今日（${dueDateLabel}）到期交卡數，還款後記得入 App 標記「已還」並記錄金額。`,
    }),
  },
];

let handlerConfigured = false;

export function configureNotificationForegroundHandler(): void {
  if (handlerConfigured || Platform.OS === 'web') {
    return;
  }
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  configureNotificationForegroundHandler();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: '信用卡到期還款提醒',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 200, 250],
      sound: 'default',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Computes all upcoming 3-day, 1-day, and due-day notification triggers across the next 3 cycles,
 * skipping any cycle that has already been marked as "已還" (paid).
 */
export function buildUpcomingReminders(
  cards: CreditCard[],
  payments: PaymentRecord[],
  settings: AppSettings,
  now: Date = new Date()
): ScheduledReminderPreview[] {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const reminders: ScheduledReminderPreview[] = [];

  for (const card of cards) {
    // Schedule across current month + next 2 months so monthly rollovers notify even without opening the app
    for (let monthOffset = 0; monthOffset <= 2; monthOffset++) {
      const target = shiftMonth(year, month, monthOffset);
      // Skip if this cycle is already marked as paid!
      if (findPaymentForCycle(payments, card.id, target.cycleKey)) {
        continue;
      }

      const dueDate = getDueDateForCycle(target.cycleKey, card.dueDay);
      const dueDateLabel = `${dueDate.getMonth() + 1}月${dueDate.getDate()}日`;

      for (const stage of REMINDER_STAGES) {
        const fireDate = new Date(
          dueDate.getFullYear(),
          dueDate.getMonth(),
          dueDate.getDate() - stage.daysBefore,
          settings.reminderHour,
          settings.reminderMinute,
          0,
          0
        );

        if (fireDate.getTime() > now.getTime()) {
          const msg = stage.buildMessage(card, dueDateLabel);
          reminders.push({
            key: `${card.id}_${target.cycleKey}_d${stage.daysBefore}`,
            card,
            cycleKey: target.cycleKey,
            stageOffsetDays: stage.daysBefore,
            stageLabel: stage.label,
            fireDate,
            fireDateLabel: `${fireDate.getMonth() + 1}月${fireDate.getDate()}日 ${pad2(
              settings.reminderHour
            )}:${pad2(settings.reminderMinute)}`,
            dueDateLabel,
            title: msg.title,
            body: msg.body,
          });
        }
      }
    }
  }

  return reminders.sort((a, b) => a.fireDate.getTime() - b.fireDate.getTime());
}

/**
 * Cancels outdated scheduled reminders and registers fresh native OS notifications
 * for 3 days before, 1 day before, and on the due date of every unpaid cycle.
 */
export async function syncScheduledNotifications(
  cards: CreditCard[],
  payments: PaymentRecord[],
  settings: AppSettings
): Promise<number> {
  if (Platform.OS === 'web') {
    return 0;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!settings.notificationsEnabled || cards.length === 0) {
    return 0;
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return 0;
  }

  const upcoming = buildUpcomingReminders(cards, payments, settings, new Date());
  // Keep within iOS 64 local notification limit by scheduling the nearest 48 upcoming triggers
  const toSchedule = upcoming.slice(0, 48);

  for (const item of toSchedule) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: item.title,
        body: item.body,
        sound: 'default',
        data: {
          cardId: item.card.id,
          cycleKey: item.cycleKey,
          stageOffsetDays: item.stageOffsetDays,
        },
        ...(Platform.OS === 'android' ? { channelId: NOTIFICATION_CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.fireDate,
      },
    });
  }

  return toSchedule.length;
}

export async function sendTestReminderNotification(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔔 卡數提提你 — 測試通知成功！',
      body: '每張未還款信用卡會於到期日前 3 日、前 1 日及當日準時提醒你找數。',
      sound: 'default',
      ...(Platform.OS === 'android' ? { channelId: NOTIFICATION_CHANNEL_ID } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    },
  });

  return true;
}
