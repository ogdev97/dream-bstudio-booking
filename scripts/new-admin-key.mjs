// Usage: pnpm admin:new-key
// Prints a new admin user key (keep it private) and the hash to store as ADMIN_KEY_HASH.
import { createHash, randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const key = "dbs_" + [...randomBytes(32)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
const hash = createHash("sha256").update(key).digest("hex");

console.log(`
Your admin user key (sign in with this; it is shown only once):

  ${key}

Set this in Vercel → Project → Settings → Environment Variables (and .env.local):

  ADMIN_KEY_HASH=${hash}

Then redeploy. Replacing ADMIN_KEY_HASH signs out every session.
`);
