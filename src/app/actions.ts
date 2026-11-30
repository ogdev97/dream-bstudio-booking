"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getFacts, insertBooking, SlotTakenError } from "@/db/queries";
import { bookingInput } from "@/lib/customer";
import { isBookableDate, slotStart } from "@/lib/dates";
import { daySlots } from "@/lib/slots";

export type BookingFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "phone" | "instagram", string>>;
  values?: { name: string; phone: string; instagram: string };
  slotGone?: boolean;
};

export async function createBooking(
  _prev: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { name: raw.name ?? "", phone: raw.phone ?? "", instagram: raw.instagram ?? "" };
  const parsed = bookingInput.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: BookingFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "name" || key === "phone" || key === "instagram") && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    if (Object.keys(fieldErrors).length === 0) {
      return { error: "That time isn't available. Please pick another.", slotGone: true, values };
    }
    return { fieldErrors, values };
  }

  const { date, hour, name, phone, instagram } = parsed.data;
  if (!isBookableDate(date)) {
    return { error: "Bookings open from tomorrow up to 30 days ahead.", slotGone: true, values };
  }

  const slot = daySlots(date, await getFacts(date, date)).find((s) => s.hour === hour);
  if (!slot || slot.status !== "free") {
    return { error: "Sorry, that time was just taken. Please pick another.", slotGone: true, values };
  }

  let id: string;
  try {
    ({ id } = await insertBooking({ startsAt: slotStart(date, hour), name, phone, instagram }));
  } catch (err) {
    if (err instanceof SlotTakenError) {
      return { error: "Sorry, that time was just taken. Please pick another.", slotGone: true, values };
    }
    console.error("createBooking failed", err);
    return { error: "Something went wrong saving your booking. Please try again.", values };
  }

  revalidatePath("/");
  redirect(`/booking/${id}`);
}
