import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWidgetPayload,
  computePaymentStatistics,
  getCardCycleStatus,
  getDueDateForCycle,
  parseYMD,
} from '../src/utils/billingCycle.ts';
import type { CreditCard, PaymentRecord } from '../src/types/models.ts';

const sampleCard: CreditCard = {
  id: 'c_hsbc',
  bank: 'HSBC 滙豐',
  name: 'Red 信用卡',
  last4: '4821',
  dueDay: 15,
  color: '#dc2626',
  createdCycle: '2026-10',
};

test('clamps dueDay 31 safely on February and 30-day months', () => {
  const febNonLeap = getDueDateForCycle('2026-02', 31);
  assert.equal(febNonLeap.getFullYear(), 2026);
  assert.equal(febNonLeap.getMonth() + 1, 2);
  assert.equal(febNonLeap.getDate(), 28);

  const febLeap = getDueDateForCycle('2028-02', 31);
  assert.equal(febLeap.getDate(), 29);

  const april = getDueDateForCycle('2026-04', 31);
  assert.equal(april.getDate(), 30);
});

test('marks unpaid card as due_soon 3 days before due date and overdue after due date', () => {
  const payments: PaymentRecord[] = [
    { id: 'p_oct', cardId: 'c_hsbc', cycleKey: '2026-10', amount: 3000, paidAt: '2026-10-14' },
    { id: 'p_nov', cardId: 'c_hsbc', cycleKey: '2026-11', amount: 3500, paidAt: '2026-11-14' },
  ];

  const status3DaysBefore = getCardCycleStatus(sampleCard, payments, parseYMD('2026-12-12'));
  assert.equal(status3DaysBefore.isPaid, false);
  assert.equal(status3DaysBefore.daysRemaining, 3);
  assert.equal(status3DaysBefore.urgency, 'due_soon');
  assert.equal(status3DaysBefore.countdownText, '剩餘 3 日');

  const statusDueToday = getCardCycleStatus(sampleCard, payments, parseYMD('2026-12-15'));
  assert.equal(statusDueToday.urgency, 'due_today');
  assert.equal(statusDueToday.countdownText, '今日到期！');

  const statusOverdue = getCardCycleStatus(sampleCard, payments, parseYMD('2026-12-18'));
  assert.equal(statusOverdue.isPaid, false);
  assert.equal(statusOverdue.daysRemaining, -3);
  assert.equal(statusOverdue.urgency, 'overdue');
  assert.equal(statusOverdue.countdownText, '已逾期 3 日');
});

test('marking current month as paid records amount, removes card from widget, and auto-resets next month', () => {
  const payments: PaymentRecord[] = [
    { id: 'p_nov', cardId: 'c_hsbc', cycleKey: '2026-11', amount: 3200, paidAt: '2026-11-14' },
    { id: 'p_dec', cardId: 'c_hsbc', cycleKey: '2026-12', amount: 4680, paidAt: '2026-12-10' },
  ];

  // During December after paying: shows as paid and excluded from unpaid home screen widget
  const decStatus = getCardCycleStatus(sampleCard, payments, parseYMD('2026-12-12'));
  assert.equal(decStatus.isPaid, true);
  assert.equal(decStatus.payment?.amount, 4680);

  const decWidget = buildWidgetPayload([sampleCard], payments, parseYMD('2026-12-12'));
  assert.equal(decWidget.unpaidCount, 0);
  assert.equal(decWidget.items.length, 0);

  // Paid cards keep showing the countdown to NEXT cycle's due date (Jan 15) instead of just "已還"
  assert.equal(decStatus.nextDaysRemaining, 34);
  assert.equal(decStatus.countdownText, '下期尚餘 34 日');
  assert.equal(decWidget.paidItems?.length, 1);
  assert.equal(decWidget.paidItems?.[0].countdownText, '下期尚餘 34 日');
  assert.equal(decWidget.paidItems?.[0].dueDateLabel, '1月15日');

  // On Jan 1st of next month: automatically resets to unpaid for 2027-01 cycle!
  const janStatus = getCardCycleStatus(sampleCard, payments, parseYMD('2027-01-01'));
  assert.equal(janStatus.cycleKey, '2027-01');
  assert.equal(janStatus.isPaid, false);
  assert.equal(janStatus.daysRemaining, 14);
  assert.equal(janStatus.countdownText, '剩餘 14 日');

  const janWidget = buildWidgetPayload([sampleCard], payments, parseYMD('2027-01-01'));
  assert.equal(janWidget.unpaidCount, 1);
  assert.equal(janWidget.items[0].countdownText, '剩餘 14 日');
});

test('carries over unpaid overdue bill across month boundary so forgotten bills are never lost', () => {
  // Nov 2026 was NEVER paid; on Dec 3, 2026 it should still alert November overdue!
  const payments: PaymentRecord[] = [
    { id: 'p_oct', cardId: 'c_hsbc', cycleKey: '2026-10', amount: 2000, paidAt: '2026-10-14' },
  ];

  const dec3Status = getCardCycleStatus(sampleCard, payments, parseYMD('2026-12-03'));
  assert.equal(dec3Status.cycleKey, '2026-11');
  assert.equal(dec3Status.isPaid, false);
  assert.equal(dec3Status.urgency, 'overdue');
  assert.equal(dec3Status.daysRemaining, -18);
});

test('computes per-card cumulative statistics, shares, averages, and monthly trend accurately', () => {
  const card2: CreditCard = {
    id: 'c_citi',
    bank: 'Citi',
    name: 'Cash Back',
    dueDay: 25,
    color: '#1d4ed8',
    createdCycle: '2026-10',
  };

  const payments: PaymentRecord[] = [
    { id: '1', cardId: 'c_hsbc', cycleKey: '2026-11', amount: 4000, paidAt: '2026-11-12' },
    { id: '2', cardId: 'c_hsbc', cycleKey: '2026-12', amount: 6000, paidAt: '2026-12-12' },
    { id: '3', cardId: 'c_citi', cycleKey: '2026-12', amount: 2500, paidAt: '2026-12-20' },
  ];

  const stats = computePaymentStatistics([sampleCard, card2], payments, parseYMD('2026-12-22'));
  assert.equal(stats.allTimeTotal, 12500);
  assert.equal(stats.thisMonthTotal, 8500);
  assert.equal(stats.totalRecordCount, 3);

  const hsbcStats = stats.perCardStats.find((s) => s.card.id === 'c_hsbc')!;
  assert.equal(hsbcStats.totalAmount, 10000);
  assert.equal(hsbcStats.averageAmount, 5000);
  assert.equal(hsbcStats.maxAmount, 6000);
  assert.equal(hsbcStats.sharePercent, 80);

  const citiStats = stats.perCardStats.find((s) => s.card.id === 'c_citi')!;
  assert.equal(citiStats.totalAmount, 2500);
  assert.equal(citiStats.sharePercent, 20);
});
