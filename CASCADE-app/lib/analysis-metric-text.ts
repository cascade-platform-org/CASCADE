/**
 * An Analysis Metric's name, description and weight meaning in the editor's
 * language. English is the metric registry itself (`lib/analysis-metrics.ts`);
 * another language overrides by metric id (`analysis.metrics` in its messages),
 * and `analysis-metric-text.test.ts` checks it covers every metric.
 */

import type { Messages } from "@/lib/i18n";
import type { MetricText } from "@/lib/i18n/en/analysis";

export function metricText<M extends { id: string } & MetricText>(m: M, msgs: Messages): M {
  const t = msgs.analysis.metrics[m.id];
  return t ? ({ ...m, label: t.label, description: t.description, weightMeaning: t.weightMeaning ?? m.weightMeaning } as M) : m;
}
