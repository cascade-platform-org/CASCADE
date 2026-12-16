"use client";

/**
 * AiMenu — the Topbar's "AI" button: one entry for the three windows that work
 * with an LLM or an agent (LLM Design, ADR-0022; Agent, ADR-0024; Expectations,
 * ADR-0023). The button opens a small menu; each item opens its window, which
 * flies back into this button on close (`AI_ANCHOR_ID`). The windows are
 * rendered here too, so the Topbar mounts one component for all three.
 *
 * The Agent badge (Proposals waiting) and the paired dot live on the AI button,
 * so a waiting Proposal is visible with the menu closed.
 */

import { useState } from "react";
import { Bot, Braces, ChevronDown, ListChecks, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { AI_ANCHOR_ID } from "@/lib/ui-anchors";
import { useMessages } from "@/lib/i18n";
import { useUiStore } from "@/store/ui-store";
import { useAgentStore } from "@/store/agent-store";
import { ModelTextWindow } from "@/components/model-text/model-text-window";
import { AgentWindow } from "@/components/agent/agent-window";
import { ExpectationsWindow } from "@/components/expectations/expectations-window";

export function AiMenu({ buttonClassName }: { buttonClassName: string }) {
  const [open, setOpen] = useState(false);
  const pending = useAgentStore((s) => s.proposals.filter((p) => p.status === "pending").length);
  const paired = useAgentStore((s) => s.agents.some((a) => a.approved));
  const m = useMessages();
  const ui = useUiStore.getState();

  const items = [
    { id: "llm", icon: <Braces size={14} />, label: m.modelText.title, hint: m.topbar.aiItems.llmDesign, onClick: ui.toggleLlmDesign },
    {
      id: "agent",
      icon: <Bot size={14} className={paired ? "text-success" : undefined} />,
      label: m.agent.title,
      hint: pending > 0 ? m.topbar.aiPending(pending) : m.topbar.aiItems.agent,
      onClick: ui.toggleAgent,
    },
    { id: "expectations", icon: <ListChecks size={14} />, label: m.expectations.title, hint: m.topbar.aiItems.expectations, onClick: ui.toggleExpectations },
  ];

  return (
    <div className="relative">
      <button
        id={AI_ANCHOR_ID}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        title={m.topbar.aiTitle}
        onClick={() => setOpen((v) => !v)}
        className={buttonClassName}
      >
        <span className="relative">
          <Sparkles size={15} className={paired ? "text-success" : undefined} />
          {pending > 0 && (
            <span className="absolute -right-1.5 -top-1.5 rounded-full bg-accent px-1 text-[9px] font-semibold leading-3 text-white">{pending}</span>
          )}
        </span>
        <span className="hidden text-xs sm:inline">{m.topbar.ai}</span>
        <ChevronDown size={11} className={cn("transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-72 rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => { setOpen(false); item.onClick(); }}
                className="flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-700"
              >
                <span className="mt-0.5 text-zinc-500 dark:text-zinc-400">{item.icon}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-zinc-800 dark:text-zinc-100">{item.label}</span>
                  <span className="block text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">{item.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <ModelTextWindow />
      <AgentWindow />
      <ExpectationsWindow />
    </div>
  );
}
