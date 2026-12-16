import { describe, expect, it } from "vitest";
import { TOURS, TOUR_IDS } from "@/lib/tour/registry";
import { TOUR_STEP_TABLES } from "@/lib/tour/localize";

describe("tour step translations", () => {
  for (const [locale, table] of Object.entries(TOUR_STEP_TABLES)) {
    for (const id of TOUR_IDS) {
      it(`${locale}: every step of "${id}" has its text, and a wait hint where English has one`, () => {
        for (const step of TOURS[id].steps) {
          const text = table?.[id]?.[step.title];
          expect(text, `${locale}/${id}: "${step.title}"`).toBeDefined();
          expect(text!.title.trim()).not.toBe("");
          expect(text!.body.trim()).not.toBe("");
          expect(Boolean(text!.waitHint), `${locale}/${id}: wait hint of "${step.title}"`).toBe(Boolean(step.waitHint));
        }
      });
      it(`${locale}: "${id}" has no entry for a step that no longer exists`, () => {
        const titles = new Set<string>(TOURS[id].steps.map((s) => s.title));
        expect(Object.keys(table?.[id] ?? {}).filter((t) => !titles.has(t))).toEqual([]);
      });
    }
  }
});
