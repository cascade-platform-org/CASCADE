"use client";

/**
 * CanvasContextMenu — shared right-click menu for all ReactFlow canvas views.
 *
 * Must be rendered inside a ReactFlowProvider because it calls useReactFlow().
 * Both FlowCanvas and MergedViewCanvas render it; any new canvas view should too.
 */

import { useCallback } from "react";
import { useReactFlow, getNodesBounds } from "@xyflow/react";
import { FileCode, ImageDown, BoxSelect, Spline, Bot, Check, Printer } from "lucide-react";

import { useCanvasStore } from "@/store/canvas-store";
import { useNetworkStore } from "@/store/network-store";
import { useUiStore } from "@/store/ui-store";
import { expandBoundsForLabels } from "./cascade-node";
import { brandColor } from "@/lib/brand";
import { exportBackground, labelScale, withPrintStyle } from "@/lib/canvas-export-style";
import { useMessages } from "@/lib/i18n";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CanvasContextMenuProps {
  x: number;
  y: number;
  /** All node IDs visible in this canvas view — used for Select all nodes. */
  nodeIds: string[];
  /** All edge IDs visible in this canvas view — used for Select all edges. */
  edgeIds: string[];
  /** Filename stem used for downloads (no extension). */
  filename?: string;
  onClose: () => void;
  /** Ref to the canvas wrapper div — scopes viewport querySelector to this RF instance. */
  containerRef?: React.RefObject<HTMLElement | null>;
}

// ---------------------------------------------------------------------------
// Shared menu button style
// ---------------------------------------------------------------------------

