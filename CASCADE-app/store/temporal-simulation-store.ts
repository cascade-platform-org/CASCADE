/**
 * temporal-simulation-store.ts — the project's Temporal Simulations (ADR-0019)
 * and the window's state.
 *
 * A project keeps any number of Temporal Simulations (`simulations`, what
 * `Project.temporal_simulations` holds, so they reach file, autosave and sync
 * through canvas-store's `toProject()`, like the Scorecard); the window edits
 * the SELECTED one (`selectedId`). Two forms of it: the DRAFT (`timeline`,
 * `profile` rows, `metrics`, `scope`) is what the window edits, where profile
 * rows and Metric ids exist for the grid; its saved document is the list entry.
 * Every definition edit saves the draft into the list when it passes the
 * schema; otherwise `unsaved` says why and the list keeps the last valid
 * document. That rule keeps a half-written row from ever producing a project
 * file that would fail to load.
 *
 * One run at a time: while a run is computing or shown, the definition, the
 * selection and the list are all read-only.
 *
 * A project without a Temporal Simulation shows a starter Timeline, saved on
 * its first edit. Nothing here touches the canvas, the history or the engine.
 * Every action also sets the `explanation` the window shows.
 */

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { current, type Draft } from "immer";
import { nanoid } from "nanoid";
import { FIRST_SIMULATION_ID, STANDARD_METRICS, type CalendarUnit, type Timeline, type Phase, type SimulationScope, type Step, type StandardMetric, type StoredTemporalSimulation, type Parameter } from "@/lib/schemas/temporal-simulation";
import { checkDoc, docToDraft, draftToDoc, type MetricEntry, type ProfileRow, type SimulationDraft } from "@/lib/temporal-simulation-text";
import { periodState, walkPeriods, type RunRecord } from "@/lib/step-operator";
import type { GraphSnapshot } from "@/lib/schemas/network";
import type { ComparedRun } from "@/lib/temporal-comparison";
import { explainers, type Explanation } from "@/lib/temporal-simulation-explainers";
import { renameSeriesIn } from "@/lib/series-edit";
import { runWithSnapshots } from "@/lib/history-entry";

export type SimTab = "timeline" | "run" | "compare" | "metrics" | "series" | "text";

interface TemporalSimulationState {
  open: boolean;
  tab: SimTab;
  timeline: Timeline;
  profile: ProfileRow[];
  metrics: MetricEntry[];
  /** The standard Metrics the Run table shows, before the project's own. */
  standardMetrics: StandardMetric[];
  /** Every Propagation of a run uses it; `canvas` is the Canvas a local run propagates. */
  scope: SimulationScope;
  canvas?: string;
  /** Named numbers its operations read (ADR-0019, revised 2026-10-12). */
  parameters: Parameter[];
  /** `Project.temporal_simulations`: each Simulation's last draft that passed the schema. */
  simulations: StoredTemporalSimulation[];
  /** The Simulation the window edits and Run runs; not in `simulations` until its first valid edit. */
  selectedId: string;
  /** Why the draft is not saved into the project (schema errors); empty when it is. */
  unsaved: string[];
  /**
   * A run is computing or shown (the Run View): every definition writer below is
   * refused, and canvas-store refuses model writes, until End run or Reset.
   */
  running: boolean;
  /** While the run computes: Propagations done of the plan's total, and the period reached. */
  runProgress: { done: number; total: number; label: string } | null;
  /** The finished run, in memory only (ADR-0019 §3); null while computing or with no run. */
  runRecord: RunRecord | null;
  /** Why the last run stopped (cancel, budget, engine error); cleared by the next run. */
  runError: string | null;
  /** The period the Run View shows (1-based), and its reconstructed state, which the canvas paints. */
  selectedPeriod: number;
  shown: GraphSnapshot | null;
  display: "functionality" | "level";
  levelReading: "level" | "change";
  explanation: Explanation;
  /** Counts the refusals a shown run caused; each one makes every End run button pulse. */
  endRunCue: number;
  /** While a comparison computes: Propagations done of the total, and the Simulation and period reached. */
  compareProgress: { done: number; total: number; label: string } | null;
  /**
   * The last comparison's runs, in memory only, with the Simulations list they
   * were run from (a newer list means the definitions changed since).
   */
  comparison: { runs: ComparedRun[]; from: StoredTemporalSimulation[] } | null;

