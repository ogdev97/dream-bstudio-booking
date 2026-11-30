import "server-only";
import { and, asc, count, eq, gte, isNull, lt, ne } from "drizzle-orm";
import { slotStart, type StudioDate } from "@/lib/dates";
import { shiftDate } from "@/lib/admin-calendar";
import { getDb } from "./index";
import { bookings, closures, loginAttempts } from "./schema";

export type BookingStatus = (typeof bookings.$inferSelect)["status"];

/** All bookings on a studio date, including cancelled ones, earliest first. */
export function getDayBookings(date: StudioDate) {
  return getDb()
    .select()
    .from(bookings)
    .where(and(gte(bookings.startsAt, slotStart(date, 0)), lt(bookings.startsAt, slotStart(shiftDate(date, 1), 0))))
    .orderBy(asc(bookings.startsAt), asc(bookings.createdAt));
}

export async function getRangeActivity(from: StudioDate, to: StudioDate) {
  const db = getDb();
  const [active, closed] = await Promise.all([
    db
      .select({ startsAt: bookings.startsAt })
      .from(bookings)
      .where(
        and(
          gte(bookings.startsAt, slotStart(from, 0)),
          lt(bookings.startsAt, slotStart(shiftDate(to, 1), 0)),
          ne(bookings.status, "cancelled"),
        ),
      ),
    db
      .select({ date: closures.date, slotHour: closures.slotHour })
      .from(closures)
      .where(and(gte(closures.date, from), lt(closures.date, shiftDate(to, 1)))),
  ]);
  return { activeStarts: active.map((r) => r.startsAt), closures: closed };
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  await getDb().update(bookings).set({ status }).where(eq(bookings.id, id));
}

export async function setDayClosed(date: StudioDate, closed: boolean) {
  const db = getDb();
  if (closed) {
    await db.insert(closures).values({ date, slotHour: null }).onConflictDoNothing();
  } else {
    await db.delete(closures).where(and(eq(closures.date, date), isNull(closures.slotHour)));
  }
}

export async function setHourClosed(date: StudioDate, hour: number, closed: boolean) {
  const db = getDb();
  if (closed) {
    await db.insert(closures).values({ date, slotHour: hour }).onConflictDoNothing();
  } else {
    await db.delete(closures).where(and(eq(closures.date, date), eq(closures.slotHour, hour)));
  }
}

/* ---- sign-in rate limit: 5 wrong keys per IP per 10 minutes ---- */

const WINDOW_MS = 10 * 60 * 1000;
export const MAX_FAILURES = 5;

export async function recentFailures(ip: string): Promise<number> {
  const [row] = await getDb()
    .select({ n: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.ip, ip), gte(loginAttempts.attemptedAt, new Date(Date.now() - WINDOW_MS))));
  return row?.n ?? 0;
}

export async function recordFailure(ip: string) {
  const db = getDb();
  await db.insert(loginAttempts).values({ ip });
  // Housekeeping: drop attempts older than a day.
  await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}

export async function clearFailures(ip: string) {
  await getDb().delete(loginAttempts).where(eq(loginAttempts.ip, ip));
}
