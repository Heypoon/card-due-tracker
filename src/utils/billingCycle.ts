import type {
  CardCycleStatus,
  CreditCard,
  MonthlyTrendPoint,
  PaymentRecord,
  PaymentStatisticsSummary,
  PerCardStat,
  UrgencyLevel,
  WidgetSharedPayload,
} from '../types/models';

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatYMD(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseYMD(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getCycleKey(year: number, month1Based: number): string {
  return `${year}-${pad2(month1Based)}`;
}

export function shiftMonth(
  year: number,
  month1Based: number,
  deltaMonths: number
): { year: number; month: number; cycleKey: string } {
  const d = new Date(year, month1Based - 1 + deltaMonths, 1);
  const ny = d.getFullYear();
  const nm = d.getMonth() + 1;
  return { year: ny, month: nm, cycleKey: getCycleKey(ny, nm) };
}

/**
 * Computes the actual due date within a "YYYY-MM" cycle, clamping days 29-31
 * safely to the last valid day of shorter months (e.g., Feb 28 / Feb 29 / Apr 30).
 */
export function getDueDateForCycle(cycleKey: string, dueDay: number): Date {
  const [year, month] = cycleKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(1, Math.floor(dueDay)), daysInMonth);
  return new Date(year, month - 1, safeDay);
}

/**
 * Calendar-day difference (toDate - fromDate) using UTC midnights so DST transitions never skew day counts.
 */
export function diffCalendarDays(fromDate: Date, toDate: Date): number {
  const utcFrom = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const utcTo = Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((utcTo - utcFrom) / 86_400_000);
}

export function findPaymentForCycle(
  payments: PaymentRecord[],
  cardId: string,
  cycleKey: string
): PaymentRecord | null {
  return payments.find((p) => p.cardId === cardId && p.cycleKey === cycleKey) ?? null;
}

/** Countdown label shown for a paid card, pointing at the NEXT cycle's due date. */
export function formatNextCycleCountdown(nextDaysRemaining: number): string {
  if (nextDaysRemaining <= 0) return '下期今日到期';
  return `下期尚餘 ${nextDaysRemaining} 日`;
}

function createStatusObject(
  card: CreditCard,
  cycleKey: string,
  dueDate: Date,
  daysRemaining: number,
  payment: PaymentRecord | null,
  nextCycleKey: string,
  referenceDate: Date
): CardCycleStatus {
  const isPaid = payment !== null;
  const nextDue = getDueDateForCycle(nextCycleKey, card.dueDay);
  const nextDaysRemaining = diffCalendarDays(referenceDate, nextDue);
  let urgency: UrgencyLevel = 'upcoming';
  let countdownText = `剩餘 ${daysRemaining} 日`;

  if (isPaid) {
    urgency = 'paid';
    countdownText = formatNextCycleCountdown(nextDaysRemaining);
  } else if (daysRemaining < 0) {
    urgency = 'overdue';
    countdownText = `已逾期 ${Math.abs(daysRemaining)} 日`;
  } else if (daysRemaining === 0) {
    urgency = 'due_today';
    countdownText = '今日到期！';
  } else if (daysRemaining <= 3) {
    urgency = 'due_soon';
    countdownText = `剩餘 ${daysRemaining} 日`;
  }

  return {
    card,
    cycleKey,
    dueDate,
    dueDateYMD: formatYMD(dueDate),
    dueDateLabel: `${dueDate.getMonth() + 1}月${dueDate.getDate()}日`,
    daysRemaining,
    isPaid,
    payment,
    urgency,
    countdownText,
    nextCycleKey,
    nextDueDateLabel: `${nextDue.getMonth() + 1}月${nextDue.getDate()}日`,
    nextDaysRemaining,
  };
}

/**
 * Resolves the active monthly cycle status for a credit card on `referenceDate`:
 * 1. If the previous month's cycle (on or after `card.createdCycle`) is still unpaid and past due,
 *    keeps surfacing it as OVERDUE so forgotten bills across month-end are never hidden.
 * 2. Otherwise checks the current month (`YYYY-MM`). On the 1st of each new month, any card paid
 *    last month automatically resets to "未還" because the new month's `cycleKey` has no payment record.
 * 3. Additionally, for early-month due dates (e.g. due on the 2nd or 3rd), if the current month's bill
 *    was paid, its due date has already passed, and next month's due date is within 10 days, it
 *    automatically advances early to next month's cycle so countdowns & widgets appear ahead of time.
 */
export function getCardCycleStatus(
  card: CreditCard,
  payments: PaymentRecord[],
  referenceDate: Date = new Date()
): CardCycleStatus {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1;

  const currCycleKey = getCycleKey(year, month);
  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);

  // 1. Carry-over check for an unpaid overdue bill from the immediately preceding month
  if (card.createdCycle <= prev.cycleKey) {
    const prevPayment = findPaymentForCycle(payments, card.id, prev.cycleKey);
    if (!prevPayment) {
      const prevDueDate = getDueDateForCycle(prev.cycleKey, card.dueDay);
      const prevDiff = diffCalendarDays(referenceDate, prevDueDate);
      if (prevDiff < 0) {
        return createStatusObject(card, prev.cycleKey, prevDueDate, prevDiff, null, currCycleKey, referenceDate);
      }
    }
  }

  // 2. Current month check
  const currDueDate = getDueDateForCycle(currCycleKey, card.dueDay);
  const currDiff = diffCalendarDays(referenceDate, currDueDate);
  const currPayment = findPaymentForCycle(payments, card.id, currCycleKey);

  if (!currPayment) {
    return createStatusObject(card, currCycleKey, currDueDate, currDiff, null, next.cycleKey, referenceDate);
  }

  // 3. Current month is already paid: check if early-month next due date is within 10 days after currDueDate passed
  const nextDueDate = getDueDateForCycle(next.cycleKey, card.dueDay);
  const nextDiff = diffCalendarDays(referenceDate, nextDueDate);
  const nextPayment = findPaymentForCycle(payments, card.id, next.cycleKey);

  if (currDiff < 0 && nextDiff <= 10 && !nextPayment) {
    const afterNext = shiftMonth(next.year, next.month, 1);
    return createStatusObject(card, next.cycleKey, nextDueDate, nextDiff, null, afterNext.cycleKey, referenceDate);
  }

  return createStatusObject(card, currCycleKey, currDueDate, currDiff, currPayment, next.cycleKey, referenceDate);
}

