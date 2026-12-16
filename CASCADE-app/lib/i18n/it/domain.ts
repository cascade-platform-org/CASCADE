import type { Messages } from "../en";

export const domain: Messages["domain"] = {
  nodeType: {
    source: "Sorgente",
    infrastructure: "Infrastruttura",
    service: "Servizio",
    personnel: "Personale",
  },
  categoryType: {
    SourceToDemands: "Flusso (sorgenti → domande)",
    Requisite: "Requisito",
  },
  eventType: {
    hazard: "Pericolo",
    disservice: "Disservizio",
    restorative: "Ripristino",
  },
  scope: { local: "Locale", global: "Globale" },
  role: {
    viewer: "osservatore",
    analyst: "analista",
    manager: "responsabile",
    admin: "amministratore",
  },
  ruleKind: {
    specific: "Specifica",
    intracategorical: "Intracategoriale",
    intercategorical: "Intercategoriale",
    unknown: "Sconosciuta",
  },
  functionality: "Funzionalità",
  functionalityTime: "Tempo di funzionalità",
  element: "Elemento",
  elements: "Elementi",
  node: "nodo",
  nodes: "nodi",
  edge: "arco",
  edges: "archi",
  nodeCount: (n) => `${n} ${n === 1 ? "nodo" : "nodi"}`,
  edgeCount: (n) => `${n} ${n === 1 ? "arco" : "archi"}`,
  elementCount: (n) => `${n} ${n === 1 ? "Elemento" : "Elementi"}`,
  equalWeight: "Peso uguale (uniforme)",
  attribute: {
    importance: "importanza",
    cost_of_disservice_per_day: "costo del disservizio al giorno",
  },
};
