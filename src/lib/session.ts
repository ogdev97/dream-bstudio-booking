import { jwtVerify, SignJWT } from "jose";

/** Shared by proxy.ts and server code; no server-only import so the proxy can use it. */
export const SESSION_COOKIE = "dbs_admin";
export const SESSION_HOURS = 12;

/**
 * Signing secret: SESSION_SECRET if set, otherwise derived from ADMIN_KEY_HASH,
 * so replacing the admin key also signs everyone out.
 */
function secret(): Uint8Array | null {
  const raw = process.env.SESSION_SECRET || (process.env.ADMIN_KEY_HASH ? `session:${process.env.ADMIN_KEY_HASH}` : "");
  return raw ? new TextEncoder().encode(raw) : null;
}

export async function signSession(): Promise<string> {
  const key = secret();
  if (!key) throw new Error("ADMIN_KEY_HASH is not set.");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(key);
}

export async function isValidSession(token: string | undefined): Promise<boolean> {
  const key = secret();
  if (!token || !key) return false;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}
