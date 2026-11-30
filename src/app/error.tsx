"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const TEXT = {
  en: { title: "Something went wrong", body: "We couldn't load this page. Please try again in a moment.", code: "Error code", retry: "Try again", home: "Home" },
  zh: { title: "出了点问题", body: "页面加载失败，请稍后再试。", code: "错误代码", retry: "重试", home: "首页" },
};

const readLang = () => (/(?:^|; )lang=zh(?:;|$)/.test(document.cookie) ? "zh" : "en");

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const lang = useSyncExternalStore(() => () => {}, readLang, () => "en" as const);
  const t = TEXT[lang];

  return (
    <main lang={lang} className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {t.body}
        </p>
        {error.digest && <p className="mt-2 text-xs text-muted">{t.code}: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            {t.retry}
          </button>
          <Link href="/" className="rounded-full border border-brand-300 px-6 py-2.5 font-semibold text-brand-700 hover:bg-brand-50">
            {t.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
