# Screening — come si usa

*26 dicembre 2026. Guida pratica a `pagina-screening.html`. Complementi: `verifica.md` (test e limiti), `../kit-comune-aperto/richieste/04-screening.md` (richiesta pronta per ASL Caserta), `the-solution.md` §3 (progetto 2, «Il controllo che salva») e §9 (traguardi), `sistema-e-bug.md` B02, `esperti-e-metodo.md` §2.6 (azione n. 3), `debug-primi-principi.md` test 3.*

## 1. A che serve

Questo foglio è lo strumento dell'**azione n. 3: protezione della salute — screening mammella e colon-retto**. Tiene in un posto solo tre cose:

1. la **copertura ufficiale dell'ASL Caserta** per mammella e colon-retto, anno per anno;
2. i **conteggi aggregati dell'attività del gruppo** (promemoria telefonici, appuntamenti prenotati, passaggi offerti, persone accompagnate, esiti delle telefonate);
3. i **traguardi e i gate** dello studio.

Non è un sito, non è una pagina dell'ASL o del Comune, non dà consigli medici, non prenota esami, non raccoglie referti, diagnosi, nomi, telefoni o dati sanitari. Per qualsiasi dubbio di salute rivolgersi al proprio medico di famiglia o all'ASL.

Numeri di riferimento (vengono dallo studio e non cambiano qui):

| Cosa | Valore | Fonte |
|---|---|---|
| Copertura ASL Caserta 2024 · mammella | **30,21%** | [S49] |
| Copertura ASL Caserta 2024 · colon-retto | **27,93%** | [S49] |
| Obiettivo | **45–50% in 12–24 mesi** (nel Comune o nel distretto) | `the-solution.md` §3, progetto 2 |
| Gate mese 24 (dato 2028) | sotto il **35%** → ferma o ridisegna il progetto | `the-solution.md` §9 |
| Gate mese 60 (dato 2031) | sotto il **50%** → il piano è fallito su questo punto: dillo pubblicamente | `the-solution.md` §9 |
| Gate 12 mesi | nessun numero di screening chiesto all'ASL → cambia strada | `the-solution.md` §9 |

La copertura del 2024 è dell'**ASL Caserta** (area vasta), non del solo Comune di Casapesenna: il dato comunale o distrettuale non è pubblicato nello studio. La pagina dice «ASL Caserta», non «Casapesenna», e così va scritto quando si pubblica.

## 2. Aprirlo e salvare

