"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createBooking, type BookingFormState } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

export function BookingForm({ date, hour, t }: { date: string; hour: number; t: Dict["form"] }) {
  const [state, action, pending] = useActionState<BookingFormState, FormData>(createBooking, {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="hour" value={hour} />

      {state.error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.error}{" "}
          {state.slotGone && (
            <Link href={`/?date=${date}`} className="font-semibold underline">
              {t.chooseAnother}
            </Link>
          )}
        </div>
      )}

      <Field
        label={t.name}
        name="name"
        autoComplete="name"
        placeholder={t.namePlaceholder}
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
      <Field
        label={t.phone}
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="012-345 6789"
        defaultValue={state.values?.phone}
        error={state.fieldErrors?.phone}
      />
      <Field
        label={t.instagram}
        name="instagram"
        autoComplete="off"
        autoCapitalize="none"
        placeholder="@yourname"
        defaultValue={state.values?.instagram}
        error={state.fieldErrors?.instagram}
      />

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

function Field({
  label,
  name,
  error,
  ...input
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 aria-invalid:border-red-400"
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
