import { z } from "zod";
import { SLOT_START_HOURS } from "./config";

/**
 * Normalise a Malaysian phone number to +60… form.
 * Accepts "012-345 6789", "60123456789", "+60 12 345 6789". Returns null if invalid.
 */
export function normalizeMyPhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith("0")) digits = `60${digits.slice(1)}`;
  if (!digits.startsWith("60")) return null;
  const national = digits.slice(2);
  // Mobile: 1X + 7-8 digits. Landline: 3-9 + 7-8 digits.
  if (!/^[1-9]\d{7,9}$/.test(national)) return null;
  return `+${digits}`;
}

/** Strip a leading @ and any profile URL; returns null if not a valid username. */
export function normalizeInstagram(input: string): string | null {
  let handle = input.trim();
  const fromUrl = handle.match(/instagram\.com\/([^/?#]+)/i);
  if (fromUrl) handle = fromUrl[1];
  handle = handle.replace(/^@/, "").toLowerCase();
  if (!/^(?!.*\.\.)(?!\.)[a-z0-9._]{1,30}(?<!\.)$/.test(handle)) return null;
  return handle;
}

export const bookingInput = z.object({
  date: z.iso.date(),
  hour: z.coerce
    .number()
    .int()
    .refine((h) => SLOT_START_HOURS.includes(h), "Pick one of the listed times."),
  name: z.string().trim().min(2, "Please enter your name.").max(80, "That name is too long."),
  phone: z
    .string()
    .transform((v, ctx) => {
      const phone = normalizeMyPhone(v);
      if (!phone) {
        ctx.addIssue({ code: "custom", message: "Enter a Malaysian phone number, e.g. 012-345 6789." });
        return z.NEVER;
      }
      return phone;
    }),
  instagram: z
    .string()
    .transform((v, ctx) => {
      const handle = normalizeInstagram(v);
      if (!handle) {
        ctx.addIssue({ code: "custom", message: "Enter your Instagram username, e.g. @dreamb.studio." });
        return z.NEVER;
      }
      return handle;
    }),
});

export type BookingInput = z.infer<typeof bookingInput>;
