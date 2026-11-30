import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { updateBookingStatus } from "../actions";
import { getDayBookings, getRangeActivity } from "@/db/admin-queries";
import { requireAdmin } from "@/lib/auth";
import { isStudioDate, shiftDate } from "@/lib/admin-calendar";
import { formatStudio, studioNoon, studioToday } from "@/lib/dates";
import { daySlots } from "@/lib/slots";
import type { Booking } from "@/db/schema";
import { ConfirmButton } from "./confirm-button";

const STATUS_STYLE: Record<Booking["status"], { label: string; cls: string }> = {
  confirmed: { label: "Booked", cls: "bg-brand-100 text-brand-800" },
  arrived: { label: "Arrived", cls: "bg-emerald-100 text-emerald-800" },
  no_show: { label: "No-show", cls: "bg-amber-100 text-amber-800" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600" },
};

async function DayView({ searchParams }: PageProps<"/admin">) {
  await connection();
  await requireAdmin();
  const { date: raw } = await searchParams;
  const today = studioToday();
  const date = isStudioDate(raw) ? raw : today;

  const [rows, activity] = await Promise.all([getDayBookings(date), getRangeActivity(date, date)]);
  const active = rows.filter((b) => b.status !== "cancelled");
  const cancelled = rows.filter((b) => b.status === "cancelled");
  const slots = daySlots(date, { bookedStarts: active.map((b) => b.startsAt), closures: activity.closures });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="mr-auto w-full sm:w-auto">
          <h1 className="text-xl font-semibold">{formatStudio(studioNoon(date), "EEEE, d MMMM yyyy")}</h1>
          <p className="text-sm text-muted">
            {date === today ? "Today · " : ""}
            {active.length} {active.length === 1 ? "visit" : "visits"} booked
          </p>
        </div>
        <DayLink date={shiftDate(date, -1)} label="‹ Prev" />
        {date !== today && <DayLink date={today} label="Today" />}
        <DayLink date={shiftDate(date, 1)} label="Next ›" />
        <form action="/admin" className="flex items-center">
          <input
            type="date"
            name="date"
            defaultValue={date}
            aria-label="Go to date"
            className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          />
          <button className="ml-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm hover:bg-brand-50">Go</button>
        </form>
      </div>

      <ol className="divide-y divide-brand-100 overflow-hidden rounded-2xl border border-brand-100 bg-white">
        {slots.map((slot) => {
          const booking = active.find((b) => b.startsAt.getTime() === slot.startsAt.getTime());
          return (
            <li key={slot.hour} className="flex gap-4 px-4 py-3">
              <div className="w-14 shrink-0 pt-0.5 text-sm font-semibold tabular-nums">{slot.label}</div>
              {booking ? (
                <BookingCard booking={booking} date={date} />
              ) : (
                <p className="text-sm text-slate-400">{slot.status === "closed" ? "Closed" : "Free"}</p>
              )}
            </li>
          );
        })}
      </ol>

      {cancelled.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-muted">Cancelled</h2>
          <ul className="divide-y divide-brand-100 rounded-2xl border border-brand-100 bg-white">
            {cancelled.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="w-14 font-semibold tabular-nums">{formatStudio(b.startsAt, "HH:mm")}</span>
                <span className="text-muted line-through">{b.name}</span>
                <span className="text-muted">@{b.instagram}</span>
                {!active.some((a) => a.startsAt.getTime() === b.startsAt.getTime()) && (
                  <span className="ml-auto">
                    <StatusButton id={b.id} date={date} status="confirmed" label="Restore" />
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

function BookingCard({ booking, date }: { booking: Booking; date: string }) {
  const style = STATUS_STYLE[booking.status];
  const wa = booking.phone.replace(/^\+/, "");
  return (
    <div className="flex flex-1 flex-wrap items-start gap-x-6 gap-y-2">
      <div className="min-w-48 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{booking.name}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.cls}`}>{style.label}</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a href={`tel:${booking.phone}`} className="text-brand-700 hover:underline">
            {booking.phone}
          </a>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">
            WhatsApp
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
        {booking.status !== "arrived" && <StatusButton id={booking.id} date={date} status="arrived" label="Arrived" />}
        {booking.status !== "no_show" && <StatusButton id={booking.id} date={date} status="no_show" label="No-show" />}
        {booking.status !== "confirmed" && <StatusButton id={booking.id} date={date} status="confirmed" label="Undo" />}
        <StatusButton
          id={booking.id}
          date={date}
          status="cancelled"
          label="Cancel"
          danger
          confirm={`Cancel ${booking.name}'s booking at ${formatStudio(booking.startsAt, "HH:mm")}? The hour opens up for others.`}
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
