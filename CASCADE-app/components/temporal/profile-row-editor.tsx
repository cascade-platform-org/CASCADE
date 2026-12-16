"use client";

/**
 * ProfileRowEditor — what a profile row acts on: one Element or a filter, the
 * field path and the op. The values per period are the row's cells in the
 * Timeline grid.
 */

import { useMemo, useState } from "react";
import { Copy, Trash2, X } from "lucide-react";
import { nanoid } from "nanoid";
import { useTemporalSimulationStore } from "@/store/temporal-simulation-store";
import { useProjectDataStore } from "@/store/project-data-store";
import { explainers } from "@/lib/temporal-simulation-explainers";
import { firesEvery } from "@/lib/timeline-plan";
import { OPERAND_FACTORS, hasFactors, valueFitsOp } from "@/lib/schemas/attribute-operation";
import type { ProfileRow } from "@/lib/temporal-simulation-text";
import { NumberInput } from "@/components/ui/number-input";
import { OpSelect, TargetModeToggle, TargetPicker } from "./operation-target";
import { Field, SmallButton, TextBackedInput, describeRow, formatPath, inputCls, parsePath, parseValue, usePlan } from "./fields";
import { useMessages } from "@/lib/i18n";

export function ProfileRowEditor({ row, onClose, onSelect }: { row: ProfileRow; onClose: () => void; onSelect: (id: string) => void }) {
  const { updateProfile, updateRow } = useTemporalSimulationStore.getState();
  const plan = usePlan();
  const labels = useMemo(() => plan.periods.map((p) => p.label), [plan]);
  const rt = useMessages().temporal.row;

  function edit(patch: Partial<Omit<ProfileRow, "id" | "values">>) {
    updateRow(row.id, (r) => {
      Object.assign(r, patch);
      // An emptied factor leaves the row, so the document holds no `undefined` key.
      for (const key of OPERAND_FACTORS) if (key in patch && patch[key] === undefined) delete r[key];
    });
    describeRow({ ...row, ...patch });
  }

  return (
    <div className="rounded-lg border border-blue-200 p-3 dark:border-blue-900" onFocus={() => describeRow(row)}>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{rt.title}</span>
        <span className="text-[11px] text-zinc-400">{rt.subtitle}</span>
        <span className="flex-1" />
        <button
          type="button"
          title={rt.duplicate}
          className="text-zinc-400 hover:text-blue-600"
          onClick={() => {
            const copy = { ...row, id: nanoid() };
            updateProfile((rows) => { rows.splice(rows.findIndex((r) => r.id === row.id) + 1, 0, copy); });
            onSelect(copy.id);
          }}
        >
          <Copy size={12} />
        </button>
        <button
          type="button"
          title={rt.remove}
          className="text-zinc-400 hover:text-red-600"
          onClick={() => updateProfile((rows) => { rows.splice(rows.findIndex((r) => r.id === row.id), 1); })}
        >
          <Trash2 size={12} />
        </button>
        <button type="button" title={rt.close} className="text-zinc-400 hover:text-zinc-700" onClick={onClose}>
          <X size={12} />
        </button>
      </div>

      <div className="grid grid-cols-[auto_2fr_1fr_2fr] items-end gap-2">
        <Field label={rt.appliesTo}>
          <TargetModeToggle target={row} onChange={edit} />
        </Field>
        <Field label={rt.path}>
          <TextBackedInput
            key={`${row.id}-path`}
            initial={formatPath(row.path)}
            placeholder="supply_capacity, water"
            onCommit={(t) => edit({ path: parsePath(t) })}
          />
        </Field>
        <Field label={rt.op}>
          <OpSelect value={row.op} onChange={(op) => edit({ op })} />
        </Field>
        <Field label={rt.of}>
          <TextBackedInput
            key={`${row.id}-of`}
            initial={row.of ? formatPath(row.of) : ""}
            placeholder="properties, opening_balance"
            onCommit={(t) => edit({ of: parsePath(t).length ? parsePath(t) : undefined })}
          />
        </Field>
      </div>

      <FactorPickers row={row} onChange={edit} />

      <ValueWriter row={row} labels={labels} />

      <div className="mt-2">
        {/* FilterEditor explains its own change, so a filter edit skips `describeRow`. */}
        <TargetPicker
          target={row}
          onExplain={useTemporalSimulationStore.getState().explain}
          onChange={(patch) => (patch.where ? updateRow(row.id, (r) => { r.where = patch.where; }) : edit(patch))}
        />
      </div>
    </div>
  );
}

/**
 * The row's other operand factors: a Parameter of this Simulation and a Series
 * of the project. A name not (or no longer) declared stays selectable, so the
 * Check can say what is missing instead of the choice vanishing.
 */
