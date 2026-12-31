# Come usare il kit «Sondaggio» (BOZZA)

**BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso. Non distribuire ancora.**

*29 December 2026. Italiano. Guida pratica per il gruppo civico.*

## 1. Cos'è e cosa non è

Questo kit è la **bozza** del «sondaggio semplice per i residenti» descritto in `the-solution.md` §7 (piece 7): **15 domande anonime, 5 minuti**, su fiducia nel Comune, paura di parlare, priorità, rifiuti, acqua e scuola. Serve a misurare, con un questionario cartaceo chiuso, quello che oggi il cruscotto segna come «nessuna indagine» (indicatore S19 «Fiducia nel Comune», baseline «nessuna indagine», obiettivo «Indagine ogni 2 anni»).

**Cosa non è:**
- non è un sondaggio ufficiale del Comune né della scuola;
- non è ancora pronto per la distribuzione: prima va revisionato da uno psicologo o sociologo (`strategia-continua.md` §6: «It must be designed with a psychologist or a sociologist, not by us.»);
- non è un campione rappresentativo del paese: è un campione di comodo (scuola, parrocchia, associazioni) e va dichiarato sempre come tale;
- non produce stime di popolazione, non dice «quanti casapesennesi pensano X», non sostituisce un'indagine con campione probabilistico;
- non raccoglie né pubblica dati personali: nessun nome, indirizzo, età, stato di salute, opinione politica, scheda individuale o testo libero.

## 2. I file del kit

| File | Cosa contiene |
|---|---|
| `questionario.md` | Il questionario anonimo da distribuire: 15 domande chiuse, consenso e istruzioni. In testa c'è l'avviso **BOZZA**. |
| `codebook.md` | Come si codifica ogni domanda e ogni risposta (codici `q01`–`q15`, opzioni 1…n), regole di conteggio e lettura. |
| `foglio-raccolta.html` | Il foglio unico offline per conteggiare le risposte aggregate dei questionari cartacei, con percentuali, CSV, Backup JSON, stampa. Include anche il questionario stampabile. |
| `come-usarlo.md` | Questa guida: uso del foglio, nota di campionamento, regole di anonimato. |
| `verifica.md` | La prova: cosa è stato testato, difetti trovati e corretti, limiti. |
| `verifica.mjs`, `verifica-browser.mjs` | I test automatici. |

## 3. Prima di tutto: la revisione

Il kit esce come **BOZZA** per una ragione esplicita. Il questionario è scritto da noi, non da uno psicologo o sociologo; per questo:

1. non distribuirlo e non raccogliere risposte reali finché uno psicologo o sociologo non ha letto `questionario.md` e `codebook.md` e non ha dato il suo parere;
2. chiedi al revisore di controllare: formulazione delle 15 domande, ordine, opzioni, rischio di domande suggestive, effetto delle domande su paura e sfiducia, lunghezza (5 minuti), tono;
3. registra le modifiche in `questionario.md`, `codebook.md` e `foglio-raccolta.html` insieme: i test falliscono se i tre file non coincidono; poi rifai i test;
4. solo dopo la revisione il gruppo decide di distribuire il questionario, con la nota di campionamento qui sotto.

## 4. Come si apre e si usa il foglio

1. Apri `foglio-raccolta.html` con doppio clic (Chrome, Edge, Firefox): funziona da `file://`, senza server e senza internet.
2. I dati restano solo in **questo browser** (`localStorage`, chiave versionata `casapesenna-sondaggio-v1`). Nessun dato va in rete.
3. **Salva il Backup JSON** (`Backup JSON`) prima di cambiare computer, browser o cancellare i dati.
4. `Azzera tutti i dati` chiede conferma e cancella solo la chiave di questo kit.
5. `Carica JSON` ripristina un backup valido; un file non valido viene rifiutato senza toccare i dati attuali.
6. `Scarica CSV` esporta conteggi, percentuali, stato delle domande, errori e riferimenti dello studio (UTF-8 con BOM, a capo Windows, protezione dalle formule).
7. `Stampa risultati` stampa la pagina dei risultati (A4, senza pulsanti né stato).
8. `Stampa questionario (bozza)` stampa solo il questionario da fotocopiare: 1–2 pagine A4, con l'avviso BOZZA, il consenso e le 15 domande.

