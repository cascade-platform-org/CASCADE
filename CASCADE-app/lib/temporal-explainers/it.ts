/**
 * I testi "Cosa farà" della finestra Simulazione temporale, in italiano.
 *
 * Stessi nomi e stesse firme di `en.ts` (il riferimento); il lessico è quello
 * delle righe `_IT_:` di CONTEXT.md. Restano in inglese i valori salvati e le
 * parole chiave del testo JSON (set, add, mul, at_most, at_least, every, i nomi
 * dei campi), perché sono ciò che si scrive.
 */

import type { Statistic } from "@/lib/temporal-comparison";
import type { PlannedPeriod, TimelinePlan } from "@/lib/timeline-plan";
import { filterConditions, type FilterableModel } from "@/lib/element-filter";
import type { CalendarUnit, Metric, StandardMetric } from "@/lib/schemas/temporal-simulation";
import { hasFactors, type AttributeOperation, type ElementFilter } from "@/lib/schemas/attribute-operation";
import type { Explanation } from "./en";

export const EXPLAIN_INTRO: Explanation = {
  title: "Simulazione temporale",
  lines: [
    "Una Simulazione temporale è una definizione salvata, eseguita su molti periodi: una Timeline di Passi, ciascuno dei quali applica Eventi e Propagazioni e integra gli Stock, più il suo profilo e le sue Metriche. Una per progetto.",
    "La definizione è salvata nel progetto, con il suo file, il salvataggio automatico e la sincronizzazione. Un'esecuzione calcola su una propria copia e si mostra in sola lettura nella Vista dell'esecuzione; il tuo modello non viene mai scritto. Gli Stock si integrano una volta per periodo, la Modalità livello li ricolora e la tabella Esecuzione calcola le Metriche. Ogni comando spiega qui che cosa fa.",
    "Schede: Timeline (Passi, Fasi e la griglia del profilo), Esecuzione (il piano, la Vista dell'esecuzione, la Modalità livello, Termina esecuzione), Metriche (letture personalizzate), Testo (l'intera definizione in JSON, per modifiche in blocco e per gli LLM).",
  ],
  refs: ["ADR-0019", "requirements §9.6"],
};

export const EXPLAIN_TAB: Record<string, Explanation> = {
  timeline: {
    title: "Timeline",
    lines: [
      "La Timeline è l'input salvato: una tabella ordinata di Passi, ciascuno con Fasi ordinate che contengono Eventi (ognuno scatta a ogni periodo, oppure ogni N periodi del suo Passo).",
      "Sotto la panoramica c'è il profilo: gli input noti per periodo (tassi, afflussi, domande), una riga per operazione e una cella per periodo, applicati all'inizio del periodo prima di ogni Fase.",
      "Contiene solo input. I risultati di un'esecuzione restano in memoria per la sessione; riaprendo il progetto si esegue di nuovo.",
      "Ogni cambiamento nel tempo si scrive qui, prima di un'esecuzione: un valore del profilo o un Evento di una Fase. Mentre un'esecuzione è mostrata questa definizione è in sola lettura; Termina esecuzione per modificarla, e l'esecuzione successiva riparte dall'inizio.",
    ],
    refs: ["ADR-0019 §1", "ADR-0019 §3"],
  },
  run: {
    title: "Esecuzione",
    lines: [
      "Un'esecuzione calcola su una propria copia del modello, resettata (entrambe le metà), eseguendo ogni periodo in ordine e chiamando il motore una volta per ogni Fase che propaga.",
      "Si mostra nella Vista dell'esecuzione, in sola lettura; il modello attivo e la cronologia di Annulla non vengono mai scritti. Termina esecuzione (o Reset) mostra il modello com'era.",
      "Eseguire richiede il motore: un account autenticato abilitato a Propagare e il server raggiungibile.",
    ],
    refs: ["ADR-0019 §2", "ADR-0019 §3"],
  },
  compare: {
    title: "Confronta",
    lines: [
      "Esegue una dopo l'altra diverse Simulazioni temporali del progetto e ne allinea le tabelle di Esecuzione per nome di Metrica, per mettere a confronto gli interventi.",
      "Ciascuna si esegue come in Esecuzione, su una propria copia resettata del modello con l'ambito comune, chiamando il motore una volta per ogni Fase che propaga. La Vista dell'esecuzione, il modello e le definizioni restano intatti.",
      "Il confronto resta in memoria per la sessione; una modifica successiva a una Simulazione temporale lo segna come non aggiornato.",
    ],
    refs: ["ADR-0019 §4"],
  },
  series: {
    title: "Serie",
    lines: [
      "Una Serie è una tabella di numeri per Elemento ed etichetta di periodo, conservata nel progetto: dati come le ore lavorate per attività per mese, che ogni Simulazione temporale legge.",
      "Un'operazione la legge come fattore (× Serie): il valore della riga dell'Elemento, o della riga * se non ne ha una, all'etichetta del periodo in esecuzione. Un valore mancante rifiuta quella scrittura, mai 0, e Controlla elenca le lacune prima di un'esecuzione.",
      "Incolla in una cella un blocco copiato da un foglio di calcolo per riempire le righe sotto e i periodi successivi. Mentre un'esecuzione è mostrata le Serie sono in sola lettura, come il modello.",
    ],
    refs: ["ADR-0019"],
  },
  metrics: {
    title: "Metriche",
    lines: [
      "Una Metrica personalizzata è una definizione di lettura salvata con la Simulazione temporale: che cosa leggere, da quali Elementi e come aggregarlo.",
      "Le Metriche si calcolano in lettura dal registro dell'esecuzione e si mostrano a ogni periodo, dopo le tre standard (Operatività, copertura, livello degli stock). Una Metrica al periodo t legge solo i periodi fino a t.",
      "Non c'è un linguaggio di formule: i menu a tendina sono tutta la superficie.",
    ],
    refs: ["ADR-0019 §4"],
  },
  text: {
    title: "Testo",
    lines: [
      "L'intera definizione — Timeline, profilo e Metriche — come un unico documento JSON, validato dallo stesso schema con cui le altre schede la modificano.",
      "Copiala, modificala ovunque (o passala a un LLM con «Copia con contesto»), incollala di nuovo e Applica. Una chiave scritta male, un tipo sbagliato o un valore enum non valido viene segnalato con il suo percorso e non si applica nulla.",
      "I riferimenti che questo progetto non può soddisfare (un id di Evento sconosciuto, un Elemento che non esiste, un filtro che non trova nulla) sono avvisi: puoi comunque applicare.",
    ],
    refs: ["ADR-0019 §7"],
  },
};

