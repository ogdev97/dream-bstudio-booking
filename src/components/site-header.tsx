import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export function SiteHeader() {
  return (
    <header className="border-b border-brand-100 bg-white">
      <div className="mx-auto flex h-14 max-w-4xl items-center px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
          <span className="grid size-7 place-items-center rounded-lg bg-brand-500 text-sm text-white">
            B
          </span>
          {APP_NAME}
        </Link>
      </div>
    </header>
  );
}
