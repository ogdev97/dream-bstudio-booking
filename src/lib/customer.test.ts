import { describe, expect, it } from "vitest";
import { bookingInput, normalizeInstagram, normalizeMyPhone } from "./customer";

describe("normalizeMyPhone", () => {
  it.each([
    ["012-345 6789", "+60123456789"],
    ["011-2345 6789", "+601123456789"],
    ["60123456789", "+60123456789"],
    ["+60 12 345 6789", "+60123456789"],
    ["03-2345 6789", "+60323456789"],
  ])("%s -> %s", (input, out) => expect(normalizeMyPhone(input)).toBe(out));

  it.each(["", "12345", "+6512345678", "abc", "0000000000"])("rejects %s", (input) =>
    expect(normalizeMyPhone(input)).toBeNull(),
  );
});

describe("normalizeInstagram", () => {
  it.each([
    ["@Dreamb.Studio", "dreamb.studio"],
    ["norman_97", "norman_97"],
    ["https://www.instagram.com/dreamb.studio/", "dreamb.studio"],
  ])("%s -> %s", (input, out) => expect(normalizeInstagram(input)).toBe(out));

  it.each(["", "@", "has space", ".starts", "ends.", "a..b", "x".repeat(31)])("rejects %s", (input) =>
    expect(normalizeInstagram(input)).toBeNull(),
  );
});

describe("bookingInput", () => {
  it("parses and normalises a form", () => {
    const r = bookingInput.safeParse({
      date: "2026-12-05",
      hour: "14",
      name: "  Aina  ",
      phone: "012-345 6789",
      instagram: "@aina.k",
    });
    expect(r.success && r.data).toEqual({
      date: "2026-12-05",
      hour: 14,
      name: "Aina",
      phone: "+60123456789",
      instagram: "aina.k",
    });
  });

  it("rejects an hour outside opening times", () => {
    const r = bookingInput.safeParse({ date: "2026-12-05", hour: "21", name: "Aina", phone: "0123456789", instagram: "aina" });
    expect(r.success).toBe(false);
  });
});
