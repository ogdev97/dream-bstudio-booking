import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/card-skeleton";
import { connection } from "next/server";
import { MonthCalendar } from "@/components/month-calendar";
import { VisitSummary } from "@/components/visit-summary";
import { getWindowFacts } from "@/db/queries";
import { bookableRange, formatStudio, isBookableDate, studioNoon } from "@/lib/dates";
import { availableDates, availableSlots } from "@/lib/slots";

async function HomeContent({ searchParams }: PageProps<"/">) {
  await connection();
  const params = await searchParams;
  const now = new Date();
  const { first, last } = bookableRange(now);
  const facts = await getWindowFacts(now);
  const available = availableDates(facts, now);

  const date = typeof params.date === "string" && isBookableDate(params.date, now) ? params.date : undefined;
  const minMonth = first.slice(0, 7);
  const maxMonth = last.slice(0, 7);
  const wanted = typeof params.month === "string" ? params.month : (date ?? first).slice(0, 7);
  const month = /^\d{4}-\d{2}$/.test(wanted) && wanted >= minMonth && wanted <= maxMonth ? wanted : minMonth;
  const slots = date ? availableSlots(date, facts, now) : [];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="grid overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm md:grid-cols-[240px_1fr]">
        <aside className="border-b border-brand-100 p-6 md:border-r md:border-b-0">
          <VisitSummary />
        </aside>
        <section className="grid gap-6 p-6 sm:grid-cols-[1fr_180px]">
          <div>
            <h2 className="mb-4 text-lg font-semibold">Select a date &amp; time</h2>
            <MonthCalendar month={month} minMonth={minMonth} maxMonth={maxMonth} available={available} selected={date} />
            <p className="mt-4 text-xs text-muted">Book from tomorrow up to 30 days ahead.</p>
          </div>
          <div>
            {date ? (
              <>
                <h3 className="mb-3 text-sm font-medium">{formatStudio(studioNoon(date), "EEEE, d MMMM")}</h3>
                {slots.length > 0 ? (
                  <ul className="grid grid-cols-3 gap-2 sm:max-h-[26rem] sm:grid-cols-1 sm:overflow-y-auto sm:pr-1">
                    {slots.map((s) => (
                      <li key={s.hour}>
                        <Link
                          href={`/book?date=${date}&hour=${s.hour}`}
                          className="block rounded-lg border border-brand-300 py-2.5 text-center font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-50"
                        >
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">No times left on this day. Please pick another.</p>
                )}
              </>
            ) : available.size === 0 ? (
              <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">
                We&apos;re fully booked for the next 30 days. New times open every day, so please check back soon.
              </p>
            ) : (
              <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">
                Pick a highlighted day to see open times.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <HomeContent {...props} />
    </Suspense>
  );
}
