"use client";

/**
 * Moves the editor from English (what the static export pre-rendered) to the
 * remembered or browser language once mounted. Renders nothing.
 */

import { useEffect } from "react";
import { initialLocale, LOCALE_STORAGE_KEY } from "@/lib/i18n/locale";
import { useLocaleStore } from "@/store/locale-store";

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function LocaleSync() {
  useEffect(() => {
    const browser = navigator.languages?.length ? navigator.languages : [navigator.language];
    useLocaleStore.getState().adoptLocale(initialLocale(readStored(), browser));
  }, []);
  return null;
}