1. Doppio clic su `pagina-screening.html` (Chrome, Edge o Firefox aggiornati; funziona anche da `file://`, senza internet).
2. Inserisci i dati: il salvataggio in questo browser è automatico (qualche istante dopo l'ultima modifica); in alto lo stato dice `Salvato in questo browser`. Tutto sta in una sola chiave versionata, `casapesenna-screening-v1`.
3. **Backup JSON** scarica tutto in `casapesenna-screening-backup-AAAA-MM-GG.json`: fallo almeno una volta a settimana e prima di cambiare computer o pulire il browser. **Carica JSON** ripristina un backup; un file che non è un backup di questo foglio viene rifiutato senza toccare i dati.
4. **Scarica CSV** esporta copertura, attività di tutti gli anni con i totali, e gate: è il file da mandare a chi vuole i dati o da aprire in un foglio di calcolo.
5. **Stampa / Print** produce una copia A4 pulita (circa 2 pagine con il solo dato 2024): niente pulsanti, niente stato, niente avvisi; la tabella mensile larga scorre sullo schermo e si adatta alla pagina in stampa.
6. **Azzera tutti i dati** cancella solo i dati di questo foglio in questo browser, dopo conferma. Non tocca gli altri file del progetto.

Un solo proprietario per browser: `localStorage` è per dispositivo/profilo. Se più persone inseriscono dati, si scambiano il backup JSON (o il CSV); non c'è una sincronizzazione automatica.

## 3. Le quattro sezioni

### 1. Sintesi
Quattro riquadri: ultimo dato ufficiale **mammella**, ultimo dato ufficiale **colon-retto**, **obiettivo** 45–50% in 12–24 mesi, **stato dei gate**. Per ogni tipo l'ultimo dato è il valore valido dell'anno più recente; quello del 2024 è il baseline [S49]. Se un valore è sotto il 45% la pagina dice quanti punti mancano; tra 45% e 50% dice «in obiettivo»; sopra il 50% dice «sopra il 50%». Un valore invalido viene segnalato ed escluso; un campo vuoto significa «dato mancante» o «non pubblicato», mai zero.

### 2. Copertura ASL per anno
Tabella con gli anni **2024–2031**: Mammella %, Colon-retto %, Data pubblicazione, Fonte / nota. La riga 2024 è precompilata con **30,21%**, **27,93%**, data **31 gennaio 2026**, fonte ISPRA, «Aspetti di salute pubblica», IX aggiornamento [S49].

- Inserisci solo **dati ufficiali dell'ASL Caserta** (o di un report ufficiale che li riporta).
- Lascia vuoto ciò che non è pubblicato: vuoto = «non pubblicato», non zero. Zero si scrive solo se il dato ufficiale è davvero zero.
- Valori ammessi per le percentuali: da 0 a 100, anche con decimali (per esempio `30,21` o `30.21`). Un valore fuori intervallo o non numerico viene segnalato ed escluso da sintesi e gate.
- La data di pubblicazione è la data del report o del documento ufficiale (formato `AAAA-MM-GG`, controllo stretto sul calendario).
- La nota di fonte è l'unico campo di testo libero: scrivi documento, data e, se ASL pubblica un dato distrettuale o comunale, scrivilo lì. Non scrivere nomi di persone.
- Se ASL non pubblica il 2025 o il 2026, quelli restano vuoti: è un'informazione, non un buco da riempire con stime.

### 3. Attività del gruppo
Scegli l'**anno** in alto (il foglio ricorda l'ultimo usato; i dati mensili di anni diversi restano separati). Dodici righe, da Gennaio a Dicembre, e otto conteggi:

| Colonna | Cosa conta |
|---|---|
| Promemoria telefonici | telefonate fatte dal gruppo per ricordare l'invito o l'appuntamento |
| Appuntamenti prenotati | appuntamenti fissati o confermati dopo il contatto |
| Passaggi/accompagnamenti offerti | passaggi o accompagnamenti messi a disposizione (servizio offerto, anche se poi non usato) |
| Persone accompagnate | persone diverse accompagnate davvero: sono persone, non prestazioni |
| Esito: prenotata | dopo la telefonata, appuntamento prenotato o confermato |
| Esito: fatta | persona che dichiara di aver fatto lo screening (conteggio amministrativo del gruppo) |
| Esito: rinviata | persona che chiede di essere richiamata o rimanda |
| Esito: non risponde | nessuna risposta dopo i tentativi concordati |

Regole:
- Solo **numeri interi da 0 a 99.999**. Un valore non valido (negativo, decimale, testo, oltre il massimo) viene segnalato ed escluso dai totali.
- Lascia vuoto ciò che non hai: vuoto = **dato mancante**, non zero. I totali in fondo mostrano `—` quando non c'è nessun valore valido; lo zero inserito è un valore valido.
- Gli esiti sono **conteggi amministrativi del gruppo** (per esempio dopo un promemoria), non referti, non cartelle cliniche e non consigli medici. Se il numero di screening fatti lo dà solo l'ASL, scrivilo solo quando ASL te lo comunica e non inventare il dato.
- Non contare due volte la stessa persona in «persone accompagnate» se non serve; indica solo quello che il gruppo può contare davvero.
- Non scrivere nomi, numeri di telefono, diagnosi, referti o date di nascita: questo foglio non li chiede e non li salva (nessuna casella di testo libero, nessuna nota per persona).

### 4. Traguardi e gate
Due schede:

