import type { Messages } from "../en";

export const repair: Messages["repair"] = {
  title: "Priorità di riparazione",
  candidates: (n) => (n === 1 ? "1 candidato" : `${n} candidati`),
  atRisk: (n) => `A rischio — ${n} ${n === 1 ? "Elemento" : "Elementi"} in riserva con il conto alla rovescia`,
  totalLoss: "Perdita totale",
  recoveryValue: "Valore di recupero",
  nonRepairable: "Non riparabile",
  unattributedTitle: "Perdita tagliata dal rilevamento dei cicli",
  unattributed: "Non attribuita",
  noDamaged: "Nessun Elemento danneggiato fisicamente.",
  applyHazardFirst: "Applica prima un Pericolo ed esegui la Propagazione.",
  element: "Elemento",
  expectedRecoveryBy: "Recupero atteso per",
  importance: "Importanza",
  value: "Valore",
  repairTime: "Tempo di riparazione",
  valuePerHour: "Valore / h",
  noEstimate: "Nessuna stima di riparazione",
  instantaneous: "Riparazione istantanea",
  atRiskNote:
    "Ordinati per tempo rimasto (i più urgenti prima). Attribuire i cali differiti a una causa a monte richiede il motore di propagazione.",
  timeLeft: "Tempo rimasto ▲",
  directDamage: "Danno diretto",
  kind: { node: "nodo", edge: "arco" },
  nothing: "Niente da mettere in priorità",
  nothingHint: "Applica un Pericolo ed esegui la Propagazione per ottenere i candidati alla riparazione.",
};
