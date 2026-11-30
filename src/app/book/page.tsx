import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/card-skeleton";
import { connection } from "next/server";
import { VisitSummary } from "@/components/visit-summary";
import { getFacts } from "@/db/queries";
import { isBookableDate } from "@/lib/dates";
import { formatDay } from "@/lib/i18n";
import { getT } from "@/lib/locale";
import { daySlots, hourLabel } from "@/lib/slots";
import { BookingForm } from "./booking-form";

export const metadata: Metadata = { title: "Your details" };

async function BookPageContent({ searchParams }: PageProps<"/book">) {
  await connection();
  const { locale, t } = await getT();
  const { date, hour: hourParam } = await searchParams;
  const hour = Number(hourParam);
  const valid = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && isBookableDate(date);
  const slot = valid ? daySlots(date, await getFacts(date, date)).find((s) => s.hour === hour) : undefined;

  if (!valid || !slot || slot.status !== "free") {
    return (
      <main lang={locale} className="mx-auto w-full max-w-md flex-1 px-4 py-12">
        <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold">{t.book.unavailableTitle}</h1>
          <p className="mt-2 text-sm text-muted">{t.book.unavailableBody}</p>
          <Link href={valid ? `/?date=${date}` : "/"} className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700">
            {t.book.backToCalendar}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main lang={locale} className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="grid overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm md:grid-cols-[280px_1fr]">
        <aside className="border-b border-brand-100 p-6 md:border-r md:border-b-0">
          <Link href={`/?date=${date}`} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
            {t.book.changeTime}
          </Link>
          <VisitSummary t={t.visit}>
            <div className="rounded-lg bg-brand-50 p-3 text-sm font-medium text-brand-800">
              {formatDay(locale, date, "long")}
              <br />
              {t.book.timeRange(hourLabel(hour), hourLabel(hour + 1))}
            </div>
          </VisitSummary>
        </aside>
        <section className="p-6">
          <h2 className="mb-4 text-lg font-semibold">{t.book.detailsHeading}</h2>
          <BookingForm date={date} hour={hour} t={t.form} />
        </section>
      </div>
    </main>
  );
}

export default function BookPage(props: PageProps<"/book">) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <BookPageContent {...props} />
    </Suspense>
  );
}