// ---------------------------------------------------------------------------
// Modifiche alla Timeline
// ---------------------------------------------------------------------------

export function explainAddStep(label: string): Explanation {
  return {
    title: "Aggiungi un Passo",
    lines: [
      `Si aggiunge in fondo un nuovo Passo che inizia a "${label}". Un Passo è un periodo, o lo stesso schema di periodo ripetuto.`,
      "La Simulazione temporale (una per progetto) fa parte del file del progetto. I Passi si aggiungono prima di un'esecuzione; ogni esecuzione riparte dall'inizio.",
    ],
    refs: ["ADR-0019 §1"],
  };
}

export const EXPLAIN_REMOVE_STEP: Explanation = {
  title: "Rimuovi un Passo",
  lines: [
    "Il Passo e tutti i suoi periodi escono dalla Timeline. I Passi successivi salgono, e le loro etichette restano come sono scritte.",
    "Le voci del profilo legate a etichette che nessun periodo produce più vengono conservate e segnalate come inutilizzate.",
  ],
  refs: ["ADR-0019 §1"],
};

const UNIT_NAME: Record<CalendarUnit, string> = {
  hour: "ora",
  day: "giorno",
  week: "settimana",
  month: "mese",
  quarter: "trimestre",
  year: "anno",
  none: "numero",
};

/** L'unità con l'articolo indeterminativo: "un'ora", "un giorno", "una settimana". */
const UNIT_ONE: Record<CalendarUnit, string> = {
  hour: "un'ora",
  day: "un giorno",
  week: "una settimana",
  month: "un mese",
  quarter: "un trimestre",
  year: "un anno",
  none: "un numero",
};

export function explainLabel(label: string, unit: CalendarUnit, valid: boolean): Explanation {
  return {
    title: "Etichetta del Passo",
    lines: valid
      ? [
          `"${label}" è il primo periodo che questo Passo rappresenta.`,
          unit === "none"
            ? "Con unità none, le ripetizioni si numerano etichetta#2, etichetta#3, …"
            : `Ogni ripetizione fa avanzare l'etichetta di ${UNIT_ONE[unit]}. Il profilo è indicizzato da queste etichette.`,
        ]
      : [
          `"${label}" non è un'etichetta valida per l'unità ${UNIT_NAME[unit]}. Formato atteso: ${LABEL_FORMATS[unit]}.`,
          "L'esecuzione si rifiuterebbe di partire finché l'etichetta di ogni Passo non è leggibile.",
        ],
    refs: ["ADR-0019 §1"],
  };
}

const LABEL_FORMATS: Record<CalendarUnit, string> = {
  hour: "AAAA-MM-GGTHH (orologio a 24 ore)",
  day: "AAAA-MM-GG",
  week: "AAAA-Wss (settimana ISO)",
  month: "AAAA-MM",
  quarter: "AAAA-Qn",
  year: "AAAA",
  none: "qualsiasi testo",
};

