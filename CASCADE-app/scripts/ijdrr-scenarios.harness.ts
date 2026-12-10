/**
 * scripts/ijdrr-scenarios.harness.ts — replay the IJDRR case-study scenarios
 * without a browser and record what the paper reports about them.
 *
 * Like shapley-export.harness.ts this is not a second implementation: every
 * state comes from the modules the app runs (`applyEventToSnapshot`,
 * `passTime`, `buildPropagationPayload`, `mergeUpdatesIntoSnapshot`,
 * `computeOperativityScore`) and from the live engine. It only replaces the
 * clicking: load the sample, fire the Event, propagate, optionally let time pass
 * and propagate again, then write every node's Functionality, Functionality Time
 * and the Operativity Score under the three weightings of §3.1.
 *
 * Run (see package.json → harness:ijdrr-scenarios):
 *
 *   # backend, from CASCADE-backend/ — DATABASE_URL blank runs auth-free
 *   DATABASE_URL= uvicorn main:app --host 127.0.0.1 --port 8123
 *
 *   # then, from CASCADE-app/
 *   SCENARIOS_OUT=/tmp/ijdrr-scenarios.json npm run harness:ijdrr-scenarios
 *
 * Needs a live engine, so it is never part of `npm test`.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";

import { mergeUpdatesIntoSnapshot } from "@/lib/element-update";
import { applyEventToSnapshot, passTime } from "@/lib/event-application";
import { buildPropagationPayload } from "@/lib/propagation-payload";
import { computeOperativityScore } from "@/lib/scorecard-utils";
import type { ModelConfiguration } from "@/lib/schemas/config";
import type { GraphSnapshot, Project } from "@/lib/schemas/network";

const DIR = "samples/public";
const OUT = process.env.SCENARIOS_OUT ?? "/tmp/ijdrr-scenarios.json";
const API = process.env.SCENARIOS_API ?? "http://127.0.0.1:8123";
/** When set, every figure state is also written here as a loadable project file (see ijdrr-figures.mjs). */
const STATES = process.env.SCENARIOS_STATES;
const WEIGHTS = ["constant", "importance", "cost_of_disservice_per_day"] as const;

type Bundle = { project: Project; config: ModelConfiguration };

/** One recorded state: every node's level and countdown, Ω per weighting, and the engine's served ratios. */
function record(snapshot: GraphSnapshot, n: number, servedRatio: Record<string, Record<string, number>> = {}) {
  const nodes = Object.fromEntries(
    Object.values(snapshot.nodes).map((nd) => [
      nd.label ?? nd.id,
      { functionality: nd.functionality ?? n, functionality_time: nd.functionality_time ?? 0 },
    ]),
  );
  const omega = Object.fromEntries(WEIGHTS.map((w) => [w, computeOperativityScore(snapshot, n, w)]));
  const labelOf = (id: string) => snapshot.nodes[id]?.label ?? id;
  const served = Object.fromEntries(
    Object.entries(servedRatio).map(([key, r]) => [labelOf(key), r]),
  );
  return { omega, nodes, served };
}

