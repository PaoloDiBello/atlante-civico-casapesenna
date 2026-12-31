# Scuola — come si usa

*29 dicembre 2026. Guida pratica a `pagina-scuola.html`. Complementi: `verifica.md` (test e limiti), `../kit-comune-aperto/richieste/06-scuola.md` (richiesta pronta per scuola e USR, solo dati aggregati), `../the-solution.md` §3 (progetto 5, «Scuola al centro») e §9 (traguardi), `../sistema-e-bug.md` B03, `../scuola-e-notizie.md`.*

## 1. A che serve

Questo foglio è lo strumento del **follow-up dei ragazzi usciti dalla terza media**, il punto 2 del progetto 5 «Scuola al centro»: una persona adulta chiama ogni famiglia a **ottobre** e a **gennaio** del primo anno di superiori. Tiene in un posto solo quattro cose:

1. i **conteggi aggregati per anno scolastico**: usciti dalla terza media, famiglie contattate a ottobre, famiglie contattate a gennaio, iscritti alle superiori, ancora presenti in seconda, abbandoni;
2. il **KPI «ogni famiglia chiamata due volte»** e il **tasso di abbandono** calcolato dal foglio;
3. gli **script delle due telefonate** (ottobre e gennaio);
4. i **traguardi e i gate** dello studio, con la baseline «non pubblicato» degli indicatori S12 e S13.

Non è una pagina della scuola, del Comune o dell'USR; non pubblica dati; non contiene elenchi di persone e **non accetta nomi, cognomi, iniziali, codici, date di nascita, indirizzi o numeri di telefono di minori o di altre persone**. Solo conteggi aggregati per anno scolastico e note aggregate o di classe.

Numeri di riferimento (vengono dallo studio e non cambiano qui):

| Cosa | Valore | Fonte |
|---|---|---|
| Residenti di 3–18 anni | **1.513 (2011) → 1.086 (2026)** | [S2], `the-solution.md` §3 |
| Alunni nei due plessi principali | **circa 606** | [S111], `the-solution.md` §3 e §6 |
| Indicatore **S12** — «Alunni iscritti alle superiori e ancora presenti in 2ª» | baseline **non pubblicato**; obiettivo **Pubblicare ogni anno** | `kit-comune-aperto/cruscotto.html`; `the-solution.md` §6 |
| Indicatore **S13** — «Abbandono scolastico comunale» | baseline **non pubblicato**; obiettivo **Pubblicare ogni anno** | `kit-comune-aperto/cruscotto.html`; `the-solution.md` §6 |
| Abbandono scolastico nel Comune | **non pubblicato** («we do not know how many pupils in Casapesenna leave school early today, because nobody publishes it») | `the-solution.md` §3, progetto 5 |
| Gate mese 24 — dicembre 2028 | **nessuna soglia numerica scolastica nello studio**; la riga del mese 24 dice «Stop or redesign that project» per i progetti che non raggiungono i risultati elencati | `the-solution.md` §9 |
| Gate mese 60 — dicembre 2031 | «no published early-leaving figure» tra le condizioni di fallimento → «Say it publicly: the plan failed on these points» | `the-solution.md` §9 |
| Gate 12 mesi | nessun numero scolastico richiesto; la riga nomina la scuola tra i possibili interlocutori alternativi | `the-solution.md` §9 |

Attenzione a non confondere i **codici degli indicatori** del cruscotto (**S12**, **S13**) con i **codici delle fonti** (`[S11]`, `[S12]`, `[S13]`): sono cose diverse. Nel dubbio scrivi «indicatore S12/S13». La Regione Campania ha un abbandono sopra la media italiana [S11, `the-solution.md` §3]; il dato del singolo Comune non è pubblicato. I 218 alunni della secondaria di I grado ammessi alla classe successiva nel 2024/25 [H8] misurano il **passaggio di classe**, non la scelta della scuola superiore né la permanenza in seconda: non usarli come baseline di questo foglio.

## 2. Aprirlo e salvare

