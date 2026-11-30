# Dream.B Studio Booking

A simple booking app for Dream.B Studio. Customers book a one-hour visit; the studio sees every booking at `/admin`.

- Open 12:00 to 21:00 daily (9 one-hour slots, last one 20:00), Malaysia time (Asia/Kuala_Lumpur)
- Fixed one-hour slots, one customer per slot
- Bookable from tomorrow up to 30 days ahead
- Customers give name, phone and Instagram username
- At most 5 bookings a day (`MAX_BOOKINGS_PER_DAY`); a full day stops taking bookings until one is cancelled
- English and Simplified Chinese, switched from the header (saved in a `lang` cookie; first visit follows the browser language). Text lives in `src/lib/i18n.ts`

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM on Neon Postgres, Vitest. Deployed on Vercel.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in DATABASE_URL from Neon
pnpm db:migrate              # create the tables
pnpm dev                     # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the app locally |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm e2e` | End-to-end tests (Playwright): book a visit, then manage it in admin. Needs `E2E_DATABASE_URL` |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript checks |
| `pnpm db:generate` | Create a migration after editing `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to `DATABASE_URL` (Vercel runs this automatically on every deploy via `vercel-build`) |
| `pnpm db:studio` | Browse the database |

## Project layout

- `src/lib/config.ts`: business rules (hours, slot length, booking window)
- `src/lib/dates.ts`: Malaysia-time date helpers
- `src/lib/slots.ts`: which hours are free, booked or closed
- `src/lib/customer.ts`: phone and Instagram validation
- `src/app/actions.ts`: `createBooking` server action
- `src/db/schema.ts`: `bookings`, `closures`, `login_attempts` tables
- `drizzle/`: SQL migrations

## Admin portal

Staff sign in at `/admin` with a user key.

1. Run `pnpm admin:new-key`. It prints a key (keep it private) and an `ADMIN_KEY_HASH` value.
2. Add `ADMIN_KEY_HASH` in Vercel → Settings → Environment Variables, then redeploy.
3. Sign in at `/admin/login` with the key. Sessions last 12 hours. Five wrong keys from one IP lock sign-in for 10 minutes.

To replace a lost key, run the script again and update `ADMIN_KEY_HASH`; this also signs out every session.

- **Day view** (`/admin`): the day's 12 hours with each booking's name, phone (call or WhatsApp) and Instagram; mark Arrived, No-show or Cancel. Refreshes every minute.
- **Calendar** (`/admin/calendar`): booking counts per day, with full days marked; click a day to close or reopen it or single hours (closing a day with bookings asks first), double-click to open its day view. Closed times disappear from the booking page at once.

## Local database

Any Postgres works locally (the app uses the `postgres` driver). In production use Neon's **pooled** connection string as `DATABASE_URL`.

## End-to-end tests

`pnpm e2e` builds the app, starts it against a **test** database, books a visit on the public page, then signs in to `/admin` and marks it arrived, cancels, restores and cancels it again. It runs on a desktop and a phone screen.

```bash
createdb dreamb_e2e
E2E_DATABASE_URL=postgres://postgres:postgres@localhost:5432/dreamb_e2e pnpm e2e
```

It writes real bookings, so never point `E2E_DATABASE_URL` at the production database. The test uses its own admin key, so your real key isn't needed.
