import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { addMonths, format, getDay } from "date-fns";
import { toggleDay, toggleHour } from "../../actions";
import { getDayBookings, getRangeActivity } from "@/db/admin-queries";
import { requireAdmin } from "@/lib/auth";
import { isMonth, isStudioDate, monthSummary, type DaySummary } from "@/lib/admin-calendar";
import { formatStudio, studioNoon, studioToday } from "@/lib/dates";
import { daySlots } from "@/lib/slots";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

async function CalendarView({ searchParams }: PageProps<"/admin/calendar">) {
  await connection();
  await requireAdmin();
  const params = await searchParams;
  const today = studioToday();
  const selected = isStudioDate(params.date) ? params.date : undefined;
  const month = isMonth(params.month) ? params.month : (selected ?? today).slice(0, 7);

  const first = new Date(`${month}-01T00:00:00Z`);
  const last = format(addMonths(first, 1), "yyyy-MM") + "-01";
  const activity = await getRangeActivity(`${month}-01`, format(new Date(Date.parse(last) - 864e5), "yyyy-MM-dd"));
  const days = monthSummary(month, activity.activeStarts, activity.closures);
  const offset = (getDay(first) + 6) % 7;
  const prev = format(addMonths(first, -1), "yyyy-MM");
  const next = format(addMonths(first, 1), "yyyy-MM");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl border border-brand-100 bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <Link href={`/admin/calendar?month=${prev}`} className="rounded-full px-3 py-1 text-lg text-brand-700 hover:bg-brand-100" aria-label="Previous month">
            ‹
          </Link>
          <h1 className="text-lg font-semibold">{format(first, "MMMM yyyy")}</h1>
          <Link href={`/admin/calendar?month=${next}`} className="rounded-full px-3 py-1 text-lg text-brand-700 hover:bg-brand-100" aria-label="Next month">
            ›
          </Link>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: offset }, (_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {days.map((d) => (
            <DayCell key={d.date} day={d} month={month} selected={d.date === selected} today={d.date === today} />
          ))}
        </div>
        <p className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
          <span>
            <span className="mr-1 inline-block size-2.5 rounded-full bg-brand-500" />
            bookings
          </span>
          <span>
            <span className="mr-1 inline-block size-2.5 rounded-full bg-slate-300" />
            closed all day
          </span>
          <span>
            <span className="mr-1 inline-block size-2.5 rounded-full bg-amber-400" />
            some hours closed
          </span>
        </p>
      </section>

      <aside>
        {selected ? (
          <DayPanel date={selected} month={month} summary={days.find((d) => d.date === selected)} />
        ) : (
          <p className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-muted">
            Pick a day to close it, or to close single hours.
          </p>
        )}
      </aside>
    </div>
  );
}

function DayCell({ day, month, selected, today }: { day: DaySummary; month: string; selected: boolean; today: boolean }) {
  const n = Number(day.date.slice(8));
  return (
    <Link
      href={`/admin/calendar?month=${month}&date=${day.date}`}
      scroll={false}
      aria-current={selected ? "date" : undefined}
      className={`flex min-h-16 flex-col rounded-lg border p-1.5 text-left text-sm transition ${
        selected
          ? "border-brand-600 ring-2 ring-brand-200"
          : day.closedAllDay
            ? "border-slate-200 bg-slate-100 text-slate-400"
            : "border-brand-100 hover:border-brand-300"
      }`}
    >
      <span className={`font-semibold ${today ? "text-brand-600" : ""}`}>{n}</span>
      <span className="mt-auto flex flex-wrap items-center gap-1 text-xs">
        {day.closedAllDay && <span>Closed</span>}
        {day.bookings > 0 && (
          <span className="rounded-full bg-brand-500 px-1.5 font-medium text-white">{day.bookings}</span>
        )}
        {!day.closedAllDay && day.closedHours > 0 && (
          <span className="rounded-full bg-amber-400 px-1.5 font-medium text-amber-950">{day.closedHours}h</span>
        )}
      </span>
    </Link>
  );
}

async function DayPanel({ date, month, summary }: { date: string; month: string; summary?: DaySummary }) {
  const [rows, activity] = await Promise.all([getDayBookings(date), getRangeActivity(date, date)]);
  const active = rows.filter((b) => b.status !== "cancelled");
  const closedAllDay = summary?.closedAllDay ?? false;
  const slots = daySlots(date, { bookedStarts: active.map((b) => b.startsAt), closures: activity.closures });
  const closedHours = new Set(activity.closures.filter((c) => c.slotHour !== null).map((c) => c.slotHour));

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5">
      <h2 className="font-semibold">{formatStudio(studioNoon(date), "EEEE, d MMMM")}</h2>
      <p className="mb-4 text-sm text-muted">
        {active.length} {active.length === 1 ? "booking" : "bookings"} ·{" "}
        <Link href={`/admin?date=${date}`} className="text-brand-700 hover:underline">
          open day view
        </Link>
      </p>

      <form action={toggleDay} className="mb-4">
        <input type="hidden" name="date" value={date} />
        <input type="hidden" name="closed" value={String(!closedAllDay)} />
        <input type="hidden" name="month" value={month} />
        <button
          className={`w-full rounded-full px-4 py-2 text-sm font-semibold transition ${
            closedAllDay
              ? "bg-brand-600 text-white hover:bg-brand-700"
              : "border border-red-200 text-red-700 hover:bg-red-50"
          }`}
        >
          {closedAllDay ? "Reopen this day" : "Close the whole day"}
        </button>
      </form>
      {!closedAllDay && active.length > 0 && (
        <p className="-mt-2 mb-4 text-xs text-muted">Closing a day keeps existing bookings. Cancel them in the day view.</p>
      )}

      {!closedAllDay && (
        <>
          <h3 className="mb-2 text-sm font-medium">Hours</h3>
          <ul className="grid grid-cols-2 gap-2">
            {slots.map((s) => {
              const booking = active.find((b) => b.startsAt.getTime() === s.startsAt.getTime());
              const isClosed = closedHours.has(s.hour);
              return (
                <li key={s.hour}>
                  {booking ? (
                    <div className="rounded-lg border border-brand-200 bg-brand-50 px-2 py-1.5 text-xs" title={booking.name}>
                      <span className="font-semibold tabular-nums">{s.label}</span>
                      <span className="block truncate text-brand-800">{booking.name}</span>
                    </div>
                  ) : (
                    <form action={toggleHour}>
                      <input type="hidden" name="date" value={date} />
                      <input type="hidden" name="hour" value={s.hour} />
                      <input type="hidden" name="closed" value={String(!isClosed)} />
                      <button
                        aria-pressed={isClosed}
                        className={`w-full rounded-lg border px-2 py-1.5 text-left text-xs transition ${
                          isClosed
                            ? "border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200"
                            : "border-brand-100 hover:border-brand-300"
                        }`}
                      >
                        <span className="font-semibold tabular-nums">{s.label}</span>
                        <span className="block">{isClosed ? "Closed · reopen" : "Open · close"}</span>
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default function AdminCalendarPage(props: PageProps<"/admin/calendar">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
      <CalendarView {...props} />
    </Suspense>
  );
}
