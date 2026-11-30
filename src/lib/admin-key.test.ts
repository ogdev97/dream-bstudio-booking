import { describe, expect, it } from "vitest";
import { generateAdminKey, hashAdminKey, keyMatchesHash } from "./admin-key";

describe("admin key", () => {
  it("generates dbs_ keys with 32 random characters", () => {
    const a = generateAdminKey();
    expect(a).toMatch(/^dbs_[A-Za-z0-9]{32}$/);
    expect(generateAdminKey()).not.toBe(a);
  });

  it("accepts the right key and rejects others", () => {
    const key = generateAdminKey();
    const hash = hashAdminKey(key);
    expect(keyMatchesHash(key, hash)).toBe(true);
    expect(keyMatchesHash(`  ${key}  `, hash)).toBe(true);
    expect(keyMatchesHash(generateAdminKey(), hash)).toBe(false);
    expect(keyMatchesHash(key, hash.toUpperCase())).toBe(true);
  });

  it("rejects everything when no valid hash is configured", () => {
    expect(keyMatchesHash("anything", undefined)).toBe(false);
    expect(keyMatchesHash("anything", "")).toBe(false);
    expect(keyMatchesHash("anything", "not-a-hash")).toBe(false);
  });
});
