export type UrgencyLevel = 'overdue' | 'due_today' | 'due_soon' | 'upcoming' | 'paid';

export interface CreditCard {
  id: string;
  bank: string;
  name: string;
  last4?: string;
  /** Monthly fixed payment due day (1 - 31). Automatically clamped on shorter months. */
  dueDay: number;
  /** Hex accent color representing the card */
  color: string;
  /** Cycle key ("YYYY-MM") when this card began tracking, used for overdue carry-over checks */
  createdCycle: string;
  /** Optional custom real card face image URL (https://...) */
  imageUrl?: string;
}

export interface PaymentRecord {
  id: string;
  cardId: string;
  /** Billing cycle key in "YYYY-MM" format corresponding to that month's due date */
  cycleKey: string;
  /** Actual payment amount entered when marking the card as "已還" */
  amount: number;
  /** ISO date string ("YYYY-MM-DD") when the payment was recorded */
  paidAt: string;
  /** Optional memo (e.g., "FPS 轉數快", "自動轉帳") */
  note?: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  currencySymbol: string;
}

export interface CardCycleStatus {
  card: CreditCard;
  cycleKey: string;
  dueDate: Date;
  dueDateYMD: string;
  dueDateLabel: string;
  daysRemaining: number;
  isPaid: boolean;
  payment: PaymentRecord | null;
  urgency: UrgencyLevel;
  countdownText: string;
  nextCycleKey: string;
  nextDueDateLabel: string;
  /** Days remaining until the NEXT cycle's due date (used to show "下期尚餘 N 日" after paying) */
  nextDaysRemaining: number;
}

export interface PerCardStat {
  card: CreditCard;
  totalAmount: number;
  paymentCount: number;
  averageAmount: number;
  maxAmount: number;
  lastPaidAmount: number | null;
  sharePercent: number;
}

export interface MonthlyTrendPoint {
  cycleKey: string;
  monthLabel: string;
  totalAmount: number;
}

export interface PaymentStatisticsSummary {
  thisMonthTotal: number;
  thisYearTotal: number;
  allTimeTotal: number;
  monthlyAverage: number;
  totalRecordCount: number;
  perCardStats: PerCardStat[];
  monthlyTrend: MonthlyTrendPoint[];
}

export interface WidgetCardItem {
  id: string;
  bank: string;
  name: string;
  color: string;
  dueDateLabel: string;
  daysRemaining: number;
  countdownText: string;
  urgency: UrgencyLevel;
}

export interface WidgetSharedPayload {
  updatedAt: string;
  totalCards: number;
  unpaidCount: number;
  overdueCount: number;
  items: WidgetCardItem[];
  /** Paid cards with countdown to their next cycle due date (sorted nearest first) */
  paidItems?: WidgetCardItem[];
}
