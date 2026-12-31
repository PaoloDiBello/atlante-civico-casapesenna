# Beni confiscati — come si usa

*26 dicembre 2026. Guida pratica a `beni-31.html`. Complementi: `verifica.md` (test e limiti), `../kit-comune-aperto/richieste/05-beni-confiscati.md` (richiesta pronta per Agrorinasce, ANBSC e Comune), `../kit-comune-aperto/cruscotto.html` (indicatori S08 e S09), `the-solution.md` §3 (progetto 4, «Dal bene al lavoro») e §6, `sistema-e-bug.md` B05, `where-the-gaps-are.md` n. 7–8, `casapesenna-study.md` §10.3.*

## 1. A che serve

Questo foglio è il **registro dei 31 beni confiscati di Casapesenna** (i 31 immobili del 2023 [S91]). Tiene in un posto solo:

1. i **31 beni**, riga per riga: i primi **11** sono quelli elencati da Agrorinasce [S87]; gli altri **20** risultano nei 31 del 2023 [S91] ma non nella lista Agrorinasce, e partono tutti «da verificare»;
2. quello che si sa di ogni bene: nome o riferimento pubblico, luogo pubblico, stato, gestore, numero di lavoratori (se pubblicato), fonte, data del controllo, note;
3. i **numeri di sintesi** e la **lista dei 31 beni** pronta da stampare in una pagina A4.

Non è un sito, non è una pagina del Comune o di Agrorinasce, **non è un elenco ufficiale** e non accusa nessuno. Contiene solo informazioni già pubbliche in elenchi ufficiali; non raccoglie dati personali, nomi di privati cittadini, numeri di telefono, email o indirizzi di case private oltre a quanto pubblica l'elenco ufficiale.

Numeri di riferimento (vengono dallo studio e non cambiano qui):

| Cosa | Valore | Fonte |
|---|---|---|
| Beni confiscati a Casapesenna (2023) | **31** (16 destinati al Comune, 15 in gestione) | CSV Asso.Vo.Ce su dati ANBSC, ottobre 2023 [S91] |
| Beni elencati da Agrorinasce (consultati il 26 dicembre 2026) | **11** | pagine Agrorinasce «Casapesenna» [S87] |
| Beni nei 31 ma non nella lista Agrorinasce | **20** (nome, indirizzo e stato: non pubblicati nello studio) | confronto [S87] e [S91] |
| Lavoratori sui beni (campione 2022) | **3** unità lavorative (ULA) in un campione di 5 beni, 3 valorizzati; 1,0 per bene valorizzato | SI.VALUTA, giugno 2022 [S88] |
| Lavoratori sui beni oggi | **non pubblicato** (sconosciuto) | studio §10.3; S09 |
| Traguardo S08 | **31 righe con stato e lavoratori** | `the-solution.md` §6; cruscotto S08 |
| Traguardo S09 | **pubblicare ogni 6 mesi** i lavoratori (e dove vivono) | `the-solution.md` §6; cruscotto S09 |

**Attenzione ai 3 lavoratori del 2022.** Sono unità lavorative rilevate in un campione di 5 beni, di cui 3 valorizzati; lo studio non dice quali beni siano. Non vanno assegnati a una riga e non vanno contati come dato di oggi: il numero dei lavoratori attuali non è pubblicato.

## 2. Aprirlo e salvare