function FactorPickers({ row, onChange }: { row: ProfileRow; onChange: (patch: Partial<Pick<ProfileRow, "parameter" | "series">>) => void }) {
  const parameters = useTemporalSimulationStore((s) => s.parameters);
  const series = useProjectDataStore((s) => s.series);
  const rt = useMessages().temporal.row;
  const options = (names: string[], current: string | undefined) => (current && !names.includes(current) ? [...names, current] : names);
  return (
    <div className="mt-2 grid grid-cols-2 gap-2">
      <Field label={rt.parameter}>
        <select className={inputCls} value={row.parameter ?? ""} onChange={(e) => onChange({ parameter: e.target.value || undefined })}>
          <option value="">{rt.none}</option>
          {options(parameters.map((p) => p.name), row.parameter).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </Field>
      <Field label={rt.series}>
        <select className={inputCls} value={row.series ?? ""} onChange={(e) => onChange({ series: e.target.value || undefined })}>
          <option value="">{rt.none}</option>
          {options(series.map((x) => x.name), row.series).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </Field>
    </div>
  );
}

/**
 * The value the op uses, written into a span of the row's cells: From, To and
 * every N periods (the N-th, 2N-th… of the span, as for a Phase Event). The
 * cells stay the row's values; this only fills them.
 */
function ValueWriter({ row, labels }: { row: ProfileRow; labels: string[] }) {
  const { explain, writeCells } = useTemporalSimulationStore.getState();
  const [value, setValue] = useState("");
  const [chosenFrom, setFrom] = useState(labels[0] ?? "");
  const [chosenTo, setTo] = useState(labels[labels.length - 1] ?? "");
  const [every, setEvery] = useState(1);
  const rt = useMessages().temporal.row;

  // A choice the Timeline no longer has (a renamed or removed Step) falls back to its end,
  // and the selects show what Write will use.
  const from = labels.includes(chosenFrom) ? chosenFrom : labels[0] ?? "";
  const to = labels.includes(chosenTo) ? chosenTo : labels[labels.length - 1] ?? "";
  const start = Math.max(0, labels.indexOf(from));
  const end = labels.indexOf(to);
  // The From…To periods N, 2N, 3N…, as a Phase Event's every N counts its Step's periods.
  const span = labels.slice(start, end + 1).filter((_, k) => firesEvery(k, every));
  const parsed = value.trim() === "" ? undefined : parseValue(value);
  const problem =
    parsed === undefined ? rt.typeFirst
      : !valueFitsOp(row.op, parsed) ? rt.needsNumber(row.op)
        : hasFactors(row) && typeof parsed !== "number" ? rt.factorNumber
        : span.length === 0 ? rt.emptySpan : null;
  const describe = () => explain(explainers().explainProfileWrite(row.op, value, span));

  return (
    <div className="mt-2 rounded-md bg-zinc-50 p-2 dark:bg-zinc-800/60" onFocus={(e) => { e.stopPropagation(); describe(); }}>
      <div className="grid grid-cols-[1.2fr_1fr_1fr_0.6fr_auto] items-end gap-2">
        <Field label={hasFactors(row) ? rt.factor(row.op) : rt.value(row.op)}>
          <input className={inputCls} value={value} placeholder={row.op === "mul" ? "1.02" : "120"} onChange={(e) => setValue(e.target.value)} />
        </Field>
        <Field label={rt.from}>
          <select className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)}>
            {labels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </Field>
        <Field label={rt.to}>
          <select className={inputCls} value={to} onChange={(e) => setTo(e.target.value)}>
            {labels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </Field>
        <Field label={rt.every}>
          <NumberInput min={1} className={inputCls} value={every} onChange={(v) => setEvery(Math.max(1, Math.floor(v)))} />
        </Field>
        <div className="flex gap-1 pb-px">
          <SmallButton
            tone="accent"
            disabled={problem !== null}
            title={problem ?? rt.writeTitle(span.length)}
            onClick={() => { writeCells(row.id, span.map((l) => [l, parsed])); describe(); }}
          >
            {rt.write}
          </SmallButton>
          <SmallButton disabled={span.length === 0} title={rt.clearTitle} onClick={() => { writeCells(row.id, span.map((l) => [l, undefined])); describe(); }}>
            {rt.clear}
          </SmallButton>
        </div>
      </div>
      <p className="mt-1 text-[10px] text-zinc-500">
        {problem ?? rt.writes(span.length, span.length <= 6 ? span.join(", ") : `${span.slice(0, 3).join(", ")} … ${span[span.length - 1]}`, row.op === "set" && span.length > 1)}
      </p>
    </div>
  );
}