export function explainUnit(unit: CalendarUnit): Explanation {
  return {
    title: "Unità di calendario",
    lines: [
      `Le ripetizioni fanno avanzare l'etichetta di ${UNIT_ONE[unit]}. Formato dell'etichetta: ${LABEL_FORMATS[unit]}.`,
      "L'unità dà solo il nome ai periodi. Un periodo non ha durata: il tempo passa solo dove una Fase fa passare delle ore (il suo campo orologio).",
    ],
    refs: ["ADR-0019 §1"],
  };
}

export function explainRepeat(repeat: number): Explanation {
  return {
    title: "repeat",
    lines: [
      repeat === 1
        ? "Questo Passo esegue 1 periodo con queste Fasi."
        : `Questo Passo esegue ${repeat} periodi consecutivi con le stesse Fasi.`,
      "Ogni ripetizione è un periodo a sé, con la sua etichetta, le sue voci di profilo e le sue differenze registrate.",
    ],
    refs: ["ADR-0019 §1"],
  };
}

export const EXPLAIN_ADD_PHASE: Explanation = {
  title: "Aggiungi una Fase",
  lines: [
    "Una Fase applica i suoi Eventi, poi facoltativamente esegue una Propagazione. Le Fasi permettono a un Evento di scattare fra due Propagazioni dello stesso periodo.",
    "Usane una per isolare un Evento letto da solo (un regolamento contabile) o per misurare due volte lo stesso periodo. Ogni Propagazione risolve da zero, quindi una Fase non stabilisce preferenze fra le forniture.",
    "Ogni Fase che propaga costa una Valutazione del motore per periodo.",
  ],
  refs: ["ADR-0019 §1"],
};

export const EXPLAIN_REMOVE_PHASE: Explanation = {
  title: "Rimuovi una Fase",
  lines: ["La Fase e i suoi Eventi escono da ogni periodo di questo Passo."],
  refs: ["ADR-0019 §1"],
};

export function explainPropagate(on: boolean): Explanation {
  return {
    title: on ? "La Fase propaga" : "La Fase applica solo Eventi",
    lines: on
      ? [
          "Prima della Propagazione di questa Fase: Funzionalità e Quota di responsabilità tornano a quanto imposto dagli Eventi in questa esecuzione (la carenza si ricalcola), e ogni Stock diventa il suo valore di fornitura.",
          "Gli Stock si aggiornano una volta per periodo, da ciò che l'ultima Propagazione del periodo ha consegnato.",
        ]
      : [
          "Questa Fase applica i suoi Eventi e ne registra la differenza senza chiamare il motore.",
          "Messa dopo l'ultima Fase che propaga, vede i livelli degli Stock a chiusura del periodo: è il posto per un regolamento contabile.",
        ],
    refs: ["ADR-0019 §2", "ADR-0019 §2a"],
  };
}

export function explainAdvanceHours(hours: number): Explanation {
  return {
    title: hours > 0 ? `Il tempo passa: ${hours} h` : "In questa Fase non passa tempo",
    lines: hours > 0
      ? [
          `All'inizio di questa Fase, in ogni periodo del Passo e prima dei suoi Eventi, passano ${hours} h: ogni Tempo di funzionalità positivo scende di ${hours}, e uno che arriva a 0 porta il suo Elemento a Funzionalità 1 (un Salto temporale).`,
          "Un periodo non ha una durata propria; questo è quanto tempo rappresenta per le riserve. Un modello senza riserve non ne ha bisogno.",
          "Una riserva esaurita resta a Funzionalità 1 finché un Evento non la ripristina (un Evento di ripristino, per esempio). Un Tempo di funzionalità continua a scendere anche dopo la fine della carenza: azzeralo con un'operazione (set functionality_time 0) nel periodo in cui la fornitura torna.",
          "La Propagazione della Fase stessa vede già le scadenze. Le riserve contano le ore trascorse: un mese è circa 730 h.",
        ]
      : ["Qui le riserve non scendono. Il tempo passa solo dove una Fase lo dice."],
    refs: ["ADR-0019 §1", "ADR-0019 §2a"],
  };
}

export function explainPhaseEvent(label: string, added: boolean): Explanation {
  return {
    title: added ? "Evento aggiunto a una Fase" : "Evento tolto da una Fase",
    lines: [
      added
        ? `"${label}" scatta in questa Fase a ogni periodo del Passo: prima le vulnerabilità, poi le Operazioni su attributo.`
        : `"${label}" non scatta più qui.`,
      "Ogni cambiamento nel tempo è un Evento di una Fase o un valore del profilo. La Funzionalità imposta da un Evento resta nei periodi successivi finché un altro Evento non la cambia (anche la riparazione è un Evento).",
    ],
    refs: ["ADR-0019 §1", "ADR-0019 §2a", "ADR-0021"],
  };
}

