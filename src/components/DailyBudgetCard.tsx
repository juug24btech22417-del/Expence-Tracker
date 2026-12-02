import React, { useState, useMemo, useEffect } from 'react';
import {
  CalendarRange,
  Edit2,
  Plus,
  RotateCcw,
  X,
  ArrowDownRight,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { DailyBudgetPlan, Expense } from '../types';
import { GlassCard } from './GlassCard';
import { useCurrency } from '../contexts/CurrencyContext';
import { cn, triggerHaptic } from '../utils';
import {
  addDaysToDateKey,
  calculateDailyBudgetMetrics,
  getDaysBetweenInclusive,
  getEndOfMonthKey,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dailyBudgetUtils';

interface DailyBudgetCardProps {
  plan: DailyBudgetPlan | null;
  expenses: Expense[];
  sessionName: string;
  sessionId: string;
  onSavePlan: (plan: DailyBudgetPlan) => void;
  onDeletePlan: (sessionId: string) => void;
  variant?: 'overview' | 'budgets';
}

export const DailyBudgetCard: React.FC<DailyBudgetCardProps> = ({
  plan,
  expenses,
  sessionName,
  sessionId,
  onSavePlan,
  onDeletePlan,
  variant = 'overview',
}) => {
  const { currencySymbol } = useCurrency();
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');

  // Setup modal state
  const todayKey = toLocalDateKey(new Date());
  const [amountInput, setAmountInput] = useState('');
  const [startDateInput, setStartDateInput] = useState(todayKey);
  const [endDateInput, setEndDateInput] = useState(addDaysToDateKey(todayKey, 29));
  const [daysInput, setDaysInput] = useState('30');

  useEffect(() => {
    if (isSetupOpen) {
      const currentToday = toLocalDateKey(new Date());
      if (plan) {
        setAmountInput(plan.totalBudget.toString());
        setStartDateInput(plan.startDate);
        setEndDateInput(plan.endDate);
        setDaysInput(getDaysBetweenInclusive(plan.startDate, plan.endDate).toString());
      } else {
        const defaultEnd = getEndOfMonthKey(new Date());
        const defaultDays = getDaysBetweenInclusive(currentToday, defaultEnd);
        setAmountInput('');
        setStartDateInput(currentToday);
        setEndDateInput(defaultEnd);
        setDaysInput(defaultDays.toString());
      }
    }
  }, [isSetupOpen, plan]);

  const metrics = useMemo(() => {
    if (!plan) return null;
    return calculateDailyBudgetMetrics(plan, expenses);
  }, [plan, expenses]);

  // Live preview inside setup modal
  const previewMetrics = useMemo(() => {
    const parsedAmount = Number(amountInput);
    if (!parsedAmount || parsedAmount <= 0 || !startDateInput || !endDateInput || endDateInput < startDateInput) {
      return null;
    }
    const draftPlan: DailyBudgetPlan = {
      id: plan?.id || 'draft',
      sessionId,
      totalBudget: parsedAmount,
      startDate: startDateInput,
      endDate: endDateInput,
      createdAt: plan?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return calculateDailyBudgetMetrics(draftPlan, expenses);
  }, [amountInput, startDateInput, endDateInput, expenses, plan, sessionId]);

  const handleStartDateChange = (newStart: string) => {
    setStartDateInput(newStart);
    const numDays = Math.max(1, Number(daysInput) || 1);
    setEndDateInput(addDaysToDateKey(newStart, numDays - 1));
  };

  const handleEndDateChange = (newEnd: string) => {
    if (!newEnd) return;
    if (newEnd < startDateInput) {
      setEndDateInput(startDateInput);
      setDaysInput('1');
      return;
    }
    setEndDateInput(newEnd);
    setDaysInput(getDaysBetweenInclusive(startDateInput, newEnd).toString());
  };

  const handleDaysChange = (rawDays: string) => {
    setDaysInput(rawDays);
    const parsed = parseInt(rawDays, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 3650) {
      setEndDateInput(addDaysToDateKey(startDateInput, parsed - 1));
    }
  };

  const handleQuickDays = (days: number) => {
    triggerHaptic();
    setDaysInput(days.toString());
    setEndDateInput(addDaysToDateKey(startDateInput, days - 1));
  };

  const handleQuickEndOfMonth = () => {
    triggerHaptic();
    const baseDate = parseLocalDateKey(startDateInput);
    const eom = getEndOfMonthKey(baseDate);
    setEndDateInput(eom);
    setDaysInput(getDaysBetweenInclusive(startDateInput, eom).toString());
  };

  const handleSaveSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amountInput);
    if (!parsedAmount || parsedAmount <= 0) return;
    if (!startDateInput || !endDateInput || endDateInput < startDateInput) return;

    triggerHaptic();
    const nowIso = new Date().toISOString();
    onSavePlan({
      id: plan?.id || Math.random().toString(36).slice(2, 11),
      sessionId,
      totalBudget: parsedAmount,
      startDate: startDateInput,
      endDate: endDateInput,
      createdAt: plan?.createdAt || nowIso,
      updatedAt: nowIso,
    });
    setIsSetupOpen(false);
  };

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    const extra = Number(topUpAmount);
    if (!extra || Number.isNaN(extra) || extra <= 0) return;
    triggerHaptic();
    onSavePlan({
      ...plan,
      totalBudget: plan.totalBudget + extra,
      updatedAt: new Date().toISOString(),
    });
    setTopUpAmount('');
    setIsTopUpOpen(false);
  };

  const formatMoney = (val: number, decimals = 2) => {
    return val.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const renderRing = (percentUsed: number, isOver: boolean, isCompleted: boolean) => {
    const size = 72;
    const strokeWidth = 5;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.min(100, Math.max(0, percentUsed));
    const offset = circumference - (clamped / 100) * circumference;

    return (
      <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={isOver ? '#fb7185' : isCompleted ? '#34d399' : '#e2e8f0'}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium tabular-nums text-white">
            {Math.round(clamped)}%
          </span>
          <span className="text-[9px] text-white/40">used</span>
        </div>
      </div>
    );
  };

  return (
    <>
      <GlassCard className="p-5" hover>
        {!plan || !metrics ? (
          /* Empty State */
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
                <CalendarRange size={18} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-white">Daily Spending Allowance</h3>
                <p className="mt-1 text-xs text-white/50 leading-relaxed max-w-md">
                  Enter an amount and pick how many days it needs to last. Your daily limit automatically recalculates whenever you spend more or less.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                triggerHaptic();
                setIsSetupOpen(true);
              }}
              className="min-h-[42px] shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-medium text-black transition-opacity hover:opacity-90 active:scale-[0.98] whitespace-nowrap"
            >
              Set Daily Budget
            </button>
          </div>
        ) : (
          /* Active / Upcoming / Completed State */
          <div>
            {/* Header Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                  <CalendarRange size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-white/75 truncate">
                      Daily Allowance
                    </h3>
                  </div>
                  <p className="text-[11px] text-white/45 tabular-nums truncate">
                    {metrics.status === 'completed'
                      ? `Ended ${format(parseLocalDateKey(plan.endDate), 'MMM d, yyyy')} · ${sessionName}`
                      : metrics.status === 'upcoming'
                      ? `Starts ${format(parseLocalDateKey(plan.startDate), 'MMM d')} · ${metrics.totalDays} days · ${sessionName}`
                      : `${metrics.daysRemainingIncludingToday} ${metrics.daysRemainingIncludingToday === 1 ? 'day' : 'days'} left · Ends ${format(parseLocalDateKey(plan.endDate), 'MMM d')} · ${sessionName}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {metrics.status !== 'completed' && (
                  <button
                    onClick={() => {
                      triggerHaptic();
                      setIsTopUpOpen(true);
                    }}
                    className="flex min-h-[36px] items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
                    title="Add funds to current pool"
                  >
                    <Plus size={13} />
                    <span>Top Up</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    triggerHaptic();
                    setIsSetupOpen(true);
                  }}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
                  title="Edit daily budget"
                >
                  <Edit2 size={13} />
                  {variant === 'budgets' && <span className="ml-1.5">Edit</span>}
                </button>
              </div>
            </div>

            {/* Body */}
            {metrics.status === 'completed' ? (
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-white/70">
                    {metrics.totalRemaining >= 0 ? (
                      <>
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        <span>Budget cycle completed under limit</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={14} className="text-rose-400" />
                        <span>Budget cycle ended over limit</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-2xl font-light tabular-nums text-white">
                    {metrics.totalRemaining >= 0
                      ? `${currencySymbol}${formatMoney(metrics.totalRemaining)} saved`
                      : `${currencySymbol}${formatMoney(Math.abs(metrics.totalRemaining))} over`}
                  </p>
                  <p className="mt-0.5 text-xs text-white/45 tabular-nums">
                    Spent {currencySymbol}{formatMoney(metrics.totalSpentInPeriod)} of {currencySymbol}{formatMoney(metrics.totalBudget)} across {metrics.totalDays} days
                  </p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic();
                    setIsSetupOpen(true);
                  }}
                  className="min-h-[42px] shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-medium text-black transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  Start New Cycle
                </button>
              </div>
            ) : metrics.status === 'upcoming' ? (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-[11px] uppercase tracking-wider text-white/40">Planned Daily Limit</p>
                <p className="mt-1 text-3xl font-extralight tabular-nums text-white">
                  <span className="text-white/40">{currencySymbol}</span>
                  {formatMoney(metrics.baselineDaily)}
                  <span className="text-sm font-normal text-white/45"> / day</span>
                </p>
                <p className="mt-1.5 text-xs text-white/50 tabular-nums">
                  {currencySymbol}{formatMoney(metrics.totalBudget)} across {metrics.totalDays} days starting {format(parseLocalDateKey(plan.startDate), 'MMM d, yyyy')}
                </p>
              </div>
            ) : (
              /* Active Cycle */
              <div className="mt-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    {metrics.isDepleted ? (
                      <>
                        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-rose-300">
                          <AlertTriangle size={12} />
                          <span>Total Pool Depleted</span>
                        </div>
                        <p className="mt-1 text-3xl sm:text-4xl font-extralight tracking-tight tabular-nums text-rose-300">
                          -{currencySymbol}{formatMoney(Math.abs(metrics.totalRemaining))}
                        </p>
                        <p className="mt-1 text-xs text-white/50 tabular-nums">
                          {currencySymbol}{formatMoney(metrics.spentToday)} spent today · Top up or extend target date
                        </p>
                      </>
                    ) : metrics.isOverToday ? (
                      <>
                        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-rose-300">
                          <AlertTriangle size={12} />
                          <span>Over Today&apos;s Limit</span>
                        </div>
                        <p className="mt-1 text-3xl sm:text-4xl font-extralight tracking-tight tabular-nums text-rose-300">
                          -{currencySymbol}{formatMoney(Math.abs(metrics.leftToday))}
                        </p>
                        <p className="mt-1 text-xs text-white/50 tabular-nums">
                          Spent {currencySymbol}{formatMoney(metrics.spentToday)} of {currencySymbol}{formatMoney(metrics.todaysAllowance)} today
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-white/45">
                          Left to Spend Today
                        </p>
                        <p className="mt-1 text-3xl sm:text-4xl font-extralight tracking-tight tabular-nums text-white">
                          <span className="text-white/40">{currencySymbol}</span>
                          {formatMoney(metrics.leftToday)}
                        </p>
                        <p className="mt-1 text-xs text-white/50 tabular-nums">
                          of {currencySymbol}{formatMoney(metrics.todaysAllowance)} daily limit · {currencySymbol}{formatMoney(metrics.spentToday)} spent today
                        </p>
                      </>
                    )}
                  </div>

                  {renderRing(
                    metrics.isDepleted ? 100 : metrics.todayPercentUsed,
                    metrics.isOverToday || metrics.isDepleted,
                    false
                  )}
                </div>

                {/* Progress Bar for Today */}
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.isDepleted ? 100 : metrics.todayPercentUsed}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={cn(
                      'h-full rounded-full',
                      metrics.isOverToday || metrics.isDepleted ? 'bg-rose-400' : 'bg-white/85'
                    )}
                  />
                </div>

                {/* Auto-Recalculation Callout when overspending or saving today */}
                {metrics.daysAfterToday > 0 && !metrics.isDepleted && (metrics.isOverToday || metrics.spentToday > 0) && (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                    <span className="text-white/60">
                      {metrics.isOverToday
                        ? `Auto-recalculated for next ${metrics.daysAfterToday} ${metrics.daysAfterToday === 1 ? 'day' : 'days'}`
                        : `Tomorrow onward pace (${metrics.daysAfterToday}d left)`}
                    </span>
                    <div className="flex items-center gap-1.5 font-medium tabular-nums shrink-0">
                      <span className={metrics.isOverToday ? 'text-amber-300' : 'text-emerald-300'}>
                        {currencySymbol}{formatMoney(metrics.recalculatedDailyFromTomorrow)}/day
                      </span>
                      {Math.abs(metrics.dailyDeltaFromToday) >= 0.01 && (
                        <span
                          className={cn(
                            'inline-flex items-center text-[11px]',
                            metrics.dailyDeltaFromToday < 0 ? 'text-rose-300' : 'text-emerald-300'
                          )}
                        >
                          {metrics.dailyDeltaFromToday < 0 ? (
                            <ArrowDownRight size={12} />
                          ) : (
                            <ArrowUpRight size={12} />
                          )}
                          {currencySymbol}{formatMoney(Math.abs(metrics.dailyDeltaFromToday))}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Summary Metrics Strip */}
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Pool Left</p>
                    <p className="mt-0.5 text-sm font-light tabular-nums text-white">
                      {currencySymbol}{formatMoney(Math.max(0, metrics.totalRemaining), 0)}
                      <span className="text-xs text-white/40"> / {currencySymbol}{formatMoney(metrics.totalBudget, 0)}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">
                      {metrics.daysAfterToday > 0 ? 'Next Days' : 'Final Day'}
                    </p>
                    <p className="mt-0.5 text-sm font-light tabular-nums text-white">
                      {metrics.daysAfterToday > 0
                        ? `${currencySymbol}${formatMoney(metrics.recalculatedDailyFromTomorrow)}/d`
                        : `${currencySymbol}${formatMoney(Math.max(0, metrics.leftToday))}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Original Pace</p>
                    <p className="mt-0.5 text-sm font-light tabular-nums text-white/75">
                      {currencySymbol}{formatMoney(metrics.baselineDaily)}/d
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Setup / Edit Daily Budget Modal */}
      <AnimatePresence>
        {isSetupOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSetupOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <GlassCard className="bg-black/80 border-white/10 backdrop-blur-3xl">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-medium text-white">
                      {plan ? 'Edit Daily Allowance' : 'Set Daily Allowance'}
                    </h2>
                    <p className="text-xs text-white/45 mt-0.5">
                      Space: {sessionName}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsSetupOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSaveSetup} className="space-y-4">
                  {/* Total Pool Amount */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45">
                      Total Amount ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="10000"
                      autoFocus
                      className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-2xl font-light tabular-nums text-white outline-none focus:border-white/30"
                    />
                  </div>

                  {/* Quick Duration Selectors */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45">
                      Duration Presets
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: '7 Days', days: 7 },
                        { label: '14 Days', days: 14 },
                        { label: '30 Days', days: 30 },
                      ].map((preset) => (
                        <button
                          key={preset.days}
                          type="button"
                          onClick={() => handleQuickDays(preset.days)}
                          className={cn(
                            'min-h-[38px] rounded-xl border px-2 text-xs font-medium transition-colors whitespace-nowrap',
                            Number(daysInput) === preset.days
                              ? 'border-white/40 bg-white text-black'
                              : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                          )}
                        >
                          {preset.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleQuickEndOfMonth}
                        className="min-h-[38px] rounded-xl border border-white/10 bg-white/5 px-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
                      >
                        Month End
                      </button>
                    </div>
                  </div>

                  {/* Synchronized Days & End Date */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45">
                        Number of Days
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="3650"
                        required
                        value={daysInput}
                        onChange={(e) => handleDaysChange(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm tabular-nums text-white outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45">
                        Last Day (Inclusive)
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          required
                          min={startDateInput}
                          value={endDateInput}
                          onChange={(e) => handleEndDateChange(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm tabular-nums text-white outline-none focus:border-white/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-white/45">
                      <Calendar size={12} />
                      <span>Start Date</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={startDateInput}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm tabular-nums text-white outline-none focus:border-white/30"
                    />
                  </div>

                  {/* Live Preview */}
                  {previewMetrics && (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-white/55">Baseline Daily Allowance</span>
                        <span className="font-medium tabular-nums text-white">
                          {currencySymbol}{formatMoney(previewMetrics.baselineDaily)} / day
                        </span>
                      </div>
                      {previewMetrics.totalSpentInPeriod > 0 && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-white/55">Already spent in range</span>
                            <span className="tabular-nums text-white/80">
                              -{currencySymbol}{formatMoney(previewMetrics.totalSpentInPeriod)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between border-t border-white/10 pt-1.5">
                            <span className="text-white/70">Remaining Today</span>
                            <span
                              className={cn(
                                'font-medium tabular-nums',
                                previewMetrics.leftToday < 0 ? 'text-rose-300' : 'text-emerald-300'
                              )}
                            >
                              {currencySymbol}{formatMoney(previewMetrics.leftToday)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-2">
                    {plan && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic();
                          onDeletePlan(sessionId);
                          setIsSetupOpen(false);
                        }}
                        className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/10"
                      >
                        <RotateCcw size={14} />
                        <span>Reset</span>
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 min-h-[44px] rounded-xl bg-white py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 active:scale-[0.98]"
                    >
                      {plan ? 'Update Daily Budget' : 'Start Daily Budget'}
                    </button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Top-Up Modal */}
      <AnimatePresence>
        {isTopUpOpen && plan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTopUpOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="relative w-full max-w-sm"
            >
              <GlassCard className="bg-black/80 border-white/10 backdrop-blur-3xl">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-medium text-white">Add Funds to Pool</h2>
                  <button
                    onClick={() => setIsTopUpOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleTopUpSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45">
                      Extra Amount ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      autoFocus
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      placeholder="1000"
                      className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-2xl font-light tabular-nums text-white outline-none focus:border-white/30"
                    />
                    <p className="mt-2 text-xs text-white/45 tabular-nums">
                      Current pool: {currencySymbol}{formatMoney(plan.totalBudget)}
                      {Number(topUpAmount) > 0 &&
                        ` → New pool: ${currencySymbol}${formatMoney(plan.totalBudget + Number(topUpAmount))}`}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-xl bg-white py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
                  >
                    Add Funds
                  </button>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
