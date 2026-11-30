"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DayFullError, getFacts, insertBooking, SlotTakenError } from "@/db/queries";
import { bookingInput } from "@/lib/customer";
import { isBookableDate, slotStart } from "@/lib/dates";
import type { Dict } from "@/lib/i18n";
import { getT } from "@/lib/locale";
import { daySlots } from "@/lib/slots";

export type BookingFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "phone" | "instagram", string>>;
  values?: { name: string; phone: string; instagram: string };
  slotGone?: boolean;
};

type ErrorKey = keyof Dict["formErrors"];

export async function createBooking(
  _prev: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const { t } = await getT();
  const msg = (key: string) => t.formErrors[key as ErrorKey] ?? key;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { name: raw.name ?? "", phone: raw.phone ?? "", instagram: raw.instagram ?? "" };
  const gone = (key: ErrorKey): BookingFormState => ({ error: msg(key), slotGone: true, values });
  const parsed = bookingInput.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: BookingFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "name" || key === "phone" || key === "instagram") && !fieldErrors[key]) {
        fieldErrors[key] = msg(issue.message);
      }
    }
    if (Object.keys(fieldErrors).length === 0) return gone("slotUnavailable");
    return { fieldErrors, values };
  }

  const { date, hour, name, phone, instagram } = parsed.data;
  if (!isBookableDate(date)) return gone("outsideWindow");

  const slot = daySlots(date, await getFacts(date, date)).find((s) => s.hour === hour);
  if (slot?.status === "full") return gone("dayFull");
  if (!slot || slot.status !== "free") return gone("slotTaken");

  let id: string;
  try {
    ({ id } = await insertBooking(date, { startsAt: slotStart(date, hour), name, phone, instagram }));
  } catch (err) {
    if (err instanceof SlotTakenError) return gone("slotTaken");
    if (err instanceof DayFullError) return gone("dayFull");
    console.error("createBooking failed", err);
    return { error: msg("saveFailed"), values };
  }

  revalidatePath("/");
  redirect(`/booking/${id}`);
}