export function explainEventEvery(label: string, every: number, repeat: number): Explanation {
  const fires = Array.from({ length: Math.floor(repeat / every) }, (_, i) => (i + 1) * every);
  return {
    title: every === 1 ? `"${label}" a ogni periodo` : `"${label}" ogni ${every} periodi`,
    lines: [
      every === 1
        ? `Scatta in ognuno dei ${repeat} periodi di questo Passo.`
        : fires.length
          ? `Scatta nei periodi ${fires.join(", ")} di questo Passo (su ${repeat}). Il conteggio riparte in ogni Passo.`
          : `Non scatta mai: il Passo ha solo ${repeat} periodi. È segnalato nella scheda Esecuzione.`,
      "Nel testo, un Evento che scatta a ogni periodo è il suo id da solo; altrimenti { \"event\": id, \"every\": N }.",
    ],
    refs: ["ADR-0019 §1"],
  };
}

// ---------------------------------------------------------------------------
// Profilo
// ---------------------------------------------------------------------------

/**
 * Che cos'è l'operando: il valore, moltiplicato per ogni fattore che
 * l'operazione nomina (ADR-0021). Dati i valori dei Parametri, li mostra.
 */
export function describeOperand(op: Pick<AttributeOperation, "value" | "parameter" | "series" | "of">, parameters?: Readonly<Record<string, number>>): string {
  const factors = [
    op.parameter !== undefined ? `Parametro ${op.parameter}${parameters && Object.hasOwn(parameters, op.parameter) ? ` (${parameters[op.parameter]})` : ""}` : null,
    op.series !== undefined ? `Serie ${op.series} per questo Elemento al periodo` : null,
    op.of !== undefined ? `il campo ${op.of.join(" › ")} dell'Elemento` : null,
  ].filter((f): f is string => f !== null);
  return factors.length === 0 ? String(op.value) : `${String(op.value)} × ${factors.join(" × ")}`;
}

export function explainProfileOp(label: string, op: AttributeOperation, matches: number | null, parameters?: Readonly<Record<string, number>>): Explanation {
  const target = describeTarget(op, matches);
  return {
    title: "Operazione del profilo",
    lines: [
      `All'inizio del periodo "${label}": ${describeOp(op.op)} (${describeOperand(op, parameters)}) su ${op.path.join(" › ") || "(percorso)"} di ${target}.`,
      op.where
        ? "Il filtro si risolve quando l'operazione viene eseguita, sul modello in quel momento, quindi un Elemento aggiunto dopo è incluso."
        : "path è una lista (supply_capacity › categoria › campo), così può raggiungere un campo di uno Stock e regge gli id con il punto.",
      "Un risultato fuori dall'intervallo valido del campo, o un'operazione diversa da set su un campo assente, viene rifiutato con un avviso per quell'Elemento.",
    ],
    refs: ["ADR-0019 §1", "ADR-0021"],
  };
}

/** Su chi agisce una riga o un'operazione del profilo. */
function describeTarget(op: Pick<AttributeOperation, "element" | "where">, matches: number | null): string {
  if (op.element !== undefined) return `Elemento ${op.element || "(nessuno scelto)"}`;
  const n = matches ?? 0;
  return n === 1
    ? "l'unico Elemento che il filtro seleziona"
    : `ciascuno dei ${n} Elementi che il filtro seleziona (in ordine di id)`;
}

export function explainProfileRow(row: Omit<AttributeOperation, "value">, matches: number | null, periods: number): Explanation {
  const factors = describeOperand({ ...row, value: "il valore della cella" });
  return {
    title: "Riga del profilo",
    lines: [
      `Un'operazione: ${describeOp(row.op)} su ${row.path.join(" › ") || "(percorso)"} di ${describeTarget(row, matches)}, all'inizio di ogni periodo la cui cella contiene un valore (ora ${periods})${hasFactors(row) ? `; l'operando è ${factors}` : ""}.`,
      row.op === "set"
        ? "Un valore scritto resta finché una cella successiva, un Evento o un'altra riga non lo cambia; una cella vuota mostra in grigio il valore che vi arriva."
        : "Una cella vuota non applica nulla. → su una cella piena ripete il suo valore nelle celle vuote che seguono, così un mul 1.02 mensile si compone.",
      "Incolla in una cella una serie copiata da un foglio di calcolo per riempirla insieme ai periodi successivi.",
    ],
    refs: ["ADR-0019 §1", "ADR-0021"],
  };
}

/** Il Valore dell'editor di riga: che cosa Scrivi mette nelle celle scelte. */
export function explainProfileWrite(op: AttributeOperation["op"], value: string, periods: string[]): Explanation {
  const span = periods.length === 0
    ? "nessun periodo"
    : periods.length === 1
      ? `"${periods[0]}"`
      : `${periods.length} periodi, da "${periods[0]}" a "${periods[periods.length - 1]}"`;
  return {
    title: "Valore del profilo",
    lines: [
      `Il valore è ciò che l'operazione usa: ${describeOp(op)}. Scrivi mette ${value === "" ? "il valore" : `"${value}"`} nelle celle della riga per ${span}; Svuota le svuota.`,
      op === "set"
        ? "Per set basta una cella: il valore resta nei periodi successivi. Riempine altre solo dove il valore cambia, o per reimporlo sopra il cambiamento di un Evento."
        : "Ogni cella piena applica l'operazione una volta nel suo periodo, quindi un valore su più periodi si compone (mul 1.02 per 12 mesi ≈ +27%).",
      "Le celle sono i valori della riga; questo si limita a riempirle. Ogni cella resta modificabile da sola.",
    ],
    refs: ["ADR-0019 §1", "ADR-0021"],
  };
}