function MenuItem({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CanvasContextMenu({
  x, y, nodeIds, edgeIds, filename = "canvas", onClose, containerRef,
}: CanvasContextMenuProps) {
  const { getNodes } = useReactFlow();

  const pushToast = useUiStore((s) => s.pushToast);
  const mm = useMessages().canvas.menu;
  const setInspectorOpen = useUiStore((s) => s.setInspectorOpen);
  const printStyle = useUiStore((s) => s.exportPrintStyle);
  const setPrintStyle = useUiStore((s) => s.setExportPrintStyle);

  // --- Canvas section -------------------------------------------------------

  // LLM Design about the selection, or about the whole model when nothing is selected (ADR-0022).
  const selectedCount = useNetworkStore((s) => s.selectedNodeIds.size + s.selectedEdgeIds.size);
  const askLlm = useCallback(() => {
    onClose();
    const { selectedNodeIds, selectedEdgeIds } = useNetworkStore.getState();
    useUiStore.getState().openLlmDesign({
      focus: selectedCount > 0 ? { nodeIds: [...selectedNodeIds], edgeIds: [...selectedEdgeIds] } : undefined,
    });
  }, [onClose, selectedCount]);

  const selectAllNodes = useCallback(() => {
    onClose();
    useNetworkStore.getState().selectAll(nodeIds, []);
    setInspectorOpen(true);
  }, [nodeIds, onClose, setInspectorOpen]);

  const selectAllEdges = useCallback(() => {
    onClose();
    useNetworkStore.getState().selectAll([], edgeIds);
    setInspectorOpen(true);
  }, [edgeIds, onClose, setInspectorOpen]);

  // --- Export section -------------------------------------------------------

  const downloadPng = useCallback(async () => {
    onClose();
    const captureFn = useUiStore.getState().captureCanvasFn;
    if (!captureFn) return;
    const dataUrl = await captureFn({ print: printStyle });
    if (!dataUrl) {
      pushToast({ message: mm.captureFailed, variant: "error", durationMs: 3000 });
      return;
    }
    const link = document.createElement("a");
    link.download = `${filename}.png`;
    link.href = dataUrl;
    link.click();
  }, [filename, pushToast, onClose, printStyle, mm]);

  const downloadSvg = useCallback(async () => {
    onClose();
    try {
      const { toSvg } = await import("html-to-image");
      const exportOpts = { print: printStyle };
      const nodes = getNodes();
      if (nodes.length === 0) {
        pushToast({ message: mm.nothingToExport, variant: "info", durationMs: 2000 });
        return;
      }

      // Georeferenced canvas: capture the full container so map tiles appear.
      const storeState = useCanvasStore.getState();
      const activeId = storeState.activeCanvasId;
      const isGeoref = activeId ? (storeState.canvases[activeId]?.georeferenced ?? false) : false;

      if (isGeoref && containerRef?.current) {
        const el = containerRef.current as HTMLElement;
        const dataUrl = await withPrintStyle(el, exportOpts, () => toSvg(el, {
          width: el.offsetWidth,
          height: el.offsetHeight,
        }));
        const link = document.createElement("a");
        link.download = `${filename}.svg`;
        link.href = dataUrl;
        link.click();
        return;
      }

      const viewport =
        containerRef?.current?.querySelector<HTMLElement>(".react-flow__viewport") ??
        document.querySelector<HTMLElement>(".react-flow__viewport");
      if (!viewport) {
        pushToast({ message: mm.nothingToExport, variant: "info", durationMs: 2000 });
        return;
      }
      // Expand the node-box bounds so centered name labels are not clipped;
      // geometry lives with the label in cascade-node.tsx.
      const bounds = expandBoundsForLabels(getNodesBounds(nodes), labelScale(exportOpts));
      const PADDING = 48;
      const TARGET_MAX = 1600;
      const zoom = Math.min(2, Math.max(0.15, Math.min(TARGET_MAX / bounds.width, TARGET_MAX / bounds.height)));
      const captureW = Math.max(
        Math.ceil(Math.max(0, bounds.x) + bounds.width) + PADDING,
        Math.round(bounds.width * zoom + 2 * PADDING),
      );
      const captureH = Math.max(
        Math.ceil(Math.max(0, bounds.y) + bounds.height) + PADDING,
        Math.round(bounds.height * zoom + 2 * PADDING),
      );
      const dataUrl = await withPrintStyle(viewport, exportOpts, () => toSvg(viewport, {
        backgroundColor: exportBackground(exportOpts, brandColor("neutral", 100)),
        width: captureW,
        height: captureH,
        style: {
          width: `${captureW}px`,
          height: `${captureH}px`,
          transform: `translate(${PADDING - bounds.x * zoom}px, ${PADDING - bounds.y * zoom}px) scale(${zoom})`,
          transformOrigin: "0 0",
        },
      }));
      const link = document.createElement("a");
      link.download = `${filename}.svg`;
      link.href = dataUrl;
      link.click();
    } catch {
      pushToast({ message: mm.svgFailed, variant: "error", durationMs: 3000 });
    }
  }, [getNodes, filename, pushToast, onClose, containerRef, printStyle, mm]);

  // ---------------------------------------------------------------------------

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        onContextMenu={(e) => { e.preventDefault(); onClose(); }}
      />
      <div
        className="fixed z-50 min-w-[180px] overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        style={{ left: x, top: y }}
      >
        <p className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{mm.canvas}</p>
        <MenuItem onClick={selectAllNodes}>
          <BoxSelect size={14} className="shrink-0 text-zinc-500" />
          {mm.selectAllNodes}
        </MenuItem>
        <MenuItem onClick={selectAllEdges}>
          <Spline size={14} className="shrink-0 text-zinc-500" />
          {mm.selectAllEdges}
        </MenuItem>
        <MenuItem onClick={askLlm}>
          <Bot size={14} className="shrink-0 text-zinc-500" />
          {selectedCount > 0 ? mm.askLlmSelected(selectedCount) : mm.designWithLlm}
        </MenuItem>
        <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
        <p className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{mm.export}</p>
        <MenuItem onClick={downloadSvg}>
          <FileCode size={14} className="shrink-0 text-zinc-500" />
          {mm.downloadSvg}
        </MenuItem>
        <MenuItem onClick={downloadPng}>
          <ImageDown size={14} className="shrink-0 text-zinc-500" />
          {mm.downloadPng}
        </MenuItem>
        {/* A toggle: the menu stays open so the download can follow. */}
        <MenuItem onClick={() => setPrintStyle(!printStyle)}>
          <Printer size={14} className="shrink-0 text-zinc-500" />
          <span className="flex-1">{mm.printStyle}</span>
          {printStyle && <Check size={14} className="shrink-0 text-accent" />}
        </MenuItem>
      </div>
    </>
  );
}
