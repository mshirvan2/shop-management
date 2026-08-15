import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from "date-fns";

export interface DateRange {
  from: Date;
  to: Date;
}

export function resolveDatePreset(preset: string, from?: string, to?: string): DateRange {
  const now = new Date();
  switch (preset) {
    case "today":
      return { from: startOfDay(now), to: endOfDay(now) };
    case "yesterday": {
      const y = subDays(now, 1);
      return { from: startOfDay(y), to: endOfDay(y) };
    }
    case "last7":
      return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) };
    case "last30":
      return { from: startOfDay(subDays(now, 29)), to: endOfDay(now) };
    case "thisMonth":
      return { from: startOfMonth(now), to: endOfMonth(now) };
    case "lastMonth": {
      const lm = subMonths(now, 1);
      return { from: startOfMonth(lm), to: endOfMonth(lm) };
    }
    case "thisYear":
      return { from: startOfYear(now), to: endOfYear(now) };
    case "custom":
      return {
        from: from ? startOfDay(new Date(from)) : startOfMonth(now),
        to: to ? endOfDay(new Date(to)) : endOfDay(now),
      };
    default:
      return { from: startOfMonth(now), to: endOfMonth(now) };
  }
}

export const boundaries = {
  todayStart: () => startOfDay(new Date()),
  todayEnd: () => endOfDay(new Date()),
  weekStart: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  weekEnd: () => endOfWeek(new Date(), { weekStartsOn: 1 }),
  monthStart: () => startOfMonth(new Date()),
  monthEnd: () => endOfMonth(new Date()),
  yearStart: () => startOfYear(new Date()),
  yearEnd: () => endOfYear(new Date()),

  /** Previous comparable windows — used for dashboard period-over-period deltas. */
  yesterdayStart: () => startOfDay(subDays(new Date(), 1)),
  yesterdayEnd: () => endOfDay(subDays(new Date(), 1)),
  prevWeekStart: () => startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 }),
  prevWeekEnd: () => endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 }),
  prevMonthStart: () => startOfMonth(subMonths(new Date(), 1)),
  prevMonthEnd: () => endOfMonth(subMonths(new Date(), 1)),
  prevYearStart: () => startOfYear(subYears(new Date(), 1)),
  prevYearEnd: () => endOfYear(subYears(new Date(), 1)),
};