describe("IJDRR scenario harness", () => {
  it("replays the case-study scenarios", { timeout: 30 * 60 * 1000 }, async () => {
    const load = (file: string): Bundle => JSON.parse(readFileSync(`${DIR}/${file}`, "utf8")) as Bundle;
    const base = load("Palmanova_Complete.json");
    const improved = load("Palmanova_Complete_water_improvement.json");
    const n = base.config.functionality_scale.length;

    /** The last run's served ratios: consumer → category → delivered ÷ demand. */
    let lastServed: Record<string, Record<string, number>> = {};
    async function propagate(bundle: Bundle, snapshot: GraphSnapshot): Promise<GraphSnapshot> {
      const payload = buildPropagationPayload({
        project: { ...bundle.project, nodes: snapshot.nodes, edges: snapshot.edges },
        config: bundle.config,
        scope: "global",
        activeCanvasId: null,
      });
      const res = await fetch(`${API}/api/propagate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${await res.text()}`);
      const result = await res.json();
      lastServed = (result.served_ratio ?? {}) as Record<string, Record<string, number>>;
      return mergeUpdatesIntoSnapshot(snapshot, result.updates);
    }

    /** Save one state as a project file the app can open, for the figure export. */
    function saveState(name: string, bundle: Bundle, s: GraphSnapshot) {
      if (!STATES) return;
      mkdirSync(STATES, { recursive: true });
      const project = { ...bundle.project, nodes: s.nodes, edges: s.edges };
      // The icons the paper's layer maps use, so every figure reads alike.
      const icons: Record<string, string> = { relevants: "Tag" };
      const categories = bundle.config.categories.map((c) => ({ ...c, icon: icons[c.name] ?? c.icon }));
      writeFileSync(`${STATES}/${name}.json`, JSON.stringify({ project, config: { ...bundle.config, categories } }));
    }

    const snap = (b: Bundle): GraphSnapshot => ({ nodes: b.project.nodes, edges: b.project.edges, canvases: b.project.canvases });

    /** Fire an Event, propagate, and optionally pass `hours` and propagate again. */
    async function scenario(bundle: Bundle, eventId: string, hours?: number, name = eventId) {
      const event = bundle.config.events.find((e) => e.id === eventId);
      if (!event) throw new Error(`no Event ${eventId}`);
      const direct = applyEventToSnapshot(snap(bundle), event, n).snapshot;
      const propagated = await propagate(bundle, direct);
      saveState(`${name}-direct`, bundle, direct);
      saveState(`${name}-propagated`, bundle, propagated);
      const out: Record<string, unknown> = {
        direct: record(direct, n),
        propagated: record(propagated, n, lastServed),
      };
      if (hours !== undefined) {
        const jumped = passTime(propagated, hours, "temporal-jump").snapshot;
        const after = await propagate(bundle, jumped);
        out[`after_${hours}h`] = record(after, n, lastServed);
      }
      return out;
    }

    /** The §4.3.2 shortage: Electric Source at the middle level, optionally with Palmanova prioritised. */
    async function shortage(prioritise: boolean) {
      const nodes = { ...base.project.nodes };
      const byLabel = (label: string) => Object.values(nodes).find((nd) => nd.label === label)!;
      const source = byLabel("Electric Source");
      nodes[source.id] = { ...source, functionality: n - 1 };
      if (prioritise) {
        const feeder = byLabel("Palmanova electric");
        const profiles = feeder.category_dependency_profiles ?? {};
        nodes[feeder.id] = {
          ...feeder,
          category_dependency_profiles: { ...profiles, power: { ...profiles.power, priority: 6 } },
        };
      }
      const bundle: Bundle = { ...base, project: { ...base.project, nodes } };
      const start = { ...snap(bundle), nodes };
      const propagated = await propagate(bundle, start);
      saveState(prioritise ? "electric_shortage_prioritised" : "electric_shortage", bundle, propagated);
      return { direct: record(start, n), propagated: record(propagated, n, lastServed) };
    }

    const vulnerabilities = Object.fromEntries(
      [...Object.values(base.project.nodes), ...Object.values(base.project.edges)]
        .map((el) => ["label" in el && el.label ? el.label : el.id, Object.fromEntries(Object.entries(el.vulnerability_levels ?? {}).filter(([, v]) => v))])
        .filter(([, v]) => Object.keys(v as object).length > 0),
    );

    /** The §4.3.1 follow-ups: the hardened junction plus one further change. */
    const improvedWith = (label: string, change: (nd: Project["nodes"][string]) => Partial<Project["nodes"][string]>): Bundle => {
      const nodes = { ...improved.project.nodes };
      const nd = Object.values(nodes).find((x) => x.label === label)!;
      nodes[nd.id] = { ...nd, ...change(nd) };
      return { ...improved, project: { ...improved.project, nodes } };
    };
    const alsoSanMarco = improvedWith("San Marco water", (nd) => ({
      vulnerability_levels: Object.fromEntries(Object.entries(nd.vulnerability_levels ?? {}).filter(([k]) => k !== "flood")),
    }));

    // The undisturbed network, for the ranking figures.
    saveState("undisturbed", base, snap(base));
    // The undisturbed network on its map, for the all-layers figure.
    saveState("baseline", { ...base, project: { ...base.project, canvases: base.project.canvases.map((c) => ({ ...c, georeferenced: true })) } }, snap(base));

    const results = {
      functionality_levels: n,
      baseline: record(snap(base), n),
      vulnerabilities,
      strong_earthquake: await scenario(base, "strong_earthquake"),
      flood: await scenario(base, "flood", 48),
      digital_attack: await scenario(base, "digital_attack"),
      flood_water_improvement: await scenario(improved, "flood", 48, "flood_water_improvement"),
      flood_also_san_marco_hardened: await scenario(alsoSanMarco, "flood", 48, "flood_also_san_marco_hardened"),
      electric_shortage: await shortage(false),
      electric_shortage_prioritised: await shortage(true),
    };
    writeFileSync(OUT, JSON.stringify(results, null, 2));
    process.stdout.write(`wrote ${OUT}\n`);
  });
});
