import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 py-16">
      <div className="rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-brand-600">Admin</p>
        <h1 className="mt-1 mb-6 text-xl font-semibold">Sign in with your user key</h1>
        <LoginForm />
      </div>
    </main>
  );
}