  openWindow: () => void;
  closeWindow: () => void;
  /** The project's Simulations, selecting the first; the starter when it has none (project load, new project). */
  loadFromProject: (simulations: StoredTemporalSimulation[] | undefined) => void;
  /** The saved list as an undo or a redo gives it back; the window shows the selected one from it. */
  restoreSimulations: (simulations: StoredTemporalSimulation[]) => void;
  /** Edit another Simulation; a draft that never passed the schema is dropped. */
  selectSimulation: (id: string) => void;
  /** A new starter Simulation, saved and selected. */
  addSimulation: () => void;
  /** A copy of the selected Simulation's saved document, named "… (copy)", saved and selected. */
  duplicateSimulation: () => void;
  /** Remove one; the selection moves to a neighbour, or to a new starter when none is left. */
  deleteSimulation: (id: string) => void;
  /** Global, or local on one Canvas. */
  setScope: (scope: SimulationScope, canvas?: string) => void;
  setTab: (tab: SimTab) => void;
  explain: (e: Explanation) => void;
  updateTimeline: (fn: (t: Timeline) => void) => void;
  updateProfile: (fn: (rows: ProfileRow[]) => void) => void;
  /** Change one profile row in place; an unknown id does nothing. */
  updateRow: (id: string, fn: (row: ProfileRow) => void) => void;
  /** Write cells of one row; undefined empties a cell. */
  writeCells: (id: string, cells: [label: string, value: ProfileRow["values"][string] | undefined][]) => void;
  updateMetrics: (fn: (rows: MetricEntry[]) => void) => void;
  updateParameters: (fn: (parameters: Parameter[]) => void) => void;
  /** Rename a Parameter, and every profile row of this Simulation that reads it. Events keep their own names. */
  renameParameter: (from: string, to: string) => void;
  /** A Series was renamed: every Simulation's profile operations, and the draft's rows, follow. */
  renameSeriesReferences: (from: string, to: string) => void;
  /** Show or hide one standard Metric. */
  showStandardMetric: (metric: StandardMetric, shown: boolean) => void;
  /** Replace the whole draft — the Text tab's Apply. */
  replaceDraft: (d: SimulationDraft) => void;
  beginRun: (total: number) => void;
  setRunProgress: (done: number, label: string) => void;
  /** The run finished: show its first period. */
  finishRun: (record: RunRecord) => void;
  /** The run stopped: nothing is kept, the model is shown again. */
  failRun: (message: string) => void;
  /** Leave the Run View (End run, or Reset). The model never changed, so nothing is reverted. */
  endRun: () => void;
  selectPeriod: (n: number) => void;
  setDisplay: (d: "functionality" | "level") => void;
  setLevelReading: (r: "level" | "change") => void;
  /** Something the run blocks was used: point at End run. */
  cueEndRun: () => void;
  beginCompare: (total: number) => void;
  setCompareProgress: (done: number, label: string) => void;
  /** The comparison finished, or stopped: `runs` holds what it computed. */
  finishCompare: (runs: ComparedRun[], from: StoredTemporalSimulation[]) => void;
}

export const newPhase = (propagate: boolean): Phase => ({ events: [], propagate });

export const newStep = (label: string, unit: CalendarUnit): Step => ({
  label,
  unit,
  repeat: 1,
  phases: [newPhase(true)],
});

const STARTER_TIMELINE: Timeline = {
  name: "Example — one year, monthly, with a settlement Phase",
  steps: [
    {
      label: "2023-01",
      unit: "month",
      repeat: 12,
      phases: [newPhase(true), newPhase(false)],
    },
  ],
};

const starterDraft = (): SimulationDraft => ({ timeline: structuredClone(STARTER_TIMELINE), profile: [], metrics: [], standardMetrics: [...STANDARD_METRICS], scope: "global", parameters: [] });

const newSimulationId = () => `simulation-${nanoid(8)}`;

type State = Draft<TemporalSimulationState>;

/** After a definition edit: save the draft into the list if it passes the schema, else say why not. */
function save(s: State) {
  const checked = checkDoc(draftToDoc(current(s)));
  if (!checked.ok) {
    s.unsaved = checked.errors;
    return;
  }
  const doc = { id: s.selectedId, ...checked.doc };
  const i = s.simulations.findIndex((x) => x.id === s.selectedId);
  if (i >= 0) s.simulations[i] = doc;
  else s.simulations.push(doc);
  s.unsaved = [];
}

/** Show one draft in the window: a saved Simulation, or the starter. */
function showDraft(s: State, id: string, draft: SimulationDraft) {
  s.selectedId = id;
  s.timeline = draft.timeline;
  s.profile = draft.profile;
  s.metrics = draft.metrics;
  s.standardMetrics = draft.standardMetrics;
  s.scope = draft.scope;
  if (draft.canvas === undefined) delete s.canvas;
  else s.canvas = draft.canvas;
  s.parameters = draft.parameters;
  s.unsaved = [];
}