## 5. Come si compila il foglio di raccolta

1. **Questionari raccolti**: in alto nella Sintesi, inserisci il numero totale di questionari cartacei validi che hai in mano. È la base di tutte le percentuali. Vuoto = dato mancante, non zero.
2. **Domanda per domanda**: per ciascuna delle 15 domande, inserisci il conteggio dei questionari che hanno scelto ogni risposta. Solo numeri interi da 0 a 99.999. Lascia vuoto ciò che non hai contato: vuoto = dato mancante, non zero. Un `0` scritto è uno zero misurato.
3. **«Non so»** è una risposta valida e ha il suo conteggio. Una domanda lasciata in bianco da un questionario non si conta in nessuna opzione: compare in automatico nella riga «Non risposte» (questionari raccolti − somma dei conteggi della domanda).
4. **Non inserire** nomi, codici, numeri di scheda, età, indirizzi, date di nascita, numeri di telefono o risposte singole: il foglio non ha campi di testo ed è fatto apposta.
5. **Controlla** la Sintesi: «Domande con percentuali valide» dice quante domande hanno percentuali calcolabili; «compilate» dice quante hanno almeno un conteggio; «da controllare» dice quante hanno errori.

### Errori comuni e cosa fa il foglio

| Errore | Cosa succede |
|---|---|
| Numero negativo, decimale, lettere o oltre 99.999 | Il campo è segnato (`aria-invalid`), elencato negli avvisi ed escluso dai calcoli. |
| La somma dei conteggi di una domanda supera i questionari raccolti | La domanda è segnata ed esclusa dalle percentuali; i conteggi restano visibili. Correggi il numero sbagliato o i questionari raccolti. |
| Questionari raccolti mancante o 0 | Nessuna percentuale (mostra «—»); i conteggi restano. Con 0 questionari non si calcola nulla. |
| Conteggi inseriti ma questionari raccolti non validi (es. `-1` o `12,5`) | Il campo «Questionari raccolti» è segnato e nessuna percentuale è calcolata. |
| Domanda non compilata | Percentuali «—», «Non compilata»: non è zero. |

## 6. Regole di lettura onesta

- **Base delle percentuali**: sempre il numero di questionari raccolti, non la somma delle risposte. Così le non risposte restano visibili e non spariscono.
- **Percentuali**: conteggio ÷ questionari raccolti × 100, un decimale (in CSV con il punto: `33.3`; nella pagina con la virgola: `33,3%`).
- **Vuoto non è zero**: una cella vuota è «dato mancante»; uno zero misurato è un dato valido.
- **Campione piccolo**: sotto 30 questionari la pagina avvisa «campione piccolo (<30): numeri indicativi, non trarre conclusioni». Anche con più di 30, un campione di comodo non rappresenta il paese: dichiara sempre come è stato distribuito.
- **Fascia dello studio**: lo studio prevede 300–400 risposte (`the-solution.md` §7, piece 7: «Nothing but 300–400 answers»). La pagina mostra se sei sotto, nella fascia o sopra; **non** dichiara raggiunto nessun obiettivo e non sostituisce l'indicatore S19 del cruscotto.
- **Nessun incrocio**: questo foglio conta una domanda alla volta. Non incrociare due risposte (per esempio età × fiducia o zona × priorità): con celle piccole si può identificare una persona.
- **Nessun giudizio sulle persone**: i risultati descrivono risposte, non caratteri. Sfiducia e fatalismo sono reazioni a condizioni, non tratti delle persone (`strategia-continua.md` §6).
- **Pubblica i conteggi insieme alle percentuali** e indica sempre: data, numero di questionari raccolti, chi ha distribuito, dove, come (campione di comodo) e che il questionario è una bozza.

