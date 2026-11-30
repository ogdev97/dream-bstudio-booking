import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getT } from "@/lib/locale";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function LoginContent() {
  await connection();
  const { locale, t } = await getT();
  return (
    <main lang={locale} className="mx-auto w-full max-w-sm flex-1 px-4 py-16">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-brand-600">{t.login.eyebrow}</p>
        <h1 className="mt-1 mb-6 text-xl font-semibold">{t.login.heading}</h1>
        <LoginForm t={{ key: t.login.key, submit: t.login.submit, submitting: t.login.submitting }} />
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-sm flex-1 px-4 py-16" />}>
      <LoginContent />
    </Suspense>
  );
}
