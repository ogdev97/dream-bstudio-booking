import { APP_NAME, CLOSE_HOUR, MAX_DAYS_AHEAD, OPEN_HOUR, STUDIO_NAME } from "@/lib/config";

const hour = (h: number) => `${String(h).padStart(2, "0")}:00`;

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-brand-600">{STUDIO_NAME}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{APP_NAME}</h1>
        <p className="mt-3 text-muted">
          Book a one-hour visit to our studio. Open daily {hour(OPEN_HOUR)} to {hour(CLOSE_HOUR)},
          bookable from tomorrow up to {MAX_DAYS_AHEAD} days ahead.
        </p>
        <div className="mt-6 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Online booking is coming soon.
        </div>
      </section>
    </main>
  );
}
