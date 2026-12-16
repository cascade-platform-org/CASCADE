/** Display names of saved enum values. The values themselves never change with the language. */
export const domain = {
  nodeType: {
    source: "Source",
    infrastructure: "Infrastructure",
    service: "Service",
    personnel: "Personnel",
  } as Record<string, string>,
  categoryType: {
    SourceToDemands: "SourceToDemands",
    Requisite: "Requisite",
  } as Record<string, string>,
  eventType: {
    hazard: "Hazard",
    disservice: "Disservice",
    restorative: "Restorative",
  } as Record<string, string>,
  scope: { local: "Local", global: "Global" } as Record<"local" | "global", string>,
  role: {
    viewer: "viewer",
    analyst: "analyst",
    manager: "manager",
    admin: "admin",
  } as Record<string, string>,
  ruleKind: {
    specific: "Specific",
    intracategorical: "Intracategorical",
    intercategorical: "Intercategorical",
    unknown: "Unknown",
  } as Record<string, string>,
  functionality: "Functionality",
  functionalityTime: "Functionality Time",
  element: "Element",
  elements: "Elements",
  node: "node",
  nodes: "nodes",
  edge: "edge",
  edges: "edges",
  nodeCount: (n: number) => `${n} ${n === 1 ? "node" : "nodes"}`,
  edgeCount: (n: number) => `${n} ${n === 1 ? "edge" : "edges"}`,
  elementCount: (n: number) => `${n} element${n === 1 ? "" : "s"}`,
  equalWeight: "Equal weight (uniform)",
  /** Display names of schema node attributes; a custom attribute shows its own name. */
  attribute: {
    importance: "importance",
    cost_of_disservice_per_day: "cost of disservice per day",
  } as Record<string, string>,
};
