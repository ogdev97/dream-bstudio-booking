/**
 * Fixed business rules for Dream.B Studio Booking.
 * Confirmed with the studio on 2026-11-30.
 */
export const STUDIO_NAME = "Dream.B Studio";
export const APP_NAME = "Dream.B Studio Booking";

/** All slot times are shown and reasoned about in Malaysia time. */
export const TIMEZONE = "Asia/Kuala_Lumpur";

/** Open 12:00 to 21:00, 7 days a week (changed from 09:00 on 2026-11-30). */
export const OPEN_HOUR = 12;
export const CLOSE_HOUR = 21;

/** Fixed one-hour slots, one customer per slot. */
export const SLOT_MINUTES = 60;

/** At most this many bookings a day; once reached, the day stops taking bookings. */
export const MAX_BOOKINGS_PER_DAY = 5;

/** Earliest bookable day is tomorrow; latest is 30 days ahead. */
export const MIN_DAYS_AHEAD = 1;
export const MAX_DAYS_AHEAD = 30;

/** Start hours of every slot in a day: 9, 10, ... 20. */
export const SLOT_START_HOURS: readonly number[] = Array.from(
  { length: (CLOSE_HOUR * 60 - OPEN_HOUR * 60) / SLOT_MINUTES },
  (_, i) => OPEN_HOUR + (i * SLOT_MINUTES) / 60,
);
