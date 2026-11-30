import { sql } from "drizzle-orm";
import {
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const bookingStatus = pgEnum("booking_status", [
  "confirmed",
  "cancelled",
  "arrived",
  "no_show",
]);

/** One row per customer visit. Times are stored in UTC. */
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    name: text("name").notNull(),
    /** Normalised to +60… format. */
    phone: text("phone").notNull(),
    /** Stored without the leading @. */
    instagram: text("instagram").notNull(),
    status: bookingStatus("status").notNull().default("confirmed"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // One customer per slot: the database refuses a second active booking for the same hour.
    uniqueIndex("bookings_one_per_slot")
      .on(t.startsAt)
      .where(sql`${t.status} <> 'cancelled'`),
    index("bookings_starts_at_idx").on(t.startsAt),
  ],
);

/** Days or single hours the admin has closed. slotHour null = whole day. */
export const closures = pgTable(
  "closures",
  {
    id: serial("id").primaryKey(),
    date: date("date", { mode: "string" }).notNull(),
    slotHour: smallint("slot_hour"),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("closures_day_unique")
      .on(t.date)
      .where(sql`${t.slotHour} is null`),
    uniqueIndex("closures_slot_unique")
      .on(t.date, t.slotHour)
      .where(sql`${t.slotHour} is not null`),
  ],
);

/** Failed admin sign-in attempts, for simple rate limiting. */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: serial("id").primaryKey(),
    ip: text("ip").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
    failures: integer("failures").notNull().default(1),
  },
  (t) => [index("login_attempts_ip_idx").on(t.ip, t.attemptedAt)],
);

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type Closure = typeof closures.$inferSelect;
