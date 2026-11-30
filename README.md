# Dream.B Studio Booking

A simple booking app for Dream.B Studio. Customers book a one-hour visit; the studio sees every booking at `/admin`.

- Open 09:00 to 21:00 daily, Malaysia time (Asia/Kuala_Lumpur)
- Fixed one-hour slots, one customer per slot
- Bookable from tomorrow up to 30 days ahead
- Customers give name, phone and Instagram username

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

## Local database

Any Postgres works locally (the app uses the `postgres` driver). In production use Neon's **pooled** connection string as `DATABASE_URL`.
