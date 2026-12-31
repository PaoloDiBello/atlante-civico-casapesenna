# Differenziata 75 — come si usa

*Guida pratica alle due pagine del kit: `pagina-dati.html` (totali del Comune) e `zone.html` (due zone iniziali del porta a porta). File unici, offline, senza account e senza tracciamento. Non è una pagina ufficiale del Comune.*

## 1. Cosa fa e cosa non fa

**Cosa fa**

- Tiene i numeri mensili della raccolta differenziata a Casapesenna, anno per anno, in questo browser.
- `pagina-dati.html`: tabella mensile del Comune (percentuale, kg per abitante, ritiri saltati, segnalazioni, note), costo del servizio per abitante, riepilogo e barra verso gli obiettivi.
- `zone.html`: due zone iniziali del porta a porta, con nome facoltativo, data di inizio, utenze o famiglie, percentuale, ritiri saltati, segnalazioni e note per ogni mese; riepilogo delle zone attive, ultimo dato per zona rispetto al 65%, e vista per mese di segnalazioni e ritiri saltati.
- Esporta CSV (per foglio di calcolo), Backup JSON (per conservare o spostare i dati), stampa in A4 e si usa anche da telefono (390 px).

**Cosa non fa**

- Non manda nulla in rete, non usa cookie, non traccia chi apre la pagina, non sincronizza tra computer o telefoni.
- Non è un dato ufficiale del Comune: i numeri li inserisce chi usa la pagina. Se il Comune pubblica numeri diversi, mostra entrambi e chiedi di riconciliarli.
- Non calcola dati mancanti e non stima: un campo vuoto resta «dato mancante», mai zero.
- Non sostituisce la richiesta scritta al Comune, al gestore o all'EDA dei dati mensili.

## 2. Aprire, salvare e fare il backup

1. Apri il file con un doppio clic (Chrome, Edge o Firefox). Funziona anche senza internet.
2. I dati restano solo in questo browser. Se cancelli i dati del browser o cambi computer, si perdono.
3. Prima di cambiare computer o pulire il browser, premi **Backup JSON** e conserva il file scaricato.
4. Per riportare un backup: premi **Carica JSON** e scegli il file. Un file non valido viene rifiutato senza toccare i dati attuali.
5. **Azzera tutti i dati** chiede conferma e cancella solo i dati di quella pagina in questo browser. Non tocca l'altra pagina del kit.

## 3. `pagina-dati.html` — totali del Comune

- Scegli l'anno nel campo **Anno**.
- Compila i mesi: Differenziata %, kg per abitante, Ritiri saltati, Segnalazioni, Note. Lascia vuoto ciò che non hai.
- Il campo **Costo del servizio** è annuale (€ per abitante per anno): resta «non pubblicato» finché non arriva il dato del Comune.
- Il piè di tabella mostra la media semplice di percentuale e kg per abitante sui mesi compilati, e i totali annuali di ritiri saltati e segnalazioni.
- La barra e il testo sotto i numeri dicono quanto manca al 65% (mese 24) e al 75% (mese 48).

## 4. `zone.html` — due zone iniziali

- **Anno**: scegli l'anno in alto. Le due zone hanno impostazioni comuni a tutti gli anni (nome e data di inizio); i mesi sono separati per anno.
- **Nome zona** (facoltativo, massimo 60 caratteri): per esempio «Centro» o «Periferia». Mai nomi di famiglie o persone.
- **Data inizio zona**: una zona è attiva quando la data è valida. Senza data valida la zona resta non attiva e viene segnalata.
- Per ogni zona e ogni mese compila: **Utenze/famiglie** (numero intero da 0 a 99.999), **Differenziata %** (da 0 a 100, anche con decimali), **Ritiri saltati** (intero da 0 a 9.999), **Segnalazioni** (intero da 0 a 9.999), **Note** (massimo 240 caratteri, senza dati personali).
- Un valore non valido viene evidenziato, elencato nell'avviso ed escluso da medie e totali. Correggilo e l'avviso sparisce.
- Il piè di ogni zona mostra la media di utenze e percentuale e i totali annuali di ritiri saltati e segnalazioni.
- La **Sintesi** mostra quante zone sono attive (0–2), l'ultimo dato di ogni zona con la distanza dal 65% (mese 24), e i totali dell'anno di segnalazioni e ritiri saltati.
- La sezione **Segnalazioni e ritiri saltati** mostra mese per mese, per ogni zona, ritiri saltati e segnalazioni: 0 è un valore valido, «—» vuol dire dato mancante.
- I totali del Comune restano in `pagina-dati.html`: non inserirli qui.

## 5. Esportare, stampare, cancellare

- **Scarica CSV**: file per foglio di calcolo con l'anno scelto. Su `zone.html` contiene entrambe le zone, le impostazioni delle zone, le righe mensili e i totali. Usa BOM UTF-8, fine riga CRLF, virgolette per virgole e virgolette, e protegge da formule indesiderate.
- **Backup JSON**: salva tutto lo stato della pagina. Su `zone.html` conserva entrambe le zone, tutte le annate e l'anno in uso.
- **Stampa / Print**: copia A4 pulita con tabelle e fonti; pulsanti, stato e avvisi non vengono stampati.
- **Azzera tutti i dati**: chiede conferma; cancella solo i dati di quella pagina in questo browser.

## 6. Ritmo mensile consigliato

1. Chiedi al Comune, al gestore o all'EDA i dati del mese (percentuale, kg per abitante, ritiri saltati, segnalazioni); su `zone.html` aggiungi utenze o famiglie della zona.
2. Inserisci i dati nelle due pagine e annota la data in cui li hai chiesti se non arrivano.
3. Scarica il CSV e fai un Backup JSON.
4. Pubblica i numeri con fonte, anno e data; se un dato manca, scrivi «non disponibile» con la data della richiesta.
5. Confronta con i traguardi: **65% o più al mese 24**; **72–75% al mese 48**; **sotto il 63% al mese 24** il progetto va fermato o ridisegnato.

## 7. Errori comuni

| Cosa vedi | Cosa è successo | Cosa fare |
|---|---|---|
| «fuori intervallo» | numero oltre il limite (per esempio percentuale 120) | correggi il valore; intanto è escluso dai calcoli |
| «serve un numero intero» | decimali in un conteggio | scrivi un numero intero (utenze, ritiri, segnalazioni) |
| «dato mancante» | campo vuoto | è corretto così: vuoto non è zero |
| «Zona non attiva» | data di inizio vuota o non valida | inserisci una data valida |
| «File JSON non valido» | backup di un'altra pagina o danneggiato | i dati attuali non sono stati toccati; usa il backup di questa pagina |
| I numeri non ci sono su un altro computer | i dati sono solo in questo browser | carica il Backup JSON |

## 8. Regole di uso onesto e limiti

- Solo conteggi aggregati: nessun nome di famiglia o persona, nessun indirizzo, nessun numero di telefono, nessun dato di minori.
- Zero è un dato misurato; vuoto è un dato mancante. Non scrivere zero al posto di un dato che non hai.
- Non interpolare i mesi mancanti.
- I dati delle zone non sono un dato ufficiale del Comune e non sostituiscono il totale comunale.
- Un solo browser possiede i dati: se più volontari inseriscono numeri, usate un CSV o un Backup JSON e tenete un solo proprietario dei dati.
- I contatti e i dati pubblici citati sono stati letti il 26 dicembre 2026: verificali prima di inviare lettere.
