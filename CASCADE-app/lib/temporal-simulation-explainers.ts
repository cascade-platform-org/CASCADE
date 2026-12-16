/**
 * temporal-simulation-explainers.ts — the "What this will do" texts of the
 * Temporal Simulation window, in the language the editor is in.
 *
 * The texts live in one module per language (`lib/temporal-explainers/`):
 * English is the reference, and the table below fails the build if another
 * language misses an export or changes a signature. A text is read when a
 * control is pressed, so `explainers()` takes the language current at the call.
 */

import { useLocaleStore } from "@/store/locale-store";
import type { Locale } from "@/lib/i18n/locale";
import * as en from "@/lib/temporal-explainers/en";
import * as it from "@/lib/temporal-explainers/it";

export type { Explanation } from "@/lib/temporal-explainers/en";

type TemporalExplainers = typeof en;

const BY_LOCALE: Record<Locale, TemporalExplainers> = { en, it };

export function explainers(): TemporalExplainers {
  return BY_LOCALE[useLocaleStore.getState().locale];
}
