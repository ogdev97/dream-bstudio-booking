"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "../actions";

const tabs = [
  { href: "/admin", label: "Day view" },
  { href: "/admin/calendar", label: "Calendar" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex items-center gap-1 border-b border-brand-100">
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
              active ? "border-brand-600 text-brand-700" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
      <form action={signOut} className="ml-auto">
        <button type="submit" className="px-3 py-2 text-sm text-muted hover:text-ink">
          Sign out
        </button>
      </form>
    </nav>
  );
}