export function getAllCardStatuses(
  cards: CreditCard[],
  payments: PaymentRecord[],
  referenceDate: Date = new Date()
): {
  all: CardCycleStatus[];
  unpaid: CardCycleStatus[];
  paid: CardCycleStatus[];
} {
  const all = cards.map((c) => getCardCycleStatus(c, payments, referenceDate));
  const unpaid = all
    .filter((s) => !s.isPaid)
    .sort((a, b) => a.daysRemaining - b.daysRemaining || a.card.dueDay - b.card.dueDay);
  const paid = all
    .filter((s) => s.isPaid)
    .sort((a, b) => a.nextDaysRemaining - b.nextDaysRemaining || a.card.dueDay - b.card.dueDay);

  return { all, unpaid, paid };
}

export function buildWidgetPayload(
  cards: CreditCard[],
  payments: PaymentRecord[],
  referenceDate: Date = new Date()
): WidgetSharedPayload {
  const { all, unpaid, paid } = getAllCardStatuses(cards, payments, referenceDate);
  const overdueCount = unpaid.filter((u) => u.daysRemaining < 0).length;

  return {
    updatedAt: referenceDate.toISOString(),
    totalCards: all.length,
    unpaidCount: unpaid.length,
    overdueCount,
    items: unpaid.map((u) => ({
      id: u.card.id,
      bank: u.card.bank,
      name: u.card.name,
      color: u.card.color,
      dueDateLabel: u.dueDateLabel,
      daysRemaining: u.daysRemaining,
      countdownText: u.countdownText,
      urgency: u.urgency,
    })),
    // Paid cards point at their NEXT cycle so widgets can keep showing "下期尚餘 N 日"
    paidItems: paid.map((p) => ({
      id: p.card.id,
      bank: p.card.bank,
      name: p.card.name,
      color: p.card.color,
      dueDateLabel: p.nextDueDateLabel,
      daysRemaining: p.nextDaysRemaining,
      countdownText: p.countdownText,
      urgency: p.urgency,
    })),
  };
}

export function computePaymentStatistics(
  cards: CreditCard[],
  payments: PaymentRecord[],
  referenceDate: Date = new Date()
): PaymentStatisticsSummary {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1;
  const currCycleKey = getCycleKey(year, month);
  const yearPrefix = `${year}-`;

  const allTimeTotal = payments.reduce((sum, p) => sum + p.amount, 0);
  const thisMonthTotal = payments
    .filter((p) => p.cycleKey === currCycleKey)
    .reduce((sum, p) => sum + p.amount, 0);
  const thisYearTotal = payments
    .filter((p) => p.cycleKey.startsWith(yearPrefix))
    .reduce((sum, p) => sum + p.amount, 0);

  const distinctCycles = new Set(payments.map((p) => p.cycleKey)).size;
  const monthlyAverage = distinctCycles > 0 ? allTimeTotal / distinctCycles : 0;

  const perCardStats: PerCardStat[] = cards
    .map((card) => {
      const cardPayments = payments
        .filter((p) => p.cardId === card.id)
        .sort((a, b) => a.cycleKey.localeCompare(b.cycleKey));
      const totalAmount = cardPayments.reduce((s, p) => s + p.amount, 0);
      const paymentCount = cardPayments.length;
      const averageAmount = paymentCount > 0 ? totalAmount / paymentCount : 0;
      const maxAmount = paymentCount > 0 ? Math.max(...cardPayments.map((p) => p.amount)) : 0;
      const lastPaidAmount =
        paymentCount > 0 ? cardPayments[cardPayments.length - 1].amount : null;
      const sharePercent = allTimeTotal > 0 ? Math.round((totalAmount / allTimeTotal) * 100) : 0;

      return {
        card,
        totalAmount,
        paymentCount,
        averageAmount,
        maxAmount,
        lastPaidAmount,
        sharePercent,
      };
    })
    .sort((a, b) => b.totalAmount - a.totalAmount);

  const monthlyTrend: MonthlyTrendPoint[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const shifted = shiftMonth(year, month, -offset);
    const monthTotal = payments
      .filter((p) => p.cycleKey === shifted.cycleKey)
      .reduce((s, p) => s + p.amount, 0);
    monthlyTrend.push({
      cycleKey: shifted.cycleKey,
      monthLabel: `${shifted.month}月`,
      totalAmount: monthTotal,
    });
  }

  return {
    thisMonthTotal,
    thisYearTotal,
    allTimeTotal,
    monthlyAverage,
    totalRecordCount: payments.length,
    perCardStats,
    monthlyTrend,
  };
}

export function formatCurrency(amount: number, symbol = 'HK$'): string {
  const formatted = Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}
