import type { Messages } from "../en";

export const importers: Messages["importers"] = {
  importFailed: "Importazione non riuscita.",
  serverUnreachable: "Server non raggiungibile: l'importazione avviene sul backend",
  converting: "Conversione…",
  replaceConfirm: (name: string) => `Importare "${name}"? Il progetto attuale verrà sostituito.`,
  inp: {
    heading: "Importa EPANET .inp",
    mergeConfirm: (name: string) => `Importare "${name}" come nuovo Canvas nel progetto attuale?`,
    skeletonized: (from: number, to: number) => ` (scheletrizzato da ${from} a ${to} nodi)`,
    imported: (name: string, reduced: string) => `Importato "${name}"${reduced}.`,
    added: (name: string, reduced: string) => `Aggiunto "${name}"${reduced} come nuovo Canvas.`,
    keptConfig: (names: string) => `Mantenuta la configurazione esistente per: ${names}.`,
    signInNeeded: "La conversione del file .inp avviene sul server e richiede un account con accesso. Accedi per importare reti idriche.",
    choose: "Scegli un file .inp di rete idrica",
    modes: { replace: "Sostituisci il progetto", merge: "Aggiungi come nuovo Canvas" },
    forSimulation:
      "Per una Simulazione temporale: i serbatoi diventano Accumuli, e durata, profili di domanda e controlli temporizzati del file diventano la simulazione del progetto. I controlli basati sul livello sono elencati come saltati.",
    maxNodes: "Nodi massimi (scheletrizzazione)",
    crs: "Sistema di coordinate (CRS)",
    crsEast: "Gauss-Boaga Est (Italia NE)",
    crsWest: "Gauss-Boaga Ovest (Italia O)",
    customCrs: "Codice EPSG personalizzato…",
    demand: "Domanda",
    demandModes: { peak: "Picco (base × massimo del profilo)", avg: "Media", base: "Solo base" },
    scaleSize: "Ampiezza della Scala di Funzionalità",
    scaleKept: (n: number) =>
      `Scala di Funzionalità: ${n} livelli (quella del progetto attuale, che resta invariata; si aggiungono solo nuove Categorie ed Eventi).`,
    capacityMargin: "Margine di capacità",
    capacityMarginHint: "Moltiplicatore della capacità dei tubi ricavata dalla scansione (predefinito 2). Più basso = più prudente; più alto = più ottimista.",
    maxVelocity: "Velocità massima (m/s, facoltativa)",
    uncapped: "senza limite",
    maxVelocityHint: "Tetto fisico, così il margine non implica un tubo irrealisticamente veloce (condotte idriche ~2,5–3 m/s). Vuoto = senza limite.",
    convertingLong: "Conversione… (scheletrizzazione + idraulica)",
    importNetwork: "Importa la rete",
  },
  xfmv: {
    heading: "Importa modello FRAM (.xfmv)",
    imported: (name: string, functions: number, couplings: number) =>
      `Importato "${name}": ${functions} funzioni, ${couplings} accoppiamenti.`,
    signInNeeded: "La conversione FMV avviene sul server e richiede un account con accesso.",
    choose: "Scegli un modello FMV (.xfmv)",
    note: "Il file non contiene uno scenario: dopo l'importazione aggiungi gli Eventi (quali funzioni variano, e quanto) e le Regole che la tua analisi esprime a parole.",
    importModel: "Importa modello FRAM",
  },
};
