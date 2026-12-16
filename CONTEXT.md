# CASCADE

A platform for modelling multi-canvas systems and analysing how failures cascade across their Elements.

Glossary entries are deliberately short: what the term IS, the distinctions that matter, and where the mechanics live (usually an ADR). One term, one meaning.

## Language

**Entity**:
A real-world network being modelled — physical or organisational (a water system, an ICT network, a hospital). Each Entity is represented as one Graph / Canvas.
_Avoid_: Infrastructure, system (when "a modelled network" is intended)
_IT_: **Entità**

**Graph**:
The mathematical structure representing one Entity: typed nodes and edges plus a `graph_type` reference. Prefer "Graph" in domain and technical conversation.
_Avoid_: Layer, subnetwork (in domain conversation)
_IT_: **Grafo**

**Canvas**:
The named UI container for one Graph — display metadata plus a `graph_type` naming an entry in `ModelConfiguration.graph_types`, which tells the engine which heuristic pipeline to apply. The Global view carries its own `graph_type` (`Project.global_graph_type`) whose config lists constituent local graph types; a global Propagation composes their pipelines. Set from the Inspector's Canvas Meta panel or the Config modal's Graph Types tab.
_Avoid_: Layer, network layer (use Graph or Canvas by context)
_IT_: **Canvas** (il canvas, i canvas — invariabile)

**Multi-canvas**:
The set of Canvases (and inter-canvas edges) in scope for a Propagation; with every Canvas included it is the **full multi-canvas**.
_Avoid_: Network of Networks, full graph, multi-canvas project
_IT_: **multi-canvas**; con ogni Canvas incluso, **multi-canvas completo**

**Element**:
A node or edge within a Graph — the atomic building block of an Entity.
_Avoid_: Entity (for a node/edge), component, resource
_IT_: **Elemento**

**GraphSnapshot**:
A point-in-time serialisation of a multi-canvas (or one Canvas) — the code-level form of a Scenario. Used by the Scorecard, which archives whole Scenarios deliberately; `update_history` stores a **Graph Diff** instead (ADR-0017), and legacy entries carrying a `before`/`after` pair are still read.
_Avoid_: Scenario (in code); GraphSnapshot (in domain conversation — say Scenario)
_IT_: nel dominio si dice **Scenario**; `GraphSnapshot` resta il nome nel codice

**Graph Diff**:
A field-level, invertible description of what changed between two Scenarios — the form an **Any Graph Update** takes in `update_history`, replacing the pair of whole GraphSnapshots that cost 97.5% of a project file. Schema-agnostic by construction, so an attribute a Rule gains under ADR-0015 stays undoable without anyone changing the differ. Undo applies it backwards against the live graph, so no snapshot needs rebuilding. Mechanics in ADR-0017.
_Avoid_: "patch", "delta", "changeset"; and Mutation Reversal (one Event's inverse) or Scenario Baseline (one scenario's) — a Graph Diff is one Update's, and carries both directions
_IT_: **Differenza del grafo**

**Model Diff**:
The same, for what an Update changed beyond the graph: the project's Temporal Simulations, Series, Model Configuration and settings, as records keyed by subject (`simulation:<id>`, `event:<id>`, `settings:config`…). An entry carries one beside its **Graph Diff**, so Ctrl+Z undoes a Temporal Simulation edit, a Config Apply or a whole LLM Design edit in the same order as Element edits. Mechanics in ADR-0017 §1a.
_IT_: **Differenza del modello**

