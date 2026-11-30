"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-fetch server data every `seconds` so new bookings appear without a reload. */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
