import "server-only";
import { cookies, headers } from "next/headers";
import { getDictionary, isLocale, LOCALE_COOKIE, localeFromAcceptLanguage, type Locale } from "./i18n";

/** The visitor's language: their saved choice, else their browser's preference. */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}

export async function getT() {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}
