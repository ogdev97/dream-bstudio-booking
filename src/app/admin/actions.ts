"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearFailures,
  MAX_FAILURES,
  recentFailures,
  recordFailure,
  setBookingStatus,
  setDayClosed,
  setHourClosed,
  type BookingStatus,
} from "@/db/admin-queries";
import { isUniqueViolation } from "@/db/queries";
import { keyMatchesHash } from "@/lib/admin-key";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { isStudioDate } from "@/lib/admin-calendar";
import { SLOT_START_HOURS } from "@/lib/config";

export type SignInState = { error?: string };

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const ip = await clientIp();
  if ((await recentFailures(ip)) >= MAX_FAILURES) {
    return { error: "Too many wrong keys. Please wait 10 minutes and try again." };
  }
  if (!process.env.ADMIN_KEY_HASH) {
    return { error: "Admin sign-in isn't set up yet: ADMIN_KEY_HASH is missing on the server." };
  }
  const key = String(formData.get("key") ?? "");
  if (!keyMatchesHash(key, process.env.ADMIN_KEY_HASH)) {
    await recordFailure(ip);
    return { error: "That key isn't valid." };
  }
  await clearFailures(ip);
  await startSession();
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

const STATUSES: BookingStatus[] = ["confirmed", "cancelled", "arrived", "no_show"];

export async function updateBookingStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as BookingStatus;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !STATUSES.includes(status)) return;
  try {
    await setBookingStatus(id, status);
  } catch (err) {
    // Restoring a cancelled booking whose hour was rebooked hits the unique index: leave it cancelled.
    if (!isUniqueViolation(err)) throw err;
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

export async function toggleDay(formData: FormData) {
  await requireAdmin();
  const date = formData.get("date");
  if (!isStudioDate(date)) return;
  await setDayClosed(date, formData.get("closed") === "true");
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

export async function toggleHour(formData: FormData) {
  await requireAdmin();
  const date = formData.get("date");
  const hour = Number(formData.get("hour"));
  if (!isStudioDate(date) || !SLOT_START_HOURS.includes(hour)) return;
  await setHourClosed(date, hour, formData.get("closed") === "true");
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}
