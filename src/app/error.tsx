"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">
          We couldn&apos;t load this page. Please try again in a moment.
        </p>
        {error.digest && <p className="mt-2 text-xs text-muted">Error code: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full border border-brand-300 px-6 py-2.5 font-semibold text-brand-700 hover:bg-brand-50">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
