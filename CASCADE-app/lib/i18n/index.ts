/**
 * The editor's interface text, one typed dictionary per language.
 *
 * `en` is the reference: `Messages` is its type, and `it` must satisfy it, so a
 * string added in English fails the build until Italian has it too. A message
 * that needs a value is a function (`(n: number) => string`), which is how
 * plurals and word order stay right in each language without a template parser.
 *
 * Components read text with `useMessages()`; code outside React (a warning
 * built in `lib/`) reads `getMessages()`, the language current at the call.
 */

import { useLocaleStore } from "@/store/locale-store";
import type { Locale } from "./locale";
import { en, type Messages } from "./en";
import { it } from "./it";

export type { Messages } from "./en";

const DICTIONARIES: Record<Locale, Messages> = { en, it };

export function messagesFor(locale: Locale): Messages {
  return DICTIONARIES[locale];
}

/** The text of the language the editor is in now (outside React). */
export function getMessages(): Messages {
  return DICTIONARIES[useLocaleStore.getState().locale];
}

/** The text of the language the editor is in; re-renders when it changes. */
export function useMessages(): Messages {
  return DICTIONARIES[useLocaleStore((s) => s.locale)];
}
