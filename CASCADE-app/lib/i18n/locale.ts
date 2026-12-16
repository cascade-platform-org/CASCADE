/**
 * The editor's interface languages, and how the first one is chosen.
 *
 * Pure: the caller hands in what it read from storage and from the browser, so
 * the choice is testable without a DOM. The vocabulary each language uses is
 * decided in CONTEXT.md (the `_IT_:` lines), never here.
 */

export const LOCALES = ["en", "it"] as const;
export type Locale = (typeof LOCALES)[number];

/** Where the person's choice is remembered: per browser, never per project. */
export const LOCALE_STORAGE_KEY = "cascade.locale";

function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * The language to start in: the person's earlier choice if there is one,
 * otherwise the first browser language we have, otherwise English.
 * `browser` is `navigator.languages` (BCP-47 tags such as "it-IT").
 */
export function initialLocale(stored: string | null, browser: readonly string[]): Locale {
  if (isLocale(stored)) return stored;
  for (const tag of browser) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return "en";
}
