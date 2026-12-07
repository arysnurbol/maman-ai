export const locales = ["kk", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "kk";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** BCP-47 tags used for <html lang>, speech recognition and number formatting. */
export const localeTag: Record<Locale, string> = { kk: "kk-KZ", ru: "ru-RU" };

export const formatKzt = (value: number, lang: Locale) =>
  `${new Intl.NumberFormat(localeTag[lang]).format(Math.round(value))} ₸`;
