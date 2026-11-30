"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "../actions";

export function LoginForm({ t }: { t: { key: string; submit: string; submitting: string } }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="key" className="mb-1 block text-sm font-medium">
          {t.key}
        </label>
        <input
          id="key"
          name="key"
          type="password"
          required
          autoComplete="current-password"
          placeholder="dbs_…"
          aria-invalid={state.error ? true : undefined}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}
