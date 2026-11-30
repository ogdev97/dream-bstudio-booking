import type { Metadata } from "next";
import { Suspense } from "react";
import { getT } from "@/lib/locale";
import { AdminNav } from "./admin-nav";
import { AutoRefresh } from "./auto-refresh";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

async function LocalizedNav() {
  const { t } = await getT();
  return <AdminNav t={t.adminNav} />;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
      <Suspense fallback={<div className="mb-6 h-10 border-b border-brand-100" />}>
        <LocalizedNav />
      </Suspense>
      <AutoRefresh seconds={60} />
      {children}
    </main>
  );
}
