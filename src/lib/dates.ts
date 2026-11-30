import { TZDate } from "@date-fns/tz";
import { addDays, format, type FormatOptions } from "date-fns";
import { MAX_DAYS_AHEAD, MIN_DAYS_AHEAD, TIMEZONE } from "./config";

/** A calendar date in the studio's timezone, formatted YYYY-MM-DD. */
export type StudioDate = string;

/** Today's date in Malaysia time. */
export function studioToday(now: Date = new Date()): StudioDate {
  return format(new TZDate(now, TIMEZONE), "yyyy-MM-dd");
}

/** First and last dates a customer may book, inclusive. */
export function bookableRange(now: Date = new Date()): {
  first: StudioDate;
  last: StudioDate;
} {
  const today = new TZDate(now, TIMEZONE);
  return {
    first: format(addDays(today, MIN_DAYS_AHEAD), "yyyy-MM-dd"),
    last: format(addDays(today, MAX_DAYS_AHEAD), "yyyy-MM-dd"),
  };
}

/** True when the date falls inside the booking window. */
export function isBookableDate(date: StudioDate, now: Date = new Date()): boolean {
  const { first, last } = bookableRange(now);
  return date >= first && date <= last;
}

/** UTC instant for a given studio date and hour, e.g. ("2026-12-05", 14). */
export function slotStart(date: StudioDate, hour: number): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(new TZDate(y, m - 1, d, hour, 0, 0, TIMEZONE).getTime());
}

/** Format a UTC instant in Malaysia time, e.g. formatStudio(d, "EEEE, d MMMM"). */
export function formatStudio(d: Date, pattern: string, options?: FormatOptions): string {
  return format(new TZDate(d, TIMEZONE), pattern, options);
}

/** Midday of a studio date, handy for formatting the date itself. */
export function studioNoon(date: StudioDate): Date {
  return slotStart(date, 12);
}
