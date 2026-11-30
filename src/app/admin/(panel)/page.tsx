import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { toggleHour, updateBookingStatus } from "../actions";
import { getDayBookings, getRangeActivity } from "@/db/admin-queries";
import { requireAdmin } from "@/lib/auth";
import { isStudioDate, shiftDate } from "@/lib/admin-calendar";
import { MAX_BOOKINGS_PER_DAY } from "@/lib/config";
import { formatStudio, studioToday } from "@/lib/dates";
import { formatDay, type Dict } from "@/lib/i18n";
import { getT } from "@/lib/locale";
import { daySlots } from "@/lib/slots";
import type { Booking } from "@/db/schema";
import { ConfirmButton } from "@/components/confirm-button";

type T = Dict["day"];

const STATUS_STYLE: Record<Booking["status"], string> = {
  confirmed: "bg-brand-100 text-brand-800",
  arrived: "bg-emerald-100 text-emerald-800",
  no_show: "bg-amber-100 text-amber-800",
  cancelled: "bg-slate-100 text-slate-600",
};

async function DayView({ searchParams }: PageProps<"/admin">) {
  await connection();
  await requireAdmin();
  const { locale, t: all } = await getT();
  const t = all.day;
  const { date: raw } = await searchParams;
  const today = studioToday();
  const date = isStudioDate(raw) ? raw : today;

  const [rows, activity] = await Promise.all([getDayBookings(date), getRangeActivity(date, date)]);
  const active = rows.filter((b) => b.status !== "cancelled");
  const cancelled = rows.filter((b) => b.status === "cancelled");
  const slots = daySlots(date, { bookedStarts: active.map((b) => b.startsAt), closures: activity.closures });

  const full = active.length >= MAX_BOOKINGS_PER_DAY;
  const dayClosed = activity.closures.some((c) => c.slotHour === null);
  const closedHours = new Set(activity.closures.map((c) => c.slotHour));
  // Bookings made before the opening hours changed still need to show up.
  const outsideHours = active.filter((b) => !slots.some((s) => s.startsAt.getTime() === b.startsAt.getTime()));

  return (
    <div lang={locale}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="mr-auto w-full sm:w-auto">
          <h1 className="text-xl font-semibold">{formatDay(locale, date, "long")}</h1>
          <p className="text-sm text-muted">
            {date === today ? `${t.today} · ` : ""}
            {t.visitsBooked(active.length, MAX_BOOKINGS_PER_DAY)}
          </p>
          {full && (
            <p className="mt-1 inline-block rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">
              {t.dayFull}
            </p>
          )}
        </div>
        <DayLink date={shiftDate(date, -1)} label={t.prev} />
        {date !== today && <DayLink date={today} label={t.today} />}
        <DayLink date={shiftDate(date, 1)} label={t.next} />
        <form action="/admin" className="flex items-center">
          <input
            type="date"
            name="date"
            defaultValue={date}
            aria-label={t.goToDate}
            className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          />
          <button className="ml-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm hover:bg-brand-50">{t.go}</button>
        </form>
      </div>

      <ol className="divide-y divide-brand-100 overflow-hidden rounded-2xl border border-brand-100 bg-white">
        {slots.map((slot) => {
          const booking = active.find((b) => b.startsAt.getTime() === slot.startsAt.getTime());
          return (
            <li key={slot.hour} className="flex gap-4 px-4 py-3">
              <div className="w-14 shrink-0 pt-0.5 text-sm font-semibold tabular-nums">{slot.label}</div>
              {booking ? (
                <BookingCard booking={booking} date={date} t={t} />
              ) : (
                <div className="flex flex-1 items-center justify-between gap-3">
                  <p className={`text-sm ${slot.status === "closed" ? "font-medium text-slate-600" : "text-slate-400"}`}>
                    {slot.status === "closed" ? t.closed : slot.status === "full" ? t.full : t.free}
                  </p>
                  {!dayClosed && (
                    <form action={toggleHour}>
                      <input type="hidden" name="date" value={date} />
                      <input type="hidden" name="hour" value={slot.hour} />
                      <input type="hidden" name="closed" value={String(!closedHours.has(slot.hour))} />
                      <button
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          closedHours.has(slot.hour)
                            ? "border-brand-200 text-brand-700 hover:bg-brand-50"
                            : "border-slate-300 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {closedHours.has(slot.hour) ? t.reopenHour : t.closeHour}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </li>
          );
        })}
        {outsideHours.map((b) => (
          <li key={b.id} className="flex gap-4 bg-amber-50 px-4 py-3">
            <div className="w-14 shrink-0 pt-0.5 text-sm font-semibold tabular-nums">{formatStudio(b.startsAt, "HH:mm")}</div>
            <BookingCard booking={b} date={date} t={t} />
          </li>
        ))}
      </ol>
      {dayClosed && <p className="mt-2 text-xs text-muted">{t.dayClosedNote}</p>}

      {cancelled.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-muted">{t.cancelledHeading}</h2>
          <ul className="divide-y divide-brand-100 rounded-2xl border border-brand-100 bg-white">
            {cancelled.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="w-14 font-semibold tabular-nums">{formatStudio(b.startsAt, "HH:mm")}</span>
                <span className="text-muted line-through">{b.name}</span>
                <span className="text-muted">@{b.instagram}</span>
                {!active.some((a) => a.startsAt.getTime() === b.startsAt.getTime()) && (
                  <span className="ml-auto">
                    <StatusButton id={b.id} date={date} status="confirmed" label={t.restore} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function BookingCard({ booking, date, t }: { booking: Booking; date: string; t: T }) {
  const wa = booking.phone.replace(/^\+/, "");
  return (
    <div className="flex flex-1 flex-wrap items-start gap-x-6 gap-y-2">
      <div className="min-w-48 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{booking.name}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[booking.status]}`}>
            {t.status[booking.status]}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a href={`tel:${booking.phone}`} className="text-brand-700 hover:underline">
            {booking.phone}
          </a>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">
            {t.whatsapp}
          </a>
          <a
            href={`https://instagram.com/${booking.instagram}`}
            target="_blank"
            rel="noreferrer"
            className="text-brand-700 hover:underline"
          >
            @{booking.instagram}
          </a>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {booking.status !== "arrived" && <StatusButton id={booking.id} date={date} status="arrived" label={t.arrived} />}
        {booking.status !== "no_show" && <StatusButton id={booking.id} date={date} status="no_show" label={t.noShow} />}
        {booking.status !== "confirmed" && <StatusButton id={booking.id} date={date} status="confirmed" label={t.undo} />}
        <StatusButton
          id={booking.id}
          date={date}
          status="cancelled"
          label={t.cancel}
          danger
          confirm={t.confirmCancel(booking.name, formatStudio(booking.startsAt, "HH:mm"))}
        />
      </div>
    </div>
  );
}

function StatusButton({
  id,
  status,
  label,
  danger,
  confirm,
}: {
  id: string;
  date: string;
  status: Booking["status"];
  label: string;
  danger?: boolean;
  confirm?: string;
}) {
  const cls = `rounded-full border px-3 py-1 text-xs font-medium transition ${
    danger ? "border-red-200 text-red-700 hover:bg-red-50" : "border-brand-200 text-brand-700 hover:bg-brand-50"
  }`;
  return (
    <form action={updateBookingStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      {confirm ? (
        <ConfirmButton message={confirm} className={cls}>
          {label}
        </ConfirmButton>
      ) : (
        <button className={cls}>{label}</button>
      )}
    </form>
  );
}

function DayLink({ date, label }: { date: string; label: string }) {
  return (
    <Link href={`/admin?date=${date}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-brand-50">
      {label}
    </Link>
  );
}

export default function AdminDayPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
      <DayView {...props} />
    </Suspense>
  );
}