- **Gate mese 24 — 2028:** sotto il **35%** (in almeno un tipo) → **ferma o ridisegna il progetto**. Con entrambi i tipi uguali o sopra il 35% il gate è superato.
- **Gate mese 60 — 2031:** sotto il **50%** (in almeno un tipo) → **il progetto è fallito su questo punto: dillo pubblicamente**. Con entrambi i tipi uguali o sopra il 50% il gate è superato.
- **Obiettivo:** 45–50% in 12–24 mesi (`the-solution.md` §3, progetto 2). È un obiettivo, non una soglia di gate.

Come si leggono i gate: il riferimento del piano è **dicembre 2026**; il gate del mese 24 si misura sul dato ufficiale dell'anno **2028** e quello del mese 60 sul dato ufficiale dell'anno **2031**. Stati possibili:

| Stato | Significato |
|---|---|
| Non ancora valutabile | l'anno del gate non è arrivato e il dato non c'è; aspetta il dato ufficiale |
| Dato ufficiale non pubblicato | l'anno del gate è passato e il dato ufficiale non c'è: chiedilo ad ASL Caserta |
| Non valutabile (dato incompleto) | manca o non è valido uno dei due tipi: il gate non si dichiara superato finché manca un tipo |
| Gate scattato | almeno un tipo è sotto la soglia: si applica l'azione scritta nella scheda |
| Gate superato | entrambi i tipi sono uguali o sopra la soglia |

Un gate scattato **non si cancella** con un dato di un altro anno; il gate si valuta solo sull'anno indicato. I valori invalidi sono esclusi, quindi non fanno scattare né superare un gate.

## 4. La campagna in pratica (senza consigli medici)

### Prima di tutto: chiedi i numeri all'ASL
Un dato di copertura basso può voler dire che l'ASL **non ha invitato** le persone, non solo che le persone non ci sono andate. Prima di concludere «la gente rifiuta», chiedi ad ASL Caserta i numeri degli inviti e dei non aderenti per il Comune o il distretto. Usa la richiesta pronta `../kit-comune-aperto/richieste/04-screening.md` e registrala nel cruscotto con la scadenza di 30 giorni. Questo kit **non contiene numeri o indirizzi dell'ASL**: cercali sul sito ufficiale dell'ASL Caserta prima di chiamare o scrivere; non usare numeri inventati o trovati in chat.

### Cosa dice lo studio (evidenza, non promesse)
Con un accordo scritto con ASL Caserta (Prevenzione) per una campagna di 12 mesi nel Comune:
- l'ASL manda un **appuntamento prenotato** (non solo un invito aperto), con telefonata o SMS a chi non si presenta; i medici di famiglia aggiungono un breve colloquio ai pazienti over 50;
- i risultati misurati altrove: appuntamento prenotato RR 1,26 (mammella) e 1,79 (colon-retto); promemoria telefonico RR 1,45 rispetto alla lettera; patient navigation RR 1,58; SMS +10,4 punti a 30 giorni [D61–D66];
- oggi servono il paese **due medici di famiglia**, circa 2.500 assistiti ciascuno, dopo i pensionamenti 2024–2025 [D15]: l'appuntamento ASL e il richiamo telefonico contano di più, non di meno;
- l'ASL paga gli esami (budget di sanità pubblica). Il Comune paga circa **3.000–10.000 € l'anno** per lettere, SMS, stampa e passaggi (stima). **Non pagare gli esami di tasca tua.**
- il quadro è il piano ASL «Villa Literno Salute» (maggio 2026) e il piano regionale di circa 20.000 controlli di screening al mese nelle quattro ASL dei comuni della Terra dei Fuochi [D16, D45]. Non è stato trovato un bando prevenzione dedicato 2027: incerto.
- tempi: **6 mesi** per il primo giro completo di campagna; **12–24 mesi** per l'adesione al **45–50%** nel Comune o nel distretto.
- rischi principali: personale ASL insufficiente; paura o sfiducia verso il sistema sanitario. Risposta: i medici di famiglia parlano per primi, la campagna si ripete ogni anno, si chiede all'ASL un'unità mobile o un giorno fisso nella casa della salute e si pubblica il tempo di attesa. **Non è ancora stato provato a Casapesenna.** Un'adesione bassa può anche voler dire che l'ASL non ha invitato: chiedi prima i numeri degli inviti.

