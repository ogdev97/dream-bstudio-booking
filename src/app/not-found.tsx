import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-brand-600">404</p>
        <h1 className="mt-1 text-lg font-semibold">We couldn&apos;t find that page</h1>
        <p className="mt-2 text-sm text-muted">
          The link may be mistyped, or the booking may no longer exist.
        </p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700">
          Book a visit
        </Link>
      </div>
    </main>
  );
}
