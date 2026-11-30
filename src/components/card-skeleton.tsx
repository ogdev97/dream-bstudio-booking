export function CardSkeleton() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8" aria-busy="true">
      <div className="h-96 animate-pulse rounded-2xl border border-brand-100 bg-white" />
    </main>
  );
}