/** Una cella vuota del profilo: nessuna operazione in quel periodo. */
export function explainProfileCarry(label: string, op: AttributeOperation["op"], carried: string | undefined): Explanation {
  return {
    title: `Cella del profilo — ${label}`,
    lines: [
      op !== "set"
        ? `Nessuna operazione in "${label}". Un valore qui applicherebbe ${op} solo in questo periodo.`
        : carried !== undefined
          ? `Nessuna operazione in "${label}": resta il valore ${carried} scritto prima. Un valore qui lo cambia da questo periodo in poi.`
          : "Nessuna operazione per ora: il campo tiene il valore del modello. Un valore qui lo imposta da questo periodo in poi.",
      "Incolla una serie (separata da tabulazione, a capo o ;) per riempire questa cella e i periodi successivi.",
    ],
    refs: ["ADR-0019 §2"],
  };
}

export function explainFilter(filter: ElementFilter, selected: number, candidates: number, misuse: string[], canvases: FilterableModel["canvases"]): Explanation {
  const conds = filterConditions(filter, canvases);
  const unticked = filter.exclude?.length ?? 0;
  const kind = filter.kind === "node" ? "ogni nodo" : "ogni arco";
  const found = candidates === 1 ? "1 corrispondenza" : `${candidates} corrispondenze`;
  const off = unticked ? `, ${unticked} escluse` : "";
  return {
    title: "Filtro di Elementi",
    lines: [
      `Seleziona ${kind}${conds.length ? " " + conds.join(", ") : ""}: ${found}${off} → ${selected} selezionati nel modello attuale.`,
      "Ogni condizione indicata deve valere; lascia un campo su «qualsiasi» o vuoto per non vincolarlo. Togli la spunta a una corrispondenza per escluderla.",
      "Il filtro si risolve di nuovo a ogni esecuzione dell'operazione: un Elemento senza spunta resta fuori, e un Elemento che inizia a corrispondere dopo (aggiunto, con un nuovo tipo, rinominato) è incluso.",
      ...misuse.map((m) => `Ignorato: ${m}.`),
    ],
    refs: ["ADR-0021"],
  };
}

function describeOp(op: string): string {
  switch (op) {
    case "set": return "set scrive il valore";
    case "add": return "add somma il valore a quello attuale";
    case "mul": return "mul moltiplica il valore attuale";
    case "at_most": return "at_most limita il valore attuale al valore dato";
    case "at_least": return "at_least alza il valore attuale fino al valore dato";
    default: return op;
  }
}

// ---------------------------------------------------------------------------
// Parametri
// ---------------------------------------------------------------------------

export const EXPLAIN_PARAMETERS: Explanation = {
  title: "Parametri",
  lines: [
    "Un Parametro è un numero con nome che le operazioni di questa Simulazione temporale leggono: nominalo nel × Parametro di una riga del profilo, o in un'operazione di un Evento, e cambialo qui una volta sola.",
    "L'operando è il valore della cella moltiplicato per ogni fattore che la riga nomina (un Parametro, una Serie al periodo, un campo dell'Elemento), così il numero di una politica sta in un solo posto.",
    "Un Evento fatto scattare in una Fase legge il valore della Simulazione; fatto scattare a mano usa i valori predefiniti che dichiara. Confronta può esplorare uno o più Parametri su più valori, un'esecuzione per ogni combinazione.",
    "I nomi sono lettere, cifre e _ (senza iniziare con una cifra), così valgono anche come intestazioni di un foglio di calcolo. Rinominarne uno lo rinomina nelle righe del profilo di questa Simulazione.",
  ],
  refs: ["ADR-0019", "ADR-0021"],
};

export function explainParameter(name: string, value: number, reads: number): Explanation {
  const readers = reads === 0
    ? "Ancora nessuno lo legge: nominalo nel × Parametro di una riga del profilo o in un'operazione di un Evento."
    : reads === 1
      ? "Lo legge 1 operazione."
      : `Lo leggono ${reads} operazioni.`;
  return {
    title: `Parametro ${name || "(senza nome)"}`,
    lines: [
      `${name || "Il Parametro"} = ${value}. ${readers}`,
      "Un Evento che lo legge e dichiara un valore predefinito usa questo valore dentro un'esecuzione, e il suo predefinito solo quando scatta a mano.",
    ],
    refs: ["ADR-0019"],
  };
}

