# CASCADE — Product Requirements

> **Status:** Living document. Voice session 2026-05-11 takes precedence over legacy README where they conflict. Features from the existing tool not explicitly mentioned here remain in scope unless contradicted.
>
> **Phase 1 — Types & Schemas: complete (2026-05-11)**
> Zod schemas: `CASCADE-app/lib/schemas/` (network, config, api, primitives, audit).
> Pydantic schemas: `CASCADE-backend/schemas/` (network, config, results, engine, auth).

---

## 1. Guiding Principles

- **Local-first by default.** All project data (graphs, rules, configuration, canvas state) lives as JSON on the user's machine. Editing, visualization, CRUD operations, hazard application, and topological analysis happen entirely in the browser with zero server round-trips.
- **Optional server-side sync.** Users can opt in to storing and syncing project data on the server. When disabled, behaviour is identical to local-only mode.
- **Server-hosted engine.** The propagation algorithm runs on a dedicated server; the client sends a payload and receives results. No project **network** is ever persisted server-side unless sync is explicitly enabled — only aggregate run metadata (ADR-0007). Licensing posture: ADR-0009.
- **100 % open-source stack.** Every dependency — frontend, backend framework, GIS renderer, auth provider — must be free and open-source.

---

## 2. System Architecture

```
CLIENT (Browser)                           SERVER (Private)
─────────────────────────────────          ──────────────────────────────
  Next.js app shell                          FastAPI
  Zustand stores (local working copy)        Auth / RBAC (OAuth2/OIDC)
  MapLibre GL JS (geo rendering)             PostgreSQL (users, roles, opt. project data)
  File I/O + versioned auto-save             Propagation engine (Python, server-hosted)
  All CRUD, hazards, local analysis          Returns PropagationResult JSON
```

### 2.1 Data Storage Modes

| Mode | Project data location |
|---|---|
| **Local-only** (default) | Browser / user's file system (upload/download JSON) |
| **Server sync** (opt-in) | PostgreSQL per-user + local cache |

The propagation engine operates identically in both modes.

---

## 3. Multi-Canvas Model

### 3.1 Canvases (Layers)

- Users can add, rename, and remove canvases; each canvas is an independent graph layer.
- Inter-canvas **edges** connect nodes across layers (cross-layer dependencies).
- Each canvas is independently toggled between **georeferenced** (MapLibre GL JS with lat/lon) and **non-georeferenced** (abstract layout) mode.
- Each canvas carries a **`graph_type`** — a name referencing a `ModelConfiguration.graph_types` entry. The Model Configuration is the single source of truth for what a graph type is (its name and heuristic pipeline); the Canvas holds only the name assignment. Assignments can be made from two places: the Inspector's Canvas Meta panel (per-canvas, inline) and the Graph Types tab of the Config modal (all canvases at once).
- The **Global view** (all Canvases together) also has an explicit `graph_type` stored as `Project.global_graph_type`, settable from the Graph Types tab of the Config modal.

### 3.2 Propagation Scope

When running Propagation the user selects:

| Scope | Client payload | Behaviour |
|---|---|---|
| **Local** | Active Canvas nodes + intra-canvas edges only. Inter-canvas edges physically absent. | Engine sees one isolated subgraph. |
| **Global** | Full Project — all nodes, all edges, all Canvases. | Engine sees the complete multi-canvas network. |

In both scopes the payload excludes engine-irrelevant bookkeeping: `update_history`, `scorecard` (entries embed base64 PNGs), and `source_inp_content` on non-EPANET canvases — without this trimming a modest project exceeds the edge's 10MB request-body cap (Caddy 413). See `lib/propagation-payload.ts`.

Event application (client-side) is always applied to the full registry regardless of scope; scope only governs what is sent to the engine.

### 3.3 Global Display Mode *(implemented)*

