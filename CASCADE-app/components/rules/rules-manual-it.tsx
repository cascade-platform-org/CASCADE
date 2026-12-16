/**
 * RulesManualIt — la guida alla scrittura delle Regole, in italiano.
 *
 * Traduzione di `RulesManualEn` in `rules-manual.tsx`, che resta il testo di
 * riferimento: una modifica al linguaggio delle Regole aggiorna entrambi. Le
 * parole chiave del linguaggio (`if`, `then`, `is`, `propagates to`,
 * `worst_of`…) restano quelle che si scrivono; il lessico è quello delle righe
 * `_IT_:` di CONTEXT.md.
 */

import { Block, Callout, Code, Section, Td, Th } from "./rules-manual-parts";

export function RulesManualIt() {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <header className="space-y-1">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Regole — Guida alla scrittura
        </h2>
        <p className="text-xs text-zinc-500">
          Come scrivere le Regole e che cosa ne fa il motore. Non servono
          conoscenze di programmazione.
        </p>
      </header>

      <Section title="Che cos'è una Regola">
        <p>
          Una <strong>Regola</strong> è una singola riga di testo associata a un nodo
          o a un arco (un <em>elemento</em>). Ogni elemento porta un elenco di Regole.
          Una Regola cambia il modo in cui si calcola la <strong>Funzionalità</strong>{" "}
          di quell&rsquo;elemento, in base allo stato di altri elementi.
        </p>
        <p>
          La Funzionalità è un intero su una scala <Code>1..N</Code> fissata dal tuo
          modello: <Code>1</Code> è il peggiore (guasto/critico), <Code>N</Code> è
          pienamente operativo. Ogni livello ha anche un&rsquo;etichetta (per es.{" "}
          <Code>critical</Code>, <Code>warning</Code>, <Code>operational</Code>); puoi
          scrivere il numero o l&rsquo;etichetta.
        </p>
        <Callout>
          <strong>Regola d&rsquo;oro: solo degrado.</strong> La Propagazione può
          soltanto <em>peggiorare</em> le cose. Una Regola che <em>alzerebbe</em> la
          Funzionalità di un elemento viene ignorata in silenzio — il recupero lo
          gestisce la timeline.
        </Callout>
      </Section>

      <Section title="I tre tipi di Regola">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <Th>Tipo</Th>
              <Th>Forma</Th>
              <Th>Significato</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>Specifica</Td>
              <Td>
                <Code>if &lt;condizione&gt; then &lt;bersaglio&gt; is &lt;livello&gt;</Code>
              </Td>
              <Td>Quando questa situazione vale, porta il bersaglio giù fino a questo livello.</Td>
            </tr>
            <tr>
              <Td>Intracategoriale</Td>
              <Td>
                <Code>&lt;op&gt;(&lt;elementi&gt;) propagates to &lt;bersaglio&gt;</Code>
              </Td>
              <Td>Cambia come il bersaglio combina i fornitori di una stessa Categoria.</Td>
            </tr>
            <tr>
              <Td>Intercategoriale</Td>
              <Td>
                <Code>&lt;op&gt;(&lt;categorie&gt;) propagates to &lt;bersaglio&gt;</Code>
              </Td>
              <Td>Cambia come il bersaglio combina le sue diverse Categorie.</Td>
            </tr>
          </tbody>
        </table>
        <p className="text-xs text-zinc-500">
          Il motore distingue i tipi da solo: una Regola che inizia con{" "}
          <Code>if</Code> è specifica; altrimenti è una Regola di propagazione, e
          nominare almeno una <em>Categoria</em> negli argomenti la rende
          intercategoriale (altrimenti è intracategoriale).
        </p>
      </Section>

      <Section title="Come nominare elementi, Categorie e livelli">
        <p>
          Gli <strong>elementi</strong> si possono nominare con il loro ID esatto
          (<Code>datacenter</Code>) o con l&rsquo;etichetta che vedi sul canvas
          (<Code>Datacenter</Code>, <Code>Mixed Hub</Code>) — senza distinguere
          maiuscole e minuscole, e <strong>gli spazi sono ammessi</strong>. L&rsquo;ID
          esatto vince sempre. Non serve conoscere gli ID.
        </p>
        <p>
          Le <strong>Categorie</strong> si riconoscono senza distinguere maiuscole e
          minuscole e possono contenere spazi (<Code>water</Code>, <Code>Spare Power</Code>).
        </p>
        <p>
          I <strong>livelli</strong> possono essere un numero (<Code>1</Code>…<Code>N</Code>)
          o un&rsquo;etichetta della scala (<Code>critical</Code>,{" "}
          <Code>operational warning</Code>). Un&rsquo;etichetta non definita fa sì che la
          Regola venga <em>ignorata con un avviso</em> — non si blocca nulla.
        </p>
      </Section>

      <Section title="Regole specifiche — if … then … is …">
        <p className="text-xs text-zinc-500">
          Da usare quando un elemento preciso deve cedere sotto una condizione
          precisa e nominata, indipendentemente dalla normale logica dei fornitori.
        </p>
        <Block>{`if <condizione> then <bersaglio> is <livello>

<condizione> := <elemento>[.<attributo>] is [<operatore>] <valore>
              | <condizione> and <condizione>
              | <condizione> or  <condizione>
              | not <condizione>
              | ( <condizione> )`}</Block>
        <p>
          <Code>.attributo</Code> è facoltativo e vale{" "}
          <Code>functionality</Code> se omesso. Anche l&rsquo;operatore è facoltativo
          e vale <Code>=</Code> se omesso; i confronti ammessi sono <Code>&lt;</Code>{" "}
          <Code>&gt;</Code> <Code>=</Code> <Code>≠</Code> <Code>&lt;=</Code>{" "}
          <Code>&gt;=</Code>. L&rsquo;operatore può essere attaccato al valore
          (<Code>is &lt;3</Code>) o separato (<Code>is &lt; 3</Code>).
        </p>
        <Block>{`if a is critical then b is critical
if datacenter.functionality is <3 then control is critical
if pump_a is critical or pump_b is critical then tank is warning`}</Block>
        <p className="text-xs text-zinc-500">
          La condizione si ricontrolla a ogni turno sullo stato attuale, quindi la
          Regola scatta appena il suo innesco si è degradato abbastanza. Una Regola
          specifica che scatta è il meccanismo a <strong>priorità più alta</strong> —
          sostituisce il risultato del bersaglio (sempre nel rispetto della regola
          d&rsquo;oro). La responsabilità (la &ldquo;Causa&rdquo;) si divide in parti
          uguali fra gli elementi nominati nella condizione; se ne scattano più
          d&rsquo;una, vince il livello peggiore.
        </p>
      </Section>

      <Section title="Regole intracategoriali — combinare i fornitori di una Categoria">
        <p className="text-xs text-zinc-500">
          Da usare quando un bersaglio ha più fornitori della stessa Categoria e vuoi
          cambiare quanto tollera che alcuni di loro cedano.
        </p>
        <Block>{`<operatore>(<elemento>, <elemento>, …) propagates to <bersaglio>`}</Block>
        <p>
          Per impostazione predefinita un nodo con fornitori ridondanti prende il{" "}
          <strong>migliore</strong> (<Code>best_of</Code>) — basta un fornitore
          sano. Questa Regola sostituisce quell&rsquo;operatore per la Categoria in
          questione.
        </p>
        <Callout>
          <strong>Gli elementi scelgono solo la Categoria.</strong> Gli elementi
          nominati indicano <em>a quale Categoria</em> si applica la Regola; poi
          l&rsquo;operatore governa <em>tutti</em> i fornitori del bersaglio in quella
          Categoria, compresi quelli che non hai elencato. Per essere univoco puoi
          nominare direttamente la <em>Categoria</em>:{" "}
          <Code>worst_of(water) propagates to tank</Code>.
        </Callout>
        <Block>{`worst_of(pump_a, pump_b) propagates to tank`}</Block>
        <p className="text-xs text-zinc-500">
          &ldquo;Il serbatoio vale quanto la sua pompa d&rsquo;acqua <em>peggiore</em>&rdquo;
          invece della migliore. Se <Code>pump_a = 3</Code> e <Code>pump_b = 1</Code>,
          il serbatoio segue <Code>1</Code>.
        </p>
      </Section>

      <Section title="Regole intercategoriali — combinare Categorie diverse">
        <p className="text-xs text-zinc-500">
          Da usare quando un bersaglio dipende da più Categorie diverse (per es. acqua
          ed energia) e vuoi cambiare come si combinano i loro livelli.
        </p>
        <Block>{`<operatore>(<categoria>, <categoria>, …) propagates to <bersaglio>`}</Block>
        <p>
          Per impostazione predefinita un nodo ha bisogno di <strong>tutte</strong> le
          sue Categorie, quindi prende il <strong>peggiore</strong> fra loro
          (<Code>worst_of</Code>). Questa Regola sostituisce quell&rsquo;operatore di
          composizione. Ogni Categoria produce prima il proprio livello; una Categoria
          senza nulla che la degradi conta come <Code>N</Code>.
        </p>
        <Block>{`average_of(water, digital) propagates to hub`}</Block>
        <p className="text-xs text-zinc-500">
          &ldquo;L&rsquo;hub funziona alla <em>media</em> fra acqua e digitale&rdquo;.
          Se <Code>water = 4</Code> e <Code>digital = 2</Code>, l&rsquo;hub segue{" "}
          <Code>average_of(4, 2) = 3</Code> invece di <Code>worst_of = 2</Code>.
        </p>
      </Section>

      <Section title="Scostamenti di livello — spostare un livello dentro una Regola">
        <p className="text-xs text-zinc-500">
          Da usare quando un bersaglio deve assorbire parte di un calo, o peggiorare
          quando più cose vanno male insieme.
        </p>
        <Block>{`<operatore>(…) + <livelli>   <operatore>(…) - <livelli>   <categoria> + <livelli>`}</Block>
        <p>
          Ogni termine di una Regola di propagazione — una Categoria, un elemento o
          un&rsquo;intera funzione — può portare uno scostamento. <Code>+k</Code>{" "}
          assorbe k livelli; <Code>-k</Code> peggiora di k un livello già degradato. I
          risultati restano fra 1 e <Code>N</Code>.
        </p>
        <Block>{`worst_of(water, power) + 1 propagates to hub`}</Block>
        <p className="text-xs text-zinc-500">
          &ldquo;L&rsquo;hub assorbe un livello di quanto perde il suo servizio
          peggiore&rdquo;: <Code>water = 2</Code> dà <Code>hub = 3</Code> — ciò che fa
          un livello di dipendenza <Code>N − 1</Code>, scritto nella Regola.
        </p>
        <Block>{`worst_of(
  worst_of(a, b, c) + 1,
  worst_of(best_of(a, b), best_of(a, c), best_of(b, c))
) propagates to f`}</Block>
        <p className="text-xs text-zinc-500">
          Un ingresso degradato viene assorbito di un livello; due degradati insieme
          passano per intero (la seconda riga è il secondo ingresso peggiore).
        </p>
        <Callout>
          <strong>Un meno agisce solo su un calo.</strong> Un termine nominale resta
          nominale sotto <Code>-k</Code>, quindi uno scostamento non fa mai iniziare
          un guasto. Gli scostamenti si applicano dopo il livello di dipendenza. Una
          Regola con uno scostamento si valuta sui livelli delle Categorie: un
          elemento nominato in essa sta per la sua Categoria, come in una Regola
          annidata.
        </Callout>
      </Section>

      <Section title="Operatori">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <Th>Operatore</Th>
              <Th>Significato (su livelli interi)</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td><Code>worst_of</Code></Td>
              <Td>il livello più basso (pessimista; serve ogni fornitore)</Td>
            </tr>
            <tr>
              <Td><Code>best_of</Code></Td>
              <Td>il livello più alto (ridondante; basta un fornitore) — il predefinito intracategoriale</Td>
            </tr>
            <tr>
              <Td><Code>average_of</Code></Td>
              <Td>media aritmetica, arrotondata per difetto</Td>
            </tr>
            <tr>
              <Td><Code>median_of</Code></Td>
              <Td>valore centrale; con un numero pari, il centrale più basso</Td>
            </tr>
            <tr>
              <Td><Code>majority_of</Code></Td>
              <Td>il livello più frequente; a parità vince il livello peggiore</Td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="Come lavorano insieme i tipi (priorità)">
        <ol className="list-decimal space-y-1 pl-5 text-xs text-zinc-600 dark:text-zinc-400">
          <li>
            <strong>Propose</strong> — la normale logica dei fornitori, con le Regole
            intra/intercategoriali che cambiano i parametri degli operatori.
          </li>
          <li>
            <strong>Guard</strong> — le modificazioni della proposta: livello di
            dipendenza e riserva attenuano o ritardano un calo, ma non originano mai
            un guasto.
          </li>
          <li>
            <strong>Regole specifiche</strong> — priorità più alta; una Regola che
            scatta sostituisce il risultato.
          </li>
          <li>
            <strong>Commit</strong> — il nuovo valore è{" "}
            <Code>worst_of(attuale, risultato)</Code>, che fa rispettare la regola
            d&rsquo;oro.
          </li>
        </ol>
      </Section>

      <Section title="Errori comuni">
        <ul className="list-disc space-y-1 pl-5 text-xs text-zinc-600 dark:text-zinc-400">
          <li>Migliorare un nodo non ha effetto (regola d&rsquo;oro).</li>
          <li>Un&rsquo;etichetta di livello sconosciuta fa ignorare la Regola con un avviso — controlla come è scritta nella tua scala.</li>
          <li>Gli elenchi di elementi intracategoriali scelgono solo la Categoria; l&rsquo;operatore vale per tutti i fornitori di quella Categoria.</li>
          <li>Un nome che non corrisponde ad alcun elemento (un refuso) fa <em>ignorare la Regola con un avviso</em> — meglio scegliere l&rsquo;elemento dall&rsquo;editor.</li>
          <li>Un&rsquo;etichetta condivisa da due nodi è <em>ambigua</em>: le Regole che la usano vengono segnalate — rinomina i nodi o usa l&rsquo;id dell&rsquo;elemento.</li>
          <li>Scrivi uno scostamento con uno spazio prima del segno (<Code>pump + 1</Code>). Funziona anche <Code>pump+1</Code>, a meno che un elemento si chiami proprio <Code>pump+1</Code>: un nome esistente vince sempre.</li>
        </ul>
      </Section>
    </div>
  );
}