1. Doppio clic su `pagina-scuola.html` (Chrome, Edge o Firefox aggiornati; funziona anche da `file://`, senza internet).
2. Inserisci i conteggi: il salvataggio in questo browser è automatico (qualche istante dopo l'ultima modifica); in alto lo stato dice `Salvato in questo browser`. Tutto sta in una sola chiave versionata, `casapesenna-scuola-v1`.
3. **Backup JSON** scarica tutto in `casapesenna-scuola-backup-AAAA-MM-GG.json`: fallo almeno una volta a settimana e prima di cambiare computer o pulire il browser. **Carica JSON** ripristina un backup; un file che non è un backup di questo foglio viene rifiutato senza toccare i dati attuali. Eventuali campi estranei (per esempio un nome) vengono scartati al caricamento.
4. **Scarica CSV** esporta i sette anni scolastici con conteggi, tasso, KPI, note, l'elenco dei valori non validi esclusi e i riferimenti dello studio. È il file da mandare a chi vuole i dati o da aprire in un foglio di calcolo.
5. **Stampa / Print** produce una copia A4 pulita (niente pulsanti, stato, avvisi né navigazione); la tabella larga scorre sullo schermo e si adatta alla pagina in stampa.
6. **Azzera tutti i dati** cancella solo i dati di questo foglio in questo browser, dopo conferma. Non tocca gli altri file del progetto.

Un solo proprietario per browser: `localStorage` è per dispositivo/profilo. Se più persone inseriscono conteggi, si scambiano il backup JSON (o il CSV); non c'è una sincronizzazione automatica.

## 3. Le sezioni

### 1. Sintesi
Quattro riquadri: **usciti dalla 3ª media** (ultimo anno con un valore valido), **KPI ogni famiglia chiamata due volte** (anno attivo = l'anno più recente con almeno un conteggio), **tasso di abbandono** (ultimo anno con usciti > 0 e abbandoni validi), **indicatori S12 · S13 — baseline «non pubblicato»**. Vuoto significa «dato mancante», mai zero. Il tasso è calcolato da questo foglio (abbandoni ÷ usciti × 100): non è una statistica ufficiale.

### 2. Conteggi per anno scolastico
Sette righe, dall'**anno di uscita dalla terza media** 2025/26 al 2031/32 (2025/26 = usciti a giugno 2026; prime chiamate a ottobre 2026 e gennaio 2027; l'ultima riga copre l'anno scolastico 2031/32). Sei colonne numeriche:

| Colonna | Cosa conta |
|---|---|
| Usciti 3ª media | ragazzi usciti dalla terza media a giugno di quell'anno scolastico |
| Contattati ottobre | famiglie raggiunte (con risposta) alla prima chiamata di ottobre; non i tentativi |
| Contattati gennaio | famiglie raggiunte (con risposta) alla seconda chiamata di gennaio |
| Iscritti superiori | ragazzi iscritti a una scuola superiore (risposta della famiglia a ottobre) |
| Ancora presenti 2ª | ragazzi ancora presenti in seconda superiore: si compila l'anno successivo, con il dato aggregato della scuola o la conferma della famiglia |
| Abbandoni | ragazzi che hanno lasciato la scuola superiore (risposta «no / ha lasciato» a gennaio, oppure dato aggregato della scuola) |

Regole di validazione (tutte controllate dal foglio):
- Solo **numeri interi da 0 a 99.999**. Un valore non valido (negativo, decimale, testo, oltre il massimo) viene segnalato con `aria-invalid`, elencato negli avvisi ed escluso da KPI, tasso e sintesi. Lascia vuoto ciò che non hai: vuoto = dato mancante, non zero. Lo zero inserito è un valore valido.
- I contattati a ottobre e a gennaio, gli iscritti alle superiori e gli abbandoni **non possono superare gli usciti** dalla terza media.
- **Ancora presenti in 2ª non può superare gli iscritti alle superiori** (e comunque non può superare gli usciti).
- **Abbandoni + ancora presenti in 2ª insieme non possono superare gli usciti** (una persona non può essere insieme presente e abbandonata).
- Tasso di abbandono = abbandoni ÷ usciti × 100 (due decimali); con 0 usciti il tasso non è calcolabile (`—`). Si calcola solo se usciti e abbandoni sono validi.
- **Chiamate 2×**: `sì` solo se tutte le famiglie degli usciti sono state raggiunte sia a ottobre sia a gennaio; `no` se almeno una famiglia non è stata raggiunta; `in corso` se manca un conteggio; `nessuna famiglia` se gli usciti sono 0; `—` se mancano gli usciti. Un contatto non valido è escluso e nominato nel dettaglio, mai contato.

I valori invalidi sono esclusi solo per il campo che non va: un conteggio di ottobre sbagliato non cancella gli altri conteggi validi della stessa riga.

### 3. Note aggregate per anno
Un solo campo di testo breve per anno (max 240 caratteri), **solo note aggregate o di classe**: per esempio «2 famiglie trasferite; 1 non risponde». **Non scrivere nomi, cognomi, iniziali, codici, date di nascita, indirizzi o numeri di telefono di minori o di altre persone.** Se ti serve un elenco per telefonare, tienilo fuori da questo foglio, solo per il tempo necessario.

### 4. Script per le due telefonate
Due schede pronte (ottobre e gennaio), riportate sotto. Sono frasi da adattare con il tuo ruolo; non promettono servizi, non chiedono voti, pagelle, salute o reddito.

### 5. Traguardi e gate
Due schede di sola nota: **nessuna soglia numerica scolastica** è fissata dallo studio per il mese 24 (dicembre 2028); al mese 60 (dicembre 2031) «no published early-leaving figure» è tra le condizioni di fallimento → «Say it publicly: the plan failed on these points». Il foglio **non calcola un esito del gate** e non usa i conteggi locali per dichiarare superato o fallito un gate. Le baseline degli indicatori S12 e S13 restano «non pubblicato», obiettivo «Pubblicare ogni anno».

### 6. Fonti e limiti
Le frasi dello studio, i codici, la richiesta pronta `../kit-comune-aperto/richieste/06-scuola.md` e il limite di privacy.

## 4. La pratica: due telefonate per famiglia

### Prima di chiamare
- Chi chiama è un **insegnante o un volontario del gruppo civico**: presentati con il tuo ruolo, non a nome della scuola, del Comune o dell'ASL se non lo sei.
- L'elenco con i numeri di telefono serve solo per chiamare: **tienilo fuori da questo foglio** e cancellalo quando non serve più. Nel foglio registri solo i conteggi aggregati.
- Decidi con il gruppo giorni e orari delle chiamate; non chiamare in orari che il gruppo non ha deciso.
- Se una famiglia chiede di non essere più chiamata, rispetta la richiesta e non richiamarla: non è un «non risponde», segnalalo a parte al gruppo senza scrivere nomi nel foglio.

### Script di ottobre — prima chiamata: è iscritto/a alle superiori?
Quando: ottobre del primo anno di superiori, per la classe uscita a giugno dalla terza media.

> «Buongiorno, sono [nome] e chiamo come [insegnante / volontario del gruppo civico] di Casapesenna. Chiamo le famiglie dei ragazzi usciti dalla terza media a giugno. Non devo raccogliere voti, pagelle, dati di salute o altri dati personali: volevo solo sapere, se vuole dirmelo, se suo/a figlio/a è iscritto/a a una scuola superiore quest'anno. [Sì / No / Non lo so ancora.] Grazie. La richiamerò a gennaio solo per sapere se sta ancora frequentando. Se preferisce non essere richiamata, me lo dica.»

Cosa registri (solo conteggi): una famiglia raggiunta a ottobre; se risponde «sì», un iscritto alle superiori in più.

### Script di gennaio — seconda chiamata: sta ancora frequentando?
Quando: gennaio del primo anno di superiori.

> «Buongiorno, sono [nome] e chiamo come [insegnante / volontario del gruppo civico] di Casapesenna. La avevo chiamata a ottobre per la scuola superiore. La richiamo solo per sapere, se vuole dirmelo, se suo/a figlio/a sta ancora frequentando quest'anno. [Sì / No / Ha cambiato scuola / Non lo so.] Grazie. Se ha bisogno di parlare con la scuola, può rivolgersi direttamente alla scuola.»

Cosa registri (solo conteggi): una famiglia raggiunta a gennaio; se risponde «no» o «ha lasciato», un abbandono in più. L'anno successivo, quando la classe è in seconda superiore, «ancora presenti in 2ª» si registra dal dato aggregato della scuola o dalla conferma della famiglia, senza una terza telefonata.

Se una persona chiede un aiuto che non puoi dare, non promettere nulla: dille a chi può rivolgersi (per esempio la scuola) e segnala la richiesta al gruppo senza scrivere nomi nel foglio.

## 5. Ritmo di lavoro

- **A ottobre:** chiama le famiglie della classe uscita a giugno dalla terza media; inserisci nella riga **`2025/26`** (la classe uscita a giugno 2026: la riga è l'anno di uscita dalla terza media) «usciti 3ª media», «contattati ottobre», «iscritti superiori»; controlla gli avvisi; Backup JSON.
- **A gennaio:** seconda chiamata alle stesse famiglie; inserisci «contattati gennaio» e, se raccolto, «abbandoni»; guarda il KPI «ogni famiglia chiamata due volte» e il tasso di abbandono; Backup JSON.
- **L'anno dopo:** quando la classe è in seconda superiore, inserisci «ancora presenti in 2ª» dal dato aggregato della scuola o dalla conferma della famiglia; controlla che non superi gli iscritti né gli usciti; Backup JSON.
- **Per una riunione o un volantino:** Stampa / Print (A4) o CSV. Prima di stamparlo, correggi i valori invalidi: gli avvisi in rosso non compaiono in stampa, ma i valori invalidi restano esclusi dai conti.
- **Ogni anno:** chiedi per iscritto alla scuola i numeri aggregati (usciti dalla terza media, iscritti alle superiori, permanenza in seconda, abbandono; INVALSI) con `../kit-comune-aperto/richieste/06-scuola.md`, e registra la richiesta nel cruscotto con la scadenza di 30 giorni.

## 6. Regole d'uso oneste

- **Vuoto non è zero.** Vuoto = dato mancante. Zero = zero misurato e dichiarato.
- **Solo conteggi aggregati.** Nessun nome, cognome, iniziale, codice, data di nascita, indirizzo o telefono di minori o di altre persone; nessun registro individuale travestito da nota. Le note sono solo aggregate o di classe.
- **Nessun numero inventato.** Se un dato manca, si scrive vuoto / «non pubblicato» o si chiede per iscritto. La baseline S12/S13 è «non pubblicato».
- **Il tasso del foglio non è una statistica ufficiale.** È abbandoni ÷ usciti sui conteggi locali; dillo quando lo pubblichi.
- **Numeri piccoli restano piccoli.** Una classe ha di solito meno di 30 usciti: un solo ragazzo può cambiare il tasso di decine di punti. Pubblica sempre i conteggi insieme al tasso e non leggere la differenza di un anno come una tendenza.
- **I gate non si dichiarano da questo foglio.** Lo studio non dà una soglia numerica scolastica: le schede riportano le note dello studio. Un dato locale non sostituisce una cifra pubblicata.
- **Contatti della scuola:** fuori da questo foglio; si verificano sul sito ufficiale della scuola prima di ogni invio. Il foglio non contiene numeri di telefono, email o indirizzi.
- **Nessuna promessa, nessun consiglio oltre il ruolo.** Se una famiglia chiede aiuto che non puoi dare, indica la scuola e segnala al gruppo senza scrivere nomi.

## 7. Errori e avvertenze frequenti

- *Ho lasciato un campo vuoto e il tasso mostra `—`.* È corretto: significa dato mancante o non calcolabile (per esempio 0 usciti). Inserisci `0` solo se hai contato zero.
- *Ho scritto `11` nei contattati di ottobre con `10` usciti: la casella diventa rossa e compare un avviso.* Il valore è escluso da KPI, tasso e sintesi; gli altri conteggi validi restano. Correggilo (o svuota il campo).
- *Ho scritto `1,5` o `-1` in un conteggio.* I conteggi sono interi da 0 a 99.999: il valore è segnalato ed escluso.
- *Ho inserito «ancora presenti in 2ª» più alto degli «iscritti alle superiori».* Non è possibile: il foglio segnala la casella e la esclude.
- *Ho inserito abbandoni e ancora presenti in 2ª che insieme superano gli usciti.* Il foglio segnala gli abbandoni e li esclude finché il totale non torna.
- *Ho caricato un JSON di un altro kit o un file qualsiasi.* Il foglio rifiuta il file e dice «File JSON non valido: il backup non è stato caricato. I dati attuali non sono stati toccati.»
- *Ho stampato con un valore invalido.* In stampa l'avviso rosso non compare e il valore resta escluso dai conti: correggi prima di stampare o pubblicare.
- *Ho cancellato i dati del browser.* Senza Backup JSON i dati sono persi: `localStorage` vive solo in quel browser.

## 8. Limiti noti

- **Baseline ufficiale assente:** la cifra comunale sull'abbandono e quella su iscritti alle superiori e presenti in 2ª non sono pubblicate (indicatori S12/S13: «non pubblicato»). I conteggi del foglio sono locali del gruppo o della scuola e non sono statistiche ufficiali.
- **Le cifre della scuola non sono un dato di percorso:** i 218 alunni ammessi alla classe successiva nel 2024/25 [H8] e le frasi del RAV [H9] riguardano il passaggio di classe e il giudizio della scuola, non la destinazione dei ragazzi dopo la terza media (che nello studio è NOT FOUND; `scuola-e-notizie.md`).
- **«Ancora presenti in 2ª» richiede un dato esterno:** o il dato aggregato della scuola, o la conferma della famiglia l'anno successivo; il foglio non lo calcola da solo.
- **Gate senza soglia scolastica:** lo studio non fissa una soglia numerica per la scuola al mese 24 né al mese 60; il foglio riporta le note dello studio e non calcola un esito.
- **Nessuna sincronizzazione tra computer:** si usa un solo browser per volta e si passa il backup JSON.
- **Non ancora usato con dati reali:** i test usano dati di esempio. Il livello di prova è «artefatto»; manca la prova d'uso con una classe reale.
- **Rischi esterni:** famiglie che non rispondono o cambiano numero; elenchi tenuti fuori dal foglio e da cancellare; il follow-up dipende da una persona adulta che chiama (insegnante o volontario) e dal fatto che la scuola condivida i conteggi aggregati.
