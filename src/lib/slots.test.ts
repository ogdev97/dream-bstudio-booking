import { describe, expect, it } from "vitest";
import { slotStart } from "./dates";
import { availableDates, availableSlots, daySlots, studioDateOf } from "./slots";

const now = new Date("2026-11-30T07:00:00Z"); // 15:00 Monday 30 Nov in KL
const empty = { bookedStarts: [], closures: [] };

describe("daySlots", () => {
  it("lists 12 free hours on an open day", () => {
    const slots = daySlots("2026-12-05", empty);
    expect(slots).toHaveLength(12);
    expect(slots.every((s) => s.status === "free")).toBe(true);
    expect(slots[0].label).toBe("09:00");
    expect(slots[11].label).toBe("20:00");
  });

  it("marks booked and closed hours", () => {
    const slots = daySlots("2026-12-05", {
      bookedStarts: [slotStart("2026-12-05", 14)],
      closures: [{ date: "2026-12-05", slotHour: 10 }],
    });
    expect(slots.find((s) => s.hour === 14)?.status).toBe("booked");
    expect(slots.find((s) => s.hour === 10)?.status).toBe("closed");
    expect(slots.filter((s) => s.status === "free")).toHaveLength(10);
  });

  it("closes every hour when the whole day is closed", () => {
    const slots = daySlots("2026-12-05", { bookedStarts: [], closures: [{ date: "2026-12-05", slotHour: null }] });
    expect(slots.every((s) => s.status === "closed")).toBe(true);
  });

  it("ignores closures and bookings on other days", () => {
    const slots = daySlots("2026-12-05", {
      bookedStarts: [slotStart("2026-12-06", 14)],
      closures: [{ date: "2026-12-06", slotHour: null }],
    });
    expect(slots.every((s) => s.status === "free")).toBe(true);
  });
});

describe("availableSlots", () => {
  it("returns nothing for today or past the 30-day window", () => {
    expect(availableSlots("2026-11-30", empty, now)).toEqual([]);
    expect(availableSlots("2026-12-31", empty, now)).toEqual([]);
    expect(availableSlots("2026-12-01", empty, now)).toHaveLength(12);
  });
});

describe("availableDates", () => {
  it("covers tomorrow through day 30, skipping full or closed days", () => {
    const full = Array.from({ length: 12 }, (_, i) => slotStart("2026-12-02", 9 + i));
    const dates = availableDates(
      { bookedStarts: full, closures: [{ date: "2026-12-03", slotHour: null }] },
      now,
    );
    expect(dates.has("2026-11-30")).toBe(false);
    expect(dates.has("2026-12-01")).toBe(true);
    expect(dates.has("2026-12-02")).toBe(false);
    expect(dates.has("2026-12-03")).toBe(false);
    expect(dates.has("2026-12-30")).toBe(true);
    expect(dates.size).toBe(28);
  });
});

describe("studioDateOf", () => {
  it("reads the date in Malaysia time", () => {
    expect(studioDateOf(new Date("2026-12-04T16:30:00Z"))).toBe("2026-12-05");
  });
});

describe("daily booking limit", () => {
  const fiveBooked = { bookedStarts: [9, 10, 11, 12, 13].map((h) => slotStart("2026-12-05", h)), closures: [] };

  it("marks the remaining hours full once a day has 5 bookings", () => {
    const slots = daySlots("2026-12-05", fiveBooked);
    expect(slots.filter((s) => s.status === "booked")).toHaveLength(5);
    expect(slots.filter((s) => s.status === "full")).toHaveLength(7);
    expect(availableSlots("2026-12-05", fiveBooked, now)).toEqual([]);
    expect(availableDates(fiveBooked, now).has("2026-12-05")).toBe(false);
  });

  it("keeps a day with 4 bookings open, and other days unaffected", () => {
    const four = { bookedStarts: fiveBooked.bookedStarts.slice(0, 4), closures: [] };
    expect(availableSlots("2026-12-05", four, now)).toHaveLength(8);
    expect(availableSlots("2026-12-06", fiveBooked, now)).toHaveLength(12);
  });
});
