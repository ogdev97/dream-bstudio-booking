import Link from "next/link";
import { Suspense } from "react";
import { getDictionary } from "@/lib/i18n";
import { getT } from "@/lib/locale";

export default function NotFound() {
  return (
    <Suspense fallback={<NotFoundCard t={getDictionary("en").notFound} />}>
      <LocalizedNotFound />
    </Suspense>
  );
}

async function LocalizedNotFound() {
  const { locale, t } = await getT();
  return <NotFoundCard t={t.notFound} lang={locale} />;
}

function NotFoundCard({ t, lang }: { t: ReturnType<typeof getDictionary>["notFound"]; lang?: string }) {
  return (
    <main lang={lang} className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-brand-600">404</p>
        <h1 className="mt-1 text-lg font-semibold">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.body}</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700">
          {t.cta}
        </Link>
      </div>
    </main>
  );
}