`components/canvas/global-view-canvas.tsx` renders all Canvases together in a single React Flow instance, each Canvas laid out as its own group region with nodes at their stored positions. Because element IDs are globally unique (ADR-0001) and each element lives once in the registry, a node that appears in multiple Canvases is shown exactly once — no deduplication step needed. Inter-canvas edges render as dashed connectors. Canvas regions and clusters can be **dragged** (the nodes follow their region; *Re-arrange* restores the row). **Collapsing a Canvas** (− on its region, *Collapse all* / *Expand all* beside the read-only badge, top left) draws it as one cluster node showing the Operativity of its nodes (the Analysis page's weighting) and their count; edges into it are bundled, one per pair of drawn ends, painted at the worst level among them and labelled ×k (`lib/canvas-clusters.ts`). Collapsing and dragging are session view states (ui-store: they survive leaving the All tab, and are cleared on reload and whenever a project loads, since imported models reuse Canvas ids); never saved. The view is **read-only** (no editing, no tool interactions); it is also what the Scorecard captures as its snapshot PNGs (§12.4). Pure render-time operation, no data model change.

---

## 4. Configuration File

A user-editable JSON/YAML config is the single source of truth for system-wide parameters.

### 4.1 Functionality Scale

- Ordered list of N levels, each with a label and a hex colour.
- Levels are numbered 1 (worst) to N (best).
- **Default (N = 3):** level 1 = `critical` (red), level 2 = `operational_warning` (orange), level 3 = `operational` (green).
- Applies uniformly to both nodes and edges.
- **Functionality Time** (`functionality_time > 0`) is an orthogonal timed-degradation state (see §9); it does not occupy a slot in the 1..N scale.
- **Reordering** *(implemented)*: the Functionality Scale tab moves a level up or down the scale. The level *numbers* are identity — every Element stores one of them as its `functionality`, `N` is the list's length, and an Event imposes `N − vulnerability` — so they stay 1..N and contiguous, and what moves between them is the label and colour. An Element sitting at 2 therefore keeps 2 and takes whatever label now sits there; no Element is renumbered. `reorderScaleLevels` refuses an order that does not name every level, since dropping one would shift `N` and with it the meaning of every stored Functionality.

### 4.2 Category Definitions

Each category entry carries:

| Field | Description |
|---|---|
| `name` | Label (e.g. `electricity`, `water`, `ICT`) |
| `category_type` | `SourceToDemands` \| `Requisite` \| … (extensible) |
| `color` | Default display colour |
| `icon` | Lucide icon drawn on the Category's nodes (optional). Unset: an icon guessed from the name (water, electric, heat, …), otherwise none |

`category_type` is a **config-level** property. Nodes reference a category by name; the engine looks up its type from the config.

### 4.3 Other Parameters

- Default attribute templates per node type.
- Scorecard metric weights.
- Time unit: **hours** (applies to all duration attributes throughout the system).

---

## 5. Node and Edge Model

### 5.1 Node Types

| Type | Description |
|---|---|
| **Source** | Supplies one or more category resources |
| **Infrastructure** | Transports or transforms flows |
| **Service** | Consumes resources; end-point of dependency chains |
| **Personnel** | Organisational / human actors — future agentic behaviour (§12) |

A single node may participate in multiple categories simultaneously (e.g. a pumping station is both an Infrastructure node for water and a Service node for electricity). If the functional degradation of the node should affect its different category roles **differently**, it must be modelled as separate nodes.

### 5.2 Core Attributes (nodes and edges share these)

| Attribute | Type | Notes |
|---|---|---|
| `functionality` | integer 1–N | Current functional status (single value per node/edge) |
| `functionality_time` | integer (hours) | Remaining hours of Functionality Time. 0 = no pending timed degradation. |
| `direct_damage` | boolean | Set by a hazard; signals physical breakage |
| `expected_repair_time` | integer (hours) | Estimated repair time when `direct_damage = true` |

Additional **node-only** attributes:

| Attribute | Type | Notes |
|---|---|---|
| `node_type` | enum | One of the four types above |
| `node_categories` | list\<string\> | References to categories defined in config |
| `short_label` | string, ≤ 6 chars | Optional. Drawn inside the node's shape in place of the category icons, e.g. a FRAM function's `F20`. Display only; the engine never reads it. *(implemented)* |
| `importance` | numeric | Weight for scorecard. Optional; **0.5** when unset, which is also the size a node is drawn at. |
| `cost_of_disservice_per_day` | numeric | Economic impact metric |

### 5.3 Capacity Attributes

| Attribute | Applies to | Description |
|---|---|---|
| `supply_capacity` | Source nodes | `{ [category]: number }` — maximum resource supply per category the node provides. A value may also be a **Stock** (ADR-0020), the richer form of a rate that persists across Temporal Simulation periods; a bare number is unchanged. The editor is offered on every Node Type; a Service node that supplies is warned about. |
| `throughput_capacity[cat]` | All nodes (per category) | Maximum throughput for that category — how much the node can pass on. Degrades proportionally with Functionality. Sits beside `supply_capacity`; was on the dependency profile until it moved, and old files are migrated on load. |
| `capacity` | Edges | May also be a **Stock** (ADR-0020), so a single source can feed consumers that each keep their own balance. Otherwise a single number — caps the flow of the one category carried by the edge. An edge carries exactly one category-flow, determined by its source node's supply category. To model different capacity limits for different categories on the same connection, use separate edges (one per category).|

### 5.4 Per-Category Dependency Block

Nodes only — edges carry no Category Dependency Profile. A profile entry is **guard customisation only** — its absence never prevents propagation. When the Universal Requisite pass (§7.2) discovers a source category `C` for which the target node has no profile entry, the guard defaults to `dependency_level = N` (full dependency). The frontend auto-adds a default entry (`dependency_level = N`, no backup, no demand) whenever an edge is created from a node whose declared categories are not yet covered in the target's profiles, so the entry is visible and editable in the Inspector without the modeller needing to remember this rule. On edge deletion the profile entry is retained and flagged as orphaned in the Inspector; the modeller decides whether to remove it.

For each category a node participates in (or receives via an incoming edge), it carries:

| Attribute | Type | Scope | Description |
|---|---|---|---|
| `dependency_level` | integer 1–N | All categories | How dependent this element is on the category. Governs how the delivered/demand ratio maps to functionality degradation (see formula below). |
| `backup` | boolean | All categories | Whether a backup mechanism exists for this dependency |
| `backup_duration` | integer (hours) | If `backup = true` | How long the backup sustains the element before expiry |
| `capacity` | numeric | `SourceToDemands` only in the UI | Maximum throughput **through** this node for the category — **Throughput Capacity** in the Inspector. Scales with the element's Functionality exactly as an edge's `capacity` does; unset means the category's largest declared `supply_capacity`, which keeps it finite so a degraded node still throttles (`engine/flow.py::_throughput`, `_max_source_supply`). |
| `demand` | numeric | `SourceToDemands` only | Resource amount requested from this category |
| `priority` | integer 1–10 | `SourceToDemands` only | Flow allocation priority — higher means served first in case of scarcity |

#### Dependency level and the ratio-to-status formula

The delivered/demand ratio r ∈ [0, 1] is first divided into N equal segments, yielding a base functionality index b ∈ {1, …, N} (1 = worst, N = best):

```
b = ceil(r × N)   [clamped to 1..N]
```

The `dependency_level` d ∈ {1, …, N} then shifts the result:

```
proposed_level = b + (N − d)   [clamped to 1..N]
```

Effect:
- **d = N** (fully dependent, no tolerance): shift = 0; raw ratio result is used.
- **d = 1** (barely dependent, maximum tolerance): shift = N − 1; result pushed toward best level.

The proposed level is applied only if it **worsens** the current `functionality` (propagation is monotone downward).

### 5.5 Vulnerability Levels (per hazard/disservice type)

Each node and edge carries a `vulnerability_level` ∈ {0, …, N−1} for each defined hazard or disservice ID. These are independent of category dependency levels. A missing entry is treated as 0 (immune).

When a hazard or disservice is applied, the imposed functionality level for each affected element is:

```
imposed_level = N − vulnerability_level   [clamped to 1..N]
```

| vulnerability_level | imposed_level | Effect |
|---|---|---|
| 0 (absent or explicit) | N | Immune — no degradation |
| 1 | N − 1 | Mild degradation |
| k | N − k | Moderate degradation |
| N − 1 | 1 | Maximum degradation (worst) |

As with categories, this is applied only if it worsens current `functionality`.

> An absent `vulnerability_levels[event.id]` entry is equivalent to `vulnerability_level = 0` (immune).

### 5.6 Edge Functionality

`edge.functionality` is the edge's **intrinsic** level — set by the user or by a previous Propagation result. During Propagation the engine applies `worst_of(edge.functionality, source_node.functionality)` and writes the result back via `ElementUpdate`. The frontend always displays `edge.functionality` as stored — it never recomputes worst-of client-side. The worst-of rule is exclusively the engine's responsibility. Edge capacity is scaled proportionally to the post-worst-of functionality.

### 5.7 Free-form Attributes

Additional key-value attributes may be attached to any node or edge. Hazards and disservices may modify these as part of their effect definition.

---

## 6. Hazards and Disservices

Applied via named UI buttons. Distinguished by whether they cause physical breakage.

### 6.1 Distinction

| Type | Direct damage | Recovery |
|---|---|---|
| **Hazard** | Yes — sets `direct_damage = true` on every Element whose `vulnerability_levels[event.id] > 0` | Tracked by the timeline module (§9) |
| **Disservice** | No | Resolves when upstream cause resolves |

### 6.2 Effect on Functionality

There is no explicit affected set on the event definition. Any Element carrying `vulnerability_levels[event.id]` is affected. For each such element, the imposed functionality level is computed per §5.5 and applied client-side before the Propagation engine runs.

### 6.3 Effect on Other Attributes

A hazard/disservice definition can specify mutations to **arbitrary other attributes** of affected nodes and edges beyond functionality.

### 6.4 Event Properties

| Property | Type | Description |
|---|---|---|
| `id` | string | Unique identifier |
| `label` | string | Human-readable name |
| `type` | enum | `hazard` \| `disservice` \| `restorative`. A `restorative` Event (green) has no vulnerability levels and only applies its `attribute_operations`: a repair or a recovery (ADR-0021). (a Temporal Jump only as a Temporal-Simulation-only Event; hand-fired jumps come from the Time control) |
| `frequency_per_10y` | numeric ≥ 0 | Expected occurrences in a 10-year period |
| `direct_damage_effects` | map\<id, {expected_repair_time}\> | Per-element `expected_repair_time` overrides; hazards only. Does **not** control which elements a *hazard* flags as `direct_damage` — for a hazard that is determined by `vulnerability_levels[event.id] > 0`. (A specific rule may independently set `direct_damage` on any element — ADR-0015.) |
| `default_repair_time` | integer (hours)? | Fallback `expected_repair_time` for affected Elements with no `direct_damage_effects` entry; hazards only. |
| `expected_recovery_time` | integer (hours) | Hours until the disservice self-resolves; disservices only. |
| `temporal_simulation_only` | boolean (default false) | The Event is used only inside a Temporal Simulation (§9.6): hidden from the Action Bar and the Scorecard's uncovered-Event list. Implemented. |
| `attribute_operations` | list\<{element \| where, path, op, value, of?}\>? | Implemented (ADR-0021). Operations on the value a field holds when the Event fires — `op` is `set`, `add`, `mul`, `at_most` or `at_least`; `path` is a list, so it can reach `supply_capacity.<category>.level`; with `of` (a path on the same Element) the operand is `value` × the number held there, read just before. Applied last. An older file's `attribute_mutations` load as `set` operations ahead of these. |

There is no explicit `affected` set on the event definition. The affected set is **implicit**: any Element with `vulnerability_levels[event.id] > 0` is affected. The imposed Functionality level is `N − vulnerability_level` (clamped to 1), applied only if it worsens the current level.

For **hazards**, every affected Element also receives `direct_damage = true`. The `expected_repair_time` is taken from `direct_damage_effects[element.id].expected_repair_time` if present, otherwise from `default_repair_time` if set on the event, otherwise left unchanged. A missing or zero vulnerability entry means the Element is unaffected and does not receive `direct_damage`.

Multiple **scenario variants** of the same event type can be defined with different parameters (e.g. earthquakes at different epicentres or magnitudes).

> Georeferenced hazard footprints are a future enhancement.

---

## 7. Propagation Engine

Runs server-side (licensing posture: ADR-0009).

### 7.1 Client Payload

- Category list with types (from config)
- All logical rules (specific, intracategorical, intercategorical)
- Per-node/edge: `supply_capacity`, `capacity`, `demand`, `dependency_level`, `backup`, `backup_duration`, `priority`
- Current `functionality` states after hazard/disservice pre-application

No display or layout data is sent.

### 7.2 Category Algorithms

The proposal phase runs two sub-steps in sequence for each node each round. Their candidates are merged via `worst_of` before the guard phase (see ADR-0005).

#### Universal Requisite pass (every node, every round)

Every node receives a Requisite logical aggregation proposal over **all** its incoming edges, regardless of the source node's category type:

1. For each incoming edge `(u → v)`, compute the deliverable `L(u→v) = worst_of(u.functionality, edge.functionality)`.
2. Group deliverables by source category (all categories declared on `u`).
3. Within each group apply `best_of` (redundancy — one healthy supplier suffices).
4. Across groups apply `worst_of` (conjunctive — all required categories must hold).
5. The resulting candidate `P_req` is merged into the running proposal `P` via `worst_of`.

When the target node has no `category_dependency_profiles` entry for a source category, the guard uses `dependency_level = N` (full dependency — the drop passes unattenuated). Profiles are guard customisation only; their absence never prevents propagation.

#### `SourceToDemands` — additive flow pass

For nodes with `demand > 0` in at least one `SourceToDemands`-typed category, the flow heuristic also runs:

- Capacitated flow allocation guided by node `priority` (1–10). How **scarce**
  supply is shared is a per-graph-type strategy (ADR-0014, implemented):
  `tiered_fair_share` (default — higher tiers served first, equals share the
  shortage max-min-fairly) or `priority_greedy` (single min-cost max-flow,
  strict triage, winner-take-all among equals). Selected via the
  `source-to-demands-flow` heuristic's `allocation` param on the graph type.
- Sources combined jointly; `capacity` on infrastructure and edges constrains throughput.
- Service node functionality set from delivered/demand ratio via a configurable
  threshold table (ADR-0003, implemented): `ModelConfiguration.flow_ratio_thresholds`,
  `N − 1` ascending ratios in `[0, 1]`, project-wide and edited beside the
  Functionality scale. Unset gives the linear split `max(1, ceil(ratio · N))`;
  a malformed table is ignored and reported in the run's warnings.
  (`dependency_level` guard applies afterwards.)
- The flow candidate `P_flow` is merged into `P` via `worst_of` alongside the Requisite candidate.

Nodes without demand are unaffected by this pass.

#### Guard applies once

After both sub-steps, the guard phase runs once on the merged `P`: `dependency_level` attenuation → `backup` deferral → specific-rule override (see ADR-0003 §Guard mechanics).

#### Extensibility

Future category types (multicommodity flow, transport, etc.) add as further additive passes alongside `SourceToDemands`. The Universal Requisite pass and the guard phase are unchanged.

### 7.3 Rule System (carried over from v1)

- **Specific rules** — explicit conditions targeting a specific element: `if <cond> then <target>[.<attr>] is <value>`. A `functionality` consequent (or the bare `then <target> is <level>`) overrides the target's proposal, clamped to worsening. **Any other attribute** — first-class `direct_damage` / `expected_repair_time`, or a custom `properties` key — is a generic **attribute-set** consequent (ADR-0015): the value is written onto the target and emitted, without changing `functionality`. Attribute-sets apply as a set-once latch (first firing per element+attribute wins) so the fixed point stays terminating.
- **Intracategorical rules** — conditions within one category.
- **Intercategorical rules** — conditions across categories.
- **Level offsets** *(implemented, ADR-0025)* — any term of a propagation rule may carry one integer offset: `worst_of(a, b) + 1`, `best_of(a, b, c) - 1`. `+k` absorbs k levels (clamped at N); `-k` worsens a degraded term by k (clamped at 1) and leaves a nominal term nominal. A rule with an offset is evaluated as a whole expression over category levels, like a nested rule.
- Authored with human-readable labels; internally mapped to node IDs. Labels may not contain `.` (the rule grammar's attribute-access operator); the label input strips it.

### 7.4 Iterative Convergence

Alternates capacity step and rule step until no node's `functionality` worsens further. The engine may time out before full convergence and return a `PropagationResult` with `warnings` containing `"convergence not reached"`. In that case:

- The frontend merges the partial `ElementUpdate` list into the registry exactly as a normal result.
- A persistent warning is shown (toast or status bar badge): "Propagation may be incomplete — convergence not reached."
- The user can inspect, undo, and save the result to Scorecard. Nothing is blocked.

### 7.5 Causality Tracking

The engine records for each degraded Element which upstream Elements or Events are directly responsible, and in what proportion. This is returned as `responsibility_share: { [ElementId | EventId]: float }` on each `ElementUpdate` — values in (0, 1] summing to 1; zero shares are never emitted (a blameless Element is simply absent from the dictionary). Populated only from the heuristic or Rule that produced the final (worst) Functionality for the Element. Attribution per mechanism (see ADR-0003): the **logical** heuristic splits evenly across failed upstreams; the **flow** heuristic uses a provisional v1 uniform-blame rule over degraded same-category elements in the transitive incoming closure (empty if none degraded); Events key the single EventId; Specific Rules split evenly across referenced Elements. This powers:

- UI visualisation of causal chains (colour edges/nodes by responsibility share).
- Distinction between directly damaged (`direct_damage = true`) and indirectly affected Elements.
- Input to intervention prioritisation (§10).

### 7.6 Propagation Playback *(implemented, ADR-0027)*

An **Animate** switch beside Propagate (off by default, remembered by the browser). Off, Propagate is unchanged. On, the request asks the engine for its round record (`trace`), and once the result is applied — if the run lowered at least one node (by flow, logical aggregation or a Rule; edges taking their sources' levels, or a backup countdown, alone do not count) — a **playback bar** opens over the canvas: play/pause, step, speed (0.5×–4×), a slider with one tick per engine round, and Done.

Each round plays as the engine ran it:

1. **Flow — one screen.** Edges take their sources' levels; then each SourceToDemands Category's flow, as the round solved it, leaves the Sources as markers: the Category's icon (the one its Sources show; a plain ball when it has none), in the colour of the edge's layer (its Canvas; the Category's colour when the Canvas has none). A marker's area is proportional to the edge's share of the largest amount that Category carries in the run, and a longer edge carries more markers. The front crosses one edge per hop-time (2.8 s at 1×): an edge's markers leave when the front reaches its source and cross it in one hop-time. A consumer whose new level the flow decided changes as the markers land. With reduced motion the markers stand still.
2. **Logical changes.** The remaining changes (logical aggregation, a specific Rule, a backup deferral) in the engine's commit order, each pulsing along the edges from the elements responsible for it.

Each screen moves on as soon as its last change has landed, after a short pause: a flow screen when the front reaches its farthest target (one hop-time if it degrades nothing), a logical step when its pulse arrives.

On each screen that degrades something, its targets stay at full strength and every other node and edge fades at once, so what is about to change stands out before it does (the markers and pulses never fade); each target takes its new colour, and its Time-Warning, only when its animation ends — the markers landing on it, or the pulse from its cause arriving. A view with none of the screen's targets on screen — they are on another Canvas, or panned away — fades nothing.

The last screen, *Converged*, is the canvas as the model holds it, with the final flow standing; the engine's last round, which re-solves the same flow and lowers no node, is shown there rather than as a round. The playback only paints: the model holds the Propagation's result throughout, Done returns to it, and any model change other than moving a node ends the playback. Not animated: Temporal Simulation runs and Analysis.

---

## 8. CRUD and Canvas Editing

### 8.1 Graph Operations

- Add / edit / remove nodes (with all attributes, per-category blocks, vulnerability levels).
- Add / edit / remove edges (direction, capacity, vulnerability levels).
- Undo/redo stack. Every hand edit of an Element is undoable: each Inspector field (node and edge), its Rules editor, and every Active Rules panel action. A run of edits to the same fields of one Element (typing a label, dragging the Functionality slider) is one undo step; a click such as toggling or deleting a Rule is a step of its own (`lib/element-edit.ts`). The same history holds what the project saves beyond the graph (ADR-0017 §1a): every Temporal Simulation edit (typing in one field is one step; adding, duplicating or deleting one is a step), every Series edit (a rename with the references that follow it is one step), the Config window's Apply, and an LLM Design edit, each one step.

### 8.1a Navigating the canvas *(implemented)*

Zoom is on the scroll wheel and the zoom cluster (bottom-left), from 5 % to 400 % in every view (`zoom-slider.tsx` holds the range; a georeferenced Canvas keeps a higher floor for its map); panning is on the **middle
mouse button** or the **Hand tool** (`H`). Neither is discoverable, and a laptop trackpad has
no middle button at all, so the cluster also carries a **Fit** control (`F`, or the ⤢ button)
that frames the whole network — the way back from a canvas scrolled off-screen. Every view also carries a **minimap** (bottom left, above the zoom cluster; `canvas-minimap.tsx`), folded to a *Map* button by default and for the session once toggled: nodes painted at their level, Canvas regions and clusters in their colour, pannable and zoomable, left out of canvas captures. React Flow's MiniMap draws only nodes that carry a size, and the views rebuild nodes from the store, so `toRFNode` and the Grouped view give theirs `initialWidth`/`initialHeight`. Starting a
tour requests the same fit, because a project file carries the viewport it was saved with and
that viewport is wrong on any other screen size.

### 8.1b Drawing edges *(implemented)*

With the Add Edge tool (`E`), the whole shape of a node is where an edge starts or ends: drag from one node to another, or click one and then the other. Under the pointer, the shape tints; while dragging, the node about to receive the edge tints harder, and the line in progress already runs border to border, as the edge will. A node cannot connect to itself (`EDGE_SELF_LOOP`).

Edges are **floating**: an edge stores no attachment point, and every view draws it from the source's outline to the target's along the line between their centres (`lib/node-outline.ts` for each Node Type's shape, `lib/floating-edge.ts` for the path). Moving a node re-aims its edges as it moves, so no layout command exists. When both `a → b` and `b → a` exist, each bows out to its own side so the two stay apart and selectable. In the All view, edges reach a collapsed Canvas's cluster box the same way, and a bundled edge carries its ×k label at its midpoint.

Files from before this change carry `sourceHandle`/`targetHandle` on edges (the six connection dots of the previous design); loading drops them.

### 8.1c Canvas image export *(implemented)*

The Canvas's right-click menu downloads the view as SVG or PNG. Its **Print style** toggle (session-only, `ui-store.exportPrintStyle`) makes the export a figure for a page: a transparent background and node names 15 px instead of 13 px. Names read their size from a CSS variable that the export sets on the captured element for the length of one capture (`lib/canvas-export-style.ts`), so the canvas on screen never changes; the Scorecard and Temporal Simulation captures always use the on-screen style.

### 8.2 Selection

| Method | Description |
|---|---|
| **Point selection** | Click a single node or edge |
| **Rectangle selection** | Drag bounding box; all enclosed elements selected |
| **Multi-select** | Shift-click or equivalent |

Works in both georeferenced and non-georeferenced modes.

### 8.3 Georeferenced Mode *(implemented)*

- A georeferenced Canvas renders a **MapLibre GL JS** base map (open-source OpenFreeMap tiles: liberty / bright / positron) as a **non-interactive background behind React Flow**. Nodes remain React Flow nodes drawn on top; the map tracks the viewport.
- The user enters *setup* mode (interactive map) to navigate to the area and set a **GeoAnchor** — one flow↔geo correspondence point. From the anchor, the **GeoAnchor projection** (exact Web Mercator, `lib/geo-utils.ts`) converts any node `position` to/from `geo` (lng/lat). Each node stores both `position` and `geo`; see CONTEXT.md → *Node Position vs Geo Coordinates* and *GeoAnchor*.
- Dragging a node in a georeferenced Canvas writes its `geo` via the projection. The map background stays locked to the graph through `useMapViewportSync`.
- **Deviation from the original spec:** edges are *not* rendered as separate geographic paths, and QGIS/GeoJSON export tooling is not part of this implementation — edges render as normal React Flow edges between the on-map nodes. GeoJSON export of nodes remains a future enhancement (see `local-first-guide.md`).

### 8.4 In-app documentation *(implemented)*

Two right-edge slide-over drawers sharing one slot, so `ui-store` opens either
by closing the other (`toggleUserManualPanel` / `toggleRulesManualPanel` /
`openRulesManualPanel`).

| Drawer | Opened from | Covers |
|---|---|---|
| **User Manual** (`components/help/`) | Topbar **Help** (`HelpCircle`) | Setting up elements and what each attribute does, rules, running a scenario, testing an intervention, what needs the server |
| **Rules Manual** (`components/rules/rules-manual.tsx`) | Active Rules panel **Manual** (`BookOpen`), and the User Manual §2 | The rule DSL grammar and how the engine interprets it |

`docs/project/user-manual.md` is the **single source** for the User Manual:
`npm run docs:manual` generates what the drawer renders, so the drawer holds no
prose of its own. Edit the markdown, regenerate, commit both — pipeline and
staleness test in [architecture.md](architecture.md). The Rules Manual is
hand-written JSX with no `.md` twin, one body per language (`rules-manual.tsx`, `rules-manual-it.tsx`), and tracks
`CASCADE-backend/core/rule_parser.py`.

### 8.5 Guided tours *(implemented)*

Four walkthroughs share one runner, and the split is the point: **First run**
teaches how a finished model behaves, **Build a model** how to author one,
**Customize the Propagation** how to change what the engine computes, and
**Analyse and decide** what the platform does with the result.

Three properties belong to the runner, so they hold for all four:

- **Action-gated.** A step that asks the user to do something advances by itself
  the moment they do it. A gate is armed *when its step appears*, so a step can
  never be satisfied by something that already happened. `Next` is never removed,
  so a step nobody can satisfy (a guest without `can_propagate`) stays skippable.
- **Nothing is dimmed and nothing is blocked.** The user must be able to read the
  network while a step talks about it, and to click real controls outside whatever
  the step highlights. The tour draws a ring and a card, and nothing else.
- **Every tour discards the open project** — each loads a sample or starts an
  empty one. The New Project screen lists all four by name and nothing else (what
  a tour teaches is its own first card, and a second copy only goes stale); the
  User Manual drawer, being reachable over real work, confirms first with the
  tour's own `discards` line (`registry.ts`). The one-time canvas prompt for the
  first-run tour is suppressed once offered.

#### First run

Eleven steps through the core loop — read the network, inspect an element's
attributes, Reset, apply an Event, Propagate, read the cascade, advance time —
pointing at the real editor UI. It runs on
**`samples/public/IJDRR_example.json`**, the paper's worked example, which ships
in its post-Earthquake, post-Propagation state, so the tour has the user Reset
and then cause the cascade themselves. Reset reaches back through the history
the file ships with — the Scenario Baseline is seeded from `update_history` on
load (ADR-0016), without which Reset on a freshly opened project would be a
silent no-op. Propagation still needs the server and `can_propagate`; the step
explains the button and a guest skips past it.

#### Build a model

Fifteen actions that **start their own empty project** (`lib/new-project.ts`,
the same blank slate the New Project screen's "Create project" button makes).

Starting from empty is not cosmetic: the early steps gate on the *shape* of the
stores — a Category exists, a second node exists, an edge exists — so on a
populated project they are satisfied on arrival and the tour skips itself, and
on a half-built one the user cannot tell their own work from what the step asked
for.

It exists because the first-run tour covers reading and running a model and
nothing covered authoring one — and the four mistakes that stop a hand-built
model working are all invisible, in that the network looks correct and the
cascade simply does nothing:

1. nothing exists until it is in the Model Configuration — with no Category there
   is nothing to supply, and with no Event nothing to fear;
2. Node Type does not make a node supply or consume — `supply_capacity` and
   `category_dependency_profiles[c].demand` do;
3. an edge `a → b` means *a supplies b*, so a reversed arrow carries nothing;
4. an Event with no `vulnerability_levels` entry anywhere is a no-op.

The order of the steps is dictated by the Inspector rather than by taste. Only
the **provider** is tagged with a Category and set to Node Type Source: either
one makes its Supply Capacity section appear, and — once the edge is drawn —
what makes the consumer's Category Dependency Profile section appear by itself
(`inboundCategories` in `node-inspector.tsx`). So the consumer is never asked
for a Category, and its Demand is asked for only after the edge exists.
Likewise the Event is defined before the step asking for a vulnerability to it,
since the vulnerability editor lists the configured Events.

The second half is the multi-canvas one, and it is built rather than described:
a second Canvas, a second Category with its own supplier placed on it, an
**inter-canvas edge** from that supplier to the consumer built in the first
half, the **All** tab where the two Canvases are finally one network, and a
global Propagation. The two things that surprise people about Canvases are only
visible by doing it — an ordinary edge cannot leave a Canvas (the Inter-Canvas
Edge tool exists for that), and a Category arrives at a node over an edge
without the node being tagged with it (the profile block appears marked *via
parent*).

Each step gates on the store reaching that *shape* rather than on particular
labels, so the user names their own elements. `lib/tour/build-model-tour.test.ts`
drives the same actions against the real stores and asserts each gate is shut
before and open after — the one part of a tour that can break silently is a
predicate reading a field that has been renamed. It also pins the step order
above, since a tour that asked for a Supply Capacity before its Category would
strand the user on a step the Inspector cannot satisfy.

#### Customize the Propagation

The declarations that change engine behaviour without any code — the **Category
Type**, the per-category **dependency profile**, and **Rules**, one of each of
the three kinds — changed one at a time, re-running the Propagation after each.
It opens by applying the sample's Earthquake (the sample ships on its baseline,
so there is nothing to Reset first) and closes by handing over to *Analyse and
decide* through the step's `nextTour`, which the runner renders as a button.

The before/after discipline is the lesson, not a presentation choice: each of
these is invisible on the canvas, and they can cancel each other out, so a
change read without a Propagation after it teaches the wrong conclusion.
`customize-propagation-tour.test.ts` asserts that every step which changes a
declaration is followed by a Propagate step.

It runs on **`IJDRR_Extended_example.json`**, not the plain IJDRR example, for a
structural reason: that network has two substations fed by one source *and*
linked to each other. Measured with the Earthquake applied (Electric Source
critical):

| electric Category Type | Result |
|---|---|
| `Requisite` (as shipped) | nothing propagates — each substation is the other's alternative supplier under `best_of`, so the pair holds itself up |
| `SourceToDemands` | City degrades; Water Pump and Hospital fall back on their backups |
| …then City electric `dependency_level` 2 → 3 | City goes critical |

Each of the three Rules then has a measured effect of its own, on that state:

| Rule | Kind | Result |
|---|---|---|
| `average_of(Electric Source, Substation 2) propagates to Substation` | intracategorical | both substations follow the source down — the pair stops propping itself up |
| `best_of(electric, water) propagates to City` | intercategorical | the City returns to operational on its intact water |
| `if Electric Source is critical then Hospital is critical` | specific | the Hospital fails despite its backup |

The plain IJDRR example is insensitive to the Category Type (electric supply 10
against demand 7 — slack everywhere), which is why the tour needs the extended
one. What the type does *not* decide is whether failures travel at all: every
node receives a Requisite aggregation whatever its categories are (§7.2), so a
critical supplier propagates under either type. The type decides how a shortfall
is read — levels versus quantities.

#### Analyse and decide

What the platform does with a Scenario once the engine has produced one:
causality (`responsibility_share`), a Temporal Jump the user actually runs, the
Scorecard, the Analysis Module — including that the Operativity weighting
re-scores a completed run without spending an engine evaluation (ADR-0018) — the
Repair panel, and the File panel's saves and importer. The Repair step states
the §10 rule plainly: only Elements with `direct_damage` are ranked, because a
merely starved Element recovers when its supplier does.

Canvases and Propagation Scope are **not** here — choosing how to layer a
project is an authoring decision, so the build tour teaches it, at the point
where the user has a working model to split.

It runs on the first-run sample in its shipped, already-propagated state,
because most of its steps point at a result. Almost nothing gates: a guest has
neither `can_propagate` nor engine evaluations, and `platform-tour.test.ts`
asserts that fewer than a third of its steps wait on anything.

Implementation — the step/target data model, why no tour library is used, and the
constraints that shape the ring — is documented in
[architecture.md → Guided tour](architecture.md).

---

## 9. Temporal Jump

The history model is uniform: **Event → Propagation → Event → Propagation → …**  
A **Temporal Jump** is the Event kind that advances simulated time.

### 9.1 Functionality Time

An attribute on an Element (integer, hours). Value > 0 means the Element will degrade when the clock reaches zero. Value 0 means no pending timed degradation.

- `functionality_time` holds remaining hours.
- `backup` and `backup_duration` (per-category block) extend the effective time before the Element's Functionality Time expires.
- On expiry (`functionality_time` drops to ≤ 0): `functionality_time` is clamped to 0 and `functionality` is set to 1 (critical).

### 9.2 Temporal Jump

A Temporal Jump advances simulated time by N hours. It is no Event type (since 2026-10-08): the Time control fires it by hand, and a Timeline Phase's `advance_hours` inside a Temporal Simulation (§9.6).

**Application (client-side, `passTime`):**

For each Element with `functionality_time > 0`:
1. `functionality_time -= N`
2. If `functionality_time ≤ 0`: set `functionality_time = 0` and `functionality = 1`

A Propagation immediately follows to cascade the effects of any expired Elements.

**Stored in history** as an `event_applied` entry (`event_id` = a synthetic `tj-` id, `temporal_jump_hours` = N). Undoable with CTRL+Z. Clearable with CTRL+R like any Event — which means clearing it also clears the cascade (ADR-0016), and gives back the elapsed hours the −Xh control tracks.

### 9.2a Reverting a run of jumps

The first jump of a run saves a pre-jump `GraphSnapshot`; the **−Xh** button (in the action bar and the Temporal Jump panel) restores it, undoing every jump of that run at once.

The revert is stored as a **`temporal_jump_revert`** entry carrying `reverts_to_entry_id` — the newest history entry at the moment that snapshot was taken. That id is what makes the revert legible to everything derived from history: `deriveSituation()` (§12.3a) and the unsaved-run scan (§12.8) both skip from the revert straight back to it. Without it, the canvas would show the pre-jump state while the Situation window still reported the jumps and the Propagation that ran during them, and Save-to-Scorecard would offer a run the project had been rewound out of. If that entry has aged out of the capped history, the pre-jump Situation cannot be reconstructed and none is reported — reporting the reverted one would be worse.

### 9.3 Auto-Advance Mode

A UI mode that fires Temporal Jumps automatically:

1. Find `min_ft` = minimum `functionality_time` across all Elements with Functionality Time > 0.
2. Fire a Temporal Jump of `min_ft` hours.
3. Run a Propagation.
4. Repeat from step 1 until no Elements with Functionality Time > 0 remain.

Both **step-by-step** (one jump at a time) and **play** (run to completion) modes are available.

### 9.4 Manual Jump

The user may also trigger a Temporal Jump with a custom duration — useful for skipping to a specific time horizon without waiting for natural expiry points. If the custom duration causes some Elements to overshoot (their `functionality_time` was shorter), those Elements expire as normal.

### 9.5 `expected_repair_time` and Recovery

When a Hazard sets `direct_damage = true`, `expected_repair_time` records estimated repair duration. Detailed recovery mechanics are deferred; the data model reserves these fields.

### 9.6 Temporal Simulation *(implemented — release v1.1; user manual §9)*

A **Temporal Simulation** generalises the Temporal Jump into a saved definition (Timeline, profile, Metrics) run over many periods. Mechanics: ADR-0019 (Timeline, period sequence, recording), ADR-0020 (Stocks, `served_ratio`), ADR-0021 (Attribute Operations); reasoning: `temporal-simulation-design.md`, whose §8 is the build plan. This section states what the product must do.

**Acceptance (v1.1).** Three models run end to end: (1) the IJDRR sample with a committed Timeline (staged hazards, a repair Event, a seasonal demand row); (2) a committed aqueduct sample over a day (EPANET Net1 through the Temporal Simulation importer), whose tanks are storage Stocks filled by pumps and drawn by the town (flow rates and stored volume both bind), with a demand curve, a demand surge and a pump outage, exercising `served_ratio`, `stored`, integration, Level Mode and a Metric; (3) banca ore, run locally from its import script (client data, never committed).

*Built (branch `feat/temporal-simulation-ui`, build plan slices 1–8; user manual §9):* Attribute Operations on hand-fired Events; the definitions saved in the project as `Project.temporal_simulations` (Pydantic `schemas/temporal_simulation.py`, Zod `lib/schemas/temporal-simulation.ts`), carried by file, autosave, versions and sync and left out of the Propagation request; and runs. The action bar's **Simulate** window selects, adds, duplicates and deletes Temporal Simulations and edits the selected one: every edit that passes the schema is saved, and otherwise the window says why and the project keeps the last valid definition. **Run** (an account allowed to Propagate) computes on a Reset copy with the Temporal Simulation's own scope (`scope`, `canvas`: the scope Propagate, Simulate and Analyse share, fixed and recorded when the run starts), one at a time, one Engine Evaluation per propagating Phase, with progress and Cancel; a cancel, a refusal or an engine error keeps nothing and names the period. The **Run View** then paints any period on the canvas and in the Inspector, stepped from the window or the banner under the Action Bar; every model and definition edit is refused until End run or Reset, which leave the model as it was, and using a blocked control makes End run pulse. **Stocks** (ADR-0020) are edited in the Inspector on a supply or an edge capacity, sent to the engine as their supply number, and integrated by the run once per period; storage (a tank) is drawn and filled last by the engine, which also returns `served_ratio` and `stored`. **Level Mode** recolours the Run View by the Level Scale (Config → Functionality Scale), a Stock's level or its change over the period, with its own canvas legend. The **Run table** shows, per period, the Operativity Score, coverage per Category, stock level per Category and the project's own Metrics, computed from the run record, and above it a **Results** card per column (the selected period's value, the run's minimum, mean and maximum, and a line of the run); it exports as CSV, and **Save to Scorecard** keeps the ticked periods as one `temporal_simulation` entry whose card repaints in Level Mode. The **Compare** tab runs several of the project's Temporal Simulations in turn (each from the Reset model at the shared scope, without the Run View; Cancel keeps those finished) and lines their Run tables up by Metric name: a table of one statistic per Metric (end, mean, min, max, total) and a chart of one Metric over time, one line per Temporal Simulation; it exports as CSV (`simulation, parameter, value, metric, end, mean, min, max, total`) and lives in memory for the session (`lib/temporal-comparison.ts`, `lib/temporal-sweep.ts`). The **EPANET Temporal Simulation importer** (§13.5) and the acceptance samples ship: `Net1_temporal.json` (a day of Net1 with a pump outage, a repair and an evening surge; regenerated by `scripts/build_temporal_samples.py`) and the IJDRR example's Timeline (a year with two earthquakes, a repair and a seasonal demand row).

*In progress (2026-10-12, ADR-0019/0021 revisions):* **Parameters** (per Temporal Simulation, with Event defaults), **Series** (project-wide numbers by Element and period label) are in the schema and the project file, kept by save, load and Server Sync and left out of the Propagation request; operations carry `parameter` and `series` factors, which a run, the Check and a hand-fired Event read (Sweep > Simulation > Event default; a Series only inside a run; a factor with no value refuses the write and is reported). The Timeline tab edits Parameters (rename follows into the profile), profile rows and Event operations take × Parameter and × Series, Events declare Parameter defaults, and the Series tab edits Series (elements × periods, block paste, gaps and orphan rows marked, read-only during a run). LLM Design shows Series as a section and adds, updates and deletes a Series by name. Compare sweeps one or more Parameters as a grid (each a list or a range of at most 50 values, every combination one run, at most 500 runs, kept for the session; a chart of a statistic against one swept Parameter with a line per combination of the others; one CSV column per swept Parameter; revised 2026-11-02; with two or more swept Parameters, a **Sweep Map** of a statistic over two of them, the others held at chosen values, 2026-11-03).

**Timeline.**
- A project holds any number of Temporal Simulations (each a Timeline, profile, Metrics and scope), saved in the project file; one runs at a time.
- A Timeline is a named, saved list of **Steps**. A Step is one period, or the same pattern `repeat`ed; it has a `label`, a calendar `unit` (hour, day, week, month, quarter, year or none; repeats advance the label by it) and an ordered list of **Phases**. A Phase applies its Events, then optionally runs one Propagation.
- A run is refused while a period has no valid label or two periods share one; a Step with no Phase, or an `every` larger than its Step, is only a warning.
- An Event in a Phase fires every period of its Step, or every *N*-th one (the Step's periods *N*, 2*N*…), which removes hand-unrolling.
- A **profile** gives per-period inputs as Attribute Operations keyed by period label.
- A period has no duration. Simulated time passes only where a Phase lets hours pass (`advance_hours`, at the Phase's start, before its Events).
- **A run starts from a Reset copy of the model** (both halves), so every run starts from the authored model with every Element operational; the live model is never written. Initial damage is an Event in the first Step.
- The Timeline is authored as an editable table of Steps and Phases, with the profile as a grid under it on the same period columns (one row per operation, one cell per period; an empty `set` cell shows the value carried into it). Every change over time is authored before the run, as a profile value or a Phase Event. While a run is on the canvas the model and the Temporal Simulation are read-only (browsing periods, the Functionality ↔ Level switch and saving a period to the Scorecard stay available); Reset ends the run, and every run starts from the beginning. On the same build, the same Timeline produces the same result.
- The step operator runs client-side and calls `POST /api/propagate` once per propagating Phase, each an ordinary Engine Evaluation. A run shows progress, can be cancelled, and is atomic: a cancel, budget refusal or engine error leaves the model untouched.

**Between periods.**
- **Shortage is recomputed every Propagation**: Functionality and Responsibility Share return to what Events imposed in this run before each Propagation. `direct_damage`, `expected_repair_time`, `functionality_time`, Rule-set attributes and Stocks stand.
- **Backups keep today's Temporal Jump semantics**: a jump drains every positive Functionality Time and expires a countdown at 0 to Functionality 1, which stands until an Event restores it. A countdown keeps draining after its shortage ends; an Event (`set` `functionality_time` 0) clears it.
- **Repair is an Event** in the Step where it completes; nothing counts `expected_repair_time` down.

**Stocks.**
- A **Stock** persists across periods: `rate`, `inflow` (credited in integration; defaults to `rate`), `level` (signed, as typed), `min`, `max`, `max_draw`, `max_fill` (storage), `retention`, `efficiency`, and optional `level_reference` / `change_reference`, inside `supply_capacity` per Category or an edge `capacity` (§5.3). An edge Stock adds edge capacity and no supply.
- Every engine call (Propagate, Analysis, Scorecard, Timeline) sends a Stock as its current supply number; the engine never receives a `Stock`.
- A node Stock with a `rate` requires its node to be the only source of its Category (storage is exempt); an edge Stock requires its target to have exactly one incoming flow edge. Otherwise that Stock is not integrated and a warning is shown.
- When an edge Stock's `rate` exceeds its `inflow` (capacity lent by others, e.g. cross-training), coverage is reported and the period's balance is flagged attribution-invalid.
- Before each propagating Phase a Stock contributes its supply number (ADR-0020 §2), scaled by Functionality like any supply. Right after the period's last propagating Phase the level is integrated once from what that Phase delivered (ADR-0020 §2). The engine never reads or writes a Stock, and a Rule never writes one.
- `max` or `min` truncating a period reports the amount (`spilled`, `unmet`).
- End run or Reset leaves the Run View; every Stock shows its authored level, since a run never writes the model. A hand edit of a Stock field survives Reset.
- The Propagation result exposes `served_ratio` per consumer and Category.
- A Stock with `max_fill` is **storage** (a tank, a reservoir): it fills from the network's own flow of its Category and feeds it, used as the last source and filled as the last sink, so water passes through it within a period and a pump outage drains it at the demand's pace; storages reaching the same demand draw and fill by the same fraction of what each can give or take (ADR-0020 §1c). The Propagation result reports each storage's `filled` and `drawn`.
- EPANET models have two importers: the existing one (tanks as Sources with a backup countdown, unchanged) and one for Temporal Simulation, which maps each tank to storage from its geometry and pipes and writes a starting Temporal Simulation from the INP's time data (hourly Steps over the duration, demand patterns as profile rows, time-based controls as Events; level-based controls reported as skipped).
- Limits in v1: supply-side only, storage excepted (it is also the last sink of its Category); one source per node Stock with a `rate` (storage is exempt).

**Events.** *(Attribute Operations implemented for hand-fired Events.)* An Event may carry **Attribute Operations** (`set`, `add`, `mul`, `at_most`, `at_least` on the value the field holds), the only way an Event writes a Stock. An operation targets one Element or every Element an **Element Filter** selects (kind, canvas, Node Type, Category, a label substring; the window then lists every match with a tick box, and unticked ones are excluded), resolved when it runs; a Metric's target is the same filter. A result outside a field's valid range is rejected with a warning. An Event used only in Timelines is marked **Temporal Simulation only**: hidden from the Action Bar and the Scorecard's uncovered-Event list, and the only kind of Event that can be a Temporal Jump; each Phase's **Create new Event** opens Config → Events on a new one, which joins that Phase when saved (implemented).

**Recording and metrics.**
- A run record stores the start state, one Graph Diff per Phase (the period's integration belongs to the diff of the Phase it follows), no image per period; the full state of any period is rebuilt on request. It lives in memory for the session and is not saved: reopening a project means running again. The Timeline, its profile and its Metrics are part of the project file.
- A run is a read-only view: it computes on its own copy of the model (Reset, both halves) and is shown in the **Run View**, read-only, as Analysis Mode shows a score. Run and Compare read their whole input once when they start — the model, the Model Configuration, the Series and the scope (the **Propagation Context**, `lib/propagation-call.ts`) — so an edit made while they compute never reaches them; while a run is shown, the Config window's Save is refused with the draft kept. The live model and its undo history are never written, so Reset or End run shows the model exactly as before. Turning a period into the working scenario is not in v1.1.
- Standard Metrics (Operativity Score; coverage per Category = delivered ÷ demand; stock level per Category = signed sum of its Stocks' levels), each shown unless the Metrics tab hides it (`standard_metrics`), and user-defined ones (target filter, attribute, read `state` or `change` = after − before, aggregate, optional filter) are evaluated at read time from recorded state and shown at every period. A metric at period *t* reads only periods up to *t*. The periods × Metrics table exports as CSV; post-hoc summaries are left to the spreadsheet.
- **Save to Scorecard** writes one `temporal_simulation` entry holding the ticked periods (every period is ticked by default in the Run table): the Timeline name, the run's start state once, and per period its end state as a Graph Diff from that start, its Metric values (computed at save, since the run is not kept) and each Stock's change with its reference; plus each Metric's minimum and mean across the run, and a PNG of the period on the canvas. Its card shows the run's mean Operativity Score (the table's, or else over the saved periods), steps through the periods and shows the network by Functionality, Stock level, Stock change or Stock average; with Stocks and more than one period it also lists each Stock's average level over the saved periods, divided by its reference, with its Level Scale band's colour and label. The average is computed from the stored end states, so the entry gains no field.

**Plain text.** The whole definition (Timeline, profile, Metrics) has a JSON form validated by the same schema as the window: copy it, edit it or hand it to an LLM (**Copy with context** adds a primer on CASCADE and on how a run executes, the format reference, a validated worked example, and this project's scale, Categories, Events and Elements), paste it back — bare JSON or a whole LLM reply — and Apply. Schema errors block with their path; references the project cannot satisfy only warn, and so does what a run would refuse: Check dry-runs the profile and the firing Events' operations on the model and names each operation aimed at a field an Element does not have, and each Metric no Element can answer (it shows "—"). The context lists each Element's properties too (ADR-0019 §7).

**Level Mode.** A **Level Scale** in Client Configuration (bands over `value / reference`, each with a label and a brand colour) shows a Stock's level, orthogonal to Functionality. While a Temporal Simulation is open, **Level Mode** recolours the canvas by it as Analysis Mode does by a score, switchable with Functionality colours and between a Stock's level and its change over the period. The reference defaults to the Stock's own bound and can be overridden on the Stock (`level_reference`, `change_reference`). Display only: it feeds no Rule, Operativity Score or Recovery Value. A Scorecard entry saved from a simulation stores the per-element values it shows and repaints in Level Mode later.

**UI.** The supply editor is offered on every Node Type; a non-blocking warning appears on a Service node with any `supply_capacity` entry, and on a Category that holds a Stock while an edge or throughput capacity in it is undeclared. The Stock's level is labelled "positive = available to draw". The existing warning for a node with both supply and demand of one Category is unchanged except for storage, which does both by design; any other Stock sits on a supplying node or on a consumer's single incoming edge.

**Open (§16):** whether `PropagationScorecardEntry` migrates to diffs; backlog Stocks (`couples`); per-source `utilisation` and source-side fairness between ordinary sources (storage has its own rule); automatic repair; backups whose countdown stops when supply returns.

---

## 10. Intervention Prioritisation

Given a post-Propagation Scenario (Elements carrying `responsibility_share`), compute a **ranked repair list** client-side (open logic — `CASCADE-app/lib/intervention-prioritisation.ts`, not proprietary).

**Candidates.** The ranked list contains exactly the Elements (nodes *and* edges) with `direct_damage = true` — the targets a physical repair crew can act on. Degraded Elements without physical damage are reported in a separate informational bucket: they recover via Event expiry or upstream repair, not by direct intervention.

**Recovery Value.** Each degraded Element `D` carries a loss
`L(D) = W(D) × (N − functionality_D) / (N − 1)`
where the weight `W` uses precedence `cost_of_disservice_per_day ?? importance ?? 1`. Edges carry intrinsic loss 0 (a broken pipe costs nothing by itself; the hospital it starves carries the cost) but participate fully as blame intermediaries and as repair targets.
Losses are distributed backwards along **transitive blame chains**: the fraction of `D`'s `responsibility_share` keyed to upstream ElementIds forwards `D`'s loss upstream multiplicatively; the fraction keyed to EventIds — or an absent share map — terminates at `D` itself. An Element's **Recovery Value** is the total loss that terminates on it: everything its repair would unblock, including its own weighted degradation.

*Design notes:* precedence (not multiplication) avoids double-counting when both weights are set; degradation depth matters (`(N − functionality)/(N − 1)`); losses distribute along *transitive* responsibility chains so causes outrank symptoms.

**Effort.** `expected_repair_time` is the repair effort. Two ranking modes: by Recovery Value, and by **value per repair hour** (`recovery_value / expected_repair_time`). Elements with no repair estimate sort last in the per-hour mode and are flagged.

**At-risk list.** Elements with `functionality_time > 0` (holding on backup) are listed with remaining hours as time-critical context. Attributing a deferred drop to its upstream root is not derivable client-side — the engine does not emit blame for deferred proposals (see §16).

**Auditability.** Blame cycles are cut by a depth cap; mass that cannot reach a terminal Element is reported as `unattributed`, so `Σ recovery values + Σ non-repairable losses + unattributed = Σ losses` holds exactly when every `responsibility_share` map sums to 1.0, and is approximate otherwise (floating-point rounding in the engine can shift the total by a small epsilon).

---

## 11. Analysis Module (implemented)

Two families of Analysis Metrics (see CONTEXT.md → *Analysis Metric*):

- **Topological** (client-side, graphology): degree/in/out/k-core, betweenness, closeness, eigenvector, reachability, community detection, articulation points, percolation.
- **Model-based** (engine-side): Vitality Centrality (Operativity drop from failing one Element — driven to Functionality 1, a Coalition of one — and re-propagating; failing rather than deleting, because the engine reads a missing input as nominal, so a deletion would leave every rule-based consumer untouched) and Shapley Values (Monte Carlo estimate over sampled failure orders; no exact 2^N path).

Scores render as an **Analysis Heatmap** overlay on the canvas (colours mean scores, not Functionality), applied as soon as the metric finishes: the scores are why the metric was run, and the Analysis window floats, so there is nothing to move out of the way first. The overlay is repainted whenever the scores beneath it change — re-weighting a model-based run (ADR-0018) moves the colours with the numbers. Reset clears it: the colours describe a Scenario that no longer exists, so leaving them on the canvas is a key to numbers nothing on screen has. Closing the Analysis window clears it too, as does the explicit **Clear heatmap** control: the scores are read in that window, so once it is closed the canvas returns to the usual Functionality colours. Reset clears it in every case, including when no element needed restoring.

A saved Analysis Scorecard entry repaints its own heatmap from the per-Element scores it stores, so its mini-graph shows the Analysis it was saved with regardless of what is painted on the live canvas.

Model-based runs evaluate their Scenarios through `POST /api/propagate/batch` — one Project, up to 50 coalitions per request, charged one engine evaluation each (ADR-0008). The estimator's interface is unchanged; batching is a transport optimisation and produces bit-identical values.

A completed Shapley run offers **Export Shapley values (JSON)** — the Shapley Export (see CONTEXT.md). It carries φ̂ per Element as Operativity Score fractions plus the run's real seed and sample count, and is the input the paper harness `scripts/paper_shapley_vs_centrality.py` joins against structural centralities for IJDRR §4.4, so the estimator has one implementation rather than two.

---

## 12. Scorecard

An atlas of named Scenario snapshots. **Explicitly saved by the user** — nothing is auto-generated. The user clicks "Save to Scorecard" at any point, gives the entry a label, and it is persisted in `Project.scorecard`.

### 12.1 Entry Structure

Each Scorecard entry stores up to three snapshots, all optional except `before_propagation`:

| Field | Type | Description |
|---|---|---|
| `event_ids` | string[] | EventDefinition.id for every Event applied since the last Propagation, newest-applied first. Empty for a Manual What-If entry. A user may stack several Events before running one Propagation (§12.3a) — all of them are recorded here, not just the latest. |
| `before_propagation` | GraphSnapshot | State just before the most recent Propagation (post-Event(s), pre-engine). Materialised from `update_history` by walking the live graph backwards through the entries above the most recent `propagation` one — entries carry a Graph Diff rather than whole Scenarios (ADR-0017). If no Propagation has been run, this is the current state (Manual What-If). |
| `after_propagation` | GraphSnapshot? | State after the Propagation. Absent if no Propagation has been run in the current session. |
| `after_temporal_jump` | GraphSnapshot? | State after one or more Temporal Jumps + Propagations. Populated in two ways: (a) **already computed** — the Save dialog detects a `temporal_jump` entry in history that follows the most recent `propagation` entry and loads it automatically; (b) **computed at save time** — the user enters a duration in the Save dialog and the system fires a Temporal Jump internally, runs Propagation, captures the result, then discards the side-effects (the graph state is not permanently changed). |
| `temporal_jump_hours` | integer? | The total hours elapsed across all Temporal Jumps that produced `after_temporal_jump`. |
| `propagation_result` | PropagationResult? | The raw engine delta from the Propagation that produced `after_propagation`. Used for `responsibility_share` and causal analysis. |

### 12.2 Entry Label

Auto-populated from context, editable before saving:

| Context | Default label |
|---|---|
| One Event applied since the last Propagation | Event label (e.g. "Earthquake M6.5") |
| Several Events stacked since the last Propagation | Their labels joined with " + ", oldest-applied first (e.g. "Earthquake M6.5 + Blackout") |
| Most recent Event is a Temporal Jump | "Temporal Jump — Nh" |
| No Event in history (manual edits only) | "Manual What-If Scenario" |

### 12.3 Deduplication

A Scorecard entry is a **duplicate** if its `before_propagation` snapshot is identical to an existing entry's `before_propagation`. Comparison is done by content hash (stable JSON serialisation → SHA-256). If a duplicate is detected at save time, the save is blocked and the user sees a toast: *"This scenario is already in the Scorecard."* No entry is overwritten.

### 12.3a Situation Window

After an Event is applied, a small floating **Situation window** appears over the top-right of the canvas. It is a live read-out of the current Situation, derived entirely from `update_history` via `deriveSituation()` (`CASCADE-app/lib/situation.ts`): **every** `event_applied` entry applied since the last Propagation (a user may apply several Events in a row before running one Propagation — nothing in the UI forces a Propagation between them), plus the `propagation` entry that ran *after* all of them (a Propagation older than the newest Event is ignored as stale). It shows the newest Event's icon, a combined label when more than one Event is stacked (§12.2), a "Propagation run / not run yet" status, and a **Save to Scorecard** button that opens the Save Dialog. The window can be **minimised** to an icon pill or **dismissed** (it reappears when a newer Event is applied). It is purely informational — dismissing it changes no graph state.

Because the Save Dialog resolves its snapshots from the same Situation (§12.4), the entry saved from the Situation window captures the real before→after of the current scenario (post-Event(s) `before_propagation`, propagated `after_propagation`) rather than storing the live canvas as an un-propagated "initial" state. `event_ids` on the saved entry lists every stacked Event, so Type 3 gap detection (§12.8) treats each of them as covered.

### 12.4 Save Dialog

When the user clicks "Save to Scorecard" the dialog opens and shows:

1. **Label** — editable text, pre-filled per §12.2.
2. **Snapshot previews** — one card per snapshot already available in history:
   - `before_propagation` — always shown. Resolved from the current Situation (§12.3a): the `before` of the Propagation that ran for the current session's Event(s) when one exists, otherwise the post-Event state (the newest `event_applied` entry's `after`, which already includes every earlier stacked Event). Falls back to the live canvas only when no Event is in history (a pure Manual What-If).
   - `after_propagation` — shown if a Propagation has been run; absent card otherwise.
   - `after_temporal_jump` — shown if a Temporal Jump event followed the most recent Propagation in history; absent card otherwise.
3. **Temporal Jump option** — shown only when `after_propagation` is present but `after_temporal_jump` is absent. Contains:
   - Hours input (default 48 h).
   - **"Compute"** button — fires an ephemeral Temporal Jump + Propagation: applies the jump client-side on a copy of `after_propagation`, calls `POST /api/propagate`, and displays the result as the third card. **The main graph state is not modified.** If the server is unreachable, the card shows an error and saving proceeds without `after_temporal_jump`.
4. **Save** button — captures the GlobalViewCanvas as a base64 PNG for each available snapshot (temporarily restores each snapshot to the store, renders, captures, then restores the original state), then commits all snapshots + images to `Project.scorecard`. Dialog closes.

### 12.5 Derived Metrics

Computed client-side from the stored snapshots, never persisted:

| Metric | Computed from |
|---|---|
| Operativity Score | Weighted average `functionality` across nodes — see §12.6 |
| Cost of disservice | Sum of `cost_of_disservice_per_day` for nodes below `functionality = N` |
| Status breakdown | Count per functionality level |
| Most impacted Elements | Ranked by `importance × (N − functionality)` |
| Causal summary | `responsibility_share` from `propagation_result` |

The Scorecard UI shows all three snapshots side by side, with derived metrics for each.

### 12.6 Operativity Score Formula

```
O = Σ(w_i × (functionality_i − 1)) / (Σ(w_i) × (N − 1)) × 100   [%]
```

`w_i` is the node attribute the user selects as the weight — uniform, `importance`, `cost_of_disservice_per_day`, or any numeric attribute discovered in the data (`lib/oi-weight-attrs.ts`). Falls back to the unweighted mean `Σ(functionality_i − 1) / (nodeCount × (N − 1)) × 100` when the attribute is absent or every weight is 0. Functionality `1..N` is rescaled to `0..1` before averaging, so every node at the worst level scores 0 % and every node fully operational 100 % (until 2026-12 the formula divided `functionality_i` by `N`, which left a floor of `100/N`, 33 % at N = 3).

The weighting is a **view parameter**: it is applied when a result is read, never baked into how it was computed. The Scorecard has always worked this way — it stores snapshots and scores them at render time — and a finished model-based Analysis run does too, re-scoring from the evaluation outcomes it retained rather than re-running the engine. See ADR-0018.

**Level thresholds** — the N equal intervals that divide 0–100%:

```
Level k threshold (upper bound) = k / N × 100 %
```

For N = 3: level 1 = 0–33 %, level 2 = 33–66 %, level 3 = 66–100 %.  
The threshold boundaries and their associated label/colour come from `FunctionalityScaleLevel` in the Model Configuration.  
A given percentage P maps to level `k = ceil(P × N / 100)`, clamped to [1, N].

---

### 12.7 Export

The Scorecard is downloadable as a **zip archive** containing:

```
scorecard-<project-name>-<date>/
  scorecard.md               ← Markdown report
  images/
    <entry-id>-before.png
    <entry-id>-after.png
    <entry-id>-temporal.png  ← present only when after_temporal_jump exists
```

The Markdown file uses standard `![label](images/<file>.png)` image references. It renders correctly in VS Code, Obsidian, GitHub, and any Markdown viewer. One section per Scorecard entry, ordered by `created_at`.

### 12.8 Missing Computation Detection

The Scorecard panel surfaces three categories of gaps:

| Type | Description | Detection |
|---|---|---|
| **Type 1 — Unsaved runs** | An `event_applied` (one or more, stacked) + `propagation` session exists in `update_history` but has not been saved to the Scorecard. | Cross-reference `update_history` sessions against `scorecard[].event_ids`. |
| **Type 2 — Incomplete entries** | A saved entry is missing `after_propagation` or `after_temporal_jump`. | Check optional fields on each `ScorecardEntry`. |
| **Type 3 — Uncovered events** | An `EventDefinition` in the Model Configuration (a Hazard or Disservice) has no Scorecard entry with a matching id in `event_ids`. | Cross-reference `config.events` against the flattened `scorecard[].event_ids`. |

**UI treatment:**
- Type 1: "Unrecorded runs" section at the top of the Scorecard panel — each unsaved pair shown with a "Save" button.
- Type 2: each incomplete saved entry shows a badge per missing snapshot with an inline "Compute" button (ephemeral engine call, stores result into the entry).
- Type 3: "Never covered" section listing config events with no Scorecard entry — each shown with a "Run" button (see §12.9).

### 12.9 "Run" Button for Uncovered Events (Type 3)

When the user clicks "Run" on an uncovered event, the system applies the event **ephemerally** to the **current graph state** (as a working copy, main graph unchanged), calls `POST /api/propagate`, then opens the Save dialog pre-filled with the result. The user can add a Temporal Jump in the dialog and confirm the save. If the server is unreachable, the button is disabled with a tooltip.

---

## 13. Persistence, File I/O, and Version History

The File panel (F9) is four tabs — **Local** (§13.1–13.3), **Cloud** (§13.4),
**Import** (§13.5) and **New**. Where a save lives is the thing that decides
whether it survives clearing the browser, whether another device can see it,
and what a delete destroys, so it selects the tab instead of being explained
inside one. **New** re-opens the setup wizard mid-session via `ui-store`'s
`newProjectRequested`, consumed by `app/(product)/app/page.tsx` (which owns the
editor/wizard app-state transition the panel cannot reach); nothing is written
until a wizard step completes, so cancelling returns to the untouched project.
The Local tab shows the browser's own storage quota
(`navigator.storage.estimate()` via `lib/file-io.ts`'s `getStorageEstimate`),
since that quota — not an app-defined number — is the real storage limit.

### 13.1 Explicit Save

- Serialises all Zustand stores to a single `.json` file (browser download or server sync upload).
- Each explicit save creates a named version entry.
- Up to **10 previous explicit saves** are retained; older ones are discarded.

### 13.2 Auto-save

- Runs continuously in the background.
- Auto-saves are discarded when an explicit save is made (they are safety nets, not history).
- Stored in `localStorage` (or IndexedDB for larger graphs).

### 13.3 Load

- Upload a `.json` file; validate schema; hydrate stores.
- Multi-canvas projects serialised under a `canvases` array.

### 13.3a LLM Design — implemented (ADR-0022)

- **LLM Design** (Topbar → **AI**) shows everything the project file and the Model Configuration save as a tree of sections (Project: info, Canvases, Nodes and Edges by Canvas, Scorecard, Temporal Simulations; Configuration: Events, Categories, Functionality scale, the rest), each editable as JSON at any level, plus Bulk operations: plain changes (a verb on a field name, by id or filter; add, update, delete by id, with what refers to a deleted thing; ADR-0022), compiled into JSON Patch at a path under `/project` or `/config`, which is also accepted directly. `project.update_history` is read-only. Deleting a node in Nodes takes its edges and Canvas places along, and deleting an Event in Events its vulnerability levels; a node added under a Canvas is placed on it.
- A change is checked on a copy (size and nesting limits, JSON only, no `__proto__`/`constructor`/`prototype` key, the strict change-set schema, the dry run, the Project and Configuration schemas, the reference checks of §13.3) and previewed change by change; it is written only on confirmation, after the current project is kept as a Local version, and **Undo this edit** restores it. Refused while a Temporal Simulation run is shown.
- *Copy section* copies any part by path; *Copy with context for an LLM* copies the format and the model's ids and names.

### 13.3b LLM Design for people who do not know the platform — implemented (ADR-0022, revised 2026-10-08)

A person describes their organisation or a question in their own words; an LLM, given what the app copies, writes the plain changes; the person reviews them. Nothing in §13.3a's check, preview or undo is bypassed.

- **Recipes.** LLM Design offers five, each copying the instructions for one job, the model's context and, optionally, what the person typed or pasted:
  - *Model from a description*: the LLM asks the person at most three questions, in plain text, only for what it cannot sensibly assume (never about CASCADE's own concepts, which it chooses itself). For each thing the person names it draws on five plain-word questions taken from the FRAM method's aspects (what must be in place first, what it uses up, what it hands on, how long it manages without something, what steers it), each answer going to the Category, dependency, edge, backup or Rule it belongs to. It then replies with plain changes that add the Categories, Canvases, Elements and edges, each with a `why` that names what in the description it comes from or says it is an assumption.
  - *Import an organisation's data*: the same for a pasted table, list or document; a value the data does not give is left out and said so, never invented.
  - *Red-team Events*: the LLM acts as a risk analyst with no stake in the organisation, infers its context from the names, and proposes Events across sectors (natural, technological, cyber, supply chain, social and organisational, compound), skipping what existing Events cover, each with a frequency estimate and the vulnerability levels of the Elements it strikes, and a `why` for each.
  - *Calibrate against what you know*: the person says how their system behaves; the LLM writes each fact as an Expectation (§13.3c) and the changes it expects to make them pass, preferring topology and attributes to Specific Rules.
  - *Explain the current state*: the applied Events, every Element below full Functionality with its responsibility shares, and the latest Analysis result; the LLM replies in plain words, so nothing is applied.
- **Before the first copy for an LLM**, a notice says that the model leaves this computer when pasted, and recommends a chat that keeps no history, or an LLM running locally. A *Don't tell me again* tick hides it for this browser.
- **Partial apply.** Each change of Bulk operations has a tick in the preview; Apply writes the ticked ones. A change left out is skipped in place, so a later change that needed it is refused with its reason.
- **Provenance.** A node, edge or Event that LLM Design adds carries `provenance: { origin: "llm_design", rationale, confirmed: false }` (the change's `why`). The Inspector and the Events tab show it as *unconfirmed*, the Event's frequency as an estimate, until a person confirms it; the Inspector confirms a whole selection at once. The engine never reads it.
- **Placement.** A node added without a position is placed on a grid below its Canvas's nodes.
- **Entry points** open LLM Design focused on what the person is looking at: the Canvas's right-click menu (the selection, or the whole model), the Inspector's header (one Element's section, or the selection), the Events tab (*Red-team Events*), and the Analysis window (*Explain the current state*, copied directly). Pasting a plain-changes reply onto the Canvas opens it in Bulk operations, checked.
- Deferred: an automatic layout for many added nodes. Letting an agent use the app directly is built in §13.3d, through the open tab.

### 13.3c Expectations and calibration — implemented (release v1.2, ADR-0023)

- A project saves **Expectations** (`Project.expectations`): each is a statement in the person's words and a check run on a copy of the model. A **scenario** check applies Events to the Reset model, propagates, optionally lets hours pass and propagates again, then compares Elements' fields (by id, or every/any match of an Element Filter) with a number, a boolean or a scale label. A **simulation** check runs a Temporal Simulation and compares one Run-table column, at a period or as a statistic, with a number within a tolerance.
- The **Expectations** window (Topbar → **AI**) lists them with their latest result this session (pass, fail, cannot run), each failing Element's actual value and cause; **Run all** or one, **Confirm** an unconfirmed statement, edit the statement or its check, delete, **Copy results for the LLM**, and **Calibrate with an LLM** (the Recipe of the same name). Running needs the server and `can_propagate`; each Propagation is one Engine Evaluation, and Expectations that share a scenario or a Temporal Simulation in one run share its Propagations. Results are never saved.
- Added through LLM Design or by an agent, an Expectation carries Provenance and is unconfirmed until the person confirms the statement. Every edit is one undo step.

### 13.3d An agent in the modelling loop — implemented (release v1.2, ADR-0024)

- **Ownership.** The organisation owns the model, the facilitator operates the app, and an agent only proposes: every change it wants is a **Proposal** a person applies (all or the ticked changes, one undo step) or rejects with an optional reason. What an applied Proposal adds carries Provenance `origin: "agent"`, unconfirmed.
- **Tools** (run in the tab, on the live model, with the person's session): describe the model, get references, get Elements as stored, propose a change, read a Proposal's outcome, run a scenario on a copy, run the Expectations, run a Temporal Simulation (with Parameter overrides), score with a topological metric, explain the current state, select Elements on the canvas. Runs never write the model; each Propagation is one Engine Evaluation of the person's quota.
- The **Agent** window (Topbar → **AI**) lists the pending Proposals with LLM Design's preview, the agent's activity this session, the bridge's state and the agents asking to connect (**Approve**/**Decline**), and **Personal tokens** (create, shown once; list with last use and expiry; revoke).
- **Agent Kit**: a zip with `AGENTS.md`, `SETUP.md`, the references, this project's context, `cascade-mcp.mjs` and `tools.json`; it also serves the copy/paste route.
- **Agent Bridge**: `cascade-mcp.mjs` (MCP over stdio, Node ≥ 22, no dependencies) connects with a personal token to `WS /api/agent/bridge/agent`; the tab pairs on `WS /api/agent/bridge/tab` (session cookie, Origin checked). One tab per user, each agent approved by the person, approvals ending with the tab; nothing relayed is stored or logged. Tokens and both sockets need `can_propagate`.
- Deferred: an in-app assistant with a configurable model endpoint, and headless runs with no tab.

### 13.4 Server Sync (opt-in) — implemented

`can_sync`-permitted users (analyst and above) can push explicit saves to PostgreSQL via `POST/GET/DELETE /api/projects` and `GET /api/projects/{id}`. Each save is a **new version**, never an overwrite — the version list is accessible across devices. Up to 10 versions are kept per project name; older ones are pruned automatically on the next save (mirrors the existing local save-history cap, `lib/file-io.ts`'s `MAX_HISTORY`). Strictly owner-scoped: no cross-user access, including admins. Conflict resolution (§16) remains out of scope because there is no merge — versions are independent, additive rows; the user picks which to load.

**Auto-save — the Working Copy (ADR-0017).** `PUT`/`GET`/`DELETE /api/projects/autosave` keep **one** row per (owner, project name), overwritten in place. A Working Copy is **not a version**: the never-overwrite rule above is untouched, and auto-saving can neither churn the version list nor evict an explicit save. It is written on the same 10-second idle tick as the local auto-save, and **only for a project the user has switched on — off by default**, because ADR-0007's guarantee is that a network reaches the server only on explicit opt-in. Switching it off deletes the stored copy rather than merely stopping the writes. On Load it is offered only when it is newer than the newest saved version.

**Null-free bundle contract (Load):** the Load response must serialise the bundle **without `null` keys**, so it is byte-shape-identical to a local file save. See [api-reference.md → Server Sync](api-reference.md) for the mechanism and the failure it prevents.

### 13.5 Network importers — EPANET .inp, FMV .xfmv (implemented)

`POST /api/import/inp` converts an EPANET water-network `.inp` file into a
CASCADE `ProjectBundle` (same envelope as local save / Server Sync — §13.4
null-free contract applies). Pure transformation: nothing persisted, engine
never invoked; any authenticated caller may import. UI entry point: "Import
EPANET .inp" in the File I/O panel. Its "For a Temporal Simulation" option (replace mode) uses
`POST /api/import/inp/temporal` instead: tanks as storage Stocks and a starting simulation
from the file's time data (api-reference.md, ADR-0020).

Pipeline (`CASCADE-backend/core/importers/inp/`; every rule, threshold and
its validation lives in ADR-0012): **parse** (WNTR, SI) → **hydraulic
sweeps** (demand-multiplier Sweep + Contingency solves derive per-pipe
capacity `π/4·d²·v_peak × 2` and simulated flow direction; optional priority
derivation) → **skeletonize** (WNTR, binary-searched diameter threshold to
`target_nodes`, demand mass conserved) → **orient** (simulated sign;
bidirectional pipes become two full-duplex edges at full capacity each; BFS
only as no-signal fallback) → **map** (reservoirs/tanks/negative-demand
injection wells → Sources; demanding junctions → Service; pumps/valves →
inline Requisite nodes, pumps always imported operational; supply = sum of
incident pipe capacities) → **place** (pyproj → WGS84 + GeoAnchor, or
abstract layout).

Knobs: `target_nodes`, `source_crs`, `demand_mode` (peak / base / avg pattern
multiplier), `capacity_velocity` (uniform design velocity, default 2.5 m/s),
`n_levels` (functionality scale size, default
3 — every node/edge value and the emitted scale itself are generated for this
size; `generate_scale(3)` reproduces the app's own hardcoded default exactly).
No shedding priority is auto-derived (the per-node `priority` field is expert-set only).
A specific node's `supply_capacity` can be edited in the Inspector after
import; there is no separate fixed-value import knob for that.

**Ready-made scenario Events** are emitted into `config.events` alongside the
network — no code/UI needed to reach for a common water-utility scenario:
- Every Tank with a valid backup profile contributes to ONE shared Disservice
  ("All Tanks — Running on Reserve") that sets `functionality_time =
  backup_duration` for each of them at once — starting every tank's reserve
  countdown together as a repeatable, appliable scenario instead of only ever
  emerging as a side effect of a full upstream-failure Propagation.
- A network with any pumps gets one shared Hazard ("Blackout — Pump
  Failures") carrying full `vulnerability_levels` on every pump node (a power
  outage takes them all out together, not one at a time) and a
  `default_repair_time` of 6 hours.
- A Disservice ("Demand Surge — Top 10% Consumers") doubles demand for the
  top 10% of demand-bearing junctions by their imported `demand_mode` value.

**Import modes** (`components/controls/import-inp-section.tsx`):
- **Replace project** — the returned bundle replaces the current project and
  config wholesale, exactly like loading a local file.
- **Add as extra canvas** — merges the imported canvas + nodes/edges into the
  current project (`canvasStore.mergeImportedProject`, remapping any node/edge
  id that collides with the current project's own) and merges new
  categories/graph_types/events into the current config
  (`configStore.mergeConfig`) rather than replacing it — an existing
  category/graph_type of the same name is kept as-is; an existing event of
  the same id has the incoming `attribute_operations` appended, so importing
  several networks grows one shared Blackout/Tank-Reserve/Demand-Surge
  scenario covering all of them rather than duplicating events. `n_levels` is
  forced to the current project's own `functionality_scale.length` in this
  mode so imported values land on the right scale; the target's scale is
  never replaced.

**FMV .xfmv — FRAM models** *(implemented, ADR-0026)*. `POST /api/import/xfmv` converts a FRAM model saved by the FRAM Model Visualiser into a `ProjectBundle`, same contract as above. UI entry point: "Import FRAM model (.xfmv)" in the File I/O panel, replace only. A function becomes a node; its output text is its Category (producers of the same text are alternatives), and a function with several output texts gets one output node per text; each coupling an edge. There is one conversion, **v2** (one level of damping per coupling and second-worst resonance, one rule per function with level offsets, 4 levels — the one the FRAM paper evaluates); the paper's baselines (reachability, the FMI's binary reading) live in the experiment harness, not in the product, and the file's FMI profiles are ignored with a warning. Functions keep their FMV positions. The modeller's FMV Groups become Canvases (each function on its outermost group's Canvas, output nodes with their producer), plus one Canvas for ungrouped functions and one for background functions; a model with neither stays on one Canvas, and a model without positions is laid out per Canvas in layered columns. Global propagation is the same either way. The file holds no scenario: Events, and any rule stated only in an analysis's prose, are added after import. Pipeline: `CASCADE-backend/core/importers/xfmv/`, which the paper's harness also uses.

### 13.6 EPANET-mode canvas — live hydraulic comparison (implemented, ADR-0013)

A Canvas's `graph.graph_type` can be set to the reserved value `"epanet"`.
Propagation on that canvas then runs a live WNTR/EPANET solve against the
canvas's `source_inp_content` (the original `.inp` file's full text, embedded
on the canvas automatically at import time and travelling inside the project
JSON — fully local-first, works on hosted deployments) instead of the CASCADE
engine, returning the same `PropagationResult` shape the UI already renders. Canvas edits are not
reflected in that solve except by full binarization: an imported
pipe/pump/valve below full functionality closes that link; an imported
junction/reservoir/tank below full functionality closes every link touching
it; anything with no round-trip to the original `.inp` file (a CASCADE-only
addition) is skipped and named in the response's `warnings` rather than
silently ignored. Switching `graph_type` away from `"epanet"` resumes normal
engine propagation immediately. Only meaningful for local (single-canvas)
scope — a global Propagation composing multiple graph types has no
live-EPANET equivalent, so an `"epanet"`-typed canvas mixed into a global run
falls through to the normal engine.

Motivation: lets a user directly compare "what CASCADE's engine says" against
"what real hydraulics says" for the same intervention, inside the app,
without a separate validation script — the same comparison
`experiments/aqueducts/validate_faithfulness.py` performs offline, made interactive.

---

## 14. Authentication and Access Control

- **OAuth2/OIDC** via self-hosted open-source **Zitadel** (any OIDC IdP works in principle; paid SaaS excluded by §1). **Self-service signup** — anyone may register.
- **Login experience** (implemented): the identity gate offers separate **Sign in** and **Create account** actions; "Create account" sends `prompt=create` so Zitadel opens its registration form directly. The authorize request forwards the browser language (`ui_locales`), so the hosted Zitadel pages match the app's language. The callback surfaces actionable messages — an unverified email says "check your inbox", a declined/expired login says "start again from CASCADE" — and returns the user to the page they started from. Zitadel-side polish (branding, email-as-username, verification-code template, passkeys) is a console checklist in [deployment.md](deployment.md).
- **Google sign-in** (implemented, optional per deployment): with `OIDC_GOOGLE_IDP_ID` set, the gate shows **Continue with Google** and jumps straight past Zitadel's own form. Zitadel brokers the federation — CASCADE never handles Google credentials, and with the variable unset the app makes no request to Google at all. Enabling it makes Google a recipient of personal data (see below).
- **Data protection** (implemented): personal data is limited to identity, authorization, opt-in sync, and time-boxed logs; Propagation results and Element identities are never persisted server-side (ADR-0007). Users can download everything held about them (`GET /api/auth/me/export`) and erase their account (`DELETE /api/auth/me`); retention windows are enforced by `scripts/purge_expired.py`. The processing record, lawful bases, and the operator's remaining obligations are in [privacy-and-data-protection.md](privacy-and-data-protection.md).
- **RBAC** server-side; stored in PostgreSQL.
- Roles: `viewer`, `analyst`, `manager`, `admin`. New self-service users default to `analyst`, provisioned on first authenticated request (ADR-0010 amendment; `viewer` is the guest-preview/demotion role); higher roles are granted by an admin.
- Permissions: `can_propagate`, `can_sync`, `can_manage_users`, `can_admin` (wildcard). Code-owned mapping in `auth/rbac.py`; every permission is enforced by at least one endpoint.
- **Entitlements** (per-role quotas, not just permissions — ADR-0008): `max_nodes` and an engine-evaluation budget per minute, enforced server-side before the engine runs. Current defaults (migrations 002/003): `viewer` = 45 nodes / 10k evals-min; `analyst`/`manager` = 300 nodes / 5k evals-min (recalibrated from benchmarks — model-based analysis, not single propagations, is the binding cost). This is how self-service signup coexists with a protected engine — anyone can explore the full toolset on small graphs, bounded by quota.
- Single-user local mode requires no auth.

---

## 15. Personnel Nodes and Agentic Behaviour (Future)

- Personnel nodes carry agentic rules in a simple user-writable DSL.
- Rules describe actor responses to disservices (e.g. "if electricity = 1, mobilise backup generator within 2 h").
- Rule engine for personnel is separate from the propagation engine.

**Out of scope for the current release** — data model must reserve the `Personnel` type.

---

## 16. Open Questions / Deferred Decisions

| Topic | Status |
|---|---|
| Personnel node DSL syntax | Deferred |
| Georeferenced hazard footprints | Future enhancement |
| Additional category types beyond `SourceToDemands` and `Requisite` | Extensibility confirmed; types TBD |
| Exact scorecard layout and visual design | To be defined during UI design |
| Server sync conflict resolution strategy | Resolved by design — sync never merges. Every save is an independent new version (§13.4); there is nothing to reconcile because nothing is ever overwritten. |
| Detailed recovery mechanics for `direct_damage` nodes | Deferred. The Temporal Simulation (§9.6) repairs only through an Event; automatic repair stays open |
| Temporal Simulation (release v1.1): a saved, re-runnable Timeline of Steps and Phases, diff-based run recording with custom metrics, per-category stocks inside `supply_capacity`, and Event Attribute Operations | **Implemented** — §9.6; ADR-0019/0020/0021; design `temporal-simulation-design.md`. Exposing `served_ratio` and storage's `stored` amends ADR-0003; `utilisation` (per source) and source-side fairness between ordinary sources are deferred. Open: backlog stocks (`couples`), automatic repair, backups whose countdown stops when supply returns |
| Root attribution for deferred drops (backup countdowns) in intervention prioritisation | Deferred — engine does not emit blame for deferred proposals; at-risk Elements are listed without a responsible root (§10) |
| Parameter and Series follow-ups | Deferred: saved Parameter Sweeps, Series resampled across calendar units |
| Automatic sensitivity sets: generated families of model changes (an Event's severity, a dependency level, a rule's offset) run as one batch, to show which conclusions survive. Each change reads as an intervention or as uncertain modelling knowledge | Idea, parked (2026-10-27). Motivated by the FRAM study, where the triggering event's severity moved results more than any modelling choice |

---

## 17. Public Website (implemented)

A marketing and orientation surface at the root of the deployment's domain,
built into the same Next.js static export as the platform. It exists because the
root URL previously served the editor's identity gate: anyone arriving from a
paper, a talk or a search engine met a login screen, and there was no indexable
page describing what CASCADE does.

Appended after §16 so the open-questions register keeps its number, which
CLAUDE.md §9 and ADR-0015 cite.

### 17.1 Scope

| | |
|---|---|
| **Audience** | Engineers, researchers and analysts who will open the editor themselves — a stakeholder meeting CASCADE for the first time should meet the argument and the evidence, not a feature-by-feature tour: the platform explains itself once opened. |
| **Pages** | One landing page per language, four bands (hero, research, contact, footer). A first draft carried a platform capability tour (multi-canvas, rules, the engine's internals…) that read as a SaaS template rather than as a research group's page; it was cut. Deeper standalone pages remain out of scope for v1; the copy layer and route groups are built so they can be added without restructuring. |
| **Languages** | English at `/`, Italian at `/it`. Full parity: both carry every section. |
| **Primary call to action** | "Open the platform" → `/app`. |
| **Contact** | `mailto:` with a prefilled subject, one per enquiry kind (research collaboration, modelling session, tutoring). **No contact form**, so the website processes no personal data and `privacy-and-data-protection.md` continues to describe the deployment completely. |

### 17.2 Routing

The landing page owns `/`; the Canvas Editor moved to `/app`. `/admin` and
`/auth/callback` keep their paths, so the configured OIDC redirect URI is
unchanged. Route structure and the three-root-layout arrangement are documented
in [architecture.md](architecture.md#routing--the-public-website-and-the-editor).

### 17.3 Indexability

The website is the indexable surface and the application is excluded from
indexing:

- `app/(product)/layout.tsx` sets `robots: { index: false, follow: false }` on
  `/app`, `/admin` and `/auth`.
- `app/robots.ts` allows every path and names the sitemap. It deliberately does
  **not** disallow the application: a crawler barred from a page never reads its
  `noindex`, and the landing page's link to `/app` would then get the URL
  indexed as a bare "blocked by robots.txt" entry.

Each landing page carries a canonical URL, `hreflang` alternates naming the
other locale and `x-default`, Open Graph and Twitter cards, and a JSON-LD
`SoftwareApplication` + `WebSite` block. Every URL is absolute against
`NEXT_PUBLIC_SITE_URL`, which is a **build-time** value: a static export has
written its `<meta>` tags before Caddy serves them.

Content is server-rendered. Every band of the page is a server component, so a
crawler reads the argument without running JavaScript.

### 17.4 Content

Four bands: **hero** (the pitch, a background crack animation, and the screen
recording right under the primary CTA) · **research** (a plain publication
list — no stats badges, no platform-validation framing, just the three papers)
· **contact** (collaboration, modelling sessions, tutoring — each a `mailto:`
with its own prefilled subject) · **footer**.

Copy uses CONTEXT.md vocabulary, glossing each term in plain language on first
use. In particular it says **Propagation** throughout and never "simulation".
Prose follows the owner's standing rules against contrastive negation ("X, not
Y") and against naming a closed list where the platform is in fact general —
the hero deliberately does not enumerate the categories a network can be built
from.

Copy is data, not markup: `lib/site-copy/{en,it}.ts` both satisfy `SiteCopy`,
so a section added in one language fails the build until the other has it.
`lib/site-copy.test.ts` additionally asserts no empty strings, equal list
lengths, matching anchors, and that sentence-length Italian prose differs from
the English.

### 17.5 Constraints

- **No hex literals**, enforced by `lib/no-hex-literals.test.ts`. Every colour is
  a ramp class, a semantic token, or `lib/brand.ts`.
- **No heavy imports.** The landing page must not reach into
  `components/canvas/`, `@xyflow/react`, `maplibre-gl` or `graphology`; those
  belong to the editor's bundle.
- **No new runtime dependency.** The site is built from what the app already has,
  plus a self-hosted Inter (SIL OFL).
- **Motion is optional.** The hero's background crack (`components/site/hero-crack.tsx`)
  freezes on a dim, settled state under `prefers-reduced-motion: reduce`.

## 18. Italian Interface (implemented)

The editor runs in English or Italian. **IT · EN** in the Topbar switches it at
once, with no reload; the choice is kept in the browser (`localStorage`
`cascade.locale`), and a first visit follows the browser's language.

| What | Language |
|---|---|
| Every label, button, hint, toast, warning, tour, explainer of a Temporal Simulation, the Rules Manual, the Analysis legend | The chosen language |
| Default names of new things (a new Event, a new Expectation's statement) and a run's standard Metric column names | The language at the moment they are made; afterwards they are data |
| Saved values: Category Type values, `op` of an Attribute Operation, role ids, field names, the Rule language's keywords, history entry labels | English always: a project opens the same in either language |
| Text read by an LLM or an agent: Recipes, the Agent Kit, LLM Design's check errors, Expectations' result lines, the format references | English always; Recipes ask the model to answer in the person's language |
| The User Manual, messages from the server and the engine, the project-file validator | English (not yet translated) |

The Italian terms are the `_IT_:` lines of `CONTEXT.md`, used verbatim.
Mechanism and the rule for adding a string are in
[architecture.md](architecture.md) (*Interface language*).
