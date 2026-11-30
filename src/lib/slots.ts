import { TZDate } from "@date-fns/tz";
import { addDays, format } from "date-fns";
import { MAX_BOOKINGS_PER_DAY, SLOT_START_HOURS, TIMEZONE } from "./config";
import { bookableRange, isBookableDate, slotStart, type StudioDate } from "./dates";

/** "full": the hour is open, but the day already has MAX_BOOKINGS_PER_DAY bookings. */
export type SlotStatus = "free" | "booked" | "closed" | "full";

export type Slot = {
  hour: number;
  /** e.g. "14:00" */
  label: string;
  startsAt: Date;
  status: SlotStatus;
};

/** What the database knows about a range of days. */
export type DayFacts = {
  /** UTC start times of active (non-cancelled) bookings. */
  bookedStarts: Date[];
  /** Admin closures: slotHour null means the whole day. */
  closures: { date: StudioDate; slotHour: number | null }[];
};

export const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/** The studio date (YYYY-MM-DD) a UTC instant falls on. */
export const studioDateOf = (d: Date): StudioDate =>
  format(new TZDate(d, TIMEZONE), "yyyy-MM-dd");

/** Active bookings on a studio date. */
export function bookingsOn(date: StudioDate, facts: DayFacts): number {
  return facts.bookedStarts.filter((d) => studioDateOf(d) === date).length;
}

/** True once a day has reached the daily booking limit. */
export function isDayFull(date: StudioDate, facts: DayFacts): boolean {
  return bookingsOn(date, facts) >= MAX_BOOKINGS_PER_DAY;
}

/** All 12 slots of a day with their status. */
export function daySlots(date: StudioDate, facts: DayFacts): Slot[] {
  const full = isDayFull(date, facts);
  const closures = facts.closures.filter((c) => c.date === date);
  const wholeDayClosed = closures.some((c) => c.slotHour === null);
  const closedHours = new Set(closures.map((c) => c.slotHour));
  const booked = new Set(facts.bookedStarts.map((d) => d.getTime()));

  return SLOT_START_HOURS.map((hour) => {
    const startsAt = slotStart(date, hour);
    let status: SlotStatus = "free";
    if (wholeDayClosed || closedHours.has(hour)) status = "closed";
    else if (booked.has(startsAt.getTime())) status = "booked";
    else if (full) status = "full";
    return { hour, label: hourLabel(hour), startsAt, status };
  });
}

/** Free slots a customer may book on a date (empty outside the booking window). */
export function availableSlots(date: StudioDate, facts: DayFacts, now: Date = new Date()): Slot[] {
  if (!isBookableDate(date, now)) return [];
  return daySlots(date, facts).filter((s) => s.status === "free");
}

/** Every date in the booking window that still has at least one free slot. */
export function availableDates(facts: DayFacts, now: Date = new Date()): Set<StudioDate> {
  const { first, last } = bookableRange(now);
  const result = new Set<StudioDate>();
  const [y, m, d] = first.split("-").map(Number);
  for (let day = new TZDate(y, m - 1, d, TIMEZONE); ; day = addDays(day, 1)) {
    const date = format(day, "yyyy-MM-dd");
    if (date > last) break;
    if (availableSlots(date, facts, now).length > 0) result.add(date);
  }
  return result;
}