## 7. Nota di campionamento (per dopo la revisione)

Lo studio dice: «School, parish and associations to distribute it; the town team and a university to read the answers» (`the-solution.md` §7, piece 7). Prima della revisione non distribuire. Dopo la revisione, se il gruppo decide di partire:

1. **Obiettivo**: 300–400 questionari compilati (fascia indicata dallo studio). Sotto 300 il risultato è un esercizio preliminare; sotto 30 è un campione piccolo e la pagina lo segnala.
2. **Dove distribuire**: scuola, parrocchia e associazioni del paese, in punti diversi e in orari diversi; non un solo bar o una sola piazza. Annota quanti questionari hai lasciato in ogni punto (numero di fogli distribuiti, senza nomi) per poter dire chi ha risposto e chi no.
3. **Come**: foglio cartaceo chiuso in una busta o in una scatola, punto di raccolta chiaro, nessun nome sul foglio. Chi ritira il foglio non guarda le risposte.
4. **Cosa dire a chi lo distribuisce**: è anonimo, volontario, 5 minuti, nessun nome o indirizzo, i risultati saranno solo conteggi aggregati e il questionario è una bozza revisionata. Non promettere soluzioni, non chiedere voti, non insistere con chi rifiuta.
5. **Limite da dichiarare**: è un campione di comodo (non probabilistico): chi risponde può essere diverso da chi non risponde. I risultati valgono per chi ha risposto, non per tutti i residenti. Per dire «i casapesennesi pensano X» servirebbe un disegno di campionamento diverso, che questo kit non ha.
6. **Dopo il conteggio**: tieni i fogli chiusi in un posto sicuro e, finito il conteggio verificato con il Backup JSON, puoi distruggerli; non trascrivere mai risposte singole né abbinare un foglio a una persona.

## 8. Doveri e limiti

- **Bozza**: resta tale finché non c'è la revisione di uno psicologo o sociologo. La frase «da rivedere con uno psicologo o sociologo prima dell'uso» è ripetuta nel questionario, nel foglio e nei documenti.
- **Nessun dato su minori**: il questionario non chiede età né dati di minori; se viene distribuito a scuola, nessun nome o codice di studente entra nel foglio.
- **Nessuna diagnosi a distanza**: se una risposta o un incontro fa pensare che una persona sia in pericolo (un minore, una vittima), il compito è segnalarlo al servizio giusto, non pubblicarlo (`strategia-continua.md` §6).
- **Nessun contatto inventato**: il kit non contiene email, numeri di telefono o indirizzi del Comune, della scuola o delle associazioni; verificane i contatti ufficiali prima di qualsiasi richiesta.
- **Nessuna sincronizzazione**: i dati stanno in un browser solo; Usa Backup JSON e CSV per spostarli.
- **Nessuna pubblicazione automatica**: il foglio aiuta a raccogliere e leggere; pubblicare è una decisione del gruppo, con i conteggi e i limiti scritti.

## 9. Se qualcosa non torna

- Riprova dopo aver ricaricato la pagina: se il numero non cambia, controlla gli avvisi in rosso in alto (elencano i valori esclusi).
- Se un campo ha bordo rosso, correggilo con un intero tra 0 e 99.999 oppure svuotalo.
- Se un backup non si carica, il file non è un JSON valido di questo kit (deve avere `version: 1`, `respondents` e un elenco di conteggi per tutte le 15 domande `q01`–`q15`, come quelli creati da `Backup JSON`): i dati attuali **non** vengono toccati. Non modificare a mano il file JSON.
- Se i test automatici falliscono dopo una modifica a domande o opzioni, riallinea `questionario.md`, `codebook.md` e `foglio-raccolta.html`.