**Event**:
Any applied change to Elements — parent concept of Hazard, Disservice, Restorative Event and Temporal Jump. A Hazard or Disservice affects an implicit set: every Element whose own `vulnerability_levels[event.id] > 0` (the levels live on Elements, keyed by EventId — not on the Event). The Event definition carries `direct_damage_effects` (per-Element `expected_repair_time` overrides, Hazards only) and `attribute_operations` (**Attribute Operations**, applied last; an operation's `of` makes its operand `value` × another field of the same Element). An Event marked `temporal_simulation_only` is used only inside a **Temporal Simulation** and is hidden from the Action Bar and the Scorecard's uncovered-Event list. The typed repair signal and the operations are complementary.
_Avoid_: Incident, perturbation (in domain conversation)
_IT_: **Evento**

**Hazard**:
An Event causing physical damage (`direct_damage = true`) plus functional degradation; recovery requires explicit repair. Frequency is `frequency_per_10y`, never `probability` (a different quantity).
_Avoid_: Accident, failure (when physical damage is meant)
_IT_: **Pericolo** — _Evitare_: Calamità, Minaccia, Evento dannoso

**Disservice**:
An Event degrading Functionality without physical damage; resolves when its upstream cause resolves.
_Avoid_: Outage, disruption (when the no-damage meaning is intended)
_IT_: **Disservizio** — _Evitare_: Interruzione, Guasto

**Restorative Event**:
An Event that only applies its **Attribute Operations**, with no vulnerability levels: how a repair, a restored supply or a recovery policy is written (`type: "restorative"`, shown in green). It is never an Element's cause: an Element it brings to the top Functionality level loses its Responsibility Share, and one it raises part of the way keeps the cause it had. ADR-0021.
_Avoid_: "repair event" (a repair is one use), "positive Disservice"
_IT_: **Evento di ripristino** — _Evitare_: Evento di riparazione

**Mutation Reversal**:
The inverse of one Event application: every field it overwrote, keyed `"<elementId>.<field>"`, holding that field's value from before. A field that did not exist beforehand is recorded as the `ABSENT` sentinel and is **deleted** on reversal, never written back as `null` — an optional field set to `null` fails the Zod/Pydantic schemas and desyncs the Scorecard dedup hash from the true prior state. **No longer written**: a **Graph Diff** records the same thing in the same shape for every kind of Update, and the **Scenario Baseline** reads it. It is still read off `mutation_reversal` on entries older builds wrote, where it lets **Clear Event** revert the Event's own fields precisely instead of rewinding the whole graph. Produced and consumed only by the Event-application module (`lib/event-application.ts`).
_Avoid_: "undo record", "diff", "patch" (a Mutation Reversal is one Event's inverse — a **Graph Diff** is one Update's, a **Scenario Baseline** the whole scenario's; all three share the representation)
_IT_: **Inversione della mutazione**

**Clear Event**:
Removes the most recently applied Event from the scenario (Ctrl+R — there is no per-Event picker). Reverts that Event's own writes **and** every write the Propagation made, leaving the remaining Events standing but un-propagated: a cascade computed from an input that no longer exists is stale. Nothing re-runs automatically; hand edits survive, whatever field they touched. Pushes an `event_cleared` **Any Graph Update**, so CTRL+Z brings the Event and its cascade back. Mechanics in ADR-0016.
_Avoid_: "undo the event" (CTRL+Z walks the update history one Update at a time, whatever that Update was; Clear Event removes one Event from the scenario however much has happened since)
_IT_: **Ritira Evento** — _Evitare_: Annulla Evento (Annulla è Ctrl+Z)

**Scenario Field**:
The five fields describing an Element's *condition*: `functionality`, `functionality_time`, `direct_damage`, `expected_repair_time`, `responsibility_share`. Everything else an Element carries — label, position, Node Type, Categories, capacity, `vulnerability_levels`, `properties` — is **model**. A **Reset**-time classification and nothing else: no code branches on this list outside Reset, and a Rule may still assign any attribute (ADR-0015).
_Avoid_: "state field", "runtime field"; and Functionality alone (Functionality is one of the five)
_IT_: **Campo di scenario**

**Scenario History**:
The span of `update_history` belonging to the **current** scenario: newest-first, stopping at the newest `scenario_reset`, with a reverted **Temporal Jump** run skipped whole via the revert's `reverts_to_entry_id`. Two readings, because the **Scenario Baseline** and the **Situation** want opposite answers about a reverted run — the Baseline still folds its pre-scenario values, the Situation must not describe jumps the canvas has rewound out of. One walk defines both, so the two can no longer disagree about where the scenario begins. `lib/scenario-history.ts`.
_Avoid_: "session", "undo stack" (the undo stack is positional over ALL history; a Scenario History stops at the Reset)
_IT_: **Storia dello scenario** — _Evitare_: Cronologia (è quella di Annulla/Ripeti)

**Scenario Baseline**:
Each field's value from before the current scenario touched it, keyed structurally by Element id, field and the path inside it, and consumed by **Clear Event** and by the model-attribute half of **Reset**. Same shape as a **Mutation Reversal**, including the `ABSENT` sentinel, but spanning the whole scenario rather than one Event, and every entry carries a **source tag** naming who wrote the field (`event:<id>`, `propagation`, `manual`). Machine writes are captured **by provenance, never by field name**, so an attribute a Rule gains under ADR-0015 is covered without anyone listing it; a hand edit, which provenance cannot see, is captured for **Scenario Fields** only. Derived by folding `update_history`, so it cannot disagree with the history. Mechanics in ADR-0016.
_Avoid_: "initial state", "clean state" (a Baseline is per-field and may itself be degraded, not a healthy graph)
_IT_: **Base dello scenario** — _Evitare_: stato iniziale

**Reset**:
Ends the current scenario, in two halves that do not depend on each other. **Every Element is forced operational** — full Functionality, Functionality Time 0, no `direct_damage`, `expected_repair_time` or Responsibility Share — consulting nothing; and every write an Event or a Propagation made to a *model* attribute is reverted from the **Scenario Baseline**. Half one needs no record, so Reset repairs a damaged network even where the Baseline is incomplete, at the cost of promoting an Element authored below the scale maximum. A hand edit to a model field survives — that is authoring work. Always whole-scenario, ignoring the local/global scope toggle. Ends the current Situation, ends any **Temporal Jump** run, clears the Analysis Heatmap, and is itself one undoable **Any Graph Update**. While a **Run View** is shown, Reset only leaves it: the model never changed. Mechanics in ADR-0016.
_Avoid_: "reset to N" (Reset also reverts Rule-written attributes and ends the scenario; it is not only a Functionality sweep)
_IT_: **Reset** — _Evitare_: Ripristina (è dell'Evento di ripristino), Azzera

**Scenario**:
A Functionality state of a multi-canvas fed to a Propagation — created by applying an Event, manual what-if edits, or restoring history.
_Avoid_: Simulation state, hazard scenario (a Scenario need not come from a Hazard)
_IT_: **Scenario**

**Propagation**:
One engine computation: Scenario + Model Configuration → post-cascade Scenario. Monotone: Functionality only worsens within one Propagation. Scope is **local** (client trims the request to the active Canvas) or **global** (full Project sent); scope affects only the engine payload, never the global registry. Endpoint: `POST /api/propagate`.
_Avoid_: Simulation
_IT_: **Propagazione** (pulsante **Propaga**) — _Evitare_: Simulazione

**Functionality Time**:
Integer hours on an Element signalling pending timed degradation: > 0 means functional now, drops to 1 when the countdown (advanced only by Temporal Jumps, not wall-clock) reaches zero. Set by the engine (backup exhaustion) or manually as a what-if.
_Avoid_: Time warning, countdown, timer
_IT_: **Tempo di funzionalità** — _Evitare_: autonomia residua, timer, conto alla rovescia

**Round**:
One pass of the engine's loop within a Propagation: edges take their sources' levels, each SourceToDemands Category's flow is solved once, then every node proposes, guards and commits in list order (a later node sees an earlier one's change). Rounds repeat until one changes nothing; `iterations` counts them. ADR-0003, ADR-0027.
_Avoid_: iteration (in prose), wave, step (a Step is a Temporal Simulation term)
_IT_: **Turno** — _Evitare_: iterazione, ciclo, passo (un Passo è uno Step)

**Propagation Playback**:
The canvas replaying, Round by Round, what one Propagation did, from the engine's own record: each Round's flow travelling from the Sources, then its other changes in commit order. Turned on by the Animate switch; a view only — the model already holds the result, and Done or any model edit ends it. ADR-0027.
_Avoid_: replay, animation mode, Run View (that is a Temporal Simulation run)
_IT_: **Riproduzione della Propagazione**; l'interruttore è **Anima**

**Propagation Context**:
Everything a **Propagation** reads besides the Scenario's Elements: the project's Canvases, the Model Configuration, the scope and the Canvas a local scope trims to. Read from the app once and passed to every engine call, so a caller that propagates many times (a Temporal Simulation run, Compare, a model-based Analysis) captures it at its start and no edit made meanwhile reaches it. Local scope needs a Canvas to trim to; with none, the scope is global. `lib/propagation-call.ts`.
_Avoid_: "propagation config" (the Model Configuration is one part of it), "engine settings"
_IT_: **Contesto di Propagazione**

**Temporal Jump**:
Simulated time advancing by N hours: subtracts N from every positive Functionality Time, clamps expiries to 0 with Functionality 1 (`passTime`). Not an Event kind (since 2026-10-08): fired by hand from the Time control, a Propagation follows, and it is recorded as an Event (a `tj-` id) with full Event semantics (history entry, undo, Scorecard trigger, and **Clear Event** — Ctrl+R on the newest jump reverts that jump and the cascade, like any other Event). A run also keeps state outside the graph — the pre-jump snapshot the `−Xh` control restores, and the hours elapsed — which **Reset** ends along with the scenario, so the control cannot rewind into a scenario that is over. Auto-advance fires jumps to the minimum remaining Functionality Time until none remain.
_Avoid_: Temporal Propagation Sequence (retired), time step, clock tick
_IT_: **Salto temporale**

**Temporal Simulation** *(release v1.1; user manual §9)*:
A saved definition, run over many periods: a **Timeline** of **Steps**, each applying Events and Propagations and integrating **Stocks**. Generalises the Temporal Jump; a period has no duration, and simulated time passes only where a Phase's `advance_hours` says so. A project holds any number, each with its Metrics and its scope (global, or local on one Canvas), and one runs at a time. A run computes on its own copy of the model, starting from a **Reset**, is recorded as a start state plus Graph Diffs in its own run record, and is shown in the **Run View**; it never writes the model or `update_history`. Shortage is recomputed every Propagation; Event-imposed damage, and a backup that ran out, stand until a later Event restores them. Mechanics in ADR-0019.
_Avoid_: "Simulation" bare (say Propagation for one run, Temporal Simulation for a sequence); Temporal Propagation Sequence (retired)
_IT_: **Simulazione temporale** (pulsante **Simula**); un run è un'**esecuzione** — _Evitare_: Simulazione da sola

**LLM Design**:
Everything the project and its Model Configuration save, as a tree of JSON sections a person or an LLM edits (any level: a group in bulk, or one item), plus Bulk operations for edits by rule (plain changes: a verb on a field name, by id or filter; things added, updated or deleted by id). `update_history` is read-only. Checked on a copy (syntax, the schemas, references), previewed change by change, and applied only on confirmation, with the prior project kept for Undo this edit. ADR-0022.
_Avoid_: "bundle editor", "JSON editor" (it never holds the whole bundle)
_IT_: **LLM Design** (nome della funzione, non tradotto)

**Recipe**:
One job LLM Design copies for an LLM: its instructions, the model's context, and what the person typed. Model from a description, Import an organisation's data, Red-team Events, Calibrate against what you know (writes **Expectations**), Explain the current state. ADR-0022, ADR-0023.
_Avoid_: "prompt template", "preset"
_IT_: **Ricetta**

**Provenance**:
The mark on a node, edge, Event or Expectation that LLM Design or an agent added: `origin` (`llm_design`, or `agent` for a Proposal), the `rationale` (the change's `why`), and whether a person has `confirmed` it. Unconfirmed until then; the engine never reads it. ADR-0022.
_Avoid_: "AI-generated" (the person may have written the change); "agent" bare for the modelling assistant (§15 Personnel behaviour is also called agentic): say Agent Bridge, Agent Kit, Proposal
_IT_: **Provenienza**; stati **non confermato** / **Conferma**

**Expectation**:
One thing a person knows their system does, in their own words, with a check the app runs on a copy of the model: a **scenario** (Events on the Reset model, a Propagation, optionally hours passing and a second one, then a comparison on Elements' fields) or a **simulation** (one column of a Temporal Simulation's Run table, at a period or as a statistic, compared with a number). The person's statements are the spec a model is calibrated against: a model that passes its confirmed Expectations is one the person has reason to trust. Results are computed when a check runs and never saved. One written by an LLM or an agent carries **Provenance** until the person confirms the statement. `Project.expectations`, ADR-0023.
_Avoid_: "test", "assertion" (an assertion is one comparison inside a check), "requirement", "constraint"
_IT_: **Aspettativa**; esiti **Superata** / **Non superata** / **Non eseguibile** — _Evitare_: test, verifica, requisito

**Proposal**:
A change an agent wants, as plain changes (ADR-0022), checked when proposed and again when applied, waiting in the Agent window for a person to apply it (all or the ticked changes, one undo step) or reject it (with a reason the agent reads). The only way an agent's text reaches the model; what it adds carries Provenance `origin: "agent"`. ADR-0024.
_Avoid_: "suggestion", "patch", "agent edit" (the agent never edits)
_IT_: **Proposta** (**Applica** / **Rifiuta**) — _Evitare_: suggerimento

**Agent Kit**:
The download (Agent window → Agent Kit) that gives any agent what it needs to model with a person in CASCADE: `AGENTS.md` (who owns what, how to interview, Expectations first, how to calibrate and answer), the references, the project's context, and `cascade-mcp.mjs`. Built from the same texts the Recipes and the agent tools use. ADR-0024.
_Avoid_: "prompt", "agent config"
_IT_: **Kit per agenti**

**Agent Bridge**:
How an agent outside the browser reaches the person's open tab: `cascade-mcp.mjs` (an MCP server the agent starts) connects with a personal token to a relay on the backend, which pairs it with the tab the person paired, once they approve it. The tools run in the tab with the tab's session; the relay only routes and never stores a message. ADR-0024.
_Avoid_: "MCP integration", "API access" (a personal token opens nothing but the bridge)
_IT_: **Ponte per agenti**

**Parameter**:
A named number a Temporal Simulation declares (`art8_share = 0.5`), read by Attribute Operations of its profile and of the Events it fires; an Event declares defaults for when it is fired by hand. Changing it once changes every operation that reads it; a **Parameter Sweep** runs over several of its values. ADR-0019, ADR-0021.
_Avoid_: "variable", "constant", "setting"
_IT_: **Parametro** — _Evitare_: variabile, costante, impostazione

**Series**:
A project-wide table of numbers by Element and period label (hours worked per activity per month), read by an Attribute Operation as one factor of its operand at the period being run. A `*` row serves Elements without a row of their own; a missing value refuses the write. Data shared by every Temporal Simulation; the engine never sees it. ADR-0019.
_Avoid_: "time series" bare (a Run table column is a Metric), "dataset", "profile" (the profile is a Simulation's operations)
_IT_: **Serie** — _Evitare_: serie storica

**Parameter Sweep**:
One Temporal Simulation run by Compare once per combination of the values of one or more of its Parameters (a grid), each run named after its values, kept for the session like the comparison. Over two or more Parameters, Compare also draws it as a **Sweep Map**: a statistic over two swept Parameters, the others held at chosen values. ADR-0019.
_Avoid_: "Sweep" bare (that is the EPANET importer's demand-multiplier Sweep), "sensitivity analysis"
_IT_: **Esplorazione dei Parametri**; la Sweep Map è la **Mappa dell'esplorazione** — _Evitare_: Scansione (è dell'importatore EPANET)

**Timeline**:
The saved input of a Temporal Simulation: an ordered list of Steps whose Phases let hours pass (`advance_hours`) and hold Events (each firing every period, or every N-th period of its Step), and a profile of per-period Attribute Operations. Stores inputs only; a run's record lives in memory for the session. Every change over time is an Event in a Phase or a profile value, authored before the run. ADR-0019.
_Avoid_: "schedule", "script", "run" (a run is one execution of a Timeline)
_IT_: **Timeline** (la timeline, invariabile) — _Evitare_: Cronologia, Linea temporale, Calendario

**Step**:
One period of a Timeline, or the same period `repeat`ed: a label, a calendar unit (hour, day, week, month, quarter, year or none) that only names periods, and ordered **Phases**. A period is the unit of metrics; recording is per Phase.
_Avoid_: "time step" and "tick" (retired with Temporal Jump's old wording); Step is a Timeline element only
_IT_: **Passo** — _Evitare_: Fase, Tappa

**Phase**:
An ordered group inside a Step: its `advance_hours` pass (a Temporal Jump), its Events apply, then optionally one Propagation runs. Phases let an Event fire between two Propagations of one period. The passes inside one Event application are not Phases.
_Avoid_: "stage", "sub-step"
_IT_: **Fase**

**Stock**:
A value that persists across periods, held inside `Node.supply_capacity[category]` as the richer form of a supply rate (`rate`, `inflow`, `level`, `min`, `max`, `max_draw`, `max_fill`, `retention`, `efficiency`, and the Level Scale references). With `max_fill` it is **storage** (a tank, a reservoir): it fills from the network's own flow of its Category and feeds it, used as the last source and filled as the last sink, sharing by fraction with other storages. `level` is on hand and signed as typed; what the stock offers and accrues is scaled by Functionality, the stored level never. Also allowed on `Edge.capacity`, where it adds edge capacity and no supply. Read and integrated only by the step operator; the engine never sees one and a Rule never writes one. The only stock before this was Functionality Time. ADR-0020.
_Avoid_: "balance", "buffer", "reservoir" (domain examples, not the term); not a Scenario Field
_IT_: **Stock** (lo stock, invariabile); lo storage è un **Accumulo** — _Evitare_: Riserva (è il backup), Scorta, Saldo

**Level Scale**:
A display scale, orthogonal to the Functionality scale, for a **Stock**: ordered bands over the signed ratio `value / reference`, each with a label and a brand colour token, in Client Configuration (the engine never reads it). Exists because an accumulation can be a problem at both extremes while Functionality only worsens. The reference belongs to the Stock and defaults to its own bound. ADR-0019.
_Avoid_: "level scale" for Functionality levels (those are the Functionality scale); a Rule input (display only)
_IT_: **Scala dei livelli**

**Run View**:
The canvas showing a **Temporal Simulation** run at a selected period, read-only, the way **Analysis Mode** shows a score; the Inspector shows that period too, and every model edit is refused until the view ends. The run lives on its own copy of the model, so leaving the view (Reset or End run) shows the model exactly as it was. Every change over time is authored before the run, as profile values or Phase Events. ADR-0019 §3.
_Avoid_: "simulation mode" ("Simulation" bare is avoided), "replay"
_IT_: **Vista dell'esecuzione**; End run è **Termina esecuzione**

**Level Mode**:
The canvas recoloured by the Level Scale while a run is shown (the **Run View**), as **Analysis Mode** recolours it by a score: colours mean a stock's level or its change over the period, not Functionality. Cleared by End run or Reset.
_Avoid_: "heatmap" (that is the Analysis Heatmap)
_IT_: **Modalità livello** — _Evitare_: mappa di calore

**Attribute Operation**:
An entry in an Event's `attribute_operations` (or a Timeline profile): `(element | where, path, op, value)` with `op` one of `set`, `add`, `mul`, `at_most`, `at_least`, and an operand that is `value` times its optional factors (a **Parameter**, a **Series** at the period, the number the Element holds at `of`), applied to the value the field holds when the operation runs, on one Element or on every Element an **Element Filter** selects. Runs last in Event application; a result outside the field's range, or arithmetic on an absent value, is refused for that Element and reported, never clamped. ADR-0021. How a policy such as "settle half the balance" is expressed, and the only way an Event writes a Stock. Static client-side arithmetic, not a Rule. ADR-0021.
_Avoid_: "mutation" (`attribute_mutations`, the literal overwrite it absorbed on 2026-10-08), "formula", "expression"
_IT_: **Operazione su attributo** — _Evitare_: mutazione, formula

**Element Filter**:
A selection of Elements by what they are — kind (node or edge), Canvas, Node Type, Category, a label substring — every given condition holding, minus the matches unticked by hand (`exclude`). Resolved when used, against the model at that moment, in Element-id order. The target of an **Attribute Operation** (`where`) and of a Temporal Simulation Metric. ADR-0021.
_Avoid_: "selector", "query", "group" (a filter is re-resolved each time; it stores no membership)
_IT_: **Filtro di Elementi** — _Evitare_: selettore, gruppo

**Node Type**:
Display classification (`Source` / `Infrastructure` / `Service` / `Personnel`) controlling rendering only — the engine branches solely on Category and Category Type. Personnel-specific DSL is out of scope.
_Avoid_: Node class, node role
_IT_: **Tipo di nodo**: **Sorgente** / **Infrastruttura** / **Servizio** / **Personale**

**Model Configuration**:
The complete user-editable project settings, split into Client Configuration and Engine Configuration. Never abbreviated.
_Avoid_: Config, ModelConfig, ProjectConfig, settings
_IT_: **Configurazione del modello**

**Client Configuration**:
The frontend-only subset — display colours, Event definitions (applied client-side), Scorecard weights, Canvas metadata, the Level Scale. Never sent to the backend.
_Avoid_: Display configuration, UI config
_IT_: **Configurazione del client**

**Engine Configuration**:
The subset the backend reads to instantiate the engine — categories, rules, graph-type heuristic pipelines, Functionality scale. The full Model Configuration travels with every Propagation request; the engine reads only these fields.
_Avoid_: Propagation configuration, backend config
_IT_: **Configurazione del motore**

**Runtime Configuration**:
Deployment settings (env vars, DB URLs, OAuth credentials) — not part of the project model.
_Avoid_: Codebase configuration, .env settings (in domain conversation)
_IT_: **Configurazione di deployment**

**Category**:
A named resource type (e.g. "water") defined in Engine Configuration, with exactly one Category Type. Nodes carry Category names (`node_categories`); the engine looks up the type and applies the matching heuristic. Global to the project.
_Avoid_: Resource type, dependency type
_IT_: **Categoria**

**Category Type**:
The engine heuristic class of a Category — a **closed enum**: `SourceToDemands` (capacitated flow from sources to demands) or `Requisite` (threshold dependency, no quantity). Closed at every validation boundary (Pydantic Literal, Zod enum, UI select) because the engine dispatches on exact string equality. **Category Type chooses the algorithm; Graph Type tunes it** — physics here, policy there.
_Avoid_: Category class, dependency model; confusing with Graph Type (which never changes WHICH mechanism runs)
_IT_: **Tipo di Categoria**: **Flusso (sorgenti → domande)** per `SourceToDemands`, **Requisito** per `Requisite`; il valore salvato resta quello inglese

**Graph Type**:
A named, per-Canvas configuration profile (`GraphTypeConfig`) that **tunes** the mechanisms Category Types select — heuristic params such as the Flow Allocation strategy — and carries dispatch escapes (the reserved `"epanet"` value bypasses the engine for a live WNTR solve, ADR-0013). Same categories under two Graph Types = same physics, different policy. User-named, free text.
_Avoid_: using it to mean the mechanism itself (that is Category Type)
_IT_: **Tipo di grafo**

**Flow Allocation**:
How a `SourceToDemands` category shares **scarce** supply — the first Graph Type policy knob (`source-to-demands-flow` heuristic's `allocation` param, ADR-0014): `tiered_fair_share` (default — priority tiers preempt strictly, equals share max-min-fairly) or `priority_greedy` (single min-cost max-flow, strict triage, winner-take-all among equals, cheapest). Fidelity to real hydraulics is insensitive to the choice once capacities are parameterized correctly (`experiments/aqueducts/ATTEMPTS.md`).
_Avoid_: "algorithm" bare (say allocation or allocation strategy)
_IT_: **Allocazione del flusso**

**Rule**:
A logical condition on an Element determining when its Functionality degrades from other Elements' state. Kinds: **Specific** (named Element), **Intracategorical**, **Intercategorical**. Authored client-side with grammar-aware autocomplete (`lib/rule-suggestions.ts`, driven by the shared spec `CASCADE-app/shared/rule-grammar.json` that `core/rule_grammar.py` also reads); **parsed and evaluated exclusively by the engine** — no client-side parser or validator exists, so a malformed rule is only caught at Propagation. Levels may be integers or scale labels (resolved at parse time; undefined labels ignored with a warning). Any term of a propagation rule may carry one **level offset** (`worst_of(a, b) + 1`): `+k` absorbs, `-k` worsens a degraded term and leaves a nominal one nominal (ADR-0025).
_Avoid_: Dependency rule, condition, constraint
_IT_: **Regola**: **Specifica** / **Intracategoriale** / **Intercategoriale**; il level offset è uno **scostamento di livello**. Le parole chiave del linguaggio delle Regole (`worst_of`, `propagates to`, `if … then … is`) restano in inglese

**Category Dependency Profile**:
A node's per-Category guard parameters: `dependency_level` (1..N; attenuates a proposed drop by `P + (N − dependency_level)`; missing profile = N, full dependency), `backup`/`backup_duration`, optional per-Category `capacity` — **Throughput Capacity** in the Inspector (max throughput through the node, degrades with Functionality; unset = the category's max source supply), and for SourceToDemands `demand` and `priority`. Keyed by Category name; edges carry none. See ADR-0005.
_Avoid_: Category block, dependency block, category attributes
_IT_: **Profilo di dipendenza per Categoria**: **Livello di dipendenza**, **Riserva** / **Durata della riserva**, **Capacità di transito**, **Domanda**, **Priorità**

**Edge Capacity**:
`edge.capacity` — **Throughput Capacity** in the Inspector, the same term the node's per-Category `capacity` uses, because both mean "how much passes through". One number, max throughput of the single category-flow the edge carries (determined by its source node's supply). Multiple category limits = multiple edges. Unspecified capacity defaults to the category's max source supply, scaled by Functionality (ADR-0003).
_Avoid_: treating edge capacity as category-agnostic or multi-category
_IT_: **Capacità di transito** (la Supply Capacity di un nodo è la **Capacità di fornitura**)

**Functionality**:
A discrete integer 1..N on an Element (1 = worst, N = fully operational), on the scale defined in Model Configuration.
_Avoid_: Status, health, service level, operativity (for a single Element)
_IT_: **Funzionalità**

**Operativity Score**:
Weighted average Functionality across a Canvas or the full multi-canvas, computed from any Scenario, with Functionality `1..N` rescaled to `0..1` so the score runs from 0 % (every node at the worst level) to 100 % (requirements §12.6). Appears in the Scorecard. The weight is a node attribute the user picks (uniform, `importance`, or any numeric attribute in the data) and is a property of how a result is *read*, never of how it was computed — both the Scorecard and a finished model-based Analysis run re-score under a new weighting without recomputing anything. See ADR-0018.
_Avoid_: Operativity index, health score, operativity (without "Score")
_IT_: **Misura di operatività** — _Evitare_: Punteggio di operatività, Indice di operatività

**Scorecard**:
An atlas of entries the user explicitly saves — never automatic. Discriminated union on `type`: `"propagation"` (stacked `event_ids`, before/after snapshots, optional result) or `"analysis"` (metric name, scope, per-Element scores, snapshot, optional PNG), or `"temporal_simulation"` (one saved period of a run: end-state snapshot, Metric values computed at save, each Stock's Level Mode value with its reference, optional PNG). Every entry renders its snapshots as live mini-graphs of the network — an analysis entry repaints its own **Analysis Heatmap** from the scores it stores, so it keeps showing the Analysis it was saved with whatever is on the canvas now. Persisted as `Project.scorecard`, separate from `update_history`. See ADR-0006, requirements §12.
_Avoid_: Report, dashboard; "Scorecard" for a single entry; assuming auto-generation
_IT_: **Scorecard** (la scorecard, invariabile)

**Model Graph Update**:
A Graph modification that does NOT change Functionality (topology, attributes). Does not affect the Scenario.
_Avoid_: Graph Update, structural update (in domain conversation)
_IT_: **Modifica del modello**

**Any Graph Update**:
Superset: Model Graph Updates plus Functionality-changing operations. The undo (CTRL+Z) history operates on these; each entry holds a **Graph Diff** of what it changed. A run of hand edits to the same fields of one Element (typing a label) is one Update.
_Avoid_: Any Update, change (when the undo-history meaning is intended)
_IT_: **Modifica** (una voce della **Cronologia** di Annulla/Ripeti)

**Responsibility Share**:
`{element_id: float}` in (0,1] summing to 1, returned by whichever mechanism produced a node's final (worst) Functionality — who triggered the degradation, in what proportion. Requisite: failed upstreams split evenly. SourceToDemands: provisional uniform blame over degraded same-category upstream elements (empty if none). Events: the EventId alone; Specific Rules: referenced Elements evenly. Zero shares are never emitted.
_Avoid_: Blame, causal weight, attribution
_IT_: **Quota di responsabilità**

**Recovery Value**:
The total weighted loss terminating on an Element when losses are distributed backwards along Responsibility Share chains — what repairing it would unblock, including its own loss (`W × (N − functionality)/(N − 1)`, weight `cost_of_disservice_per_day ?? importance ?? 1`). Drives Intervention Prioritisation (requirements §10); only `direct_damage` Elements are ranked as repair targets.
_Avoid_: priority score, criticality; ranking non-damaged Elements
_IT_: **Valore di recupero**

**Heuristic Pipeline**:
The engine's per-node, per-round order: **propose → guard → commit**. Propose = universal Requisite pass (logical aggregation over all incoming edges, every category) merged via `worst_of` with the SourceToDemands flow pass (demand-bearing nodes only). Guards (`dependency_level`, `backup`) modulate the proposal; commit = `worst_of(current, P)`, the sole guarantor of monotonicity. See ADR-0003/0005.
_Avoid_: Propagation pipeline, rule pipeline
_IT_: **Pipeline euristica**; le tre fasi restano **Propose → Guard → Commit**, e nel testo il Guard si spiega come le **modificazioni** della proposta

**Node Position vs Geo Coordinates**:
Two independent, always-preserved fields: `position` (React Flow layout, non-geo mode) and `geo` (lng/lat, georeferenced mode). Geo mode ignores `position` for rendering but retains it for switching back.
_Avoid_: treating `position` as ground truth in geo mode; treating `geo` as a display hint
_IT_: **Posizione** e **Coordinate geografiche**

**GeoAnchor**:
The single flow-point ↔ geographic-coordinate correspondence (plus zoom levels) from which the exact Web Mercator projection converts any flow position to `geo` and back — the same projection MapLibre draws with, so nodes and map never disagree. One per georeferenced Canvas.
_Avoid_: flat-earth/linear approximation; "calibration"/"registration point"
_IT_: **Ancora geografica**

**Analysis Metric**:
A named per-Element scoring of a Graph. Two families: **topological** (client-side graphology: degree, betweenness, closeness, eigenvector, reachability, community, articulation, percolation) and **model-based** (engine-side: Vitality Centrality, Shapley Values). Each client-side metric is defined once, as one entry in `lib/analysis-metrics.ts` — label, panel, scope rule, what it needs before it can run, and how to run it — so the Analysis window can only offer a metric that is fully defined. The model-based two stay out of that registry deliberately: they are async, metered **Engine Evaluations** with sampling parameters and an export, and folding them in would make every field optional for the sake of one family.
_Avoid_: "analysis type", "metric type"
_IT_: **Metrica di analisi**

**Analysis Heatmap**:
The colour overlay encoding an Analysis Metric's scores on the canvas (**Analysis Mode** — colours mean scores, not Functionality). Applied as soon as a metric finishes and repainted whenever the scores change under it, so the colours can never describe a weighting other than the one selected (ADR-0018). Applying one swaps the canvas legend's Functionality scale for the metric's own key, derived at apply time by `lib/analysis-legend.ts`. Cleared by Reset, by **Clear heatmap**, and by closing the Analysis window.
_Avoid_: "heatmap mode", "centrality overlay"
_IT_: **Mappa di calore**

**Coalition**:
A set of Elements failed together — driven to Functionality 1 — and the unit both model-based **Analysis Metrics** are defined over: **Vitality Centrality** fails one Element, a **Shapley Value** averages over Coalitions up to `k_max`. Applying one to a Scenario is `lib/coalition.ts::applyCoalition`, which is also where an Element gets the name the results panels and the **Shapley Export** print.
_Avoid_: "failure set", "removal set"; "scenario" (a Coalition is the input, the Scenario is the result of applying it)
_IT_: **Coalizione**

**Vitality Centrality**:
Model-based metric: Operativity Score drop from failing one Element (a **Coalition** of one) and re-propagating. One engine call per Element; ranks nodes and edges.
_Avoid_: "vitality score" (Recovery Value is the intervention metric; Vitality is analysis)
_IT_: **Centralità di vitalità**

**Shapley Value**:
Model-based metric: each Element's marginal contribution averaged over removal orderings. Estimated by Monte Carlo only — there is no exact 2^N path. Three parameters, named the same way in the UI, the code and the IJDRR paper: **M** (permutations — random failure ORDERS, each truncated to its first k_max entries), **k_max** (coalition-size truncation) and a wall-clock budget. Sampling draws **uniform** permutations (Fisher-Yates over a seeded PRNG) and returns the seed, so any reported run replays exactly — `lib/model-based-analysis.ts::estimateShapley`. Under truncation the values **rank** Elements rather than measuring each one's full share: marginals past position k_max count as zero, so Σφ̂ = (k_max/N)·v(N) on an additive game and efficiency holds only at k_max = N. There is exactly one implementation: the paper harness `scripts/paper_shapley_vs_centrality.py` reads a run's **Shapley Export** rather than recomputing.
_Avoid_: calling M "samples" of k-subsets — a sample is an ordered permutation, and order is what makes a marginal contribution well defined
_Avoid_: "Shapley centrality"
_IT_: **Valore di Shapley**

**Shapley Export**:
The JSON document a Shapley run hands back to the user — φ̂ per Element (Operativity Score fractions, 0–1), the run's real parameters including the seed, and the worst coalition per size. It is a published cross-language contract: `CASCADE-backend/scripts/paper_shapley_vs_centrality.py` parses these field names to produce the IJDRR §4.4 table — `lib/analysis-export.ts::buildShapleyExport`.
_Avoid_: "analysis dump", "results export" (the Scorecard has its own export)
_IT_: **Esportazione Shapley**

**Coupling Strength**:
Per Canvas pair: how much of the two Canvases' connectivity crosses between them. Pooled and two-sided — a crossing edge counts once for each Canvas it touches, over the edges incident to either — so a pair whose every edge crosses scores 1 and a pair sharing one edge out of many scores near 0. High = failures likely cascade between the two. `lib/topological-analysis.ts::computeNofNMetrics`, pinned in `lib/topological-analysis.test.ts`.
_Avoid_: "interdependency ratio" (reserved for the per-Canvas measure)
_IT_: **Forza di accoppiamento**

**Interdependency Ratio**:
Per Canvas: fraction of its nodes with at least one inter-canvas edge.
_Avoid_: "coupling ratio"
_IT_: **Rapporto di interdipendenza**

**Inter-Canvas Edge Creation**:
Only via the dedicated dialog (source Canvas/node → target Canvas/node); the result is a uniform Edge in the global registry. No cross-canvas drag-and-drop.
_IT_: **Arco tra canvas**

**Analysis Log**:
Append-only, operator-only record of engine runs — input-shape and run metadata plus caller ID/role only. Never the network, Element/Entity names, locations, GeoAnchor, or outcomes. Governed by ADR-0007.
_Avoid_: "audit log" (distinct accountability trail), "usage log", "telemetry"
_IT_: **Registro delle analisi**

**Entitlement**:
The quota bundle a Role grants: `max_nodes` and an engine-evaluation budget per minute, enforced server-side before the engine runs. Distinct from a Role's boolean permissions — permissions say *whether*, the Entitlement says *how much*. See ADR-0008.
_Avoid_: "plan", "tier" ("quota" for one knob is fine)
_IT_: **Quota**

**Engine Evaluation**:
The metered unit of engine work: one Propagation = 1; a model-based analysis = `permutations × N`. Budgets are spent in these units, not API requests. See ADR-0008.
_Avoid_: "engine run", "propagation call" (ambiguous)
_IT_: **Valutazione del motore**

**Network Importer**:
A pure transformation of an external network format into a CASCADE ProjectBundle — parse, reduce, map; never persist, never propagate. One subpackage per format under `CASCADE-backend/core/importers/`; the first is the EPANET `.inp` water importer (`POST /api/import/inp`); the second converts FRAM models saved by the FRAM Model Visualiser (`.xfmv`, `POST /api/import/xfmv`, ADR-0026). All mapping rules — sources (reservoirs, tanks, injection wells), Service/Infrastructure junctions, inline pump/valve nodes, uniform Design Velocity pipe capacities (with the Sweep providing orientation and the retained Capacity Margin drill), Full-Duplex Splits, skeletonization, generated scenario Events, Replace/Add-as-extra-canvas modes — live in ADR-0012. A second EPANET importer, for **Temporal Simulation** (`POST /api/import/inp/temporal`), maps each tank to storage and writes a starting simulation from the file's time data (ADR-0020).
_Avoid_: "converter", "uploader"; treating import as sync (nothing is stored server-side)
_IT_: **Importatore di reti**

**Design Velocity**:
The default pipe-capacity rule: `capacity = π/4·d² × capacity_velocity`, a single uniform design speed (`DEFAULT_DESIGN_VELOCITY_MS = 2.5 m/s`, exposed as `ImportOptions.capacity_velocity`) applied to every pipe — no hydraulic solve. Adopted 2026-07-27 after a full 8-network ablation showed it beats the per-pipe Sweep capacities (the "drill") outright — pooled critical-class F1 0.794 vs 0.737, precision 0.682 vs 0.599 (`experiments/aqueducts/ATTEMPTS.md` §12). Set `capacity_velocity=None` to fall back to the drill. Fidelity comes from topology/orientation/priorities, not tuned capacities. Default: `map.py::DEFAULT_DESIGN_VELOCITY_MS`.
_Avoid_: "assumed velocity" (it is a validated default, not a guess); do not conflate with the Sweep's per-pipe velocities
_IT_: **Velocità di progetto**

**Sweep (demand-multiplier sweep)**:
The importer's parameterization instrument: independent steady-state PDD solves with all demands scaled 1×→8× (no clock — deliberately not extended-period). Its primary product is **orientation** (per-pipe flow direction from the flow sign); it also yields per-pipe peak |velocity|, used for pipe capacity only under the retained drill (`capacity_velocity=None`) and always for valve capacity.
_Avoid_: "simulation" (too generic), "time series" (no clock)
_IT_: **Scansione della domanda**

**Contingency (contingency solve)**:
One import-time PDD solve with one link (or a trunk pair, N-2) closed at nominal demand — discovers backup-pipe capacity the Sweep can't (only a topology change reroutes flow). Folds into the same capacity accumulation (max — only ever raises).
_Avoid_: "failure scenario" (that is a runtime Scenario/Event; this is an import-time probe)
_IT_: **Contingenza**

**Capacity Margin**:
Multiplier on Sweep/Contingency peak velocity (`ImportOptions.capacity_margin`, default 2.0), with an optional `max_velocity` cap (default 3.0 m/s) clamping `v_peak × margin`. Since 2026-07-27 this governs **valve** capacity always, and **pipe** capacity only under the retained Sweep drill (`capacity_velocity=None`) — the default Design Velocity method ignores it for pipes. The observed peak is a lower bound; the margin removes that systematic underestimate (not a safety conservatism). Default: `map.py::DEFAULT_CAPACITY_MARGIN`.
_Avoid_: "safety factor" (it removes a systematic underestimate, not adds conservatism); do not describe it as the default pipe-capacity rule (Design Velocity is)
_IT_: **Margine di capacità**

**Full-Duplex Split**:
A bidirectional pipe (Sweep signal both ways) imports as two directional edges **each at full physical capacity** — not proportional shares, which starve exactly the reversal direction failure-rerouting needs. Shipped: `map.py::_emit_split`.
_Avoid_: "bidirectional edge" alone (Full-Duplex names the full-capacity-per-direction rule)
_IT_: **Sdoppiamento bidirezionale**

**Working Copy**:
The auto-saved server-side copy of a project — one row per (owner, project name), overwritten in place. **Not a version**: explicit Sync saves still create new, never-overwritten versions (requirements §13.4), so auto-saving cannot churn the user's version list. Written on 10 seconds of inactivity, and only when the content changed. **Opt-in per project, off by default** — ADR-0007's guarantee is that a network reaches the server only on explicit opt-in. Offered on load when newer than the newest version. See ADR-0017.
_Avoid_: "draft", "autosave version", "latest version"
_IT_: **Copia di lavoro**

**Persistence Boundary**:
Config-level vocabulary may be persisted; anything naming or locating a real-world Element or Entity may not. Networks transit the engine in memory; disk only on explicit Sync opt-in. See ADR-0007.
_Avoid_: "privacy policy" (legal doc; this is the engineering rule)
_IT_: **Confine di persistenza**

## Italian interface (IT)

The editor runs in English or Italian, switched from the Topbar (requirements §18). Each entry above carries its Italian term on an `_IT_:` line; that line is the only place an Italian term is decided, and the Italian interface, manual and tours use it verbatim. Conventions shared by every entry:

- Glossary terms keep their capital in Italian as in English (Elemento, Evento, Propagazione), so a reader can tell the defined term from the everyday word.
- Loanwords stay invariable: il canvas / i canvas, lo stock, la scorecard, la timeline.
- Saved values never change with the language: Category Type values, the `op` of an Attribute Operation, role ids, field names and the Rule language's keywords stay English. Only their display label is translated.
- Everyday UI words with no glossary entry: node **Nodo**, edge **Arco**, Inspector **Ispettore**, Undo / Redo **Annulla** / **Ripeti**, update history **Cronologia**, Situation **Situazione**, Supply Capacity **Capacità di fornitura**, Direct damage **Danno diretto**, Expected repair time **Tempo di riparazione previsto**, Vulnerability Levels **Livelli di vulnerabilità**, Importance **Importanza**, Cost of disservice / day **Costo del disservizio al giorno**, Properties **Proprietà**, Label **Etichetta**, Short label **Sigla**, Scope Local / Global **Locale** / **Globale**, Merged / Grouped **Unita** / **Raggruppata**, roles viewer / analyst / manager / admin **Osservatore** / **Analista** / **Responsabile** / **Amministratore**.
- Text written for an LLM or an agent (Recipes, the Agent Kit) stays English and asks the model to answer in the person's language.

## Flagged ambiguities

- "Canvas" vs "Graph" — same concept, different register: **Graph** in domain/technical talk, **Canvas** in UI/data-model context.
- "Network of Networks" — retired; use **multi-canvas** / **full multi-canvas**.
- "Simulation" — use **Propagation** (one run) or **Temporal Simulation** (a saved sequence of periods; a bare chain of Temporal Jumps is the hand-driven version).
- "ProjectConfig" / "ModelConfig" — retired; the type is `ModelConfiguration`.
- "auto-merge" — retired; global display renders all Canvases, unique IDs need no dedup.
- Node `position` vs `geo` — independent fields, both always preserved.
- Convergence not reached — partial result merges normally + persistent warning; nothing rolls back.
- Edge `functionality` — the user-set intrinsic level; the engine commits `worst_of(intrinsic, source_node)` (ADR-0004); the frontend never recomputes it.
- "Temporal Propagation Sequence" — retired; a chain of Temporal Jumps each followed by a Propagation.
- "Sweep" — the EPANET importer's demand-multiplier **Sweep**; Compare's runs over a Parameter's values are a **Parameter Sweep**.
- "series" — a **Series** is project data an operation reads; a Run table column over the periods holds that Metric's values.
