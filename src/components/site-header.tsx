import Link from "next/link";
import { Suspense } from "react";
import { setLanguage } from "@/app/language-actions";
import { APP_NAME } from "@/lib/config";
import { getT } from "@/lib/locale";

export function SiteHeader() {
  return (
    <header className="border-b border-brand-100 bg-white">
      <div className="mx-auto flex h-14 max-w-4xl items-center px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
          <span className="grid size-7 place-items-center rounded-lg bg-brand-500 text-sm text-white">B</span>
          <span className="truncate">{APP_NAME}</span>
        </Link>
        <Suspense>
          <LanguageSwitch />
        </Suspense>
      </div>
    </header>
  );
}

async function LanguageSwitch() {
  const { locale, t } = await getT();
  return (
    <form action={setLanguage} className="ml-auto pl-3">
      <input type="hidden" name="locale" value={locale === "zh" ? "en" : "zh"} />
      <button
        type="submit"
        aria-label={t.lang.switchLabel}
        className="rounded-full border border-brand-200 px-3 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50"
      >
        {t.lang.switchTo}
      </button>
    </form>
  );
}
