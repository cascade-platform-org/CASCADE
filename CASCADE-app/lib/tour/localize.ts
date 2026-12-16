/**
 * The words of a tour step in the editor's language.
 *
 * A step's anchor, side and gate are code, written once in the tour files; only
 * its title, body and wait hint are text. A language other than English
 * supplies those in a table keyed by tour and by the step's English title, and
 * `localize.test.ts` fails when a step has no entry — so a step added or
 * retitled in English cannot silently show English in another language.
 */

import type { Locale } from "@/lib/i18n/locale";
import { IT_TOUR_STEPS } from "@/lib/i18n/it/tour-steps";
import type { TourStep, TourStepTable, TourStepText } from "@/lib/tour/types";

export const TOUR_STEP_TABLES: Partial<Record<Locale, TourStepTable>> = { it: IT_TOUR_STEPS };

export function localizeTourStep(tourId: string, step: TourStep, locale: Locale): TourStepText {
  return (
    TOUR_STEP_TABLES[locale]?.[tourId]?.[step.title] ?? {
      title: step.title,
      body: step.body,
      waitHint: step.waitHint,
    }
  );
}
