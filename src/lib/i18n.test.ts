import { describe, expect, it } from "vitest";
import { dictionaries, formatDay, isLocale, localeFromAcceptLanguage } from "./i18n";

describe("i18n", () => {
  it("picks Chinese only when the browser prefers it", () => {
    expect(localeFromAcceptLanguage("zh-CN,zh;q=0.9,en;q=0.8")).toBe("zh");
    expect(localeFromAcceptLanguage("zh-Hans-MY")).toBe("zh");
    expect(localeFromAcceptLanguage("en-MY,zh;q=0.5")).toBe("en");
    expect(localeFromAcceptLanguage(null)).toBe("en");
  });

  it("validates locale values", () => {
    expect(isLocale("zh")).toBe(true);
    expect(isLocale("fr")).toBe(false);
  });

  it("formats dates in both languages", () => {
    expect(formatDay("en", "2026-12-05", "long")).toBe("Saturday, 5 December 2026");
    expect(formatDay("zh", "2026-12-05", "long")).toBe("2026年12月5日 星期六");
    expect(formatDay("zh", "2026-12-01", "month")).toBe("2026年12月");
  });

  it("has the same keys in English and Chinese", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === "object" && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k],
      );
    expect(keys(dictionaries.zh).sort()).toEqual(keys(dictionaries.en).sort());
  });
});
