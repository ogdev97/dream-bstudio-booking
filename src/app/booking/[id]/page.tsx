import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/card-skeleton";
import { notFound } from "next/navigation";
import { getBooking } from "@/db/queries";
import { STUDIO_NAME } from "@/lib/config";
import { formatStudio } from "@/lib/dates";
import { bookingRef } from "@/lib/booking-ref";

export const metadata: Metadata = { title: "Booking confirmed" };

async function BookingPageContent({ params }: PageProps<"/booking/[id]">) {
  const { id } = await params;
  const booking = await getBooking(id);
  if (!booking) notFound();

  const cancelled = booking.status === "cancelled";
  const end = new Date(booking.startsAt.getTime() + 60 * 60 * 1000);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto grid size-12 place-items-center rounded-full ${cancelled ? "bg-slate-100 text-slate-500" : "bg-brand-100 text-brand-600"}`}>
          {cancelled ? "×" : (
            <svg className="size-6" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden>
              <path d="m5 12 5 5 9-10" />
            </svg>
          )}
        </div>
        <h1 className="mt-4 text-xl font-semibold">{cancelled ? "This booking was cancelled" : "You're booked!"}</h1>
        {!cancelled && <p className="mt-1 text-sm text-muted">See you at {STUDIO_NAME}, {booking.name.split(" ")[0]}.</p>}

        <dl className="mt-6 space-y-3 rounded-xl bg-brand-50 p-4 text-left text-sm">
          <Row label="Date">{formatStudio(booking.startsAt, "EEEE, d MMMM yyyy")}</Row>
          <Row label="Time">
            {formatStudio(booking.startsAt, "HH:mm")} to {formatStudio(end, "HH:mm")} (Malaysia time)
          </Row>
          <Row label="Name">{booking.name}</Row>
          <Row label="Phone">{booking.phone}</Row>
          <Row label="Instagram">@{booking.instagram}</Row>
          <Row label="Reference">{bookingRef(booking.id)}</Row>
        </dl>

        {!cancelled && (
          <a
            href={`/booking/${booking.id}/calendar.ics`}
            className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            Add to calendar
          </a>
        )}
        <p className="mt-6 text-xs text-muted">
          Need to change or cancel? Message {STUDIO_NAME} on Instagram with your reference.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline">
          Make another booking
        </Link>
      </div>
    </main>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function BookingPage(props: PageProps<"/booking/[id]">) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <BookingPageContent {...props} />
    </Suspense>
  );
}
