# Codebook — Sondaggio residenti (BOZZA)

**BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso. Non distribuire ancora.**

*29 December 2026. English body, with Italian question and option text. Companion of `questionario.md` and `foglio-raccolta.html`.*

## 1. What this file is

The codebook fixes how every answer of the draft resident survey is written, counted and read. There are **15 closed questions** (D1–D15), all single choice; the paper questionnaire is `questionario.md`. The tally sheet `foglio-raccolta.html` stores only **aggregate counts per option** plus the number of questionnaires collected (`respondents`). No individual record, no name, no code, no cross-tabulation.

**Status: BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso.** The study (`strategia-continua.md` §6) says a survey must be designed with a psychologist or a sociologist, not by us alone; this kit is the working draft for that review, not a fielded survey.

## 2. Variables in the tally sheet

The browser state uses one versioned key, `casapesenna-sondaggio-v1`, with this shape. **Esempio di forma — valori inventati solo per mostrare il formato, non sono dati:** the numbers below are placeholders, not survey data.

```json
{
  "version": 1,
  "respondents": "0",
  "counts": {
    "q01": ["", "", "", "", ""],
    "q02": ["", "", "", ""]
  },
  "updatedAt": ""
}
```

A filled state stores decimal digit strings without leading zeros (for example `"120"`, `"0"`) or `""` for a blank cell; `normalizeState` canonicalises them on import and the page writes `updatedAt` as an ISO timestamp on each save. Blank `""` means «dato mancante», `"0"` is a measured zero. A backup file made by the page has exactly this shape; `isValidBackup` requires version 1, `respondents` (string or number) and an array for every question `q01`–`q15`, so an empty or partial `counts` object is rejected without touching current data (unknown extra keys are allowed and dropped by `normalizeState`).

| Field | Meaning | Allowed values |
|---|---|---|
| `respondents` | Questionnaires collected and entered (the percentage base) | integer 0–99999, or empty = not entered (missing, never zero) |
| `counts.qNN` | Array of counts for the options of question DNN, in printed order | one entry per option: integer 0–99999, or empty = not counted yet (missing, never zero) |
| `updatedAt` | Last local save timestamp | ISO string, set by the page |

The question codes are `q01`–`q15`; option position is the 1-based printed order (see §3). "Non so" is a real answer option with its own code, not a missing value. A blank answer is **not** counted in any option; it appears only in the derived `Non risposte = respondents − sum(counts)` line.

## 3. Coding table

All questions are single choice. Option codes run from 1 in the order printed in `questionario.md`; the last option is always «Non so» unless stated.

| Codice | Area (tally group) | Testo della domanda | Tipo | Codici delle risposte |
|---|---|---|---|---|
| q01 | Fiducia nel Comune | In generale, quanto ti fidi del Comune di Casapesenna? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q02 | Fiducia nel Comune | Secondo te, il Comune risponde alle richieste dei cittadini in tempi ragionevoli? | scelta singola | 1 Sì, quasi sempre · 2 Solo a volte · 3 Raramente o mai · 4 Non so |
| q03 | Fiducia nel Comune | Quanto pensi che le decisioni del Comune siano prese nell'interesse di tutti i cittadini? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q04 | Fiducia nel Comune | Se hai un problema con il Comune (una pratica, una segnalazione), sai a chi rivolgerti? | scelta singola | 1 Sì, so a chi rivolgermi · 2 Più o meno · 3 No · 4 Non so |
| q05 | Voce e paura di parlare | Quanto ti senti libero di dire la tua opinione su ciò che non va a Casapesenna? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q06 | Voce e paura di parlare | Se vedi un problema (rifiuti, strada, acqua), quanto è probabile che lo segnali al Comune o a un'associazione? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q07 | Voce e paura di parlare | Secondo te, perché molti cittadini non parlano dei problemi del paese? (una sola risposta) | scelta singola | 1 Paura di ritorsioni · 2 Sfiducia che qualcosa cambi · 3 Non sanno a chi rivolgersi · 4 Paura del giudizio degli altri · 5 Non so |
| q08 | Priorità | Se il Comune potesse fare una sola cosa quest'anno, quale dovrebbe fare per prima? | scelta singola | 1 Rifiuti e pulizia · 2 Scuola e ragazzi · 3 Acqua e controlli pubblici · 4 Lavoro e giovani · 5 Strade e manutenzione · 6 Non so |
| q09 | Priorità | Quanto è importante per te che il Comune pubblichi ogni mese i dati su rifiuti, soldi, scuole e acqua? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q10 | Rifiuti | Quanto sei soddisfatto della raccolta dei rifiuti a Casapesenna? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q11 | Rifiuti | Qual è il problema più grave della raccolta dei rifiuti qui? (una sola risposta) | scelta singola | 1 Porta a porta non fatto bene · 2 Rifiuti abbandonati per strada · 3 Pochi controlli su chi sbaglia · 4 Costo troppo alto · 5 Non so |
| q12 | Acqua | Quanto ti preoccupa la qualità dell'acqua del rubinetto? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q13 | Acqua | Quanto ti fidi delle informazioni pubbliche sulla qualità dell'acqua? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q14 | Scuola | Quanto sei soddisfatto della scuola dell'obbligo a Casapesenna? | scelta singola | 1 Molto · 2 Abbastanza · 3 Poco · 4 Per niente · 5 Non so |
| q15 | Scuola | Secondo te, i ragazzi che finiscono la terza media a Casapesenna riescono a continuare e finire le superiori? | scelta singola | 1 Quasi tutti · 2 Più della metà · 3 Meno della metà · 4 Pochi · 5 Non so |

