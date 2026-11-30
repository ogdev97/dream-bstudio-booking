import "server-only";
import { and, count, eq, gte, lt, ne, sql } from "drizzle-orm";
import { addDays } from "date-fns";
import { MAX_BOOKINGS_PER_DAY } from "@/lib/config";
import { bookableRange, slotStart, type StudioDate } from "@/lib/dates";
import type { DayFacts } from "@/lib/slots";
import { getDb } from "./index";
import { bookings, closures, type NewBooking } from "./schema";

/** Bookings and closures between two studio dates, inclusive. */
export async function getFacts(from: StudioDate, to: StudioDate): Promise<DayFacts> {
  const db = getDb();
  const start = slotStart(from, 0);
  const end = addDays(slotStart(to, 0), 1);
  const [booked, closed] = await Promise.all([
    db
      .select({ startsAt: bookings.startsAt })
      .from(bookings)
      .where(and(gte(bookings.startsAt, start), lt(bookings.startsAt, end), ne(bookings.status, "cancelled"))),
    db
      .select({ date: closures.date, slotHour: closures.slotHour })
      .from(closures)
      .where(and(gte(closures.date, from), lt(closures.date, addDaysStr(to, 1)))),
  ]);
  return { bookedStarts: booked.map((b) => b.startsAt), closures: closed };
}

/** Facts for the whole booking window. */
export function getWindowFacts(now: Date = new Date()) {
  const { first, last } = bookableRange(now);
  return getFacts(first, last);
}

export class SlotTakenError extends Error {
  constructor() {
    super("That time was just booked by someone else.");
  }
}

export class DayFullError extends Error {
  constructor() {
    super("That day already has the maximum number of bookings.");
  }
}

/**
 * Insert a booking for a studio date. A per-day advisory lock makes the daily limit
 * safe when several people book the same day at once; the unique index guards the hour.
 */
export async function insertBooking(date: StudioDate, values: NewBooking) {
  try {
    return await getDb().transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"booking-day:" + date}))`);
      const [{ n }] = await tx
        .select({ n: count() })
        .from(bookings)
        .where(
          and(
            gte(bookings.startsAt, slotStart(date, 0)),
            lt(bookings.startsAt, addDays(slotStart(date, 0), 1)),
            ne(bookings.status, "cancelled"),
          ),
        );
      if (n >= MAX_BOOKINGS_PER_DAY) throw new DayFullError();
      const [row] = await tx.insert(bookings).values(values).returning({ id: bookings.id });
      return row;
    });
  } catch (err) {
    if (isUniqueViolation(err)) throw new SlotTakenError();
    throw err;
  }
}

export async function getBooking(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const [row] = await getDb().select().from(bookings).where(eq(bookings.id, id)).limit(1);
  return row;
}

function addDaysStr(date: StudioDate, n: number): StudioDate {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}