1. Doppio clic su `beni-31.html` (Chrome, Edge o Firefox aggiornati; funziona anche da `file://`, senza internet).
2. Modifica i campi: il salvataggio in questo browser è automatico (qualche istante dopo l'ultima modifica); in alto lo stato dice `Salvato in questo browser`. Tutto sta in una sola chiave versionata, `casapesenna-beni-confiscati-v1`.
3. **Backup JSON** scarica tutto in `casapesenna-beni-confiscati-backup-AAAA-MM-GG.json`: fallo almeno una volta a settimana e prima di cambiare computer o pulire il browser. **Carica JSON** ripristina un backup; un file che non è un backup di questo foglio viene rifiutato senza toccare i dati.
4. **Scarica CSV** esporta il registro (tutte le 31 righe, con la colonna «Stato riga»: `valida` oppure `non valida (esclusa dai conteggi)`), la sintesi con i totali e i riferimenti S08/S09: è il file da mandare a chi vuole i dati o da aprire in un foglio di calcolo. Le righe non valide restano nel file ma sono segnalate e non entrano in conteggi e totali.
5. **Stampa / Print** produce una copia A4 pulita: sintesi, lista dei 31 beni e fonti; niente pulsanti, niente stato, niente avvisi; la tabella del registro (modificabile) non si stampa.
6. **Stampa lista dei 31 beni (A4)** stampa **solo la lista dei 31 beni**, su **una pagina A4**: è il foglio da portare a una riunione o appendere. Anche in questo caso niente pulsanti o stato; se ci sono righe non valide, l'avviso resta visibile anche sulla stampa e le righe compaiono come «da correggere (vedi avvisi)».
7. **Azzera i dati del registro** cancella solo i dati di questo foglio in questo browser, dopo conferma. Non tocca gli altri file del progetto.

Un solo proprietario per browser: `localStorage` è per dispositivo/profilo. Se più persone inseriscono dati, si scambiano il backup JSON (o il CSV); non c'è una sincronizzazione automatica.

## 3. Le sezioni

### 1. Sintesi
Sei riquadri: **righe controllate** (righe con una data di controllo compilata), **in uso**, **lavoratori** (somma dei soli numeri pubblicati), **lavoratori mancanti** (righe senza un numero pubblicato), **elencati Agrorinasce** (11), **non elencati** (20). Sotto ci sono i riferimenti S08 e S09 con base e traguardo.

- Se nessuna riga ha un numero di lavoratori pubblicato, il riquadro Lavoratori mostra `—` e «nessun dato pubblicato»: mai zero.
- Se ci sono dati solo su poche righe (meno di 30), la pagina avvisa «campione ridotto … non è il totale dei 31 beni».
- Le righe con un valore non valido, o con un dato inserito senza codice fonte, sono segnalate in rosso, **escluse** da conteggi e totali, e non compaiono nella lista stampata come dati.

### 2. Registro dei 31 beni
Due tabelle separate apposta:

- **Elencati da Agrorinasce — 11 righe [S87]** (righe 1–11). Precompilate con i dati della tabella dello studio (§10.3), così come sono: nome, luogo, stato nella fonte, gestore, fonte `[S87]`, data controllo `2026-12-26`. I lavoratori sono vuoti: nessun numero è pubblicato.
- **Non elencati da Agrorinasce — 20 righe [S91]** (righe 12–31). Partono tutte con «da verificare» in ogni campo e nessun dato: lo studio non pubblica nomi, indirizzi o stati di questi beni. **Non inventarli.** Per chiederli, usa la richiesta pronta `../kit-comune-aperto/richieste/05-beni-confiscati.md`.

Per ogni riga i campi sono:

| Campo | Cosa scrivere | Esempio di formato |
|---|---|---|
| Nome / riferimento pubblico | nome o riferimento pubblico del bene, come appare in un elenco o documento pubblico; se non lo sai scrivi `da verificare` | `Euro-Mediterranean centre and youth hostel` |
| Luogo pubblico | indirizzo o zona pubblica come appare nell'elenco ufficiale; non aggiungere indirizzi di case private | `Via Raffaello` |
| Stato | scelta tra `In uso`, `Inattivo`, `Da verificare` (vedi sotto) | `In uso` |
| Stato nella fonte | le parole originali della fonte (in inglese se la fonte è in inglese) | `Active`, `Listed`, `Works in progress` |
| Gestore (tipo) | scelta tra `Agrorinasce`, `altro`, `da verificare` | `altro` |
| Nome gestore | nome del gestore come nella fonte | `Giosef Italy` |
| Lavoratori | numero intero da 0 a 99.999, oppure vuoto = `non pubblicato` | `12` oppure vuoto |
| Fonte | codice fonte o nome del documento pubblico da cui viene il dato | `[S87]`, `[S91]` |
| Controllato il | data del controllo, formato `AAAA-MM-GG` | `2026-12-26` |
| Note | solo note pubbliche e brevi (es. «aperto 10 luglio 2026»); se aggiungi una nota serve una fonte | `aperto 10 luglio 2026 [S27]` |

**Stato: come si legge.** Lo studio e la lista Agrorinasce usano parole diverse; il registro le traduce così, e conserva sempre le parole originali in «Stato nella fonte»:

| Parole nella fonte [S87] | Stato nel registro | Perché |
|---|---|---|
| `Active` | `In uso` | la fonte dice attivo |
| `Works completed; opened 10 July 2026` | `In uso` | lavori completati e apertura il 10 luglio 2026 |
| `Listed` | `Da verificare` | la fonte non dà un tag di stato |
| `Works in progress` | `Inattivo` | lavori in corso: lo studio li conta tra i beni «empty or not active» |
| `Works in progress; opened 10 July 2026` | `Da verificare` | la fonte dice insieme «in corso» e «aperto il 10 luglio 2026»: serve conferma |
| `In design` | `Inattivo` | in progettazione: lo studio lo conta tra i beni «empty or not active» |

Così le righe 1, 3, 4, 6, 7, 8 sono `In uso`; le righe 5, 10, 11 sono `Inattivo`; le righe 2 e 9 sono `Da verificare`. Le righe 12–31 sono `Da verificare`. **`Inattivo` non vuol dire abbandonato**: vuol dire che la fonte parla di lavori in corso o di progettazione. Se Agrorinasce o il Comune confermano uno stato diverso, cambialo e scrivi fonte e data del controllo.

**Gestore (tipo).** `Agrorinasce` quando il gestore è Agrorinasce stessa (righe 4, 10, 11); `altro` per cooperative, associazioni, parrocchia, enti (righe 1, 2, 3, 5, 6, 7, 8, 9); `da verificare` per le righe 12–31.

**Regole di compilazione:**
- Scrivi un dato solo se lo trovi in un **documento o elenco pubblico**, e metti sempre il **codice fonte** (per esempio `[S87]`, `[S91]`, `[S27]` o il nome del documento) e la **data del controllo**. Un dato inserito senza fonte viene segnalato ed escluso.
- Lavoratori: solo **numeri interi da 0 a 99.999**. Un numero negativo, decimale, testo o oltre il massimo viene segnalato ed escluso. **Vuoto = non pubblicato**, mai zero. Zero si scrive solo se la fonte dice davvero zero.
- Date: formato `AAAA-MM-GG`, controllo stretto sul calendario (per esempio `2026-02-30` non è valida).
- Nomi dei soggetti confiscatari: compaiono solo dentro il riferimento pubblico del bene, come li riporta la lista ufficiale [S87] (righe 4, 7, 9). Non aggiungere nomi di persone, accuse, indirizzi privati, numeri di telefono o email.
- Se un dato non lo sai, lascia `da verificare` (o vuoto per i lavoratori). Non copiare numeri da altri paesi o da anni diversi come se fossero di oggi.

### 3. Lista dei 31 beni confiscati a Casapesenna
Anteprima della lista A4: 31 righe in due gruppi (11 elencati [S87], 20 non elencati da verificare [S91]), più una riga di sintesi; per ogni riga nome, luogo, stato, gestore, lavoratori (`non pubblicato` se vuoto), fonte, data controllo. Le righe non valide compaiono come `da correggere (vedi avvisi)` e sono escluse da conteggi e totali. Il bottone **Stampa lista dei 31 beni (A4)** stampa solo questa sezione, su una pagina.

### 4. Fonti e limiti
Elenco delle fonti [S87], [S88], [S91], [S27], il collegamento a `sistema-e-bug.md` B05, `the-solution.md` §3 progetto 4 e §6 (S08/S09), `where-the-gaps-are.md` n. 7–8, la richiesta pronta `05-beni-confiscati.md`, e i limiti dei dati.

## 4. La campagna in pratica

### Prima di tutto: chiedi i dati che mancano
Il registro dice la verità: solo 11 beni hanno dettagli pubblici nello studio; per gli altri 20 nome, indirizzo e stato non sono pubblicati; il numero dei lavoratori di oggi non è pubblicato. La mossa successiva è **chiedere per iscritto** i dati:

- usa la richiesta pronta `../kit-comune-aperto/richieste/05-beni-confiscati.md` verso Agrorinasce, ANBSC e Comune (la richiesta chiede l'elenco completo dei 31 beni, lo stato di ciascuno, i lavoratori e quanti vivono a Casapesenna, in forma aggregata);
- verifica i contatti sul sito ufficiale dell'ente prima di inviare: il kit non contiene indirizzi email o numeri di telefono;
- registra la richiesta nel cruscotto (`../kit-comune-aperto/cruscotto.html`) con la scadenza di 30 giorni;
- controlla anche le fonti pubbliche già citate (pagine Agrorinasce [S87]; CSV Asso.Vo.Ce/ANBSC [S91]; piattaforma ANBSC dei beni destinati, citata in `the-solution.md` §3 progetto 4 [D50]) e riporta solo ciò che trovi davvero, con data.

### Cosa dice lo studio (evidenza, non promesse)
- **31 beni confiscati** nel 2023 (16 destinati al Comune, 15 in gestione) [S91]; **11** nella lista Agrorinasce [S87]; **20** fuori dalla lista, di cui lo studio non conosce nome, stato o uso [S91].
- **Lavori e aperture 2026:** il centro mozzarella e il centro per animali hanno aperto il 10 luglio 2026 [S27, S87]; il centro di agricoltura sociale è in lavori [S87]; quattro beni su 11 sono ancora in lavori o in progettazione (5, 9, 10, 11) [S87].
- **Lavoratori:** l'unica valutazione trovata è SI.VALUTA (giugno 2022): a Casapesenna 5 beni nel campione, 3 valorizzati, 3 unità lavorative (1,0 per bene valorizzato); a Casal di Principe 118 lavoratori (10,7 per bene valorizzato) [S88]. I lavoratori locali e quanti vivono a Casapesenna **non sono pubblicati**. Il primo rapporto di sostenibilità (dati 2025) è stato presentato l'11 dicembre 2026 [S27, S88], ma non è ancora utilizzato in questo registro.
- **Perché conta:** il progetto 4 chiede che Agrorinasce e il Comune pubblichino un elenco unico dei 31 beni con nome, indirizzo, stato, uso, gestore e lavoratori, e che ogni accordo sui beni indichi lavoratori, ore e Comune di residenza, pubblicati ogni 6 mesi [the-solution.md §3 progetto 4]. B05 in `sistema-e-bug.md` dice che senza questo elenco i beni restano invisibili e vuoti.
- **Cosa può fare un gruppo civico:** tenere il registro aggiornato con quello che è pubblico, chiedere il resto per iscritto, presentare la lista dei 31 beni in una riunione pubblica, e sollecitare la pubblicazione dei lavoratori e della loro residenza. **Non è ancora stato provato a Casapesenna** che un registro civico basti a far pubblicare i dati.

## 5. Ritmo di lavoro

- **Ogni 6 mesi (traguardo S09):** controlla i 31 beni, aggiorna stato, gestore, lavoratori con fonte e data del controllo; se un ente non risponde o non pubblica, lascia `da verificare` / vuoto e scrivilo nelle note; fai il Backup JSON e Scarica CSV.
- **Quando arriva una risposta o un documento nuovo:** aggiorna solo le righe interessate, con codice fonte e data; controlla che non ci siano avvisi in rosso.
- **Per una riunione o un volantino:** usa **Stampa lista dei 31 beni (A4)** (una pagina) o **Stampa / Print** (sintesi + lista + fonti), oppure Scarica CSV. Prima di stampare, correggi i valori non validi: in stampa gli avvisi in rosso non compaiono, ma i valori invalidi restano esclusi dai conti e le righe invalide compaiono come `da correggere (vedi avvisi)`.
- **All'inizio di ogni giro:** verifica che i numeri di riepilogo non siano cambiati per errore (righe controllate, in uso, lavoratori pubblicati, mancanti).

## 6. Regole d'uso oneste

- **Vuoto non è zero.** Vuoto = non pubblicato / sconosciuto. Zero = zero pubblicato dalla fonte.
- **Niente numeri, nomi o indirizzi inventati:** se un dato manca, si scrive `da verificare` o si lascia vuoto, e si chiede per iscritto.
- **Solo informazioni pubbliche da elenchi ufficiali.** Non scrivere nomi di privati cittadini, minori, famiglie, indirizzi di case private oltre a quanto pubblica l'elenco ufficiale, numeri di telefono, email, accuse o ipotesi di reato.
- **I nomi dei soggetti confiscatari** compaiono solo dentro il riferimento pubblico del bene, come nella lista ufficiale [S87] (righe 4, 7, 9): non aggiungerne altri e non usarli per commenti.
- **I 3 lavoratori del 2022** sono un dato di campione (5 beni, 3 valorizzati) e non vanno assegnati a una riga né presentati come totale di oggi.
- **Stato e gestore** sono una traduzione dichiarata delle parole della fonte: conserva sempre le parole originali in «Stato nella fonte» e chiedi conferma all'ente prima di cambiare `Da verificare` in `In uso` o `Inattivo`.
- **Non è una pagina ufficiale** e non sostituisce l'elenco del Comune o di Agrorinasce; non dà consulenza legale.
- **Contatti:** fuori da questo foglio; si verificano sul sito ufficiale dell'ente prima di ogni invio.

## 7. Errori e avvertenze frequenti

- *Ho lasciato vuoti i lavoratori e il totale mostra `—`.* È corretto: significa «nessun dato pubblicato», non zero. Inserisci `0` solo se una fonte pubblica dice zero.
- *Ho inserito un lavoratore senza codice fonte: la riga è segnalata.* Ogni dato inserito (lavoratori, stato, gestore, nota, data controllo) richiede una fonte: aggiungi il codice fonte o svuota il campo. La riga resta esclusa da conteggi e totali finché manca la fonte.
- *Ho scritto `10` in una riga ma nel totale non compare.* Controlla l'avviso in rosso: se nella stessa riga c'è un altro valore non valido (per esempio una data sbagliata o un campo vuoto), tutta la riga è esclusa.
- *Ho scritto `1.5` o `100000` in Lavoratori.* I lavoratori sono interi da 0 a 99.999: il valore è segnalato ed escluso.
- *Ho cambiato lo stato scegliendo `In uso` per la riga 2 o 9.* È possibile, ma prima di farlo chiedi conferma ad Agrorinasce o al Comune e scrivilo nella nota con la fonte; la riga 9 nella fonte dice sia «in corso» sia «aperto il 10 luglio 2026».
- *Nella lista stampata una riga dice `da correggere (vedi avvisi)`.* Quella riga ha un valore non valido o senza fonte: correggila o svuotala, poi ristampa.
- *Ho caricato un JSON di un altro kit o un file qualsiasi.* Il foglio rifiuta il file e dice «File JSON non valido: il backup non è stato caricato. I dati attuali non sono stati toccati.»
- *Ho cancellato i dati del browser.* Senza Backup JSON i dati sono persi: `localStorage` vive solo in quel browser.
- *Ho aperto il file su un altro computer.* Si parte dai dati iniziali: il registro aggiornato viaggia con il Backup JSON.

## 8. Limiti noti

- **Solo 11 beni su 31** hanno dettagli pubblici nelle fonti dello studio ([S87], tabella §10.3). Gli altri **20** partono «da verificare»: non conosciamo nome, indirizzo, stato, gestore né lavoratori.
- **Lavoratori di oggi: non pubblicati.** L'unico dato è il campione SI.VALUTA 2022 (3 ULA in 5 beni, 3 valorizzati) [S88], non assegnabile a singole righe. I lavoratori e la loro residenza vanno chiesti per iscritto (S09).
- **Stato e gestore sono una traduzione dichiarata** delle parole della fonte: `Inattivo` raggruppa «lavori in corso» e «in progettazione»; le righe 2 e 9 restano `Da verificare`. Servono conferme dall'ente.
- **Nessuna prova d'uso con dati reali:** i test usano i dati pubblici dello studio e dati di esempio inseriti solo nei test. Il livello di prova è «artefatto»; manca la prova d'uso con un gruppo reale e con risposte degli enti.
- **Nessuna sincronizzazione tra computer:** si usa un solo browser per volta e si passa il backup JSON.
- **Nessun contatto né parere legale:** il kit non contiene email, telefoni o citazioni di articoli di legge; la richiesta pronta usa `[PEC / indirizzo — da verificare prima dell'invio]` dove il contatto non è verificato.
- **Rischi esterni:** gli enti possono non rispondere o pubblicare solo elenchi parziali; alcuni beni possono cambiare stato o gestore. In quel caso il registro resta onesto: `da verificare`, vuoto, «non pubblicato».