## 4. Rules for counting and reading

1. **Unit.** The tally unit is one closed paper questionnaire. `respondents` is the number of valid returned questionnaires entered so far.
2. **Counts only.** Enter aggregate counts per option; never an individual answer sheet, name, code, address, date of birth, phone number or free text. There is no free-text field in the tally sheet.
3. **Blank is not zero.** An empty count cell means "not counted yet" (`dato mancante`), never zero. A typed `0` is a measured zero.
4. **Validation.** Counts and `respondents` are integers from 0 to 99999. For each question, the sum of its counts cannot exceed `respondents`; a question that exceeds it is flagged (`aria-invalid`), listed in the warnings and **excluded from percentages**. Its raw counts stay visible. An invalid field is excluded without zeroing the others.
5. **Percentages.** For a valid question: percentage of an option = `count ÷ respondents × 100`, one decimal, comma in the Italian UI and dot in CSV. The base is always `respondents`, not the sum of answers, so `Non risposte = respondents − sum(counts)` stays visible as its own line. With `respondents` missing or 0, no percentage is shown (`—`).
6. **Small sample.** Fewer than 30 questionnaires = small sample: show the caution and draw no conclusions. The study plans **300–400** answers (`the-solution.md` §7, piece 7; `strategia-continua.md` §6); below that range the tally is a working draft, not a result.
7. **No cross-tabulation in this sheet.** Counts are per question only. Crossing two answers (for example area × trust) is not supported here: with small cells it could identify people, and the draft has to be reviewed first.
8. **Missing answers.** A respondent who leaves a question blank is excluded from that question's counts and remains in `respondents`; the derived `Non risposte` line shows how many.
9. **No weighting, no inference.** No post-stratification, no weighting, no claim that the sample represents the town unless the sampling note in `come-usarlo.md` is followed and the reviewer agrees.
10. **Draft status.** This instrument must be reviewed by a psychologist or sociologist before any real distribution. The phrase «da rivedere con uno psicologo o sociologo prima dell'uso» stays in the questionnaire, the tally sheet and the docs.
11. **Change control.** If a question or option changes, update `questionario.md`, this codebook and `foglio-raccolta.html` together; `verifica.mjs` compares the three and fails on drift.

## 5. Link to the study

- `the-solution.md` §6, indicator S19 (cruscotto): **«Fiducia nel Comune»** — baseline «nessuna indagine», target «Indagine ogni 2 anni»; English row: «Trust in the town hall | no town survey | Town team survey | Every 2 years».
- `the-solution.md` §7, piece 7 — «The simple resident survey»: «15 anonymous questions, 5 minutes, on paper and online: trust in the town hall, fear of speaking, priorities, waste, water, school»; data: «Nothing but 300–400 answers»; distributor: «School, parish and associations to distribute it; the town team and a university to read the answers».
- `strategia-continua.md` §6 — psychology rules: no diagnosis from a distance; use measured constructs; treat «fatalism» and distrust as reactions to conditions, not as character; keep clinical and research roles separate; a finding of danger goes to the right service, not to publication; the survey «must be designed with a psychologist or a sociologist, not by us».
- This draft questionnaire is not an official town or school survey and does not by itself satisfy S19.
