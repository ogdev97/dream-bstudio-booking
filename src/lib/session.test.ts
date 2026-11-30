import { afterEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { isValidSession, signSession } from "./session";

afterEach(() => vi.unstubAllEnvs());

describe("session tokens", () => {
  it("round-trips a signed session", async () => {
    vi.stubEnv("ADMIN_KEY_HASH", "a".repeat(64));
    expect(await isValidSession(await signSession())).toBe(true);
  });

  it("rejects tokens after the admin key changes", async () => {
    vi.stubEnv("ADMIN_KEY_HASH", "a".repeat(64));
    const token = await signSession();
    vi.stubEnv("ADMIN_KEY_HASH", "b".repeat(64));
    expect(await isValidSession(token)).toBe(false);
  });

  it("rejects missing, garbage, expired and forged tokens", async () => {
    vi.stubEnv("ADMIN_KEY_HASH", "a".repeat(64));
    expect(await isValidSession(undefined)).toBe(false);
    expect(await isValidSession("nope")).toBe(false);
    const key = new TextEncoder().encode(`session:${"a".repeat(64)}`);
    const expired = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(key);
    expect(await isValidSession(expired)).toBe(false);
    const forged = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("wrong"));
    expect(await isValidSession(forged)).toBe(false);
  });

  it("rejects everything when nothing is configured", async () => {
    vi.stubEnv("ADMIN_KEY_HASH", "");
    vi.stubEnv("SESSION_SECRET", "");
    expect(await isValidSession("x.y.z")).toBe(false);
  });
});
