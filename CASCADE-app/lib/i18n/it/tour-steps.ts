/**
 * Italian text of the guided tours, keyed by tour id and by each step's English
 * title (see `lib/tour/localize.ts`; `localize.test.ts` checks every step has
 * an entry). Rule lines and the sample's element names stay in English: the
 * Rule language is English, and the worked examples are English files.
 */

import type { TourStepTable } from "@/lib/tour/types";

export const IT_TOUR_STEPS: TourStepTable = {
  "first-run": {
    "A worked example": {
      title: "Un esempio svolto",
      body:
        "Un piccolo sistema interdipendente dopo un terremoto: una sorgente elettrica alimenta una " +
        "sottostazione, la sottostazione aziona una pompa idrica, e la pompa serve una città e un " +
        "ospedale. Lo scenario viene riportato alla base e riprodotto passo dopo passo.",
    },
    "The network": {
      title: "La rete",
      body:
        "I nodi sono gli elementi del sistema; un arco a → b indica che a rifornisce b. Il colore " +
        "codifica la Funzionalità: verde operativo, arancione degradato, rosso critico. Solo la " +
        "sorgente è stata danneggiata direttamente; ogni altro stato è una conseguenza.\n\n" +
        "Per muoverti: scorri per lo zoom, trascina con il tasto centrale del mouse o con lo " +
        "strumento Mano (H) per spostarti, e premi F, o il pulsante ⤢ in basso a sinistra, per " +
        "rivedere tutta la rete sullo schermo.",
    },
    "Open an element": {
      title: "Apri un elemento",
      body:
        "Seleziona la Substation. Tutto ciò che dichiara si apre nell'Ispettore, il pannello sul " +
        "lato destro.",
      waitHint: "In attesa che selezioni un nodo…",
    },
    "Supply Capacity": {
      title: "Capacità di fornitura",
      body:
        "Questo è l'Ispettore, a destra. Una Categoria è un servizio che l'elemento tratta, spesso " +
        "una risorsa che si consuma, come acqua o elettricità. La Capacità di fornitura è quanto di " +
        "una Categoria questo elemento può fornire. Ciò che richiede non è un campo a sé: è la " +
        "Domanda nel suo Profilo di dipendenza per quella Categoria, più in basso. Il Tipo di nodo " +
        "decide solo la forma disegnata.",
    },
    "Category Dependency Profile": {
      title: "Profilo di dipendenza per Categoria",
      body:
        "Una voce per ogni Categoria che raggiunge l'elemento. Livello di dipendenza: N trasmette " +
        "per intero un guasto a monte, 1 rende quel servizio incapace di degradare l'elemento, i " +
        "valori intermedi lo attenuano. La Domanda è la quantità che l'elemento richiede in quella " +
        "Categoria. Una riserva invece rimanda il calo: l'elemento mantiene il suo livello e parte " +
        "un conto alla rovescia.",
    },
    "Restore the baseline": {
      title: "Torna alla base",
      body:
        "Il danno sullo schermo è il risultato salvato di un'esecuzione precedente. Reset riporta la " +
        "rete alla sua Base dello scenario, così la cascata si può riprodurre invece che solo leggere.",
      waitHint: "In attesa di un Reset…",
    },
    "Apply an Event": {
      title: "Applica un Evento",
      body:
        "Questi sono i pericoli e i disservizi definiti per il progetto. Applica Earthquake: " +
        "danneggia la sorgente elettrica. Nessuna conseguenza è stata ancora calcolata.",
      waitHint: "In attesa che applichi un Evento…",
    },
    Propagate: {
      title: "Propaga",
      body:
        "Esegui il motore. Propaga quel guasto attraverso il grafo e termina quando nessun " +
        "elemento può degradare oltre.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Read the cascade": {
      title: "Leggi la cascata",
      body:
        "La Legenda spiega ciò che ora è sullo schermo: i colori della Funzionalità, le forme dei " +
        "Tipi di nodo e l'anello ambra, un elemento ancora sostenuto da una riserva, con ore " +
        "rimaste sul suo Tempo di funzionalità. Seleziona un elemento che ha cambiato colore e " +
        "l'Ispettore a destra nomina l'elemento a monte o l'Evento responsabile.",
    },
    "Advance the clock": {
      title: "Fai avanzare il tempo",
      body:
        "Le riserve consumano la loro durata solo quando il tempo avanza, e il tempo avanza solo " +
        "da qui. Un Salto temporale produce la seconda ondata della cascata.",
      waitHint: "In attesa di un Salto temporale…",
    },
    "That is the loop": {
      title: "Questo è il ciclo",
      body:
        "Modifica, applica, propaga, confronta. Aiuto apre il manuale: cosa fa ogni attributo, " +
        "come scrivere le Regole e come valutare un intervento.\n\n" +
        "Prossimo passo: costruisci una rete tua, da un Canvas vuoto.",
    },
  },

  "build-model": {
    "Building a model": {
      title: "Costruire un modello",
      body:
        "Quindici azioni su un Canvas vuoto. Prima la rete minima che produce una cascata: un " +
        "elemento che fornisce un servizio, uno che lo richiede, e un Evento che mette fuori uso " +
        "il primo. Poi un secondo Canvas con un secondo servizio da cui dipende lo stesso " +
        "consumatore, collegato al primo da un arco tra canvas.",
    },
    "Define a Category": {
      title: "Definisci una Categoria",
      body:
        "Apri la Configurazione del modello e aggiungi una Categoria: acqua, energia, trasporti. " +
        "Una Categoria è il servizio che scorre tra gli elementi.",
      waitHint: "In attesa di una Categoria…",
    },
    "Add two elements": {
      title: "Aggiungi due elementi",
      body:
        "Seleziona Aggiungi nodo e posiziona due nodi.\n\n" +
        "Se li perdi fuori dallo schermo: scorri per lo zoom, spostati con il tasto centrale del " +
        "mouse o con lo strumento Mano (H), e premi F per rivedere tutto sullo schermo.",
      waitHint: "In attesa di un secondo nodo…",
    },
    "Declare the supply": {
      title: "Dichiara l'offerta",
      body:
        "Trasforma uno dei due in un fornitore. Selezionalo e, nell'Ispettore (il pannello a " +
        "destra), imposta il Tipo di nodo su Sorgente, assegnagli la Categoria, poi imposta una " +
        "Capacità di fornitura in quella Categoria: la quantità che può fornire.",
      waitHint: "In attesa di una Capacità di fornitura…",
    },
    "Connect supplier to consumer": {
      title: "Collega fornitore e consumatore",
      body:
        "Seleziona Aggiungi arco e trascina dal fornitore al consumatore. La direzione porta il " +
        "significato: a → b indica che a rifornisce b.",
      waitHint: "In attesa di un arco…",
    },
    "Declare the demand": {
      title: "Dichiara la domanda",
      body:
        "Seleziona il consumatore e, nell'Ispettore a destra, imposta una Domanda sotto Profili di " +
        "dipendenza per Categoria: la sezione compare da sola per ogni Categoria che raggiunge " +
        "l'elemento. La Domanda non è un campo a sé: appartiene al profilo di una Categoria. Un " +
        "elemento risente di una carenza solo in un servizio che domanda.",
      waitHint: "In attesa di una Domanda…",
    },
    "Define an Event": {
      title: "Definisci un Evento",
      body:
        "Torna alla Configurazione del modello e aggiungi un Evento, un pericolo o un disservizio. " +
        "Una volta creato, a ogni elemento si può dare una vulnerabilità all'Evento: quanto " +
        "duramente l'elemento viene colpito quando l'Evento è applicato.",
      waitHint: "In attesa di un Evento…",
    },
    "Set the vulnerability": {
      title: "Imposta la vulnerabilità",
      body:
        "Seleziona il fornitore e imposta nell'Ispettore un livello di vulnerabilità per " +
        "quell'Evento, oppure alza quello che hai già impostato definendo l'Evento, che " +
        "l'Ispettore elenca anche qui.",
      waitHint: "In attesa di una vulnerabilità…",
    },
    "Apply the Event": {
      title: "Applica l'Evento",
      body: "Applica l'Evento. Danneggia il fornitore; nessuna conseguenza è stata ancora calcolata.",
      waitHint: "In attesa di un Evento…",
    },
    "Run the Propagation": {
      title: "Esegui la Propagazione",
      body:
        "Propaga. Il consumatore a sua volta degrada, perché ha perso il servizio che richiede. Se " +
        "non succede, manca una di quattro dichiarazioni: la Categoria, la Capacità di fornitura, " +
        "la Domanda o la direzione dell'arco.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Split it across Canvases": {
      title: "Dividilo su più Canvas",
      body:
        "Aggiungi un secondo Canvas. I Canvas sono strati di un unico progetto (un sistema, un " +
        "gestore, un'area amministrativa) e un arco può attraversarli: è così che una rete idrica " +
        "dipende da una rete elettrica. Il resto della guida costruisce quel secondo sistema e ci " +
        "appende il consumatore.",
      waitHint: "In attesa di un secondo Canvas…",
    },
    "A second service": {
      title: "Un secondo servizio",
      body:
        "Aggiungi una seconda Categoria nella Configurazione del modello: se la prima era " +
        "l'energia, fai che questa sia l'acqua. Il consumatore finirà per richiederle entrambe, " +
        "ed è questo un sistema interdipendente: due servizi, ciascuno con il proprio fornitore, " +
        "che si guastano per ragioni indipendenti.",
      waitHint: "In attesa di una seconda Categoria…",
    },
    "Build the second system": {
      title: "Costruisci il secondo sistema",
      body:
        "Sul nuovo Canvas, posiziona un nodo e rendilo fornitore della nuova Categoria: Tipo di " +
        "nodo Sorgente, la nuova Categoria assegnata, una Capacità di fornitura in essa. Le " +
        "schede dei Canvas passano dall'uno all'altro; posizionalo sul nuovo, non sul primo.",
      waitHint: "In attesa di un secondo fornitore…",
    },
    "Connect across Canvases": {
      title: "Collega tra i Canvas",
      body:
        "Seleziona il nuovo fornitore, poi fai clic sullo strumento Arco tra canvas e scegli il " +
        "primo Canvas e il consumatore su di esso. Un arco ordinario unisce solo due elementi " +
        "dello stesso Canvas; così invece una dipendenza li attraversa.\n\n" +
        "Ora i Profili di dipendenza per Categoria del consumatore hanno un blocco anche per la " +
        "nuova Categoria, segnato tramite il nodo padre: è arrivato lungo l'arco, senza che il " +
        "consumatore fosse etichettato con quella Categoria.",
      waitHint: "In attesa di un arco tra canvas…",
    },
    "See it whole": {
      title: "Guardalo per intero",
      body:
        "Apri la scheda Tutti. Disegna ogni Canvas insieme agli archi che li uniscono, ed è l'unica " +
        "vista in cui questo modello è una rete sola invece di due metà. È in sola lettura: si " +
        "modifica su un Canvas.",
      waitHint: "In attesa della scheda Tutti…",
    },
    "Local or global, decided before the run": {
      title: "Locale o globale, deciso prima dell'esecuzione",
      body:
        "Propaga di nuovo, con il selettore dell'ambito su globale: locale calcola sul Canvas che " +
        "stai guardando e ignora gli archi che ne escono, globale calcola su tutti i Canvas insieme " +
        "e li segue. Rompi il secondo fornitore e solo un'esecuzione globale raggiunge il " +
        "consumatore.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Model complete": {
      title: "Modello completo",
      body:
        "I modelli più grandi sono la stessa costruzione ripetuta: più elementi, più Categorie, " +
        "più Canvas uniti da archi tra canvas, e Regole dove il grafo da solo non basta. Reset " +
        "riporta la rete alla sua Base dello scenario.\n\n" +
        "Prossimo passo: decidi come quella rete propaga. Tipi di Categoria, profili di " +
        "dipendenza e Regole, ciascuno letto propagando di nuovo.",
    },
  },

  customize: {
    "Customize the Propagation": {
      title: "Personalizza la Propagazione",
      body:
        "Tre dichiarazioni decidono cosa calcola il motore: il Tipo di Categoria, il profilo di " +
        "dipendenza e le Regole, e le Regole sono di tre tipi, quindi ne scriviamo una per tipo. " +
        "Ogni modifica è seguita da una Propagazione, perché nessuna si vede sul Canvas finché il " +
        "motore non gira.",
    },
    "Break the source": {
      title: "Rompi la sorgente",
      body:
        "Applica Earthquake. Porta a critica la Electric Source, l'unico fornitore di elettricità " +
        "delle due sottostazioni, che sono anche collegate tra loro.",
      waitHint: "In attesa di un Evento…",
    },
    "Propagate — and read nothing": {
      title: "Propaga, e non succede nulla",
      body:
        "La sorgente è critica e a valle nulla si muove. Qui l'elettricità è dichiarata Requisito, " +
        "che aggrega livelli di Funzionalità e prende il miglior fornitore dentro una Categoria. " +
        "Ogni sottostazione conta come alternativa dell'altra, quindi la coppia si regge da sola e " +
        "il guasto si ferma lì.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Change the Category Type": {
      title: "Cambia il Tipo di Categoria",
      body:
        "Configurazione del modello → Categorie: porta electric da Requisito a Flusso (sorgenti → " +
        "domande). Questo tipo assegna una quantità invece di un livello: contano la Capacità di " +
        "fornitura, Domanda e Priorità in ogni Profilo di dipendenza, e la Capacità degli archi.",
      waitHint: "In attesa di un cambio di Tipo di Categoria…",
    },
    "Propagate — the cascade appears": {
      title: "Propaga, e compare la cascata",
      body:
        "Stesso grafo, stesso danno, lettura diversa: la City degrada, e Water Pump e Hospital " +
        "ricorrono alle loro riserve. Una sorgente critica non consegna nulla, e il collegamento " +
        "tra le sottostazioni non trasporta alcuna quantità: la ridondanza che vedeva il Requisito " +
        "non c'è mai stata.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Raise the Dependency level": {
      title: "Alza il Livello di dipendenza",
      body:
        "Seleziona la City e, nell'Ispettore a destra, imposta il suo Livello di dipendenza " +
        "elettrico a 3, dipendenza piena. Domanda, offerta e grafo restano invariati; si è mossa " +
        "solo la sua tolleranza. Era 2, ed è questo che attenuava la carenza a un avviso.",
      waitHint: "In attesa di un Livello di dipendenza più alto…",
    },
    "Propagate — the City goes critical": {
      title: "Propaga, e la City diventa critica",
      body:
        "Un numero, un livello peggio. Né la Domanda né il Livello di dipendenza si possono " +
        "leggere da soli, e nessuno dei due si vede sul Canvas: solo la Propagazione dopo la " +
        "modifica ti dice che effetto ha avuto.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Rule 1 of 3 — intracategorical": {
      title: "Regola 1 di 3: intracategoriale",
      body:
        "Il contatore delle Regole apre il pannello Regole attive. Dentro una Categoria il motore " +
        "prende il miglior fornitore: basta un'alimentazione sana, ed è per questo che le due " +
        "sottostazioni si sono rette a vicenda. Dove questo è sbagliato (tre strade che si " +
        "congestionano man mano che chiudono) dichiaralo. Seleziona la Substation e scrivi:\n\n" +
        "average_of(Electric Source, Substation 2) propagates to Substation",
      waitHint: "In attesa di una Regola…",
    },
    "Propagate — averaging instead of best-of": {
      title: "Propaga: la media al posto del migliore",
      body:
        "Una Regola è valutata dal motore, dopo le euristiche di Categoria e prima della " +
        "convergenza, quindi non cambia nulla fino alla Propagazione successiva. Ora entrambe le " +
        "sottostazioni seguono la sorgente verso il basso: fare la media delle due alimentazioni " +
        "impedisce alla coppia di reggersi da sola.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Rule 2 of 3 — intercategorical": {
      title: "Regola 2 di 3: intercategoriale",
      body:
        "Tra Categorie il comportamento predefinito è la peggiore: un elemento ha bisogno di tutti " +
        "i suoi servizi. Dove uno può supplire a un altro, nomina le Categorie invece degli " +
        "elementi: è questo che rende una Regola intercategoriale. La City è critica per mancanza " +
        "di elettricità, e la sua acqua è intatta. Selezionala e scrivi:\n\n" +
        "best_of(electric, water) propagates to City",
      waitHint: "In attesa di una seconda Regola…",
    },
    "Propagate — one service covering for another": {
      title: "Propaga: un servizio supplisce all'altro",
      body:
        "La City torna operativa: la sua acqua è a posto, e ora a deciderla è best_of tra le sue " +
        "due Categorie. Nient'altro è cambiato: il tipo è stato dedotto dal fatto che gli " +
        "argomenti sono nomi di Categorie e non elementi.",
      waitHint: "In attesa di una Propagazione…",
    },
    "Rule 3 of 3 — specific": {
      title: "Regola 3 di 3: specifica",
      body:
        "L'ultimo tipo dichiara direttamente un esito, per ciò che nessuna aggregazione esprime: " +
        "un contratto, una procedura di arresto, una norma. Inizia con if e può nominare " +
        "qualsiasi elemento come destinazione. Scrivi:\n\n" +
        "if Electric Source is critical then Hospital is critical",
      waitHint: "In attesa di una terza Regola…",
    },
    "Propagate — a forced outcome": {
      title: "Propaga: un esito imposto",
      body:
        "L'Hospital diventa critico anche se la sua riserva lo stava sostenendo. Una Regola " +
        "specifica sostituisce la proposta per la sua destinazione, limitata al peggioramento: può " +
        "imporre un guasto che il grafo non avrebbe prodotto, e non ripara mai nulla.",
      waitHint: "In attesa di una Propagazione…",
    },
    "That is the engine, steered": {
      title: "Ecco il motore, guidato",
      body:
        "Un Tipo di Categoria, un profilo di dipendenza e tre Regole, ciascuno letto propagando e " +
        "confrontando. Cosa fa la piattaforma con uno Scenario, una volta che esiste, è la guida " +
        "successiva: causalità, tempo, il Modulo di analisi e la priorità delle riparazioni.",
    },
  },

  platform: {
    "Analyse and decide": {
      title: "Analizza e decidi",
      body:
        "Una Propagazione produce uno Scenario. Questa guida mostra cosa fa la piattaforma con " +
        "esso: leggere la causalità, muovere il tempo, conservare i confronti, ordinare gli " +
        "elementi e ordinare le riparazioni.",
    },
    "Causality is recorded, not inferred": {
      title: "La causalità è registrata",
      body:
        "Ogni elemento degradato porta una Quota di responsabilità: quale elemento a monte o " +
        "quale Evento ha prodotto il suo livello, e in che proporzione. L'Ispettore a destra la " +
        "dice a parole. Da queste quote si calcola la priorità delle riparazioni: un elemento " +
        "degradato si fa risalire al danno che l'ha causato, ovunque si trovi nel grafo.",
    },
    "Move the clock": {
      title: "Muovi il tempo",
      body:
        "Riserve e stime di riparazione si contano in ore, e le ore passano solo da qui. Salta " +
        "abbastanza avanti da esaurire una riserva e arriva la seconda ondata differita; " +
        "l'avanzamento automatico ripete salto e propagazione finché la rete smette di cambiare, " +
        "ed è così che si svolge anche un recupero.",
      waitHint: "In attesa di un Salto temporale…",
    },
    "The Scorecard keeps the comparisons": {
      title: "La Scorecard conserva i confronti",
      body:
        "Ogni voce conserva uno Scenario: i suoi Eventi, la sua Misura di operatività, metriche " +
        "derivate e un'istantanea della rete com'era. Sono le voci a rendere confrontabili due " +
        "interventi, e si esportano in CSV e JSON.",
      waitHint: "In attesa della Scorecard…",
    },
    "Analysis: structure versus consequence": {
      title: "Analisi: struttura e conseguenza",
      body:
        "Le metriche topologiche girano nel browser e descrivono il grafo: grado, betweenness, " +
        "k-core, punti di articolazione, percolazione. Le metriche basate sul modello " +
        "ripropagano lo Scenario senza ciascun elemento e misurano la Misura di operatività " +
        "persa, quindi descrivono la conseguenza. I punteggi colorano il Canvas come Mappa di " +
        "calore.",
      waitHint: "In attesa della finestra di Analisi…",
    },
    "Re-weight without recomputing": {
      title: "Ripesa senza ricalcolare",
      body:
        "Il peso dell'operatività (costante, importanza o costo del disservizio) appartiene alla " +
        "lettura, non all'esecuzione. Cambiarlo ricalcola i punteggi di un'Analisi completata e " +
        "ridipinge la Mappa di calore, senza spendere alcuna valutazione del motore. Chiedi quali " +
        "elementi sono nevralgici per costo, poi per popolazione servita, dalla stessa esecuzione.",
    },
    "Repair ranks by what it unblocks": {
      title: "Le riparazioni si ordinano per ciò che sbloccano",
      body:
        "Si possono riparare solo gli elementi danneggiati fisicamente, quindi solo loro sono " +
        "ordinati: un nodo solo affamato si riprende quando si riprende il suo fornitore. Ognuno " +
        "ha un punteggio di Valore di recupero: l'operatività pesata che tornerebbe lungo le sue " +
        "catene di responsabilità, e la stessa per ora di riparazione. Gli elementi sostenuti da " +
        "una riserva sono elencati a parte con le ore che restano loro.",
    },
    "Data in and out": {
      title: "Dati in entrata e in uscita",
      body:
        "Il pannello File contiene i salvataggi locali, quelli nel cloud e l'importatore: un file " +
        "EPANET .inp diventa un Canvas, e un Canvas marcato EPANET viene risolto idraulicamente " +
        "invece che dal motore. I salvataggi locali restano in questo browser; quelli nel cloud " +
        "richiedono un account.",
    },
    "That is the surface": {
      title: "Questa è la superficie",
      body:
        "La Scorecard, il Modulo di analisi e il pannello Riparazioni leggono tutti una sola " +
        "Propagazione. Il manuale documenta ogni campo, e il Manuale delle Regole la loro " +
        "grammatica per intero.\n\n" +
        "Questa è l'ultima delle quattro guide. Costruisci ora un modello tuo, o riapri una guida " +
        "qualsiasi da Aiuto.",
    },
  },
};