// ---------------------------------------------------------------------------
// Esecuzione
// ---------------------------------------------------------------------------

export function explainRun(plan: TimelinePlan, eventLabel: (id: string) => string): Explanation {
  const first = plan.periods[0];
  return {
    title: "Esecuzione",
    lines: [
      "1. Copia il modello e fa il Reset della copia: l'esecuzione parte dal modello scritto con ogni Elemento operativo. Il tuo modello non viene mai scritto.",
      ...(first ? describePeriod(first, eventLabel).map((l) => `2. ${l}`) : ["2. (nessun periodo)"]),
      `3. Ripete per tutti i ${plan.periods.length} periodi: ${plan.engineCalls} Propagazioni, ognuna una Valutazione del motore sulla quota del tuo ruolo (30 s di timeout ciascuna).`,
      "4. Conserva le differenze di ogni Fase nel registro dell'esecuzione e apre la Vista dell'esecuzione: il canvas mostra il periodo selezionato, in sola lettura, fino a Termina esecuzione. L'avanzamento mostra il periodo k di n; Annulla o un errore scartano l'esecuzione.",
      plan.errors.length > 0
        ? `Bloccata: ${plan.errors.length} errore/i — un periodo senza un'etichetta valida, o due periodi con la stessa etichetta. Gli avvisi non bloccano.`
        : "Ogni Propagazione usa l'ambito scelto davanti a Propaga, Simula e Analizza, fisso per tutta l'esecuzione e salvato con questa Simulazione temporale.",
    ],
    refs: ["ADR-0019 §2", "ADR-0019 §3", "ADR-0008"],
  };
}

/** La sequenza canonica di ADR-0019 §2, scritta per un periodo pianificato. */
function describePeriod(p: PlannedPeriod, eventLabel: (id: string) => string): string[] {
  const lines = [`Periodo ${p.number} "${p.label}": applica le sue operazioni del profilo.`];
  for (const ph of p.phases) {
    const evs = ph.events.length > 0 ? ph.events.map(eventLabel).join(", ") : "nessun Evento";
    lines.push(
      ph.propagate
        ? `Fase ${ph.index + 1}: riporta la Funzionalità a quanto imposto dagli Eventi (la carenza si ricalcola); applica ${evs}; Stock → fornitura; Propaga${ph.integratesAfter ? "; integra ogni Stock" : ""}.`
        : `Fase ${ph.index + 1}: applica ${evs} (nessuna Propagazione).`,
    );
  }
  return lines;
}

export function explainSelectPeriod(p: PlannedPeriod, eventLabel: (id: string) => string): Explanation {
  return {
    title: `Periodo ${p.number} — ${p.label}`,
    lines: [
      "Selezionare un periodo ridipinge il canvas dallo stato ricostruito alla sua fine: un percorso in avanti delle differenze del registro dell'esecuzione, a partire dallo stato iniziale.",
      ...describePeriod(p, eventLabel),
    ],
    refs: ["ADR-0019 §3"],
  };
}

export const EXPLAIN_STRIP: Explanation = {
  title: "La Timeline a colpo d'occhio",
  lines: [
    "Una colonna per periodo, raggruppate per Passo. Sopra la barra di ogni Fase ci sono i suoi Eventi: rosso Pericolo, ambra Disservizio, verde Evento di ripristino; un orologio dove la Fase fa passare il tempo (l'unico modo in cui il tempo passa).",
    "Una barra verde piena è una Fase che esegue una Propagazione (una Valutazione del motore); una barra vuota applica solo Eventi.",
    "Un Evento impostato ogni N periodi compare solo nei periodi in cui scatta. Fai clic su un periodo per vedere esattamente cosa vi si esegue.",
    "Sotto, ogni riga del profilo è un'operazione con una cella per periodo. Un valore scritto resta nei periodi successivi finché qualcosa non lo cambia, quindi una cella vuota di una riga set mostra in grigio il valore che vi arriva.",
  ],
  refs: ["ADR-0019 §1", "ADR-0019 §2"],
};

export const EXPLAIN_END_RUN: Explanation = {
  title: "Termina esecuzione",
  lines: [
    "Esce dalla Vista dell'esecuzione: il canvas mostra il tuo modello esattamente com'era, perché l'esecuzione viveva su una propria copia. Reset fa lo stesso.",
    "Timeline, profilo e Metriche tornano modificabili. Ogni cambiamento nel tempo si scrive prima di un'esecuzione, come valori del profilo o Eventi delle Fasi; l'esecuzione successiva riparte dall'inizio.",
  ],
  refs: ["ADR-0019 §3", "ADR-0019 §5"],
};

