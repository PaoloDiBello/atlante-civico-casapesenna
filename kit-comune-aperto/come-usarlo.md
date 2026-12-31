# Comune aperto — come si usa

*26 dicembre 2026 (scheda 08 aggiunta il 27 dicembre 2026; calendario `.ics` aggiunto il 30 dicembre 2026). Guida pratica a `cruscotto.html`. Complementi: `verifica.md` (test e limiti), `richieste/README.md` (otto richieste pronte da inviare), `the-solution.md` §6 e §9 (soglie e numeri), `debug-primi-principi.md` §4 e §7 (diagnosi e numeri da chiedere), `sistema-e-bug.md` (B01–B12), `esperti-e-metodo.md` (perché aprire i conti è l'azione n. 1).*

## 1. A che serve

Questo cruscotto è lo strumento dell'**azione n. 1: aprire i conti**. Serve a rendere visibile, mese per mese, se il Comune risponde, paga, pubblica e rinnova i contratti. Non misura tutto il paese: misura il **vincolo** che il gruppo civico può spostare in 2–5 anni (la capacità di consegna e di informazione del Comune), e tiene separati i risultati profondi (reddito, lavoro) in 21 numeri con baseline e obiettivo.

Non è un sito e non è un ufficio: è **un file unico** che gira offline nel browser. I dati restano in quel browser (`localStorage`), non vanno su nessun server, non ci sono cookie né tracciamenti. Non sostituisce i documenti ufficiali: ogni numero che il gruppo inserisce è un **dato del gruppo civico** e va sempre accompagnato da **fonte e data**.

## 2. Aprirlo e salvare

1. Doppio clic su `cruscotto.html` (Chrome, Edge o Firefox aggiornati; funziona anche da `file://`, senza internet).
2. Inserisci i dati: il salvataggio è **immediato** in questo browser. In alto lo stato dice `Salvato in questo browser`.
3. **Backup JSON** scarica tutto in un file `casapesenna-comune-aperto-backup-AAAA-MM-GG.json`: fallo almeno una volta a settimana e prima di cambiare computer o pulire il browser. **Carica JSON** ripristina un backup (un file che non è un backup viene rifiutato senza toccare i dati).
4. **Scarica CSV** esporta tutte le sezioni con i valori calcolati (richieste, contratti, test lettere, cruscotto, bug, traguardi, diagnosi): è il file da mandare a chi vuole i dati o da aprire in un foglio di calcolo.
5. **Scarica scadenze (.ics)** salva un file di calendario `casapesenna-comune-aperto-scadenze-AAAA-MM-GG.ics`: richieste ancora aperte (scadenza a 30 giorni dalla ricevuta), contratti in scadenza entro 90 giorni, bug non chiusi con scadenza, il promemoria mensile del cruscotto (il primo del mese, per 12 mesi) e — se hai inserito la **Data invio lettere** nel test lettere — la lettura dopo 8 settimane (data invio + 56 giorni). Il file non contiene note, oggetti, uffici, fornitori, nomi del gruppo o del test: solo etichette generiche come «Richiesta n. 3 — scadenza 30 giorni». **Non si sincronizza da solo:** dopo ogni modifica riscaricalo e aprilo con il tuo calendario (Google Calendar, Outlook, Apple Calendario o quello del telefono: di solito basta toccare il file e scegliere «Importa»). Le date restano sul tuo dispositivo.
6. **Stampa / PDF** produce una copia A4 pulita (circa 4 pagine con dati di esempio): niente pulsanti, niente stato, niente colonne «elimina»; le tabelle larghe si adattano alla pagina.
7. Nella sezione **Bollettino** scrivi il **nome del gruppo** (facoltativo; vuoto = «gruppo civico») e usa **Stampa solo bollettino (A4)**: stampa **solo** la pagina per i cittadini, senza il resto del cruscotto. Anche il nome del gruppo resta salvato solo in questo browser.
8. **Azzera tutto** cancella solo i dati di questo cruscotto, dopo conferma. Non tocca gli altri file del progetto.

Un solo proprietario per browser: `localStorage` è per dispositivo/profilo. Se più persone inseriscono dati, si scambiano il backup JSON (o il CSV), non si aspetta una sincronizzazione che non esiste.

## 3. Le otto sezioni

### 1. Sintesi — la pagina da portare in riunione
Sei riquadri (richieste, in ritardo, contratti attivi, differenza del test lettere, dati pubblicati, bug chiusi), la **diagnosi** e i **traguardi**.

**Diagnosi: il Comune è il vincolo?** Inserisci i due numeri del falsificatore (`debug-primi-principi.md` §4, §7):
- **Riscossione TARI + IMU 2025** (% dell'accruito). Oggi **non pubblicata**: il proxy di cassa del 48% è inferito e non va inserito come se fosse il tasso vero.
- **Ritardo medio di pagamento** ai fornitori (giorni). Lo studio misura **126 giorni** (2025; legge 30).
- **Scadenza del contratto rifiuti**. Oggi **non pubblicata**: inseriscila quando arriva la risposta all'EDA.

Il cruscotto risponde con una regola fissa:
- riscossione **≥85%** *e* pagamenti **<60 giorni** → «il Comune non è il vincolo»: la diagnosi va rivista e il lavoro locale va spostato più in alto;
- riscossione **<70%** *o* pagamenti **>90 giorni** → «il Comune resta il primo vincolo»: continua con i progetti 1–3;
- valori intermedi → **zona grigia**: mancano prove, si chiedono i numeri;
- dati mancanti → si scrive «dato mancante», non si tira a indovinare.

**Traguardi**: riassunto dei tre gate (12, 24, 60 mesi). Il dettaglio e le caselle sono nella sezione 7.

### 2. Richieste — registro a 30 giorni
Una riga per ogni richiesta scritta (PEC, email, protocollo, modulo). Campi: data ricevuta, canale, oggetto, ufficio/responsabile, stato (Aperta / Risposta data / Chiusa), data risposta, note. La scadenza a 30 giorni si calcola da sola.

Cosa calcola: richieste totali, aperte, **in ritardo** (oltre 30 giorni), risposte entro 30 giorni in percentuale, mediana dei giorni di risposta. Il contatore dei giorni diventa ambra quando mancano 7 giorni o meno alla scadenza, rosso quando la richiesta è in ritardo (e la riga si colora); quando arriva la risposta il contatore diventa verde (≤30 giorni) o rosso (>30).

Avvertenze gestite dal file: date mancanti o non valide, risposta precedente alla richiesta, stato «Chiusa» senza data di risposta. Le righe non valide sono segnalate e escluse dai conti.

### 3. Contratti — registro
Una riga per contratto o convenzione: oggetto, fornitore o controparte, inizio, scadenza, valore in euro, penali previste (Sì / No / Non so), ufficio/responsabile, data di pubblicazione, note.

Cosa calcola: contratti totali, attivi, **in scadenza entro 90 giorni**, scaduti, valore attivo. La colonna «Stato» dice «tra X gg» o «scaduto da X gg»; le righe in scadenza sono gialle, quelle scadute rosse. Comincia dai tre che fermano i servizi: **rifiuti, tesoreria, manutenzioni**. Una riga completamente vuota non conta come contratto.

### 4. Test lettere — trattati vs controllo
Il test più forte e più economico dello studio (`casi-proven.md` A1): **500 lettere** di sollecito e **500 famiglie simili senza lettera** (controllo), lettura dopo **8 settimane** su quanti hanno pagato. Inserisci i due gruppi; il cruscotto calcola:
- tasso trattati e tasso controllo;
- differenza in punti percentuali;
- intervallo di confidenza al 95% (approssimato, Wald) e z;
- verdetto: **segnale positivo** (intervallo tutto sopra zero; atteso circa +3–7 punti), **non concluso** (intervallo che include lo zero), **negativo**, **campione troppo piccolo** (meno di 30 per gruppo), **valori non validi** o **dati incompleti**.

Un risultato nullo o negativo è un risultato: si pubblica lo stesso. Lo strumento non decide al posto del gruppo: l'IC è approssimato e serve a non scambiare il rumore per un effetto.

Il campo facoltativo **Data invio lettere** serve solo al calendario: se lo compili, «Scarica scadenze (.ics)» aggiunge la lettura a 8 settimane (data invio + 56 giorni) e il CSV riporta data invio e data di lettura. Resta salvato solo in questo browser.

### 5. Cruscotto — i 21 numeri
I 21 indicatori di `the-solution.md` §6, già caricati con **baseline, fonte e obiettivo** (per esempio S01: 58,77% (2025) [S12], obiettivo 65% al mese 24; S15: occupazione 15+ 36,0% (2023), provincia stessa serie 40,9%, Campania 40,0%, obiettivo 42–45%; S18: 126 giorni, obiettivo ≤60). Non modificare le baseline senza aggiornare lo studio: la pagina è uno specchio, non una fonte.

Per ogni riga inserisci **Valore attuale**, **Data** e **Stato** (Dato mancante / Pubblicato / In linea / Raggiunto / In ritardo) quando il dato arriva. «Dato pubblicato» = valore **e** data inseriti. Se un numero manca, lascialo vuoto: «Dato mancante» è già un'informazione.

### 6. Bug — B01–B12
I 12 bug del Comune da `sistema-e-bug.md`, con gravità, responsabile e test di chiusura («Chiuso quando»). Per ognuno: stato (Aperto / In corso / Chiuso / Bloccato), prossima azione, scadenza, prova (numero, protocollo o link), data di chiusura.

Cosa calcola: chiusi su 12, in corso, bloccati, scaduti non chiusi. «Chiuso» solo quando il test di chiusura è vero **e** pubblicato; un bug chiuso non è mai «scaduto». Le righe non chiuse oltre la scadenza diventano rosse.

### 7. Traguardi — quando cambiare piano
I tre gate di `the-solution.md` §9 (12 mesi: trasparenza; 24 mesi: servizi; 60 mesi: esito), cinque condizioni ciascuno, con la riga **«Allora»**. Segna una casella solo quando la condizione è vera **alla data del gate**. Se ne segni anche una sola, il gate scatta e il riquadro lo dice. In fondo, le quattro condizioni per **cambiare piano prima del gate** (partner muro: 2 «no» su 5 domande e nessun movimento dopo 6 mesi; contraente che crolla; finanziamenti cancellati; persona che guida il progetto che se ne va).

Regola: non cambiare piano perché i primi 6 mesi sono lenti. Tutti questi progetti sono lenti all'inizio.

### 8. Bollettino — la pagina per i cittadini
Una pagina A4 in italiano, generata dai dati già inseriti: titolo con mese e anno, data di generazione, avvertenza «Versione dei cittadini — dati del gruppo civico, non ufficiali». Contiene:
- **Cruscotto**: X di 21 numeri pubblicati, quanti raggiunti / in linea / in ritardo; elenco dei numeri pubblicati con valore e data; nomi di quelli ancora da pubblicare;
- **Richieste**: totali, aperte, in ritardo oltre 30 giorni, quota risolte entro 30 giorni, mediana dei giorni;
- **Contratti**: attivi, in scadenza entro 90 giorni, scaduti;
- **Test lettere**: tassi, differenza, IC 95% e verdetto (oppure «Non ancora eseguito»);
- **Bug**: chiusi su 12, in corso, bloccati, aperti, scaduti non chiusi;
- **Le domande aperte**: i cinque numeri pubblici che mancano ancora (riscossione TARI e IMU, scadenza e costo del contratto rifiuti, tempi di pagamento ai fornitori, screening, pozzi testati) con i riferimenti allo studio;
- **Fonti e limiti**.

Solo conteggi: il bollettino **non riporta** oggetti, uffici, note, fornitori, nomi di persone né il nome del test lettere. Restano solo il nome del gruppo (se lo inserisci), i valori e le date dei 21 indicatori (che sono pensati per essere pubblicati) e i riferimenti fissi dello studio. Se il cruscotto è vuoto, il bollettino lo dice: «Nessun dato inserito finora».

**Stampa solo bollettino (A4)** isola questa pagina: in stampa spariscono menu, strumenti e le altre sette sezioni; su schermo non cambia nulla. **Stampa / PDF** in alto continua a stampare tutto il cruscotto, bollettino compreso. Il bollettino non è un documento ufficiale: se il Comune pubblica numeri diversi, mettili accanto con data e fonte.

## 4. La prima riunione in 15 minuti

1. Apri la **Sintesi** stampata o a schermo: è la pagina che si legge ad alta voce.
2. Di' cosa manca: riscossione TARI+IMU, scadenza del contratto rifiuti, costo per abitante, dati sugli screening. Sono le domande da inviare per PEC, non stime da riempire.
3. Scegli **una** richiesta da inviare oggi: le otto schede pronte sono in `richieste/` (file da `01` a `08`, ognuno con destinatario, testo da copiare e il punto del cruscotto da aggiornare). Aggiungila in **Richieste** con la data: la scadenza a 30 giorni parte da sola.
4. Scegli **un** bug da attaccare in **Bug** (di solito B12 «nessuno risponde» o B09 «contratto rifiuti»): stato, prossima azione, scadenza, responsabile.
5. Fissa in **Traguardi** la data del primo controllo (12 mesi) e chi aggiorna il cruscotto ogni mese.
6. Scarica il **backup JSON** e il **CSV**; per i cittadini stampa **solo il bollettino** (una pagina A4), per chi deve leggere tutti i dati manda il PDF completo.

## 5. Ritmo di lavoro

| Quando | Cosa fare |
|---|---|
| Ogni richiesta scritta | Una riga in **Richieste** entro il giorno stesso; aggiorna la data risposta quando arriva. |
| Ogni contratto o risposta dell'EDA | Una riga in **Contratti**; anche «Non so» su penali è un'informazione. |
| Ogni mese | Aggiorna i 21 numeri disponibili, lo stato dei bug aperti, pubblica il PDF/CSV con la data e riscarica il calendario `.ics` se le scadenze sono cambiate. |
| Dopo 8 settimane dal test lettere | Inserisci i due gruppi in **Test lettere** e pubblica il verdetto, qualunque sia. |
| Alla data del gate (12/24/60 mesi) | Spunta in **Traguardi** solo le condizioni vere; se scatta un gate, fai la riga «Allora». |
| Ogni settimana | **Backup JSON** su una cartella condivisa del gruppo. |

## 6. Regole d'uso oneste

- **Non inventare numeri.** Se un dato non c'è, lascialo vuoto o scrivi «dato mancante». Una casella vuota è un fatto; un numero indovinato è un danno.
- **Fonte e data sempre.** Nel valore, nella nota o nella prova scrivi da dove viene (per esempio `PEC 12/03/2027 prot. 1234`).
- **Niente dati personali di terzi.** Nessun nome di cittadini, dipendenti o fornitori persone fisiche: usa ruolo, iniziali o numero di protocollo. Il file è locale, ma il PDF e il CSV escono.
- **Rispetta le soglie.** Non spostare l'obiettivo per far tornare il numero; non dichiarare chiuso un bug senza il test di chiusura pubblicato.
- **Pubblica anche i risultati nulli o negativi.**
- **I dati del cruscotto non sono dati ufficiali.** Se il Comune pubblica un numero diverso, mettilo accanto al tuo con data e fonte, senza cancellare il tuo.

## 7. Errori e avvertenze frequenti

| Messaggio | Significato | Cosa fare |
|---|---|---|
| `Richieste: N riga/e con date mancanti o non valide` | Manca la data ricevuta, oppure la risposta è precedente alla richiesta | Correggi la riga evidenziata; è esclusa dai conti finché non è valida. |
| `…senza data di risposta` | Una richiesta è segnata Chiusa ma senza data risposta | Inserisci la data o cambia lo stato in Aperta. |
| `Test lettere: valori non validi…` | N non interi o pagati maggiori di N | Correggi i numeri: i pagati sono un sottoinsieme di N. |
| `Diagnosi: …` con bordo rosso | Percentuale fuori 0–100 o giorni negativi | Correggi il valore; con il campo vuoto il verdetto torna «Dati mancanti». |
| `Il file JSON non è valido` | Il file scelto non è un backup di questo cruscotto o è rotto | I dati attuali non sono stati toccati; scegli un backup scaricato da qui. |

## 8. Limiti noti

- **Un browser solo.** Niente sincronizzazione; il passaggio tra dispositivi è manuale (backup JSON).
- **Confini del test lettere.** L'intervallo di confidenza è Wald (approssimato) e non tiene conto di assegnazione non casuale o fattori esterni (per esempio un avviso generale del Comune). Se i due gruppi non sono simili, il risultato è «non concluso», non «segnale».
- **Diagnosi a due soglie.** È volutamente semplice: riscossione e ritardi sono misurati annualmente, non in tempo reale. Il verdetto si aggiorna quando arrivano numeri ufficiali.
- **Baseline che invecchiano.** I 21 numeri sono quelli di `the-solution.md` §6 (dicembre 2026). Quando lo studio li aggiorna, aggiorna anche il file e i test (`verifica.mjs` controlla la coerenza con lo studio).
- **Nessuna crittografia.** I dati sono in chiaro nel profilo del browser del dispositivo: usa un dispositivo fidato e non inserire dati personali di terzi.
- **Non è un foglio di calcolo.** Non fa medie pesate né grafici: per analisi oltre i conteggi e la statistica del test lettere, esporta il CSV.
- **Calendario manuale.** Il file `.ics` è un promemoria, non una sveglia né una sincronizzazione: il cruscotto non si collega al tuo calendario e non sa se hai importato il file. Riscaricalo dopo ogni modifica e importalo di nuovo; se importi due versioni nello stesso calendario puoi ritrovare eventi doppi (gli identificativi sono deterministici per lo stesso stato: cambiano se sposti o elimini una riga precedente o cambi la data, e non tutti i calendari li deduplicano). Non contiene dati dei registri: per i dettagli apri il cruscotto. Il promemoria mensile cade il primo del mese per 12 mesi dalla data di download, non è una scadenza fissata dallo studio.
- **Bollettino in una pagina.** Con i 21 numeri pubblicati e valori brevi resta su una A4; valori molto lunghi possono spingerlo a una seconda pagina: controlla l'anteprima di stampa. Le «domande aperte» sono cinque riferimenti fissi dello studio (dicembre 2026): se lo studio li aggiorna, aggiorna anche il bollettino e i test. Il nome del gruppo è salvato in chiaro in questo browser come il resto dei dati; non usare nomi di persone.
- **Contatti delle richieste.** Solo i contatti del Comune e dell'EDA sono verificati dallo studio (26 dicembre 2026). Per ASL Caserta, ARPAC, Agrorinasce, ANBSC, scuola e USR la scheda riporta `[PEC / indirizzo — da verificare prima dell'invio]`: cercalo sul sito ufficiale dell'ente e sostituiscilo. Le schede non citano articoli di legge: per la via dell'accesso agli atti usa `../kit-differenziata/lettera-solo-scritto.md` e verifica gli articoli prima dell'invio.

## 9. Le otto richieste pronte (`richieste/`)

La cartella `richieste/` contiene `README.md` (indice) e otto schede in italiano, ognuna con il testo pronto da copiare in una PEC o in una email. Non sono documenti ufficiali: le firma un cittadino o un gruppo civico, non il Comune.

| Scheda | A chi | Cosa chiede | Numeri e bug |
|---|---|---|---|
| `01-tributi-e-pagamenti.md` | Comune — Tributi e Ragioneria | TARI e IMU accertate e riscosse per anno, chiarimento del 48%, tempi di pagamento, fatture aperte | S16, S17, S18; B07, B08 |
| `02-rifiuti-contratto-e-gara.md` | EDA e Comune — Ambiente | Scadenza, valore, penali, costo per abitante, carte della gara deserta | S01–S04; B09, B10 |
| `03-acqua-e-pozzi.md` | ASL Caserta e ARPAC | Risultati dopo maggio 2026, pozzi privati (conteggi), stato ex-FS Albanova | S06, S07; B01 |
| `04-screening.md` | ASL Caserta — screening | Adesione comunale a mammella e colon-retto, inviti ed esiti aggregati | S05; B02 |
| `05-beni-confiscati.md` | Agrorinasce, ANBSC, Comune | Elenco e stato dei 31 beni, lavoratori e residenza (conteggi), bilancio 2025 | S08, S09; B05 |
| `06-scuola.md` | Istituto Comprensivo e USR Campania | Usciti dalla terza media, iscritti e presenti in seconda, abbandono, INVALSI | S11, S12, S13; B03 |
| `07-personale.md` | Comune — Personale e Segreteria | Dotazione organica, posti coperti e vuoti, dipendenti in servizio, PIAO | S18; B07 |
| `08-strade-e-fibra.md` | Comune — Ufficio tecnico | Atti e dati su scavi per la fibra, obblighi di ripristino e garanzie, stato delle strade, piano di manutenzione 2025–2027, via Sant'Aniello (CUP J27H21005390001), acque meteoriche, canale di segnalazione | S10; B11, B12 |

**Come si usa.** Apri la scheda, copia il testo da «Testo pronto da copiare» alla firma, sostituisci `[nome]`, `[data]` e (dopo l'invio) `[protocollo]`, controlla il contatto e invia. Poi registra la richiesta in **2. Richieste** con data di invio, canale, oggetto e ufficio: la scadenza a 30 giorni parte da sola. Se la scheda ha più destinatari, invia a ciascuno e registra una riga per destinatario. La parte «Dove registrarlo nel cruscotto» dice in quale sezione del cruscotto inserire la risposta e quale bug si può chiudere (solo quando il test di chiusura è vero e pubblicato). Per i rifiuti la scheda 02 rimanda alle lettere complete del kit rifiuti (`../kit-differenziata/lettera-ato.md`, `../kit-differenziata/lettera-sindaco.md`).
