"use client";

/**
 * The Agent window's top section (ADR-0024): download the Agent Kit, pair this
 * tab with the Agent Bridge, approve or decline the agents that ask to connect,
 * and manage the personal tokens they connect with. A token is shown once, when
 * created; revoking it ends every connection made with it at the next attempt.
 */

import { useEffect, useState } from "react";
import JSZip from "jszip";
import { Download, Link2, Unlink, KeyRound, Copy, Trash2, Check, X } from "lucide-react";
import { SmallButton, inputCls } from "@/components/temporal/fields";
import { useAgentStore } from "@/store/agent-store";
import { useUiStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";
import { decideAgent, pairTab, unpairTab } from "@/lib/agent-bridge";
import { apiOrigin, createAgentToken, listAgentTokens, revokeAgentToken } from "@/lib/api-client";
import { agentKitFiles, claudeCodeCommand } from "@/lib/agent-kit";
import { currentBundle } from "@/lib/project-bundle";
import { ZIP_FILE, safeName, saveAs } from "@/lib/file-io";
import { copyText } from "@/components/model-text/llm-copy";
import type { AgentToken } from "@/lib/schemas/agent";
import { getMessages, useMessages } from "@/lib/i18n";

/** Build and download the Agent Kit for the open project. */
async function downloadKit() {
  const pushToast = useUiStore.getState().pushToast;
  try {
    const res = await fetch("/agent/cascade-mcp.mjs");
    if (!res.ok) throw new Error(`cascade-mcp.mjs: ${res.status}`);
    const bundle = currentBundle();
    const files = agentKitFiles(bundle, { apiOrigin: apiOrigin() }, await res.text());
    const zip = new JSZip();
    const root = `cascade-agent-kit-${safeName(bundle.project.meta.name)}`;
    for (const [path, content] of Object.entries(files)) zip.file(`${root}/${path}`, content);
    await saveAs(`${root}.zip`, await zip.generateAsync({ type: "blob" }), ZIP_FILE);
  } catch (e) {
    pushToast({ message: getMessages().agent.kitFailed(e instanceof Error ? e.message : String(e)), variant: "warning", durationMs: 4000 });
  }
}

/** How to connect an agent, in the order a person does it; what differs in local-only mode is said in place. */
function HowItWorks({ local }: { local: boolean }) {
  const command = claudeCodeCommand(apiOrigin(), local ? "local" : "<your token>");
  // Open until an agent has been here; after that the Proposals matter more than the steps.
  const h = useMessages().agent.how;
  const [firstTime] = useState(() => useAgentStore.getState().activity.length === 0 && useAgentStore.getState().proposals.length === 0);
  return (
    <details className="mb-2 rounded-md bg-blue-50 px-2 py-1.5 text-[11px] leading-4 text-blue-900 dark:bg-blue-900/20 dark:text-blue-200" open={firstTime}>
      <summary className="cursor-pointer font-medium">{h.summary}</summary>
      <p className="mt-1">
        {h.p1a} <b>{h.p1B}</b> {h.p1b} <b>{h.p1C}</b>{h.p1c}
      </p>
      <ol className="mt-1 list-decimal space-y-1 pl-4">
        <li><b>{h.kitB}</b> {h.kit}</li>
        <li>
          {local
            ? <>{h.localA} <b>{h.localB}</b>{h.localC} <code>local</code>.</>
            : <>{h.tokenA} <b>{h.tokenB}</b> {h.tokenC} <b>{h.tokenD}</b> {h.tokenE}</>}
        </li>
        <li>
          {h.termA} <b>{h.termB}</b>{h.termC} <code>SETUP.md</code> {h.termD}
          <div className="mt-1 flex items-start gap-1">
            <code className="min-w-0 flex-1 break-all rounded bg-white/70 p-1 dark:bg-zinc-900/60">{command}</code>
            <SmallButton onClick={() => void copyText(command, h.commandWhat)}><Copy size={12} /></SmallButton>
          </div>
        </li>
        <li><b>{h.pairB}</b> {h.pairA} <b>{h.pairC}</b>{h.pairD}</li>
        <li><b>{h.onceB}</b>{h.once}</li>
      </ol>
      <p className="mt-1 text-blue-800/80 dark:text-blue-200/70">{h.trust}</p>
    </details>
  );
}

export function BridgePanel() {
  const local = !useAuthStore((s) => s.authEnabled);
  const bridge = useAgentStore((s) => s.bridge);
  const canPropagate = useAuthStore((s) => s.hasPermission("can_propagate"));
  const agents = useAgentStore((s) => s.agents);
  const working = bridge.status === "open" ? agents.find((a) => a.approved) : undefined;
  const on = bridge.status !== "off" && bridge.status !== "error";
  const ag = useMessages().agent;

  return (
    <section className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
      <HowItWorks local={local} />
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto">
          {working
            ? <span className="text-success">{ag.workingA} <b>{working.name}</b>{ag.workingB}</span>
            : bridge.status === "error"
              ? <span className="text-danger">{bridge.message}</span>
              : ag.status[bridge.status]}
        </p>
        <SmallButton onClick={() => void downloadKit()} title={ag.kitTitle}>
          <Download size={12} /> {ag.kit}
        </SmallButton>
        {on ? (
          <SmallButton onClick={unpairTab}><Unlink size={12} /> {ag.disconnect}</SmallButton>
        ) : (
          <SmallButton tone="accent" onClick={pairTab} disabled={!canPropagate} title={canPropagate ? ag.pairTitle : ag.signInTitle}>
            <Link2 size={12} /> {ag.pair}
          </SmallButton>
        )}
      </div>
      {agents.filter((a) => !a.approved).map((a) => (
        <div key={a.id} className="mt-2 flex items-center gap-2 rounded-md border border-amber-200 bg-warning-soft p-2 dark:border-amber-800 dark:bg-amber-900/20">
          <p className="mr-auto">
            <b>{a.name}</b>{ag.asks(a.tokenName)}
          </p>
          <SmallButton onClick={() => decideAgent(a.id, false)}><X size={12} /> {ag.decline}</SmallButton>
          <SmallButton tone="accent" onClick={() => decideAgent(a.id, true)}><Check size={12} /> {ag.approve}</SmallButton>
        </div>
      ))}
      {!local && <TokensSection />}
    </section>
  );
}

function TokensSection() {
  const [open, setOpen] = useState(false);
  const [tokens, setTokens] = useState<AgentToken[] | null>(null);
  const [name, setName] = useState("");
  const [created, setCreated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ag = useMessages().agent;

  useEffect(() => {
    if (!open) return;
    let live = true;
    listAgentTokens().then((t) => { if (live) setTokens(t); }, (e: unknown) => { if (live) setError(e instanceof Error ? e.message : String(e)); });
    return () => { live = false; };
  }, [open]);

  async function create() {
    setError(null);
    try {
      const made = await createAgentToken(name.trim() || ag.defaultTokenName);
      setCreated(made.token);
      setTokens((t) => [...(t ?? []), made.record]);
      setName("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function revoke(id: string) {
    const why = await revokeAgentToken(id);
    if (why) setError(why);
    else setTokens((t) => (t ?? []).filter((x) => x.id !== id));
  }

  if (!open) {
    return (
      <button type="button" className="mt-1.5 flex items-center gap-1 text-[11px] text-blue-700 hover:underline dark:text-blue-400" onClick={() => setOpen(true)}>
        <KeyRound size={11} /> {ag.personalTokens}
      </button>
    );
  }
  return (
    <div className="mt-2 rounded-md border border-zinc-200 p-2 dark:border-zinc-700">
      <p className="mb-1 text-[11px] text-zinc-500">
        {ag.tokenIntro}
      </p>
      {created && (
        <div className="mb-2 rounded bg-success-soft p-1.5 dark:bg-green-900/20">
          <p className="mb-1 text-[11px]">{ag.newToken}</p>
          <div className="flex items-center gap-1">
            <code className="min-w-0 flex-1 break-all text-[11px]">{created}</code>
            <SmallButton onClick={() => void copyText(created, ag.tokenWhat)}><Copy size={12} /></SmallButton>
          </div>
        </div>
      )}
      <div className="mb-2 flex gap-1">
        <input className={inputCls} placeholder={ag.tokenPlaceholder} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        <SmallButton tone="accent" onClick={() => void create()}>{ag.create}</SmallButton>
      </div>
      {error && <p className="mb-1 text-[11px] text-danger">{error}</p>}
      {tokens?.length === 0 && <p className="text-[11px] text-zinc-500">{ag.noTokens}</p>}
      {tokens?.map((t) => (
        <div key={t.id} className="flex items-center gap-2 text-[11px]">
          <span className="mr-auto truncate">{t.name}</span>
          <span className="text-zinc-400">{ag.tokenDates(t.last_used_at ? new Date(t.last_used_at).toLocaleDateString() : null, new Date(t.expires_at).toLocaleDateString())}</span>
          <SmallButton tone="danger" onClick={() => void revoke(t.id)} title={ag.revoke}><Trash2 size={12} /></SmallButton>
        </div>
      ))}
    </div>
  );
}
