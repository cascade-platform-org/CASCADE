"use client";

/**
 * TextTab — the whole Temporal Simulation definition as JSON, for bulk edits
 * and LLM round-trips. Apply validates with the same schema the other tabs
 * edit through; errors block, project-reference problems only warn.
 */

import { copyText, useLlmCopy } from "@/components/model-text/llm-copy";
import { useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { AlertTriangle, Check, ClipboardCopy, Bot, RotateCcw, Upload } from "lucide-react";
import { nanoid } from "nanoid";
import { useCanvasStore } from "@/store/canvas-store";
import { useConfigStore } from "@/store/config-store";
import { useProjectDataStore } from "@/store/project-data-store";
import { useTemporalSimulationStore } from "@/store/temporal-simulation-store";
import { useUiStore } from "@/store/ui-store";
import { useAnalysisStore } from "@/store/analysis-store";
import {
  FORMAT_REFERENCE,
  docToDraft,
  docWarnings,
  draftToDoc,
  llmContext,
  parseDocText,
  serializeDoc,
} from "@/lib/temporal-simulation-text";
import { explainers } from "@/lib/temporal-simulation-explainers";
import { Notices, SmallButton } from "./fields";
import { useMessages } from "@/lib/i18n";

export function TextTab() {
  const draft = useTemporalSimulationStore(
    useShallow((s) => ({ timeline: s.timeline, profile: s.profile, metrics: s.metrics, standardMetrics: s.standardMetrics, scope: s.scope, canvas: s.canvas, parameters: s.parameters })),
  );
  const { explain, replaceDraft } = useTemporalSimulationStore.getState();
  const running = useTemporalSimulationStore((s) => s.running);
  // Config and the model are read when a button is used; this tab does not re-render on their changes.
  const doc = useMemo(() => draftToDoc(draft), [draft]);
  const currentText = useMemo(() => serializeDoc(doc), [doc]);
  const [text, setText] = useState(currentText);
  const [result, setResult] = useState<{ errors: string[]; warnings: string[]; applied: boolean } | null>(null);
  const [showRef, setShowRef] = useState(false);
  const tt = useMessages().temporal.text;
  const dirty = text !== currentText;

  function check(apply: boolean) {
    const parsed = parseDocText(text);
    if (!parsed.ok) {
      setResult({ errors: parsed.errors, warnings: [], applied: false });
      explain(explainers().explainApply(parsed.errors.length, 0));
      return;
    }
    const warnings = docWarnings(parsed.doc, useConfigStore.getState().config.events, useCanvasStore.getState(), useConfigStore.getState().config.functionality_scale.length, useProjectDataStore.getState().series);
    if (apply) {
      const draft = docToDraft(parsed.doc, nanoid);
      replaceDraft(draft);
      // The scope is the one Propagate, Simulate and Analyse share.
      if (draft.scope !== useUiStore.getState().propagationScope) {
        useUiStore.getState().setPropagationScope(draft.scope);
        useAnalysisStore.getState().setScope(draft.scope);
      }
      // Show the text the definition now serialises to, so the tab reads "Matches the definition".
      setText(serializeDoc(draftToDoc(draft)));
      explain(explainers().explainApply(0, warnings.length));
    }
    setResult({ errors: [], warnings, applied: apply });
  }

  const { copyForLlm, notice } = useLlmCopy();

  return (
    <div className="flex h-full flex-col gap-2">
      {notice}
      <div className="flex flex-wrap items-center gap-2">
        <SmallButton onClick={() => { void copyText(text, tt.copyWhat); explain(explainers().EXPLAIN_COPY); }}><ClipboardCopy size={11} /> {tt.copy}</SmallButton>
        <SmallButton onClick={() => { copyForLlm(() => llmContext(doc, useConfigStore.getState().config, useCanvasStore.getState(), useProjectDataStore.getState().series), tt.copyLlmWhat); explain(explainers().EXPLAIN_COPY_LLM); }}>
          <Bot size={11} /> {tt.copyLlm}
        </SmallButton>
        <span className="flex-1" />
        <SmallButton disabled={!dirty || running} onClick={() => { setText(currentText); setResult(null); }}><RotateCcw size={11} /> {tt.revert}</SmallButton>
        <SmallButton onClick={() => check(false)}><Check size={11} /> {tt.check}</SmallButton>
        <SmallButton tone="accent" disabled={!dirty || running} onClick={() => check(true)}><Upload size={11} /> {tt.apply}</SmallButton>
      </div>

      <textarea
        spellCheck={false}
        readOnly={running}
        value={text}
        onChange={(e) => { setText(e.target.value); setResult(null); }}
        onPaste={() => setResult(null)}
        className="min-h-[260px] flex-1 resize-none rounded-md border border-zinc-200 bg-white p-2 font-mono text-[11px] leading-4 text-zinc-800 focus:border-blue-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
      />
      <p className="text-[11px] text-zinc-400">
        {tt.pasteHint} <code>```json</code> {tt.pasteHintBlock} {dirty ? tt.edited : tt.matches}{" "}
        {tt.eventsVia} <span className="font-medium">LLM Design</span> {tt.inTopbar}
      </p>

      {result && <Notices tone="error" items={result.errors} />}
      {result && result.errors.length === 0 && (
        <div className="max-h-32 overflow-y-auto rounded-md border border-zinc-200 p-2 text-[11px] dark:border-zinc-700">
          <p className="mb-1 font-medium text-green-700 dark:text-green-400">{tt.result(result.applied, result.warnings.length)}</p>
          {result.warnings.map((w, i) => <p key={i} className="flex gap-1 text-amber-800 dark:text-amber-300"><AlertTriangle size={11} className="mt-0.5 shrink-0" />{w}</p>)}
        </div>
      )}

      <button type="button" className="self-start text-[11px] text-blue-700 hover:underline dark:text-blue-400" onClick={() => setShowRef((v) => !v)}>
        {tt.reference(showRef)}
      </button>
      {showRef && <pre className="max-h-64 overflow-auto rounded-md bg-zinc-50 p-2 text-[10px] leading-4 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{FORMAT_REFERENCE}</pre>}
    </div>
  );
}
