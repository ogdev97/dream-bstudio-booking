import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/** A new admin user key, e.g. "dbs_Xy3…" (32 random base62 characters). */
export function generateAdminKey(): string {
  const bytes = randomBytes(32);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `dbs_${out}`;
}

export function hashAdminKey(key: string): string {
  return createHash("sha256").update(key.trim()).digest("hex");
}

/** Constant-time check of a submitted key against the stored SHA-256 hex hash. */
export function keyMatchesHash(key: string, expectedHash: string | undefined): boolean {
  if (!expectedHash || !/^[0-9a-f]{64}$/i.test(expectedHash.trim())) return false;
  const a = Buffer.from(hashAdminKey(key), "hex");
  const b = Buffer.from(expectedHash.trim().toLowerCase(), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
