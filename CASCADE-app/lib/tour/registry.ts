/**
 * registry.ts — every tour, declared once.
 *
 * A tour used to be spread over five files: its steps, its entry in the
 * runner's map, its launcher, its line in the User Manual, and its button on
 * the New Project screen. Adding one meant editing all five and keeping four
 * copies of its name in step. Here a tour is one entry, and the runner, the
 * launchers and both menus read it.
 *
 * `start` says what the tour needs on screen before it can begin:
 *   - `{ sample }` loads that worked example, replacing the open project;
 *   - `{ empty: true }` starts a fresh blank project instead.
 * Either way the open project is discarded, which is why its menus ask first
 * (`tourDiscards`).
 */

import { FIRST_RUN_TOUR, TOUR_SAMPLE_FILE } from "@/lib/tour/first-run-tour";
import { BUILD_MODEL_TOUR } from "@/lib/tour/build-model-tour";
import {
  CUSTOMIZE_PROPAGATION_TOUR,
  CUSTOMIZE_TOUR_SAMPLE_FILE,
} from "@/lib/tour/customize-propagation-tour";
import { PLATFORM_TOUR } from "@/lib/tour/platform-tour";
import type { TourStep } from "@/lib/tour/types";

/** A tour's name, its one-line blurb and its step text are interface text:
 *  they live in `lib/i18n` (`onboarding.tours`, `tourDiscards`, and the step
 *  tables `localizeTourStep` reads), so each language has its own. */
export interface TourDefinition {
  steps: TourStep[];
  /** What to put on screen first. */
  start: { sample: string } | { empty: true };
}

export const TOURS = {
  "first-run": {
    steps: FIRST_RUN_TOUR,
    start: { sample: TOUR_SAMPLE_FILE },
  },
  "build-model": {
    steps: BUILD_MODEL_TOUR,
    start: { empty: true },
  },
  customize: {
    steps: CUSTOMIZE_PROPAGATION_TOUR,
    // The *extended* example, not the one the other tours use: its two mutually
    // linked substations are what makes the Category Type switch visible at all
    // (see customize-propagation-tour.ts).
    start: { sample: CUSTOMIZE_TOUR_SAMPLE_FILE },
  },
  platform: {
    steps: PLATFORM_TOUR,
    start: { sample: TOUR_SAMPLE_FILE },
  },
} as const satisfies Record<string, TourDefinition>;

export type TourId = keyof typeof TOURS;

/** Menu order — the order a newcomer should meet them in. */
export const TOUR_IDS = Object.keys(TOURS) as TourId[];

/** The question a menu asks before a tour replaces the open project. */
export function tourDiscards(id: TourId, o: { opensSample: string; opensEmpty: string }): string {
  return "empty" in TOURS[id].start ? o.opensEmpty : o.opensSample;
}
