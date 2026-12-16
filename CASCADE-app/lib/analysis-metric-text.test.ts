import { describe, expect, it } from "vitest";
import { ANALYSIS_METRICS } from "@/lib/analysis-metrics";
import { messagesFor } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locale";

describe("Analysis Metric text", () => {
  for (const locale of LOCALES.filter((l) => l !== "en")) {
    it(`${locale} names and describes every metric, and explains every weight`, () => {
      const table = messagesFor(locale).analysis.metrics;
      for (const m of ANALYSIS_METRICS) {
        expect(table[m.id], `${locale}: ${m.id}`).toBeDefined();
        if ("weightMeaning" in m && m.weightMeaning) expect(table[m.id].weightMeaning, `${locale}: ${m.id} weight`).toBeTruthy();
      }
    });
  }
});
