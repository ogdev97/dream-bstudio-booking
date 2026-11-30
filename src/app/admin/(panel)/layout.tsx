import type { Metadata } from "next";
import { AdminNav } from "./admin-nav";
import { AutoRefresh } from "./auto-refresh";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
      <AdminNav />
      <AutoRefresh seconds={60} />
      {children}
    </main>
  );
}
