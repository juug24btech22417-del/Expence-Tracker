import { addDays, differenceInCalendarDays, endOfMonth, format } from 'date-fns';
import { DailyBudgetPlan, Expense } from '../types';

export function toLocalDateKey(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return format(new Date(), 'yyyy-MM-dd');
  }
  return format(date, 'yyyy-MM-dd');
}

export function parseLocalDateKey(dateKey: string): Date {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const [year, month, day] = parts;
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const date = parseLocalDateKey(dateKey);
  return format(addDays(date, days), 'yyyy-MM-dd');
}

export function getDaysBetweenInclusive(startKey: string, endKey: string): number {
  const start = parseLocalDateKey(startKey);
  const end = parseLocalDateKey(endKey);
  return Math.max(1, differenceInCalendarDays(end, start) + 1);
}

export function getEndOfMonthKey(referenceDate: Date = new Date()): string {
  return format(endOfMonth(referenceDate), 'yyyy-MM-dd');
}

export interface DailyBudgetMetrics {
  status: 'upcoming' | 'active' | 'completed';
  todayKey: string;
  totalBudget: number;
  totalDays: number;
  daysElapsed: number;
  daysRemainingIncludingToday: number;
  daysAfterToday: number;
  baselineDaily: number;
  spentBeforeToday: number;
  spentToday: number;
  spentFuture: number;
  totalSpentInPeriod: number;
  totalRemaining: number;
  poolAtStartOfToday: number;
  rawTodaysAllowance: number;
  todaysAllowance: number;
  leftToday: number;
  isOverToday: boolean;
  isDepleted: boolean;
  recalculatedDailyFromTomorrow: number;
  dailyDeltaFromBaseline: number;
  dailyDeltaFromToday: number;
  todayPercentUsed: number;
  periodPercentUsed: number;
}

export function calculateDailyBudgetMetrics(
  plan: DailyBudgetPlan,
  expenses: Expense[],
  referenceDate: Date = new Date()
): DailyBudgetMetrics {
  const todayKey = toLocalDateKey(referenceDate);
  const totalDays = getDaysBetweenInclusive(plan.startDate, plan.endDate);
  const baselineDaily = plan.totalBudget / totalDays;

  let spentBeforeToday = 0;
  let spentToday = 0;
  let spentFuture = 0;

  for (const expense of expenses) {
    const expKey = toLocalDateKey(expense.date);
    if (expKey < plan.startDate || expKey > plan.endDate) {
      continue;
    }
    if (expKey < todayKey) {
      spentBeforeToday += expense.amount;
    } else if (expKey === todayKey) {
      spentToday += expense.amount;
    } else {
      spentFuture += expense.amount;
    }
  }

  const totalSpentInPeriod = spentBeforeToday + spentToday + spentFuture;
  const totalRemaining = plan.totalBudget - totalSpentInPeriod;

  let status: 'upcoming' | 'active' | 'completed' = 'active';
  if (todayKey < plan.startDate) {
    status = 'upcoming';
  } else if (todayKey > plan.endDate) {
    status = 'completed';
  }

  const daysElapsed =
    status === 'upcoming'
      ? 0
      : status === 'completed'
      ? totalDays
      : differenceInCalendarDays(parseLocalDateKey(todayKey), parseLocalDateKey(plan.startDate)) + 1;

  const daysRemainingIncludingToday =
    status === 'upcoming'
      ? totalDays
      : status === 'completed'
      ? 0
      : Math.max(1, differenceInCalendarDays(parseLocalDateKey(plan.endDate), parseLocalDateKey(todayKey)) + 1);

  const daysAfterToday = Math.max(0, daysRemainingIncludingToday - 1);

  const poolAtStartOfToday = plan.totalBudget - spentBeforeToday - spentFuture;
  const rawTodaysAllowance =
    daysRemainingIncludingToday > 0 ? poolAtStartOfToday / daysRemainingIncludingToday : 0;
  const todaysAllowance = Math.max(0, rawTodaysAllowance);

  const leftToday = rawTodaysAllowance - spentToday;
  const isOverToday = status === 'active' && leftToday < -0.005;
  const isDepleted = totalRemaining <= 0.005;

  const recalculatedDailyFromTomorrow =
    daysAfterToday > 0 ? Math.max(0, totalRemaining / daysAfterToday) : Math.max(0, leftToday);

  const dailyDeltaFromBaseline = recalculatedDailyFromTomorrow - baselineDaily;
  const dailyDeltaFromToday = recalculatedDailyFromTomorrow - todaysAllowance;

  const todayPercentUsed =
    todaysAllowance > 0
      ? Math.min(100, Math.max(0, (spentToday / todaysAllowance) * 100))
      : spentToday > 0
      ? 100
      : 0;

  const periodPercentUsed =
    plan.totalBudget > 0
      ? Math.min(100, Math.max(0, (totalSpentInPeriod / plan.totalBudget) * 100))
      : 0;

  return {
    status,
    todayKey,
    totalBudget: plan.totalBudget,
    totalDays,
    daysElapsed,
    daysRemainingIncludingToday,
    daysAfterToday,
    baselineDaily,
    spentBeforeToday,
    spentToday,
    spentFuture,
    totalSpentInPeriod,
    totalRemaining,
    poolAtStartOfToday,
    rawTodaysAllowance,
    todaysAllowance,
    leftToday,
    isOverToday,
    isDepleted,
    recalculatedDailyFromTomorrow,
    dailyDeltaFromBaseline,
    dailyDeltaFromToday,
    todayPercentUsed,
    periodPercentUsed,
  };
}