export function explainDisplay(mode: "functionality" | "level", reading: "level" | "change"): Explanation {
  return mode === "functionality"
    ? {
        title: "Colora per Funzionalità",
        lines: ["Il canvas mostra la Funzionalità come al solito, al periodo selezionato."],
        refs: ["ADR-0019 §6"],
      }
    : {
        title: `Modalità livello — ${reading === "level" ? "livello" : "variazione"}`,
        lines: [
          reading === "level"
            ? "Ogni Stock è colorato in base al suo livello ÷ riferimento sulla Scala dei livelli: uno Stock di nodo colora il suo nodo, uno Stock di arco il suo arco."
            : "Ogni Stock è colorato in base alla sua variazione nel periodo selezionato (dopo − prima) ÷ il suo riferimento (il suo change_reference, altrimenti il suo limite).",
          "Il riferimento predefinito è il limite dello Stock max(|min|, |max|); uno Stock senza limite e senza riferimento resta neutro, e la legenda lo dice.",
          "Solo visualizzazione: la Modalità livello non alimenta alcuna Regola, Misura di operatività o Valore di recupero. Termina esecuzione o Reset la toglie.",
        ],
        refs: ["ADR-0019 §6"],
      };
}

export const EXPLAIN_SAVE_SCORECARD: Explanation = {
  title: "Salva nella Scorecard",
  lines: [
    "Salva insieme i periodi spuntati (tutti, a meno che tu ne tolga qualcuno nella tabella), come un'unica voce di Simulazione temporale: lo stato finale di ogni periodo, i valori delle Metriche e le variazioni degli Stock, con il minimo e la media di ogni Metrica sull'esecuzione; il periodo sul canvas riceve anche un'immagine.",
    "Lo stato iniziale dell'esecuzione si conserva una volta sola e ogni periodo memorizza solo ciò che è cambiato da lì, quindi anche molti periodi restano leggeri. I valori si calcolano ora e si conservano, perché l'esecuzione stessa non viene salvata; l'Operatività deriva dallo stato finale di ogni periodo come per qualsiasi voce.",
  ],
  refs: ["ADR-0019 §4", "ADR-0006"],
};

export const EXPLAIN_COMPARE: Explanation = {
  title: "Confronta",
  lines: [
    "Esegue a turno ogni Simulazione temporale spuntata dal modello resettato: il suo profilo, le sue Fasi e i loro Eventi, una Valutazione del motore per ogni Fase che propaga, come fa Esecuzione.",
    "Una Simulazione temporale che non può essere eseguita (una definizione non valida, un errore del motore) è elencata con il motivo, e le altre vengono eseguite comunque. Annulla conserva quelle già concluse.",
    "La tabella mostra poi una statistica di ogni Metrica per Simulazione temporale, e il grafico una Metrica nel tempo con una linea ciascuna.",
  ],
  refs: ["ADR-0019 §4"],
};

const STATISTIC_NAME: Record<Statistic, string> = {
  end: "fine",
  mean: "media",
  min: "minimo",
  max: "massimo",
  total: "totale",
};

const STATISTIC_TEXT: Record<Statistic, string> = {
  end: "il valore all'ultimo periodo: dove ogni Simulazione temporale lascia le cose",
  mean: "la media sui periodi che hanno un valore: il livello tipico lungo il percorso",
  min: "il valore più piccolo dell'esecuzione",
  max: "il valore più grande dell'esecuzione",
  total: "la somma sui periodi: quanto un flusso per periodo (le ore regolate questo mese, per esempio) somma sull'esecuzione; senza senso per un livello",
};

export function explainStatistic(s: Statistic): Explanation {
  return {
    title: `Confronta — ${STATISTIC_NAME[s]}`,
    lines: [`Ogni cella è ${STATISTIC_TEXT[s]}.`, "Esporta CSV scrive tutte e cinque le statistiche per ogni Simulazione temporale e Metrica."],
    refs: ["ADR-0019 §4"],
  };
}

export const EXPLAIN_EXPORT_CSV: Explanation = {
  title: "Esporta CSV",
  lines: [
    "Scarica questa tabella: una riga per periodo, una colonna per Metrica (Operatività, copertura per Categoria, livello degli stock per Categoria, poi le tue).",
    "L'esecuzione non viene salvata, quindi è così che una serie esce dalla sessione. Medie e normalizzazioni sono lasciate al foglio di calcolo.",
  ],
  refs: ["ADR-0019 §4"],
};

// ---------------------------------------------------------------------------
// Metriche
// ---------------------------------------------------------------------------

/** Che cosa riporta ogni Metrica standard, per periodo; la scheda Metriche lo mostra accanto alla sua spunta. */
export const STANDARD_METRIC_TEXT: Record<StandardMetric, string> = {
  operativity: "La Misura di operatività alla fine del periodo, calcolata come fa la Scorecard.",
  coverage: "Per Categoria: quanto hanno ricevuto i suoi consumatori ÷ quanto hanno richiesto, all'ultima Propagazione del periodo.",
  stock_level: "Per Categoria: la somma dei livelli dei suoi Stock alla fine del periodo, dopo il loro aggiornamento.",
};

