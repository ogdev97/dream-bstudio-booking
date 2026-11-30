/** Short, human-friendly reference from a booking id, e.g. "DB-3F9A2C". */
export const bookingRef = (id: string) => `DB-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
