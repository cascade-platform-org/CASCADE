/** The Analysis window: its sections, metric descriptions, results and heatmap legends. */
export interface MetricText {
  label: string;
  description: string;
  weightMeaning?: string;
}

export const analysis = {
  title: "Analysis",
  explain: "Explain with an LLM",
  explainTitle:
    "Copy the applied Events, what is degraded and why, and this Analysis, for an LLM to explain in plain words",
  explainWhat: "the current state for an LLM to explain",
  saveToScorecard: "Save to Scorecard",
  saveTitle: "Save this Analysis to the Scorecard",
  runFirst: "Run an Analysis Metric first",
  saveDialogTitle: "Save Analysis to Scorecard",
  entryPlaceholder: "Entry label…",
  scope: "Scope",
  sections: {
    topological: "Centrality",
    reachability: "Reachability",
    structural: "Structural",
    "model-based": "Model-Based",
  } as Record<string, string>,
  /** Metric names and descriptions by id. English reads them from the metric
   *  registry (`lib/analysis-metrics.ts`), so this table is empty here. */
  metrics: {} as Record<string, MetricText>,
  vitality: {
    label: "Vitality Centrality",
    description:
      "Drop in Operativity Score when each element fails (driven to the worst level). Requires one engine call per element.",
  },
  shapley: {
    label: "Shapley Values",
    description: "Fair attribution of network value. Monte Carlo approximation — many engine calls.",
  },
  computing: "Computing…",
  compute: (what: string) => `Compute ${what}`,
  selectAndCompute: "Select a metric and click Compute.",
  // Centrality
  nodeMetrics: "Node Metrics",
  edgeMetrics: "Edge Metrics",
  topologyOnly: "(topology only)",
  weightPrefix: "Weight:",
  weightExpression: "Weight expression",
  ignoredForNode: "(ignored for selected node metric)",
  weightPlaceholder: "e.g. capacity * n_importance",
  edgeChips: "edge:",
  nodeChips: "node (target):",
  opsChips: "ops:",
  uniform: "uniform",
  node: "Node",
  edge: "Edge",
  both: "Both",
  nodeOf: (label: string) => `Node — ${label}`,
  edgeOf: (label: string) => `Edge — ${label}`,
  percolationOf: (label: string) => `Percolation — ${label}`,
  targetedAttack: (label: string) => `Targeted attack: nodes removed highest→lowest by ${label}.`,
  selectNodeEdgeBoth: "Select metrics and click Node, Edge, or Both.",
  percolationRobustness: "Percolation Robustness",
  fractionRemoved: "Fraction removed",
  giantComponent: "Giant component",
  // Reachability
  sourceNode: "Source node",
  selectNode: "— select a node —",
  // Structural
  interdependencyRatio: "Interdependency Ratio per Canvas",
  couplingStrength: "Coupling Strength",
  feedbackLoops: "Feedback Loops Detected",
  cycle: "(cycle)",
  abruptCollapse: "Mutually dependent canvas pairs are known to exhibit abrupt collapse at a critical threshold.",
  metaGraphEdges: "Meta-Graph Inter-Canvas Edges",
  noInterCanvas: "No inter-canvas edges found.",
  // Model-based
  analysisFailed: "Analysis failed.",
  neuralgic: { 1: "Neuralgic single", 2: "Neuralgic pair", 3: "Neuralgic triplet" } as Record<number, string>,
  worst: { single: "Worst single", pair: "Worst pair", triple: "Worst triplet" },
  neuralgicCoalitions: "Neuralgic Coalitions",
  oiLoss: (pct: string) => `OI loss: ${pct}%`,
  oiNodeWeight: "OI node weight",
  rescoreTitle: "Re-scores the result already computed — no new engine calls",
  weightingTitle: "Weighting used for the Operativity Index",
  parameters: "Parameters",
  permutations: "Permutations (M)",
  permutationsHint:
    "Random failure orders to draw. Each one fails the first k_max elements in turn and credits each with the Operativity it destroyed on entry. More permutations = less noise, proportionally more engine calls.",
  pastRepeats: (n: string) => ` Past ≈${n} nearly every draw repeats a coalition already evaluated.`,
  coalitionSize: "Coalition size (k_max)",
  coalitionSizeHint:
    "How many simultaneous failures each permutation explores. Truncation is what makes the analysis affordable, and it lowers every value: an element is credited only when it falls within the first k_max, so scores rank elements against each other rather than measuring their full share.",
  maxTime: "Max time (s)",
  maxTimeHint:
    "Wall-clock budget. The run stops between permutations and reports what it has, averaged over the permutations actually drawn.",
  nodesOnly: "Nodes only (faster)",
  saveWorst: "Save worst single / pair / triplet to scorecard",
  needsEngine: "Model-based analysis requires the propagation engine.",
  engineCalls: (n: number) => `Will make ~${n} engine calls.`,
  callsProgress: (done: number, total: number) => `${done}/${total} calls`,
  remaining: (s: string) => `~${s}s remaining`,
  cancel: "Cancel",
  exportShapley: "Export Shapley values (JSON)",
  // Results list
  labelOptions: {
    name: "Name",
    importance: "Importance",
    cost: "Cost/day",
    weighted_loss: "Weighted loss",
    functionality: "Functionality",
  } as Record<string, string>,
  max: "Max",
  avg: "Avg",
  min: "Min",
  showAs: "Show as:",
  kind: { all: "All", node: "Nodes", edge: "Edges" },
  showLess: "Show less",
  showAll: (n: number) => `Show all ${n} elements`,
  // Heatmap
  clearHeatmap: "Clear heatmap",
  applyHeatmap: "Apply heatmap to canvas",
  nodes: "Nodes",
  edges: "Edges",
  legend: {
    articulationPoint: "Articulation point",
    nonCritical: "Non-critical",
    bridge: "Bridge",
    nonBridge: "Non-bridge",
    source: "Source",
    inDownstream: "In downstream cone",
    outsideCone: "Outside cone",
    target: "Target",
    inUpstream: "In upstream cone",
    community: (i: number) => `Community ${i}`,
    moreCommunities: (n: number) => `+${n} more (colours repeat)`,
    peripheral: "k=0 (peripheral)",
    core: (k: number) => `k=${k} (core)`,
    all: (v: string) => `All ${v}`,
  },
};