### Telefonate: tre tracce brevi

Regole per chi chiama: presentati come **gruppo civico** (non come ASL o Comune), non chiedere dati di salute, non dare consigli medici, non chiedere né trascrivere referti; se la persona chiede qualcosa sulla visita o sull'esito, rispondi: «Per questo parli con il suo medico di famiglia o con l'ASL, io non posso darle indicazioni sanitarie». Alla fine registra **solo** il conteggio aggregato del mese (una telefonata in più, un esito in più), non il nome.

**A. Promemoria di un appuntamento già fissato dall'ASL (con offerta di passaggio).**
«Buongiorno, sono [nome] del gruppo civico di Casapesenna. Non la chiamo per conto dell'ASL e non le chiedo dati di salute. L'ASL le ha fissato un appuntamento per lo screening [mammella / colon-retto] il [data] alle [ora] presso [luogo]. Volevo solo ricordarglielo. Se non ha l'auto, possiamo offrirle un passaggio per andare e tornare quel giorno: è un servizio del gruppo, offerto da volontari. Per qualsiasi dubbio sulla visita parli con il suo medico di famiglia o con l'ASL. Va bene se la richiamo solo per sapere se è riuscita ad andare?»

**B. Persona che dice di non aver ricevuto l'invito, o che non sa cosa fare.**
«Capisco. Io non posso prenotare l'esame: l'invito e l'appuntamento li gestisce l'ASL. Le posso indicare il numero ufficiale dell'ASL per lo screening [leggerlo dal sito ufficiale ASL, non da questo foglio] e può parlarne anche con il suo medico di famiglia. Posso segnare in forma anonima che non ha ricevuto l'invito, così il gruppo può chiedere all'ASL quanti inviti sono partiti. Non mi serve il suo nome.»

**C. Nessuna risposta / segreteria telefonica.**
«Buongiorno, sono [nome] del gruppo civico di Casapesenna. Le lascio solo un promemoria gentile: se ha ricevuto l'invito per lo screening [mammella / colon-retto] e vuole un passaggio per andare e tornare, può richiamarci al numero del gruppo. Non è una chiamata dell'ASL e non serve lasciare dati di salute.»

Non chiamare in giorni od orari che il gruppo non ha deciso; se una persona chiede di non essere più chiamata, rispetta la richiesta e non richiamarla (non è un conteggio «non risponde», è una persona che ha detto no: segnalalo a parte al gruppo, senza scrivere il nome nel foglio).

### Misurare senza raccogliere dati sanitari
Il progetto 2 dice: un conteggio semplice ogni mese (lettere e SMS inviati, esami fatti, quota di chi è venuto); i numeri degli esami li dà l'ASL, il Comune non vede dati sanitari personali. In questo foglio tieni i conteggi del gruppo e la copertura ufficiale ASL; non inserire nomi, telefoni, diagnosi o referti. Se il gruppo tiene un elenco per chiamare, tienilo **fuori** da questo foglio, solo per il tempo necessario e accessibile a chi chiama.

## 5. Ritmo di lavoro

