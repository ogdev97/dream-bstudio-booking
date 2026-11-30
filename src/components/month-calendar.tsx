import Link from "next/link";
import { addMonths, format, getDay, getDaysInMonth } from "date-fns";
import type { StudioDate } from "@/lib/dates";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = {
  /** "YYYY-MM" */
  month: string;
  minMonth: string;
  maxMonth: string;
  available: Set<StudioDate>;
  selected?: StudioDate;
};

export function MonthCalendar({ month, minMonth, maxMonth, available, selected }: Props) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const offset = (getDay(first) + 6) % 7; // Monday first
  const days = getDaysInMonth(first);
  const prev = format(addMonths(first, -1), "yyyy-MM");
  const next = format(addMonths(first, 1), "yyyy-MM");

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <MonthLink month={prev} enabled={prev >= minMonth} label="Previous month">
          ‹
        </MonthLink>
        <h2 className="font-semibold">{format(first, "MMMM yyyy")}</h2>
        <MonthLink month={next} enabled={next <= maxMonth} label="Next month">
          ›
        </MonthLink>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {Array.from({ length: offset }, (_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          const isSelected = date === selected;
          if (!available.has(date)) {
            return (
              <span key={date} className="grid aspect-square place-items-center rounded-full text-slate-300">
                {day}
              </span>
            );
          }
          return (
            <Link
              key={date}
              href={`/?month=${month}&date=${date}`}
              scroll={false}
              aria-current={isSelected ? "date" : undefined}
              aria-label={`${format(new Date(`${date}T00:00:00Z`), "EEEE d MMMM")}, has open times`}
              className={
                isSelected
                  ? "grid aspect-square place-items-center rounded-full bg-brand-600 font-semibold text-white"
                  : "grid aspect-square place-items-center rounded-full bg-brand-100 font-semibold text-brand-700 transition hover:bg-brand-200"
              }
            >
              {day}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function MonthLink({
  month,
  enabled,
  label,
  children,
}: {
  month: string;
  enabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls = "grid size-8 place-items-center rounded-full text-lg";
  if (!enabled) return <span className={`${cls} text-slate-300`} aria-hidden>{children}</span>;
  return (
    <Link href={`/?month=${month}`} scroll={false} aria-label={label} className={`${cls} text-brand-700 hover:bg-brand-100`}>
      {children}
    </Link>
  );
}
