"use client";

import { Plus, Trash2 } from "lucide-react";
import { nanoid } from "nanoid";
import { useCanvasStore } from "@/store/canvas-store";
import { useTemporalSimulationStore } from "@/store/temporal-simulation-store";
import { matchElements } from "@/lib/element-filter";
import { explainers } from "@/lib/temporal-simulation-explainers";
import { AggregateSchema, ComparisonSchema, STANDARD_METRICS, type Metric } from "@/lib/schemas/temporal-simulation";
import type { MetricEntry } from "@/lib/temporal-simulation-text";
import { NumberInput } from "@/components/ui/number-input";
import { FilterEditor } from "./filter-editor";
import { Field, SmallButton, TextBackedInput, formatPath, inputCls, parsePath } from "./fields";
import { useMessages } from "@/lib/i18n";

export function MetricsTab() {
  const metrics = useTemporalSimulationStore((s) => s.metrics);
  const update = useTemporalSimulationStore((s) => s.updateMetrics);
  const explain = useTemporalSimulationStore((s) => s.explain);
  const standard = useTemporalSimulationStore((s) => s.standardMetrics);
  const showStandard = useTemporalSimulationStore((s) => s.showStandardMetric);
  const t = useMessages().temporal;
  const mt = t.metrics;

  const describe = (m: Metric) => explain(explainers().explainMetric(m, matchElements(m.target, useCanvasStore.getState()).length));

  function edit(i: number, patch: Partial<Metric>) {
    const next = { ...metrics[i].metric, ...patch };
    update((ms) => { ms[i].metric = next; });
    describe(next);
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
        <p className="mb-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200">{mt.standard}</p>
        {STANDARD_METRICS.map((m) => (
          <label key={m} className="flex items-start gap-2 py-0.5 text-xs" title={explainers().STANDARD_METRIC_TEXT[m]}>
            <input
              type="checkbox"
              className="mt-0.5"
              checked={standard.includes(m)}
              onChange={(e) => { showStandard(m, e.target.checked); explain(explainers().explainStandardMetric(m, e.target.checked)); }}
            />
            <span>
              <span className="font-medium text-zinc-700 dark:text-zinc-200">{t.columns[m]}</span>
              <span className="ml-1.5 text-zinc-500">{explainers().STANDARD_METRIC_TEXT[m]}</span>
            </span>
          </label>
        ))}
      </div>

      {metrics.map(({ id, metric: m }, i) => (
        <div key={id} className="space-y-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700" onFocus={() => describe(m)}>
          <div className="grid grid-cols-[2fr_2fr_auto] items-end gap-2">
            <Field label={mt.name}>
              <input className={inputCls} value={m.name} onChange={(e) => edit(i, { name: e.target.value })} />
            </Field>
            <Field label={mt.path}>
              <TextBackedInput key={`${id}-path`} initial={formatPath(m.path)} placeholder="supply_capacity, hours, level" onCommit={(text) => edit(i, { path: parsePath(text) })} />
            </Field>
            <SmallButton tone="danger" onClick={() => update((ms) => { ms.splice(i, 1); })}><Trash2 size={11} /></SmallButton>
          </div>
          {/* FilterEditor explains its own change, so this skips `describe`. */}
          <FilterEditor onExplain={explain} value={m.target} onChange={(target) => update((ms) => { ms[i].metric.target = target; })} />
          <div className="grid grid-cols-4 gap-2">
            <Field label={mt.read}>
              <select className={inputCls} value={m.read} onChange={(e) => edit(i, { read: e.target.value as Metric["read"], phase: undefined })}>
                <option value="state">{mt.readState}</option>
                <option value="change">{mt.readChange}</option>
              </select>
            </Field>
            <Field label={mt.phase}>
              <NumberInput
                min={1}
                className={inputCls}
                disabled={m.read !== "change"}
                placeholder={mt.wholePeriod}
                value={m.phase}
                onChange={(phase) => edit(i, { phase })}
                onClear={() => edit(i, { phase: undefined })}
              />
            </Field>
            <Field label={mt.aggregate}>
              <select className={inputCls} value={m.aggregate} onChange={(e) => edit(i, { aggregate: e.target.value as Metric["aggregate"] })}>
                {AggregateSchema.options.map((a) => <option key={a} value={a}>{mt.aggregates[a]}</option>)}
              </select>
            </Field>
            {m.aggregate === "percentile" ? (
              <Field label={mt.percentile}>
                <NumberInput min={0} max={100} className={inputCls} value={m.percentile ?? 50} onChange={(v) => edit(i, { percentile: v })} />
              </Field>
            ) : <span />}
            <Field label={mt.keepValues} className="col-span-2">
              <div className="flex gap-1">
                <select
                  className={`${inputCls} w-16`}
                  value={m.value_filter?.cmp ?? ""}
                  onChange={(e) => edit(i, { value_filter: e.target.value ? { cmp: ComparisonSchema.parse(e.target.value), value: m.value_filter?.value ?? 0 } : undefined })}
                >
                  <option value="">{mt.all}</option>
                  {ComparisonSchema.options.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <NumberInput
                  className={inputCls}
                  disabled={!m.value_filter}
                  value={m.value_filter?.value}
                  onChange={(v) => m.value_filter && edit(i, { value_filter: { cmp: m.value_filter.cmp, value: v } })}
                />
              </div>
            </Field>
          </div>
        </div>
      ))}
      <SmallButton
        tone="accent"
        onClick={() => {
          const entry: MetricEntry = {
            id: nanoid(),
            metric: { name: "", target: { kind: "node" }, path: ["functionality"], read: "state", aggregate: "mean" },
          };
          update((ms) => { ms.push(entry); });
          describe(entry.metric);
        }}
      >
        <Plus size={11} /> {mt.add}
      </SmallButton>
      <p className="text-[11px] text-zinc-400">{mt.footer}</p>
    </div>
  );
}
