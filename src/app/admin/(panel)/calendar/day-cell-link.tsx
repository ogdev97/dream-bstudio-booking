"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/** A calendar day: click selects it, double-click opens that day's day view. */
export function DayCellLink({
  href,
  dayViewHref,
  className,
  selected,
  children,
}: {
  href: string;
  dayViewHref: string;
  className: string;
  selected: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={selected ? "date" : undefined}
      className={className}
      onDoubleClick={(e) => {
        e.preventDefault();
        router.push(dayViewHref);
      }}
    >
      {children}
    </Link>
  );
}
