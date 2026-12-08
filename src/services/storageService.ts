import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, CreditCard, PaymentRecord } from '../types/models';
import { getCycleKey, shiftMonth } from '../utils/billingCycle';

export const STORAGE_KEYS = {
  CARDS: '@card_due_tracker/cards_v1',
  PAYMENTS: '@card_due_tracker/payments_v1',
  SETTINGS: '@card_due_tracker/settings_v1',
  INITIALIZED: '@card_due_tracker/initialized_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  reminderHour: 9,
  reminderMinute: 30,
  currencySymbol: 'HK$',
};

export const BANK_PRESETS: Array<{ bank: string; color: string; sampleCard: string }> = [
  { bank: 'HSBC 滙豐', color: '#dc2626', sampleCard: 'Red 信用卡' },
  { bank: '恒生銀行', color: '#059669', sampleCard: 'MMPOWER 卡' },
  { bank: '渣打銀行', color: '#0284c7', sampleCard: 'Simply Cash' },
  { bank: 'Citi 花旗', color: '#1d4ed8', sampleCard: 'Cash Back 卡' },
  { bank: '中銀香港 BOC', color: '#b91c1c', sampleCard: 'Chill Card' },
  { bank: 'DBS 星展', color: '#e11d48', sampleCard: 'Black World' },
  { bank: 'AE 美國運通', color: '#0f766e', sampleCard: 'Explorer 卡' },
  { bank: 'Mox Bank', color: '#0ea5e9', sampleCard: 'Mox Credit' },
  { bank: '安信 EarnMORE', color: '#d97706', sampleCard: '銀聯鑽石卡' },
];

export const CARD_COLORS = [
  '#dc2626',
  '#059669',
  '#0284c7',
  '#1d4ed8',
  '#d97706',
  '#0f766e',
  '#e11d48',
  '#475569',
];

export function createSampleDataset(now: Date = new Date()): {
  cards: CreditCard[];
  payments: PaymentRecord[];
} {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const mMinus2 = shiftMonth(y, m, -2).cycleKey;
  const mMinus1 = shiftMonth(y, m, -1).cycleKey;
  const currCycle = getCycleKey(y, m);

  // Pick realistic due days relative to today so user immediately sees overdue / due soon / upcoming / paid
  const d = now.getDate();
  const overdueDay = d > 2 ? d - 2 : 1;
  const soonDay = Math.min(28, d + 3);
  const laterDay = Math.min(28, ((d + 11 - 1) % 28) + 1);
  const paidDay = 25;

  const cards: CreditCard[] = [
    {
      id: 'card_hsbc_red',
      bank: 'HSBC 滙豐',
      name: 'Red 信用卡',
      last4: '4821',
      dueDay: overdueDay,
      color: '#dc2626',
      createdCycle: mMinus2,
    },
    {
      id: 'card_hangseng_mm',
      bank: '恒生銀行',
      name: 'MMPOWER 卡',
      last4: '9034',
      dueDay: soonDay,
      color: '#059669',
      createdCycle: mMinus2,
    },
    {
      id: 'card_sc_simply',
      bank: '渣打銀行',
      name: 'Simply Cash',
      last4: '1172',
      dueDay: laterDay,
      color: '#0284c7',
      createdCycle: mMinus2,
    },
    {
      id: 'card_citi_cb',
      bank: 'Citi 花旗',
      name: 'Cash Back 卡',
      last4: '6509',
      dueDay: paidDay,
      color: '#475569',
      createdCycle: mMinus2,
    },
  ];

  const payments: PaymentRecord[] = [
    {
      id: 'pay_1',
      cardId: 'card_hsbc_red',
      cycleKey: mMinus2,
      amount: 3680,
      paidAt: `${mMinus2}-04`,
      note: 'FPS 轉數快',
    },
    {
      id: 'pay_2',
      cardId: 'card_hangseng_mm',
      cycleKey: mMinus2,
      amount: 2150,
      paidAt: `${mMinus2}-09`,
      note: 'e-Banking',
    },
    {
      id: 'pay_3',
      cardId: 'card_sc_simply',
      cycleKey: mMinus2,
      amount: 5420,
      paidAt: `${mMinus2}-16`,
      note: '全數找清',
    },
    {
      id: 'pay_4',
      cardId: 'card_citi_cb',
      cycleKey: mMinus2,
      amount: 1890,
      paidAt: `${mMinus2}-23`,
      note: 'PPS 繳費靈',
    },
    {
      id: 'pay_5',
      cardId: 'card_hsbc_red',
      cycleKey: mMinus1,
      amount: 4120,
      paidAt: `${mMinus1}-04`,
      note: 'FPS 轉數快',
    },
    {
      id: 'pay_6',
      cardId: 'card_hangseng_mm',
      cycleKey: mMinus1,
      amount: 2940,
      paidAt: `${mMinus1}-08`,
      note: 'e-Banking',
    },
    {
      id: 'pay_7',
      cardId: 'card_sc_simply',
      cycleKey: mMinus1,
      amount: 4890,
      paidAt: `${mMinus1}-17`,
      note: '全數找清',
    },
    {
      id: 'pay_8',
      cardId: 'card_citi_cb',
      cycleKey: mMinus1,
      amount: 2310,
      paidAt: `${mMinus1}-24`,
      note: '自動轉帳',
    },
    {
      id: 'pay_9',
      cardId: 'card_citi_cb',
      cycleKey: currCycle,
      amount: 2650,
      paidAt: `${currCycle}-01`,
      note: '提早找數',
    },
  ];

  return { cards, payments };
}

export async function loadPersistedState(): Promise<{
  cards: CreditCard[];
  payments: PaymentRecord[];
  settings: AppSettings;
}> {
  const [initialized, cardsRaw, paymentsRaw, settingsRaw] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED),
    AsyncStorage.getItem(STORAGE_KEYS.CARDS),
    AsyncStorage.getItem(STORAGE_KEYS.PAYMENTS),
    AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
  ]);

  if (!initialized) {
    const sample = createSampleDataset();
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true'),
      AsyncStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(sample.cards)),
      AsyncStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(sample.payments)),
      AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS)),
    ]);
    return {
      cards: sample.cards,
      payments: sample.payments,
      settings: DEFAULT_SETTINGS,
    };
  }

  const cards: CreditCard[] = cardsRaw ? JSON.parse(cardsRaw) : [];
  const payments: PaymentRecord[] = paymentsRaw ? JSON.parse(paymentsRaw) : [];
  const settings: AppSettings = settingsRaw
    ? { ...DEFAULT_SETTINGS, ...JSON.parse(settingsRaw) }
    : DEFAULT_SETTINGS;

  return { cards, payments, settings };
}

export async function saveCards(cards: CreditCard[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
}

export async function savePayments(payments: PaymentRecord[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}
