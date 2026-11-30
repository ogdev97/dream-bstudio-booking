import { addDays, format, getDaysInMonth } from "date-fns";
import type { StudioDate } from "./dates";
import { studioDateOf } from "./slots";

export type DaySummary = { date: StudioDate; bookings: number; closedAllDay: boolean; closedHours: number };

/** Per-day booking counts and closures for every day of a "YYYY-MM" month. */
export function monthSummary(
  month: string,
  activeBookingStarts: Date[],
  closures: { date: StudioDate; slotHour: number | null }[],
): DaySummary[] {
  const counts = new Map<StudioDate, number>();
  for (const d of activeBookingStarts) {
    const key = studioDateOf(d);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const first = new Date(`${month}-01T00:00:00Z`);
  return Array.from({ length: getDaysInMonth(first) }, (_, i) => {
    const date = format(addDays(first, i), "yyyy-MM-dd");
    const mine = closures.filter((c) => c.date === date);
    return {
      date,
      bookings: counts.get(date) ?? 0,
      closedAllDay: mine.some((c) => c.slotHour === null),
      closedHours: mine.filter((c) => c.slotHour !== null).length,
    };
  });
}

/** Shift a "YYYY-MM-DD" date by n days. */
export function shiftDate(date: StudioDate, n: number): StudioDate {
  return format(addDays(new Date(`${date}T00:00:00Z`), n), "yyyy-MM-dd");
}

export const isStudioDate = (v: unknown): v is StudioDate =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export const isMonth = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
