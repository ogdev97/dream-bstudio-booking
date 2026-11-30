import { createHash } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests: book on the public page, then manage it in /admin.
 *
 * They write real bookings, so they only run against a database you name on purpose:
 *   E2E_DATABASE_URL=postgres://... pnpm e2e
 * Never point this at the production database.
 */
const PORT = 3123;
const E2E_ADMIN_KEY = "dbs_e2eLocalTestKeyNotForProduction00";

const databaseUrl = process.env.E2E_DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set E2E_DATABASE_URL to a test database (not production) before running pnpm e2e.");
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `pnpm db:migrate && pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: databaseUrl,
      DATABASE_URL_UNPOOLED: databaseUrl,
      ADMIN_KEY_HASH: createHash("sha256").update(E2E_ADMIN_KEY).digest("hex"),
      SESSION_SECRET: "e2e-session-secret",
    },
  },
});
