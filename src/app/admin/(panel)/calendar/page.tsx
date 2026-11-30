import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { addMonths, format, getDay } from "date-fns";
import { toggleDay, toggleHour } from "../../actions";
import { getDayBookings, getRangeActivity } from "@/db/admin-queries";
import { ConfirmButton } from "@/components/confirm-button";
import { requireAdmin } from "@/lib/auth";
import { isMonth, isStudioDate, monthSummary, type DaySummary } from "@/lib/admin-calendar";
import { MAX_BOOKINGS_PER_DAY } from "@/lib/config";
import { studioToday } from "@/lib/dates";
import { formatDay, type Dict, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/locale";
import { availableDates, daySlots } from "@/lib/slots";
import { DayCellLink } from "./day-cell-link";

type T = Dict["adminCal"];

async function CalendarView({ searchParams }: PageProps<"/admin/calendar">) {
  await connection();
  await requireAdmin();
  const { locale, t: all } = await getT();
  const t = all.adminCal;
  const params = await searchParams;
  const today = studioToday();
  const selected = isStudioDate(params.date) ? params.date : undefined;
  const month = isMonth(params.month) ? params.month : (selected ?? today).slice(0, 7);

  const first = new Date(`${month}-01T00:00:00Z`);
  const last = format(addMonths(first, 1), "yyyy-MM") + "-01";
  const activity = await getRangeActivity(`${month}-01`, format(new Date(Date.parse(last) - 864e5), "yyyy-MM-dd"));
  const days = monthSummary(month, activity.activeStarts, activity.closures);
  // Days customers can still book right now (inside the window, not closed, not full).
  const bookable = availableDates({ bookedStarts: activity.activeStarts, closures: activity.closures });
  const offset = (getDay(first) + 6) % 7;
  const prev = format(addMonths(first, -1), "yyyy-MM");
  const next = format(addMonths(first, 1), "yyyy-MM");

  return (
    <div lang={locale} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl border border-brand-100 bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <Link href={`/admin/calendar?month=${prev}`} className="rounded-full px-3 py-1 text-lg text-brand-700 hover:bg-brand-100" aria-label={all.calendar.prevMonth}>
            ‹
          </Link>
          <h1 className="text-lg font-semibold">{formatDay(locale, `${month}-01`, "month")}</h1>
          <Link href={`/admin/calendar?month=${next}`} className="rounded-full px-3 py-1 text-lg text-brand-700 hover:bg-brand-100" aria-label={all.calendar.nextMonth}>
            ›
          </Link>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
          {all.calendar.weekdays.map((d) => (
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
            <DayCell
              key={d.date}
              day={d}
              month={month}
              selected={d.date === selected}
              today={d.date === today}
              bookable={bookable.has(d.date)}
              t={t}
            />
          ))}
        </div>
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <Legend cls="border border-emerald-300 bg-emerald-100" label={t.legendOpen} />
          <Legend cls="border border-brand-300 bg-brand-100" label={t.legendBookings} />
          <Legend cls="bg-slate-600" label={t.legendClosed} />
          <Legend cls="border border-slate-200 bg-white" label={t.legendNotBookable} />
          <Legend cls="bg-amber-400" label={t.legendSomeHours} />
        </p>
        <p className="mt-2 text-xs text-muted">{t.hint}</p>
      </section>

      <aside>
        {selected ? (
          <DayPanel date={selected} month={month} summary={days.find((d) => d.date === selected)} locale={locale} t={t} />
        ) : (
          <p className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-muted">{t.hint}</p>
        )}
      </aside>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span>
      <span className={`mr-1 inline-block size-3 rounded align-[-2px] ${cls}`} />
      {label}
    </span>
  );
}

/** Colour of a day cell: dark gray when closed or full, blue with bookings, green when customers can book. */
function dayTone(day: DaySummary, bookable: boolean): "closed" | "booked" | "open" | "none" {
  if (day.closedAllDay || day.bookings >= MAX_BOOKINGS_PER_DAY) return "closed";
  if (day.bookings > 0) return "booked";
  return bookable ? "open" : "none";
}

const TONE_CLS = {
  closed: "border-slate-700 bg-slate-600 text-white",
  booked: "border-brand-300 bg-brand-100 text-brand-900 hover:border-brand-500",
  open: "border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-500",
  none: "border-slate-200 bg-white text-slate-400 hover:border-slate-300",
} as const;

function DayCell({
  day,
  month,
  selected,
  today,
  bookable,
  t,
}: {
  day: DaySummary;
  month: string;
  selected: boolean;
  today: boolean;
  bookable: boolean;
  t: T;
}) {
  const n = Number(day.date.slice(8));
  const tone = dayTone(day, bookable);
  const full = !day.closedAllDay && day.bookings >= MAX_BOOKINGS_PER_DAY;
  return (
    <DayCellLink
      href={`/admin/calendar?month=${month}&date=${day.date}`}
      dayViewHref={`/admin?date=${day.date}`}
      selected={selected}
      className={`flex min-h-16 flex-col rounded-lg border p-1.5 text-left text-sm transition select-none ${TONE_CLS[tone]} ${
        selected ? "ring-2 ring-brand-600 ring-offset-1" : ""
      }`}
    >
      <span className={`font-semibold ${today ? "underline decoration-2 underline-offset-2" : ""}`}>{n}</span>
      <span className="mt-auto flex flex-wrap items-center gap-1 text-xs">
        {day.closedAllDay && <span>{t.closed}</span>}
        {full && <span className="hidden sm:inline">{t.full}</span>}
        {day.bookings > 0 && (
          <span className={`rounded-full px-1.5 font-medium ${tone === "closed" ? "bg-white text-slate-700" : "bg-brand-500 text-white"}`}>
            {day.bookings}
          </span>
        )}
        {!day.closedAllDay && day.closedHours > 0 && (
          <span className="rounded-full bg-amber-400 px-1.5 font-medium text-amber-950">{day.closedHours}h</span>
        )}
      </span>
    </DayCellLink>
  );
}

async function DayPanel({ date, month, summary, locale, t }: { date: string; month: string; summary?: DaySummary; locale: Locale; t: T }) {
  const [rows, activity] = await Promise.all([getDayBookings(date), getRangeActivity(date, date)]);
  const active = rows.filter((b) => b.status !== "cancelled");
  const closedAllDay = summary?.closedAllDay ?? false;
  const full = active.length >= MAX_BOOKINGS_PER_DAY;
  const slots = daySlots(date, { bookedStarts: active.map((b) => b.startsAt), closures: activity.closures });
  const closedHours = new Set(activity.closures.filter((c) => c.slotHour !== null).map((c) => c.slotHour));
  const dayLabel = formatDay(locale, date, "dayMonth");
  const closeCls = `w-full rounded-full px-4 py-2 text-sm font-semibold transition ${
    closedAllDay ? "bg-brand-600 text-white hover:bg-brand-700" : "border border-red-200 text-red-700 hover:bg-red-50"
  }`;

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5">
      <h2 className="font-semibold">{dayLabel}</h2>
      <p className="mb-4 text-sm text-muted">
        {t.bookings(active.length)} ·{" "}
        <Link href={`/admin?date=${date}`} className="text-brand-700 hover:underline">
          {t.openDayView}
        </Link>
      </p>
      {full && !closedAllDay && (
        <p className="mb-4 rounded-lg bg-violet-50 p-3 text-xs text-violet-800">{t.fullNote(MAX_BOOKINGS_PER_DAY)}</p>
      )}

      <form action={toggleDay} className="mb-4">
        <input type="hidden" name="date" value={date} />
        <input type="hidden" name="closed" value={String(!closedAllDay)} />
        <input type="hidden" name="month" value={month} />
        {!closedAllDay && active.length > 0 ? (
          <ConfirmButton message={t.confirmClose(active.length, dayLabel)} className={closeCls}>
            {t.closeDay}
          </ConfirmButton>
        ) : (
          <button className={closeCls}>{closedAllDay ? t.reopenDay : t.closeDay}</button>
        )}
      </form>
      {!closedAllDay && active.length > 0 && <p className="-mt-2 mb-4 text-xs text-muted">{t.keepsBookings}</p>}

      {!closedAllDay && (
        <>
          <h3 className="mb-2 text-sm font-medium">{t.hours}</h3>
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
                        <span className="block">{isClosed ? t.closedReopen : t.openClose}</span>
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
