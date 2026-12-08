import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ScheduledReminderPreview } from '../services/notificationService';
import { ThemePalette } from '../theme/palette';
import { AppSettings } from '../types/models';
import { pad2 } from '../utils/billingCycle';

interface ReminderSettingsViewProps {
  settings: AppSettings;
  upcomingReminders: ScheduledReminderPreview[];
  palette: ThemePalette;
  statusBanner: string;
  onUpdateSettings: (next: AppSettings) => void;
  onSendTestNotification: () => void;
  onResetSampleData: () => void;
}

const REMINDER_TIMES: Array<{ hour: number; minute: number; label: string }> = [
  { hour: 8, minute: 30, label: '早上 08:30' },
  { hour: 9, minute: 30, label: '早上 09:30' },
  { hour: 12, minute: 30, label: '中午 12:30' },
  { hour: 20, minute: 0, label: '晚上 20:00' },
];

const CURRENCIES = ['HK$', 'NT$', '$', '¥'];

export function ReminderSettingsView({
  settings,
  upcomingReminders,
  palette,
  statusBanner,
  onUpdateSettings,
  onSendTestNotification,
  onResetSampleData,
}: ReminderSettingsViewProps) {
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Notification Master Switch & Time */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              多重還款到期推送提醒
            </Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              每張未還款信用卡自動於「還款日前 3 日、前 1 日、及還款當日」發送手機通知。標記「已還」後即自動取消當期剩餘提醒。
            </Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={(val) =>
              onUpdateSettings({ ...settings, notificationsEnabled: val })
            }
          />
        </View>

        {/* Time Picker */}
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: palette.text }}>
            每日提醒發送時間（當前：{pad2(settings.reminderHour)}:{pad2(settings.reminderMinute)}）
          </Text>
          <View style={styles.chipsWrap}>
            {REMINDER_TIMES.map((t) => {
              const selected =
                settings.reminderHour === t.hour && settings.reminderMinute === t.minute;
              return (
                <Pressable
                  key={t.label}
                  onPress={() =>
                    onUpdateSettings({
                      ...settings,
                      reminderHour: t.hour,
                      reminderMinute: t.minute,
                    })
                  }
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: selected ? palette.primary : palette.cardElevated,
                      borderColor: selected ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: selected ? palette.primaryTextOnPrimary : palette.text,
                    }}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Currency Selector */}
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: palette.text }}>
            金額顯示貨幣單位
          </Text>
          <View style={styles.chipsWrap}>
            {CURRENCIES.map((sym) => {
              const selected = settings.currencySymbol === sym;
              return (
                <Pressable
                  key={sym}
                  onPress={() => onUpdateSettings({ ...settings, currencySymbol: sym })}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: selected ? palette.primary : palette.cardElevated,
                      borderColor: selected ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: selected ? palette.primaryTextOnPrimary : palette.text,
                    }}
                  >
                    {sym}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
          <Pressable
            onPress={onSendTestNotification}
            style={[
              styles.actionBtn,
              { backgroundColor: palette.primarySoft, borderColor: palette.primary },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primary }}>
              🔔 發送測試通知
            </Text>
          </Pressable>

          <Pressable
            onPress={onResetSampleData}
            style={[
              styles.actionBtn,
              { backgroundColor: palette.cardElevated, borderColor: palette.border },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: palette.textMuted }}>
              重載示範信用卡資料
            </Text>
          </Pressable>
        </View>

        {statusBanner ? (
          <Text style={{ fontSize: 12, fontWeight: '600', color: palette.success }}>
            {statusBanner}
          </Text>
        ) : null}
      </View>

      {/* Upcoming Scheduled Reminders List */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.switchRow}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            已排程嘅即將發送提醒
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            共 {upcomingReminders.length} 個預定通知
          </Text>
        </View>

        {!settings.notificationsEnabled ? (
          <Text style={{ fontSize: 13, color: palette.warning }}>
            目前已關閉推送提醒，開啟上方開關即可自動排程所有信用卡提醒。
          </Text>
        ) : upcomingReminders.length === 0 ? (
          <Text style={{ fontSize: 13, color: palette.textMuted }}>
            暫無待發送通知（新增信用卡後會自動排程前 3 日、前 1 日及當日提醒）。
          </Text>
        ) : (
          <View style={{ gap: 8 }}>
            {upcomingReminders.slice(0, 12).map((item) => (
              <View
                key={item.key}
                style={[
                  styles.reminderRow,
                  { backgroundColor: palette.cardElevated, borderColor: palette.border },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={[styles.dot, { backgroundColor: item.card.color }]} />
                    <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>
                      {item.card.bank} {item.card.name}
                    </Text>
                    <Text style={{ fontSize: 12, color: palette.primary, fontWeight: '600' }}>
                      {item.stageLabel}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    帳單到期日：{item.dueDateLabel} ({item.cycleKey} 期)
                  </Text>
                </View>
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.text }}>
                  {item.fireDateLabel}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 14,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    padding: 11,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
});
