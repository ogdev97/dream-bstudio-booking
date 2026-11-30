import { describe, expect, it } from "vitest";
import { SLOT_START_HOURS } from "./config";
import { bookableRange, isBookableDate, slotStart, studioToday } from "./dates";

// 2026-11-30 23:30 in Kuala Lumpur is 15:30 UTC the same day.
const lateEvening = new Date("2026-11-30T15:30:00Z");
// 2026-11-30 00:30 in Kuala Lumpur is still 2026-11-29 in UTC.
const justAfterMidnight = new Date("2026-11-29T16:30:00Z");

describe("config", () => {
  it("has 12 one-hour slots from 09:00 to 20:00", () => {
    expect(SLOT_START_HOURS).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  });
});

describe("studioToday", () => {
  it("uses Malaysia time, not UTC", () => {
    expect(studioToday(justAfterMidnight)).toBe("2026-11-30");
    expect(studioToday(lateEvening)).toBe("2026-11-30");
  });
});

describe("bookableRange", () => {
  it("starts tomorrow and ends 30 days out", () => {
    expect(bookableRange(lateEvening)).toEqual({ first: "2026-12-01", last: "2026-12-30" });
  });

  it("rejects same-day and too-far bookings", () => {
    expect(isBookableDate("2026-11-30", lateEvening)).toBe(false);
    expect(isBookableDate("2026-12-01", lateEvening)).toBe(true);
    expect(isBookableDate("2026-12-30", lateEvening)).toBe(true);
    expect(isBookableDate("2026-12-31", lateEvening)).toBe(false);
  });
});

describe("slotStart", () => {
  it("converts a Malaysia-time slot to UTC (UTC+8)", () => {
    expect(slotStart("2026-12-05", 9).toISOString()).toBe("2026-12-05T01:00:00.000Z");
    expect(slotStart("2026-12-05", 20).toISOString()).toBe("2026-12-05T12:00:00.000Z");
  });
});
