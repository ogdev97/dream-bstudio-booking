import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { db?: Db };

/**
 * Lazily connect so builds and pages that never touch the database
 * work without DATABASE_URL. Use Neon's *pooled* connection string in production.
 */
export function getDb(): Db {
  if (globalForDb.db) return globalForDb.db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  const client = postgres(url, { prepare: false, max: 1 });
  globalForDb.db = drizzle(client, { schema });
  return globalForDb.db;
}
