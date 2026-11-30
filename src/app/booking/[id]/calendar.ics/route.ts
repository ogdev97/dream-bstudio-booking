import { getBooking } from "@/db/queries";
import { STUDIO_NAME } from "@/lib/config";
import { bookingRef } from "@/lib/booking-ref";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export async function GET(_req: Request, ctx: RouteContext<"/booking/[id]/calendar.ics">) {
  const { id } = await ctx.params;
  const booking = await getBooking(id);
  if (!booking || booking.status === "cancelled") return new Response("Not found", { status: 404 });

  const end = new Date(booking.startsAt.getTime() + 60 * 60 * 1000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dream.B Studio//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@dreamb-studio-booking`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(booking.startsAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${STUDIO_NAME} visit`,
    `DESCRIPTION:Booking reference ${bookingRef(booking.id)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="dreamb-visit-${bookingRef(booking.id)}.ics"`,
    },
  });
}
