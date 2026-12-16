"use client";

/**
 * inspector/edge-inspector.tsx — Inspector panel for a single selected Edge.
 *
 * Sections: Identity · Functionality · Capacity · Vulnerability Levels ·
 *           Rules · Properties
 */

import { useCallback } from "react";
import { Database } from "lucide-react";
import { useCanvasStore } from "@/store/canvas-store";
import { useConfigStore, selectN, selectScaleLevels } from "@/store/config-store";
import { isVulnerabilityEvent } from "@/lib/event-application";
import { useShallow } from "zustand/react/shallow";
import { editElement } from "@/lib/element-edit";
import type { Edge } from "@/lib/schemas/network";
import { Section, Field, NumberInput, Toggle, vulnHint } from "./primitives";
import { CauseBanner } from "./cause-banner";
import { StockEditor, toggleStock } from "./stock-editor";
import { RulesEditor, PropertiesEditor } from "./editors";
import { brandColor } from "@/lib/brand";
import { useMessages } from "@/lib/i18n";

export function EdgeInspector({ edge }: { edge: Edge }) {
  const allNodes = useCanvasStore((s) => s.nodes);
  const n = useConfigStore(selectN);
  const scaleLevels = useConfigStore(useShallow(selectScaleLevels));
  const events = useConfigStore(useShallow((s) => s.config.events.filter(isVulnerabilityEvent)));
  const ins = useMessages().inspector;

  // Every edit is undoable; a run of edits to one field is one undo step (lib/element-edit.ts).
  const patch = useCallback(
    (partial: Partial<Edge>) => editElement("edge", edge.id, partial),
    [edge.id],
  );

  /** An edit of the edge's condition (Functionality, its time, damage, repair time). */
  const patchCondition = useCallback(
    (partial: Partial<Edge>, label?: string) =>
      editElement("edge", edge.id, partial, { label, updateType: "manual_functionality_update" }),
    [edge.id],
  );

  const srcLabel = allNodes[edge.source]?.label ?? edge.source;
  const tgtLabel = allNodes[edge.target]?.label ?? edge.target;

  return (
    <div className="overflow-y-auto">
      <CauseBanner element={edge} n={n} allNodes={allNodes} events={events} />

      <Section title={ins.sections.identity} defaultOpen>
        <div className="text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-medium">{srcLabel}</span>
          <span className="mx-1 text-zinc-400">→</span>
          <span className="font-medium">{tgtLabel}</span>
        </div>
      </Section>

      <Section title={ins.sections.functionality} defaultOpen>
        <Field label={ins.functionalityRange(n)}>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={1}
              max={n}
              value={edge.functionality}
              onChange={(e) =>
                patchCondition(
                  { functionality: Number(e.target.value) },
                  "Manual edge functionality edit",
                )
              }
              className="flex-1 accent-blue-500"
            />
            <span
              className="min-w-[2rem] rounded px-1.5 py-0.5 text-center text-xs font-medium text-white"
              style={{
                backgroundColor:
                  scaleLevels.find((l) => l.level === edge.functionality)?.color ?? brandColor("neutral", 400),
              }}
            >
              {edge.functionality}
            </span>
          </div>
        </Field>
        <Field label={ins.functionalityTimeHours}>
          <NumberInput
            value={edge.functionality_time}
            min={0}
            onChange={(v) =>
              patchCondition({ functionality_time: v }, "Manual edge functionality_time edit")
            }
          />
        </Field>
        <div className="mb-2">
          <Toggle
            value={edge.direct_damage ?? false}
            onChange={(v) => patchCondition({ direct_damage: v })}
            label={ins.directDamageShort}
          />
        </div>
        {edge.direct_damage && (
          <Field label={ins.expectedRepairTime}>
            <NumberInput
              value={edge.expected_repair_time}
              min={0}
              onChange={(v) => patchCondition({ expected_repair_time: v })}
            />
          </Field>
        )}
      </Section>

      {/* Same name as the node field: an edge only ever passes flow through,
          which is exactly what a node's Throughput Capacity means. */}
      <Section title={ins.sections.capacities}>
        <Field
          label={ins.edgeThroughput}
          hint={ins.edgeThroughputHint}
        >
          {typeof edge.capacity === "object" ? (
            <StockEditor stock={edge.capacity} storageAllowed={false} onChange={(capacity) => patch({ capacity })} />
          ) : (
            <NumberInput value={edge.capacity} min={0} onChange={(v) => patch({ capacity: v })} />
          )}
          <button
            type="button"
            className="mt-1 flex items-center gap-1 text-[11px] text-blue-600 hover:underline dark:text-blue-400"
            onClick={() =>
              patch({ capacity: toggleStock(edge.capacity ?? 0) })
            }
          >
            <Database size={11} />
            {typeof edge.capacity === "object" ? ins.backToNumber : ins.edgeMakeStock}
          </button>
        </Field>
      </Section>

      {events.length > 0 && (
        <Section title={ins.sections.vulnerability}>
          {events.map((ev) => {
            const level = edge.vulnerability_levels?.[ev.id] ?? 0;
            return (
              <Field key={ev.id} label={ev.label}>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={n - 1}
                    value={level}
                    onChange={(e) =>
                      patch({
                        vulnerability_levels: {
                          ...(edge.vulnerability_levels ?? {}),
                          [ev.id]: Number(e.target.value),
                        },
                      })
                    }
                    className="flex-1 accent-orange-500"
                  />
                  <span className="min-w-[1.5rem] text-right text-xs text-zinc-600 dark:text-zinc-400">
                    {level}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-zinc-400">{vulnHint(level, n)}</div>
              </Field>
            );
          })}
        </Section>
      )}

      <Section title={ins.sections.rules}>
        <RulesEditor
          rules={edge.rules ?? []}
          onChange={(rules, step) => editElement("edge", edge.id, { rules }, step ? { label: step, coalesce: false } : {})}
        />
      </Section>

      <Section title={ins.sections.properties}>
        <PropertiesEditor
          properties={edge.properties ?? {}}
          onChange={(properties) => patch({ properties })}
        />
      </Section>
    </div>
  );
}