export function explainStandardMetric(metric: StandardMetric, shown: boolean): Explanation {
  return {
    title: shown ? "Metrica standard mostrata" : "Metrica standard nascosta",
    lines: [
      STANDARD_METRIC_TEXT[metric],
      shown
        ? "È una colonna della tabella Esecuzione, dell'esportazione CSV e di ogni periodo salvato nella Scorecard."
        : "Esce dalla tabella Esecuzione, dall'esportazione CSV e dai periodi salvati d'ora in poi; l'esecuzione calcola lo stesso in entrambi i casi. La scelta è salvata con il progetto.",
    ],
    refs: ["ADR-0019 §4"],
  };
}

/** Ogni aggregazione con il suo articolo, come si legge dopo "riporta". */
function aggregateText(m: Metric): string {
  switch (m.aggregate) {
    case "sum": return "la somma";
    case "mean": return "la media";
    case "min": return "il minimo";
    case "max": return "il massimo";
    case "count": return "il conteggio";
    case "share_where": return "la quota che passa il filtro sui valori";
    case "percentile": return `il ${m.percentile ?? 50}° percentile`;
  }
}

export function explainMetric(m: Metric, matches: number): Explanation {
  const path = m.path.join(" › ") || "(percorso)";
  const where = m.read === "state"
    ? `il valore in ${path} alla fine di ogni periodo`
    : `la variazione (dopo − prima) in ${path} durante ${m.phase ? `la Fase ${m.phase}` : "l'intero periodo"}`;
  const vf = m.value_filter ? ` tenendo i valori ${m.value_filter.cmp} ${m.value_filter.value}` : "";
  const on = matches === 1 ? "sull'unico Elemento che il bersaglio seleziona" : `sui ${matches} Elementi che il bersaglio seleziona`;
  return {
    title: `Metrica "${m.name || "senza titolo"}"`,
    lines: [
      `Per periodo: prende ${where}, ${on}${vf}, e riporta ${aggregateText(m)}.`,
      m.read === "change"
        ? "Un regolamento contabile in una Fase propria rende la variazione di quella Fase esattamente il regolamento — per esempio la somma della variazione del livello di uno Stock è un esborso di cassa, positivo quando il livello sale."
        : "Calcolata in lettura dallo stato ricostruito; non si memorizza nulla per Metrica.",
      "Legge solo i periodi fino a quello corrente; una media centrata o una normalizzazione sul massimo finale dell'esecuzione è un riepilogo a posteriori, non una Metrica.",
    ],
    refs: ["ADR-0019 §4"],
  };
}

export const EXPLAIN_CREATE_EVENT: Explanation = {
  title: "Crea Evento",
  lines: [
    "Apre Configurazione → Eventi con un nuovo Evento segnato «Solo Simulazione temporale»: non compare mai nella Barra delle azioni né nell'elenco dei non coperti della Scorecard, solo qui.",
    "Può essere un Pericolo, un Disservizio o un Evento di ripristino (una riparazione). Quando salvi la Configurazione entra in questa Fase; Annulla lascia la Fase com'era.",
  ],
  refs: ["ADR-0019 §1", "requirements §6.4"],
};

export const EXPLAIN_COPY: Explanation = {
  title: "Copia",
  lines: ["Copia la definizione JSON. Incollala in un editor qualsiasi, modificala e incollala di nuovo qui per Applicarla."],
  refs: ["ADR-0019 §7"],
};

export const EXPLAIN_COPY_LLM: Explanation = {
  title: "Copia con contesto per un LLM",
  lines: [
    "Copia un prompt autosufficiente (in inglese): che cosa fare, il riferimento completo del formato, un'introduzione a CASCADE e a come si svolge un'esecuzione, i percorsi dei campi che un'operazione può raggiungere, un esempio svolto, la scala di Funzionalità di questo progetto, Categorie, Eventi, canvas e (fino a 300 Elementi) l'elenco degli Elementi con forniture e domande attuali, poi la definizione attuale.",
    "Incolla di nuovo l'intera risposta dell'LLM: il primo blocco ```json viene estratto, validato e mostrato prima di applicare qualsiasi cosa.",
  ],
  refs: ["ADR-0019 §7"],
};

export function explainApply(errors: number, warnings: number): Explanation {
  return errors === 0
    ? {
        title: "Applicato",
        lines: [
          "Il testo ha sostituito Timeline, profilo e Metriche, ed è salvato nel progetto. Le altre schede ora lo mostrano.",
          warnings > 0 ? `Restano ${warnings} avviso/i — riferimenti che questo progetto non può soddisfare. Correggili qui o nelle schede.` : "Nessun avviso.",
        ],
        refs: ["ADR-0019 §7"],
      }
    : {
        title: "Non applicato",
        lines: [`${errors} errore/i — elencati sotto il testo con il loro percorso. Non è cambiato nulla.`],
        refs: ["ADR-0019 §7"],
      };
}
