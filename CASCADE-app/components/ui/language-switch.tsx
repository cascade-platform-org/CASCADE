"use client";

/**
 * IT EN — the interface language switch, in the Topbar and on the sign-in
 * screen. The choice is remembered by this browser (store/locale-store.ts).
 */

import { cn } from "@/lib/utils";
import { LOCALES } from "@/lib/i18n/locale";
import { useMessages } from "@/lib/i18n";
import { useLocaleStore } from "@/store/locale-store";

/** The order the switch shows them in: the two codes alone, Italian first. */
const SHOWN = [...LOCALES].reverse();

export function LanguageSwitch({ className }: { className?: string }) {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const m = useMessages();

  return (
    <div
      role="group"
      aria-label={m.common.language}
      title={m.topbar.switchLanguage}
      className={cn("flex items-center gap-0.5 text-xs", className)}
    >
      {SHOWN.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          aria-label={m.common.languageNames[l]}
          onClick={() => setLocale(l)}
          className={cn(
            "rounded px-1 py-0.5 uppercase",
            l === locale
              ? "font-semibold text-zinc-900 dark:text-zinc-100"
              : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
