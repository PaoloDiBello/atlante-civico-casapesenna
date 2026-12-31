# Atlante civico di Casapesenna

**Dati pubblici, fonti citate, lacune dichiarate.** Studio indipendente su Casapesenna (Caserta): una pagina che si legge in due minuti, i dati che stanno dietro e gli strumenti per verificarli.

### → [Apri l'atlante online](https://paolodibello.github.io/atlante-civico-casapesenna/)

Repository: `PaoloDiBello/atlante-civico-casapesenna` · l'atlante è anche un file unico che funziona offline da `file://`: [`atlante.html`](atlante.html)

![L'atlante civico di Casapesenna: la prima schermata](screenshot.png)

## In English

**Civic Atlas of Casapesenna** — an independent public-data study of Casapesenna (Caserta, Italy), published as one self-contained HTML page that works offline. It brings together **336 cited sources**, **21 tracked indicators** (10 with a source code, 3 a number without code, 8 not published), **13 public claims checked one by one** (4 wrong, 7 partly true, 2 unconfirmed) and **16 open questions**. Every number carries a source code or an explicit label; missing data is shown as missing, never as zero or success.

The repository also contains the full study, a machine-readable evidence pack (`dati/`), six offline field tools across seven HTML pages (`kit-differenziata` has two pages: town data and the two initial door-to-door zones) and **19 zero-dependency test suites** (pure-logic checks, mutation self-tests and headless Chrome CDP browser tests). The atlas is generated deterministically from the evidence pack; a build-time assertion fails if a number, label or source code drifts. No tracking, cookies, network requests, forms or personal data.

**Live:** https://paolodibello.github.io/atlante-civico-casapesenna/ · **Verify:** `node agente/verifica-tutto.mjs` (Node 22+, no dependencies).

## Cosa mostra

| Dato | Valore |
|---|---|
| Abitanti (1º gennaio 2026) | **7.314** [S2] |
| Bambini e ragazzi 3–18 anni (2026) | **1.086**, −28% dal 2011 [S2, E21] |
| Occupazione, età 15+ (2023) | **36,0%** contro 40,9% in provincia e 40,0% in Campania [K1, S8] |
| Reddito medio dichiarato (2024) | **€16.182** contro €20.525 in provincia [S7] |
| Raccolta differenziata (2025) | **58,77%** [S12] |
| Tempi di pagamento ai fornitori (2025) | **126 giorni** (la legge prevede 30 giorni) [Part A1.2] |
| Beni confiscati (2023) | **31** [S91] |

L'atlante raccoglie **336 fonti**, **21 indicatori** seguiti, **13 affermazioni pubbliche controllate una per una** (4 sbagliate, 7 in parte vere, 2 non confermate) e **16 domande ancora aperte**. Ogni numero porta il suo codice fonte; ogni calcolo è marcato «calcolato».

## Cosa c'è nel repository

- **[`atlante.html`](atlante.html)** — la pagina di presentazione: 9 sezioni, dalla sintesi in cinque punti («Cinque cose che i dati dicono») ai grafici, al quadro dei 21 indicatori con filtro per stato del dato, al filtro delle affermazioni, alle domande aperte e all'elenco completo delle 336 fonti (oltre al grafico per famiglia); barra di avanzamento della lettura e link «Torna su». Tema chiaro e tema scuro (segue il tema del sistema, con pulsante nella barra in alto); stampa A4 e mobile. È generata da [`agente/costruisci-atlante.mjs`](agente/costruisci-atlante.mjs). `index.html` è la stessa pagina servita da GitHub Pages all'indirizzo live.
- **[`indice.md`](indice.md)** — la mappa di lettura: ogni file, in che ordine leggerlo, dove sta la risposta a ogni domanda.
- **Lo studio** — [`cause-profonde.md`](cause-profonde.md) (tabella delle affermazioni verificate e cause), [`the-solution.md`](the-solution.md) (cinque progetti, 21 indicatori, gate di fallimento), [`summary.md`](summary.md) (una pagina), [`esperti-e-metodo.md`](esperti-e-metodo.md) (le quattro azioni principali) e gli altri file di analisi.
- **`dati/`** — il pacchetto dati leggibile da una macchina, compilato dallo studio: 336 fonti con link o motivo, 17 righe della tabella delle affermazioni, 21 indicatori, 16 domande, 10 numeri chiave. È uno specchio, non una fonte: la fonte è lo studio.
- **`kit-*/`** — sei strumenti di campo offline: registro richieste e contratti ([`kit-comune-aperto/cruscotto.html`](kit-comune-aperto/cruscotto.html)), dati rifiuti (due pagine: [`pagina-dati.html`](kit-differenziata/pagina-dati.html) e [`zone.html`](kit-differenziata/zone.html) per le due zone iniziali e i rapporti), screening, 31 beni confiscati, follow-up scuola, sondaggio in bozza. Sono strumenti operativi per chi fa il lavoro, non il prodotto da mostrare; sono stati provati solo con dati di esempio e non sono ancora stati usati sul campo.
- **`agente/`** — il metodo di lavoro e i controlli automatici; [`AGENTS.md`](AGENTS.md) è il punto di ingresso per un agente.

## Come è fatto

- **Atlante generato, non scritto a mano.** `agente/costruisci-atlante.mjs` legge il pacchetto dati e produce un unico file HTML con CSS e JavaScript inline: nessuna richiesta di rete, nessun cookie, nessun modulo, nessuna libreria esterna. Le sezioni sono visibili anche senza JavaScript; il filtro è un miglioramento progressivo.
- **Controlli che non si accontentano di passare.** `agente/verifica-atlante.mjs` esegue 20 controlli statici e un `--self-test` di 24 mutazioni (rompe di proposito il file per verificare che i test se ne accorgano); `agente/verifica-atlante-browser.mjs` esegue 12 controlli in Chrome headless via CDP: filtro delle affermazioni, filtro degli indicatori, schermata 390 px, tema scuro, stampa A4. I kit hanno test di logica pura e test browser con lo stesso schema. `agente/verifica-coerenza.mjs` e `agente/verifica-dati.mjs` impediscono che un numero corretto torni indietro o che due file si contraddicano.
- **Zero dipendenze.** Solo Node 22 o superiore. I test browser parlano direttamente con Chrome/Edge tramite CDP; non serve `npm install`.

## Cosa è verificato e cosa no

Ogni numero ha un'etichetta: **FOUND** (trovato in una fonte), **NOT FOUND**, **INFERRED**, **ASSUMPTION**, **PROJECTION**. Lo studio non inventa cifre: se un dato non è pubblicato, lo dice.

Dei **21 indicatori** seguiti: 10 hanno un numero con codice fonte, 3 hanno un numero senza codice (S16, S18, S21), 8 non sono pubblicati. Delle **13 affermazioni pubbliche** mostrate: 4 sono sbagliate, 7 in parte vere, 2 non confermate. Tre spunti personali iniziali (righe 2–4 della tabella dello studio, nati come piste di verifica) e un detto locale non confermato (riga 6) sono esclusi dalla presentazione.

Non è una campagna politica, non è un documento ufficiale del Comune e non contiene dati personali di terzi o di minori.

## Come verificare

Serve Node 22 o superiore, nessuna dipendenza da installare:

```powershell
node agente/verifica-tutto.mjs
```

Esegue tutte le 19 suite: coerenza dello studio, integrità del pacchetto dati, atlante (20 controlli statici + 24 mutazioni + 12 controlli in browser headless) e i sei kit (sette pagine HTML: `kit-differenziata` ha due pagine, con un test browser per ciascuna). Per rigenerare l'atlante dopo un cambio ai dati: `node agente/costruisci-atlante.mjs`.

## Nome e identità

Il progetto si chiama **Atlante civico di Casapesenna** (repository `PaoloDiBello/atlante-civico-casapesenna`). Il «cruscotto dei 21 numeri» dentro `kit-comune-aperto/cruscotto.html` è uno strumento di lavoro per il gruppo civico, non un punteggio del Comune e non il nome del progetto.