- **Ogni mese:** compila la riga del mese in «Attività del gruppo» con i conteggi effettivi; controlla che non ci siano avvisi di valori invalidi; salva e fai il Backup JSON. Se serve, Scarica CSV.
- **Quando ASL pubblica la copertura annuale:** inserisci l'anno in «Copertura ASL per anno» con data di pubblicazione e fonte; la sintesi e i gate si aggiornano da soli. Se ASL comunica solo il dato dell'area vasta, scrivilo così com'è.
- **Ogni 12 mesi / alle scadenze del piano:** controlla il gate dei 12 mesi (la richiesta dei numeri all'ASL è stata fatta per iscritto?), poi il gate del mese 24 (dato 2028) e del mese 60 (dato 2031). Un gate scattato si dichiara, non si nasconde.
- **Per una riunione o un volantino:** Stampa / Print (A4, circa 2 pagine) o CSV. Prima di stamparlo, correggi i valori invalidi: gli avvisi in rosso non compaiono in stampa, ma i valori invalidi restano esclusi dai conti.

## 6. Regole d'uso oneste

- **Vuoto non è zero.** Vuoto = non pubblicato / dato mancante. Zero = zero misurato e dichiarato.
- **Solo dati ufficiali ASL** nella copertura, con fonte e data di pubblicazione; non inserire stime o numeri di esami come se fossero percentuali di copertura.
- **La copertura è dell'ASL Caserta**, non del solo Comune, finché ASL non pubblica un dato distrettuale o comunale (e in quel caso scrivilo nella nota).
- **Niente numeri inventati:** se un dato manca, si scrive «non pubblicato» o si chiede per iscritto.
- **Niente consigli medici, niente dati sanitari personali, niente nomi o telefoni.** Questo foglio accetta solo conteggi aggregati.
- **Contatti ASL:** fuori da questo foglio; si verificano sul sito ufficiale dell'ASL Caserta prima di ogni chiamata o invio.
- **Non pagare gli esami:** li paga l'ASL; il Comune può pagare lettere, SMS, stampa e passaggi (stima 3.000–10.000 € l'anno).
- **I gate si valutano sull'anno indicato** (2028 per il mese 24, 2031 per il mese 60) con il dato ufficiale; un gate scattato non si cancella con un dato di un altro anno.

## 7. Errori e avvertenze frequenti

- *Ho lasciato un campo vuoto e il totale mostra `—`.* È corretto: significa dato mancante, non zero. Inserisci `0` solo se hai contato zero.
- *Ho scritto `120` in una percentuale o `-1` in un conteggio: la casella diventa rossa e compare un avviso.* Il valore è escluso da sintesi, totali e gate. Correggilo (o svuota il campo).
- *Ho scritto `1,5` in un conteggio.* I conteggi del gruppo sono interi: il valore è segnalato ed escluso.
- *Ho caricato un JSON di un altro kit o un file qualsiasi.* Il foglio rifiuta il file e dice «File JSON non valido: il backup non è stato caricato. I dati attuali non sono stati toccati.»
- *Dopo il 2028 o il 2031 il gate dice «Dato ufficiale non pubblicato».* L'anno del gate è passato senza dato ufficiale: il gate non è superato. Chiedi il dato ad ASL Caserta e inseriscilo quando arriva.
- *Ho cambiato anno nella sezione Attività: la copertura e i gate sono rimasti.* È corretto: la copertura è per anno solare (2024–2031), l'attività mensile è separata per anno.
- *Ho stampato con un valore invalido.* In stampa l'avviso rosso non compare e il valore resta escluso dai conti: correggi prima di stampare o pubblicare.
- *Ho cancellato i dati del browser.* Senza Backup JSON i dati sono persi: `localStorage` vive solo in quel browser.

## 8. Limiti noti

- La copertura disponibile nello studio è quella dell'**ASL Caserta** (area vasta), solo per il **2024** [S49]; il dato del Comune o del distretto non è pubblicato. I dati 2025–2031 dipendono da quando ASL li pubblica.
- Il foglio **non contiene contatti ASL** e non è una pagina ufficiale dell'ASL o del Comune; non prenota esami, non raccoglie referti o dati sanitari, non dà consigli medici.
- I gate usano l'anno solare ufficiale (2028 e 2031) a partire dal riferimento del piano (dicembre 2026). Se il dato arriva in ritardo, il gate resta «dato ufficiale non pubblicato» finché non arriva.
- Nessuna sincronizzazione tra computer: si usa un solo browser per volta e si passa il backup JSON.
- **Non ancora usato con dati reali:** i test usano dati di esempio e il solo baseline 2024. Il livello di prova è «artefatto»; manca la prova d'uso con un gruppo reale.
- L'adesione al 45–50% in 12–24 mesi e gli effetti di promemoria e appuntamenti non sono ancora misurati a Casapesenna; un'adesione bassa può dipendere anche da inviti ASL non partiti.
- Restano rischi esterni: personale ASL insufficiente, paura o sfiducia; e la necessità di un accordo scritto con ASL Caserta (Prevenzione) e con i medici di famiglia.
