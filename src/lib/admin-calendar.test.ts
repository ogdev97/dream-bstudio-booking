import { describe, expect, it } from "vitest";
import { slotStart } from "./dates";
import { isMonth, isStudioDate, monthSummary, shiftDate } from "./admin-calendar";

describe("monthSummary", () => {
  it("counts bookings by Malaysia date and flags closures", () => {
    const days = monthSummary(
      "2026-12",
      [slotStart("2026-12-05", 9), slotStart("2026-12-05", 20), slotStart("2026-12-06", 9)],
      [
        { date: "2026-12-25", slotHour: null },
        { date: "2026-12-05", slotHour: 12 },
        { date: "2026-12-05", slotHour: 13 },
      ],
    );
    expect(days).toHaveLength(31);
    expect(days[4]).toEqual({ date: "2026-12-05", bookings: 2, closedAllDay: false, closedHours: 2 });
    expect(days[5].bookings).toBe(1);
    expect(days[24].closedAllDay).toBe(true);
  });
});

describe("helpers", () => {
  it("shifts dates across months", () => {
    expect(shiftDate("2026-11-30", 1)).toBe("2026-12-01");
    expect(shiftDate("2026-12-01", -1)).toBe("2026-11-30");
  });
  it("validates params", () => {
    expect(isStudioDate("2026-12-05")).toBe(true);
    expect(isStudioDate("2026-13-05")).toBe(false);
    expect(isStudioDate(undefined)).toBe(false);
    expect(isMonth("2026-12")).toBe(true);
    expect(isMonth("2026-13")).toBe(false);
  });
});
