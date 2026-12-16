/** The Repair panel (Intervention Prioritisation, requirements §10). */
const s = (n: number) => (n === 1 ? "" : "s");

export const repair = {
  title: "Repair Priority",
  candidates: (n: number) => `${n} candidate${s(n)}`,
  atRisk: (n: number) => `At Risk — ${n} element${s(n)} on backup countdown`,
  totalLoss: "Total loss",
  recoveryValue: "Recovery value",
  nonRepairable: "Non-repairable",
  unattributedTitle: "Loss cut by cycle detection",
  unattributed: "Unattributed",
  noDamaged: "No physically damaged elements.",
  applyHazardFirst: "Apply a hazard and run Propagation first.",
  element: "Element",
  expectedRecoveryBy: "Expected Recovery By",
  importance: "Importance",
  value: "Value",
  repairTime: "Repair Time",
  valuePerHour: "Value / h",
  noEstimate: "No repair estimate",
  instantaneous: "Instantaneous repair",
  atRiskNote:
    "Sorted by time remaining (most urgent first). Upstream attribution for deferred drops requires the propagation engine.",
  timeLeft: "Time Left ▲",
  directDamage: "Direct Damage",
  kind: { node: "node", edge: "edge" } as Record<string, string>,
  nothing: "Nothing to prioritise",
  nothingHint: "Apply a hazard and run Propagation to generate repair candidates.",
};