/** Select the saved Simulation `id`. */
const showSaved = (s: State, doc: StoredTemporalSimulation) => showDraft(s, doc.id, docToDraft(doc, nanoid));

function leaveRun(s: State) {
  s.running = false;
  s.runProgress = null;
  s.runRecord = null;
  s.shown = null;
  s.display = "functionality";
}

/** Run a definition edit, refused while a run is shown (ADR-0019 §1), whatever the caller. */
const editing = (fn: (s: State) => void) => (s: State) => {
  if (s.running) { s.endRunCue++; return; }
  fn(s);
  save(s);
};

/** Change the list or the selection, refused while a run is shown: the run belongs to the selected Simulation. */
const listing = (fn: (s: State) => void) => (s: State) => {
  if (s.running) { s.endRunCue++; return; }
  fn(s);
};

export const useTemporalSimulationStore = create<TemporalSimulationState>()(
  immer((set, get) => {
  /**
   * A change to the saved Temporal Simulations as one undo step (ADR-0017, revised 2026-10-19): typing in one
   * field folds into one step, a list change (add, duplicate, delete) is a step of its own. An edit the schema
   * refuses changes no saved Simulation, so it records nothing.
   */
  const recorded = (label: string, write: () => void, coalesce: "auto" | undefined = "auto") =>
    runWithSnapshots({ model: () => ({ temporal_simulations: get().simulations }) }, write, label, { updateType: "model_update", ...(coalesce ? { coalesce } : {}) });
  const edit = () => `Edit Temporal Simulation "${get().timeline.name || get().selectedId}"`;
  return {
    open: false,
    tab: "timeline",
    ...starterDraft(),
    simulations: [],
    selectedId: FIRST_SIMULATION_ID,
    unsaved: [],
    running: false,
    runProgress: null,
    runRecord: null,
    runError: null,
    selectedPeriod: 1,
    shown: null,
    display: "functionality",
    levelReading: "level",
    explanation: explainers().EXPLAIN_INTRO,
    endRunCue: 0,
    compareProgress: null,
    comparison: null,

    openWindow: () => set((s) => { s.open = true; s.explanation = explainers().EXPLAIN_INTRO; }),
    closeWindow: () => set((s) => { s.open = false; }),
    restoreSimulations: (simulations) => set((s) => {
      s.simulations = simulations;
      // The window shows the selected Simulation as the list now holds it, or the first.
      const doc = simulations.find((x) => x.id === s.selectedId) ?? simulations[0];
      if (doc) showSaved(s, doc);
      else showDraft(s, FIRST_SIMULATION_ID, starterDraft());
    }),
    loadFromProject: (simulations) => set((s) => {
      s.simulations = simulations ?? [];
      if (s.simulations.length > 0) showSaved(s, s.simulations[0]);
      else showDraft(s, FIRST_SIMULATION_ID, starterDraft());
      leaveRun(s);
      s.runError = null;
      s.comparison = null;
    }),
    selectSimulation: (id) => set(listing((s) => {
      const doc = s.simulations.find((x) => x.id === id);
      if (doc) showSaved(s, doc);
    })),
    addSimulation: () => recorded("Add a Temporal Simulation", () => set(listing((s) => {
      showDraft(s, newSimulationId(), { ...starterDraft(), timeline: { ...structuredClone(STARTER_TIMELINE), name: "New Temporal Simulation" } });
      save(s);
    })), undefined),
    duplicateSimulation: () => recorded(`Duplicate ${edit().slice("Edit ".length)}`, () => set(listing((s) => {
      const doc = s.simulations.find((x) => x.id === s.selectedId);
      if (!doc) return;
      const copy = structuredClone(current(doc));
      showSaved(s, { ...copy, id: newSimulationId(), timeline: { ...copy.timeline, name: `${copy.timeline.name} (copy)` } });
      save(s);
    })), undefined),
    deleteSimulation: (id) => recorded(`Delete Temporal Simulation "${get().simulations.find((x) => x.id === id)?.timeline.name ?? id}"`, () => set(listing((s) => {
      const i = s.simulations.findIndex((x) => x.id === id);
      if (i < 0) return;
      s.simulations.splice(i, 1);
      if (s.selectedId !== id) return;
      const next = s.simulations[Math.min(i, s.simulations.length - 1)];
      if (next) showSaved(s, next);
      else showDraft(s, newSimulationId(), starterDraft());
    })), undefined),
    setScope: (scope, canvas) => recorded(edit(), () => set(editing((s) => {
      s.scope = scope;
      if (scope === "local" && canvas !== undefined) s.canvas = canvas;
      if (scope === "global") delete s.canvas;
    }))),
    setTab: (tab) => set((s) => { s.tab = tab; }),
    explain: (e) => set((s) => { s.explanation = e; }),
    // Definition writers.
    updateTimeline: (fn) => recorded(edit(), () => set(editing((s) => fn(s.timeline)))),
    updateProfile: (fn) => recorded(edit(), () => set(editing((s) => fn(s.profile)))),
    updateRow: (id, fn) => recorded(edit(), () => set(editing((s) => {
      const row = s.profile.find((r) => r.id === id);
      if (row) fn(row);
    }))),
    writeCells: (id, cells) => recorded(edit(), () => set(editing((s) => {
      const row = s.profile.find((r) => r.id === id);
      if (row) for (const [label, value] of cells) { if (value === undefined) delete row.values[label]; else row.values[label] = value; }
    }))),
    updateMetrics: (fn) => recorded(edit(), () => set(editing((s) => fn(s.metrics)))),
    updateParameters: (fn) => recorded(edit(), () => set(editing((s) => fn(s.parameters)))),
    renameSeriesReferences: (from, to) => set((s) => {
      s.simulations = renameSeriesIn(current(s).simulations, from, to);
      for (const row of s.profile) if (row.series === from) row.series = to;
    }),
    renameParameter: (from, to) => recorded(edit(), () => set(editing((s) => {
      for (const p of s.parameters) if (p.name === from) p.name = to;
      for (const row of s.profile) if (row.parameter === from) row.parameter = to;
    }))),
    showStandardMetric: (metric, shown) => recorded(edit(), () => set(editing((s) => {
      // Kept in the standard order, so the table's columns never move.
      s.standardMetrics = STANDARD_METRICS.filter((m) => (m === metric ? shown : s.standardMetrics.includes(m)));
    }))),
    replaceDraft: (d) => recorded(edit(), () => set(editing((s) => {
      s.timeline = d.timeline;
      s.profile = d.profile;
      s.metrics = d.metrics;
      s.standardMetrics = d.standardMetrics;
      s.scope = d.scope;
      if (d.canvas === undefined) delete s.canvas;
      else s.canvas = d.canvas;
      s.parameters = d.parameters;
    }))),
    beginRun: (total) => set((s) => {
      leaveRun(s);
      s.running = true;
      s.runError = null;
      s.runProgress = { done: 0, total, label: "" };
    }),
    setRunProgress: (done, label) => set((s) => { if (s.runProgress) s.runProgress = { ...s.runProgress, done, label }; }),
    finishRun: (record) => set((s) => {
      s.runProgress = null;
      s.runRecord = record;
      s.selectedPeriod = 1;
      s.shown = periodState(record, 1);
    }),
    failRun: (message) => set((s) => { leaveRun(s); s.runError = message; }),
    endRun: () => set((s) => leaveRun(s)),
    selectPeriod: (n) => {
      // Walk from the shown period, outside the draft: the cost is the periods between.
      const { runRecord, shown, selectedPeriod } = get();
      if (!runRecord || !shown || n < 1 || n > runRecord.periods.length) return;
      const next = walkPeriods(runRecord, shown, selectedPeriod, n);
      set((s) => { s.selectedPeriod = n; s.shown = next; });
    },
    setDisplay: (d) => set((s) => { s.display = d; }),
    setLevelReading: (r) => set((s) => { s.levelReading = r; }),
    cueEndRun: () => set((s) => { s.endRunCue++; }),
    beginCompare: (total) => set((s) => { s.compareProgress = { done: 0, total, label: "" }; }),
    setCompareProgress: (done, label) => set((s) => { if (s.compareProgress) s.compareProgress = { ...s.compareProgress, done, label }; }),
    finishCompare: (runs, from) => set((s) => {
      s.compareProgress = null;
      s.comparison = { runs, from };
    }),
  };
  }),
);

// The project has unsaved changes whenever its Simulations change, as for an
// Element edit (canvas-store). Deferred import: ui-store is not needed at load.
if (typeof window !== "undefined") {
  useTemporalSimulationStore.subscribe((state, prev) => {
    if (state.simulations !== prev.simulations) {
      void import("@/store/ui-store").then(({ useUiStore }) => useUiStore.getState().markDirty());
    }
  });
}
