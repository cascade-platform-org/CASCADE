/**
 * locale-store.ts — the language the editor speaks.
 *
 * A preference of this browser (localStorage), never part of a project: two
 * people can open the same file each in their own language. It starts in
 * English, the language the static export pre-renders, and `LocaleSync` moves
 * it to the remembered or browser language after mount, so the first client
 * render matches the HTML it hydrates.
 */

import { create } from "zustand";
import { LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n/locale";

interface LocaleStore {
  locale: Locale;
  /** Switch language and remember the choice for this browser. */
  setLocale: (locale: Locale) => void;
  /** Adopt a language without recording it as a choice (the startup guess). */
  adoptLocale: (locale: Locale) => void;
}

function applyToDocument(locale: Locale): void {
  if (typeof document !== "undefined") document.documentElement.lang = locale;
}

export const useLocaleStore = create<LocaleStore>((set) => ({
  locale: "en",
  setLocale: (locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      /* blocked storage: the switch still holds for this session */
    }
    applyToDocument(locale);
    set({ locale });
  },
  adoptLocale: (locale) => {
    applyToDocument(locale);
    set({ locale });
  },
}));
