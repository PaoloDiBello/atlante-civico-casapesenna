# Sondaggio (BOZZA) — what "correct" means and how to debug it

**BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso. Non distribuire ancora.**

*29 December 2026. Companion to `foglio-raccolta.html`, `questionario.md`, `codebook.md` and `come-usarlo.md`. Source of truth for the survey: `the-solution.md` §7 piece 7 and §6 indicator S19, `strategia-continua.md` §6, `kit-comune-aperto/cruscotto.html` (S19).*

## 1. The goal

**The town goal.** A Casapesenna where a skilled young person can stay, work legally and be proud. Measure it; do not declare it.

**Why a survey.** The cruscotto indicator **S19 «Fiducia nel Comune»** has baseline «nessuna indagine» and target «Indagine ogni 2 anni» (`cruscotto.html`; `the-solution.md` §6 English row: «Trust in the town hall | no town survey | Town team survey | Every 2 years»). The study's project 7 is «The simple resident survey»: **15 anonymous questions, 5 minutes, on paper and online: trust in the town hall, fear of speaking, priorities, waste, water, school**; data: **Nothing but 300–400 answers**; distribution: **School, parish and associations to distribute it; the town team and a university to read the answers** (`the-solution.md` §7). The strategy file adds: «A survey of 300–400 anonymous answers is the first tool (`the-solution.md` piece 7). It must be designed with a psychologist or a sociologist, not by us.» and «No diagnosis of people or groups from a distance. Use measured constructs (surveys, interviews with consent).» (`strategia-continua.md` §6).

**The kit goal.** Make the draft usable and countable **without collecting a single personal datum**: 15 closed questions on paper, and an offline tally sheet that stores only aggregate counts per option, with honest percentages, missing data visible and the draft status impossible to miss.

**What this kit is NOT:** not a fielded survey; not an official town or school survey; not a representative sample; not a substitute for S19; not reviewed by a psychologist or sociologist yet. The exact sentence «da rivedere con uno psicologo o sociologo prima dell'uso» is repeated in the questionnaire, the tally page, the codebook and the guides.

## 2. What was built, and which choices are part of "correct"

This kit is new in R12 (C08), so there are no old public numbers to correct. Defects found while building it and during the fresh-eyes audit before closing the round are listed in `agente/REGISTRO.md` (R12 entry): option error labels unified, invalid respondents now report question status `invalid`, backup validation tightened to the full saved shape (version 1 + `respondents` + all 15 question arrays), the hidden file input moved inside its label so keyboard focus is visible, codebook example turned into blank placeholders, and `codebook.md` language header corrected.

Design choices:

- **Draft notice everywhere.** The page header, `<title>`, `#draft-banner`, footer, printable questionnaire, CSV export, `questionario.md`, `codebook.md`, `come-usarlo.md` and this file carry **BOZZA** and «da rivedere con uno psicologo o sociologo prima dell'uso». No test or page presents it as final.
- **15 closed single-choice questions, 6 areas** (Fiducia nel Comune D1–D4, Voce e paura di parlare D5–D7, Priorità D8–D9, Rifiuti D10–D11, Acqua D12–D13, Scuola D14–D15), 74 options in total, «Non so» always coded as an answer option. No question asks a name, address, age, health status, political opinion, vote or candidate; there is no free-text field anywhere (no `<textarea>`, no text input, no note field — not even an aggregate note).
- **One versioned key** `casapesenna-sondaggio-v1` (version 1): `{ version, respondents, counts: { q01: [...], …, q15: [...] }, updatedAt }`. `respondents` = questionnaires collected (percentage base), blank = missing. Counts per option = integer strings or blank. Clear is confirm-guarded, removes only this key, and the only `removeItem` call is the helper using its own key.
- **Empty is not zero.** Blank cell = `dato mancante`; a typed `0` is a valid measured zero. A blank question shows «non compilata» and `—`, never 0%.
- **Validation:** integers 0–99999 only (blanks allowed; decimals, negatives, junk and > 99999 are flagged). For each question the sum of its counts cannot exceed `respondents`; if it does, the question is flagged (`aria-invalid` on every filled option), listed in `#warn` with its number and counts, and **excluded from percentages** while raw counts stay visible. With `respondents` missing, 0 or invalid, no percentage is shown (`—`). Fixing a field clears `aria-invalid` and recovers the question.
- **Percentages:** `count ÷ respondents × 100`, one decimal, with comma in the Italian UI and a dot in CSV. The base is always `respondents`, not the sum of answers; `Non risposte = respondents − sum(counts)` is shown for every valid question and exported as its own CSV row.
- **Sample honesty:** fewer than 30 questionnaires = «campione piccolo (<30): numeri indicativi, non trarre conclusioni». 30–299 = «in corso … sotto le 300–400 risposte previste». 300–400 = «nella fascia 300–400 risposte previste dallo studio». Above 400 = «oltre la fascia 300–400 risposte previste dallo studio». The page never says «obiettivo raggiunto» and states it does not declare any objective reached and does not replace S19.
- **No cross-tabulation:** totals per question only. No field combines two answers; the guide explains why (small cells could identify people and the draft must be reviewed first).
- **One page, two print outputs.** `foglio-raccolta.html` is the single offline file. `Stampa risultati` prints the tally page; `Stampa questionario (bozza)` adds `body.print-q` and shows the embedded printable questionnaire (`#foglio-questionario`), 15 questions with checkboxes plus consent and instructions, 1–2 A4 pages. On screen the questionnaire section is hidden.
- **Mirror invariants:** `verifica.mjs` parses `questionario.md` and compares all 15 questions, options, areas, consent paragraph and instructions verbatim with the page's `Kit.QUESTIONS` and printable questionnaire; it compares the codebook rows with `Kit.QUESTIONS`; it asserts S19 and the piece-7 / §6 quotes against `the-solution.md`, `strategia-continua.md` and `cruscotto.html`.
- **CSV:** UTF-8 BOM added on download only, CRLF only, quoting, formula guard (`^[=+\-@\t\r]` → `'` prefix, tested on strings even though the sheet stores only numbers), title, date, draft banner, respondents + sample state, one row per option (74) + one non-response row per question (15), invalid values section, S19 reference, study range 300–400. No `undefined`/`null` ever leaks.
- **Backup:** JSON download of the normalised state; import validates with `isValidBackup` (version 1 plain object, `respondents` string or number, `counts` plain object holding an array for every question `q01`–`q15`) and then `normalizeState` (fixed keys only, canonical integer/blank strings, unknown/person-shaped keys dropped). An invalid file, including a version-1 object with empty `counts` that would wipe data, → visible error, current data untouched.

## 3. How to debug properly (run these before trusting a change)

No npm install; Node 22+ and a local Chrome/Edge are enough.

```powershell
# 1. Static, mirror invariants and pure logic (19 checks)
node kit-sondaggio/verifica.mjs

# 2. Real browser end-to-end in headless Chrome/Edge (10 checks)
node kit-sondaggio/verifica-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `19 checks passed, 0 failed.` and `Browser: 10 checks passed, 0 failed.`

**`verifica.mjs`** extracts the single inline `<script>` and loads its `Kit` export through `new Function('module','exports', script)`. It checks:

- single offline file: no external `src`/`href`, no `@import`, no `<link>`, no `<iframe>`, no `fetch`/`XMLHttpRequest`/`sendBeacon`/`WebSocket`, no `document.cookie`, no `<textarea>`, no text input, no `localStorage.clear`;
- Italian shell, viewport, title, print stylesheet (`@page{size:A4; margin:11mm}`), toolbar controls, four sections and nav anchors (`sintesi`, `domande`, `regole`, `fonti`), `role="alert"`, `aria-live="polite"`, `<noscript>`, BOZZA and the exact draft sentence;
- every static button is `type="button"`; exactly two static inputs (labelled file input, labelled + `aria-label` respondents number); one numeric-input builder (option counts); no person-shaped field ids/names; no email, `mailto:`, `tel:`, phone patterns or legal citations; privacy texts present (`nessun nome, codice, iniziale, indirizzo, numero di telefono o data di nascita`, `Nessun testo libero`, `Nessuna scheda individuale`, `Nessun incrocio`);
- **questionario.md mirror:** 15 questions, 15 Kit questions, 6 areas in order, question text, area, options and option codes 1…n identical; consent paragraph and instructions identical in `questionario.md`, page and printable questionnaire; no identifying/political/health word in any question or option; each of the six study areas covered; draft notice in the questionnaire;
- **codebook.md mirror:** a table row per question with matching code, area, exact question text, type `scelta singola` and every option code + label; storage key and fields documented; draft notice in `codebook.md`, `come-usarlo.md`, `verifica.md`;
- **printable questionnaire:** embedded in the single file, driven by `Kit.QUESTIONS`, `#foglio-questionario` hidden on screen, shown under `body.print-q`, headers/consent/instructions/footer with draft notice;
- **study mirror:** storage key, version, 300–400 range, 30 small-sample threshold, 99999 max, S19 id/name/frequency/baseline/target equal to `cruscotto.html` and the `the-solution.md` row; the piece-7 row verbatim; the two `strategia-continua.md` sentences verbatim; the main study strings present in the page; «non dichiara raggiunto nessun obiettivo»;
- storage: single key, version 1, no other kit key referenced, clear confirm-guarded, one `removeItem` call on the helper's own key, import validated by `isValidBackup`;
- parsing and validation: `num` dot/comma decimals and blank; `canonicalNumber`; `countError` allows `''`, `0`, `99999`, rejects `-1`, `1.5`, `1,5`, `abc`, `100000`; default state = 15 gaps with 74 blank counts and `respondents` blank;
- `questionReport`: valid counts give one-decimal percentages on the respondents base (120 base: 12/30/40/18/20 → 10,0 / 25,0 / 33,3 / 15,0 / 16,7), partial answers keep non-responses visible (10 + 20 of 120 → 8,3 / 16,7 / — / —, non-responses 90 = 75,0%), all-zero question is valid (0,0% each, 100% non-responses); empty question is `non compilata` with `sum: null`; field errors flagged with option label (out of range, non-integer, non-numeric); sum > respondents flagged on the question and every filled option with percentages withheld; sum equal to respondents valid; fixing recovers;
- respondents edge cases: missing/zero respondents keeps counts and withholds percentages (status `no-base` / `zero-base`); invalid respondents (`-1`, `12.5`, `1,5`, `abc`, `100000`) flagged in summary and errors, sample label `numero di questionari non valido`, questions `invalid` with no percentages; zero respondents with a count > 0 is invalid;
- `summary`: totals `total 15`, `compiled`, `valid`, `invalid`, `empty`, all errors collected, rows ordered q01–q15;
- sample states at 0, 1, 29, 30, 299, 300, 400, 401 with exact labels;
- `normalizeState` / `isValidBackup`: canonical numbers, comma decimal canonicalised, junk blank (never zero), unknown question codes and person-shaped/free-text keys dropped, top-level unknown keys dropped (including misspelt `respondent`), round-trip stable, junk becomes default; `isValidBackup` accepts version-1 objects with `respondents` (string/number) and all 15 question arrays (extra keys allowed, later dropped) and rejects wrong version, missing respondents, missing/non-array question counts, empty `counts`, and the classic wrong-kit shapes;
- CSV: formula guard (`=cmd "x", y` → `"'=cmd ""x"", y"`, `+39`, `-1`, `@x`, tab), quoting, `null`/`undefined` → empty; title/date/draft banner; respondents and sample state; header and q01/q02/q03 rows with percentages, quoted option with comma, non-response rows; invalid section with message; S19 row; 300–400 row; 89 data rows (74 options + 15 non-responses); CRLF only; empty state keeps counts and percentages blank and writes «Nessun valore non valido».

**`verifica-browser.mjs`** launches headless Chrome with a temporary profile, drives it over CDP, and proves in a real page:

1. initial render: title, draft banner, summary cards (`—`, `nessun questionario raccolto`, `0 / 15`, `300–400`, `BOZZA`), 15 question cards, 74 number option counts + 1 respondents + 1 file input (no text/search/email/tel inputs, no textarea/select), every button `type="button"`, every option input labelled with `: conteggio` and blank, no `aria-invalid`, all study mirror strings visible in the page;
2. 390 px mobile viewport: no page-level horizontal overflow, cards and wrappers inside the viewport;
3. valid counts: counts entered before respondents show `—` and «manca il numero di questionari raccolti»; respondents 120 + q01 12/30/40/18/20 → percentages 10,0% / 25,0% / 33,3% / 15,0% / 16,7%, meta «Totale conteggi: 120 · Non risposte: 0 (0,0%) · valida», card `1 / 15`; partial q02 10/20 → 8,3% / 16,7% / — / —, non-responses 90 (75,0%); measured zeros in q05 → 0,0% each, 100,0% non-responses; stored state keys and values;
4. invalid values: `100000`, `1.5`, `-1` flagged with `aria-invalid`, listed in the warning with D-number and option, q03 meta bad and earlier valid q01 still computed; fixing clears `aria-invalid` and warning; respondents 10 with sums 120 → cross-rule flag on every filled option, warning «D1: i conteggi (120) superano i questionari raccolti (10)», percentages `—`, raw counts kept; back to 120 recovers; respondents `-1`, `12.5`, `100000` flagged with warning «Questionari raccolti: …», sample «numero di questionari non valido», no percentages, counts kept; restoring 120 recovers;
5. sample states at 29 / 30 / 299 / 300 / 400 / 401 / 0 with exact Italian labels; zero respondents with counts → no percentages, meta «0 questionari raccolti: percentuali non calcolabili»; back to 120 recovers;
6. a page reload keeps respondents, counts and computed percentages; blank stays blank;
7. CSV actually downloaded: BOM, title, date, draft banner, respondents + sample state, header, q01 and q02 rows with dot percentages, quoted «Sì, quasi sempre», non-response rows, `non compilata` rows, invalid section with D7 message, S19 row, 300–400 range, 89 `qNN` data rows, CRLF only, no undefined/null, status;
8. Keyboard focus on the hidden file input outlines its label `Carica JSON` (computed outline style `solid`); JSON backup downloaded (version 1, respondents, counts); clear with `confirm() = false` leaves data, with `true` removes only `casapesenna-sondaggio-v1` and leaves another key untouched, fields reset; real file-input import restores respondent, counts and percentages; invalid JSON (`{version:1, respondents:'999', notes:[]}`) and a blank-counts file (`{version:1, respondents:'', counts:{}}`) rejected with warning «non sono stati toccati» and current data intact; a backup carrying `nome`, `note`, `q99` inside `counts` and a `persona` object is imported with every extra dropped and only fixed keys stored;
9. print media for results hides toolbar, status, warning and nav, keeps the question cards, hides the printable questionnaire, and `Page.printToPDF` gives a valid A4 portrait PDF (1–8 pages); adding `body.print-q` hides `.wrap`, shows `#foglio-questionario` with 15 questions and the draft banner, and `Page.printToPDF` gives **1–2 A4 pages** (A4 MediaBox ≈ 595.3 × 841.9 pt, content present); on screen the questionnaire is hidden again;
10. no external network requests, no JavaScript exceptions or console errors, no `Uncaught` in browser stderr.

### Manual 5-minute check before using the draft

1. Open `foglio-raccolta.html`; confirm the BOZZA banner and «da rivedere con uno psicologo o sociologo prima dell'uso» are visible and the summary cards show `—`, `0 / 15`, `300–400`.
2. Enter respondents `120` and q01 counts `12, 30, 40, 18, 20`: percentages `10,0%`, `25,0%`, `33,3%`, `15,0%`, `16,7%`; non-responses 0. Enter q02 `10, 20`: percentages `8,3%`, `16,7%`, blanks `—`, non-responses 90 (75,0%).
3. Enter q03 count `100000`: cell red, warning naming D3, q03 meta «da controllare», q01 percentages still there. Fix to `24` ×5: warning disappears, 20,0%.
4. Click `Stampa questionario (bozza)` (or print preview): the questionario alone, 1–2 A4 pages, with draft banner, consent, 15 questions and a checkbox per option. Click `Stampa risultati`: the tally page without buttons.
5. Export CSV and Backup JSON; clear the browser data; import the JSON and confirm values return. Import a random file: rejected, data untouched.
6. Narrow the window to 390 px: no horizontal page scroll.

### Visual/PDF inspection (R12, 29 Dec 2026)

- **Questionnaire PDF:** headless Chrome print of `body.print-q` on the real page (with the browser test's sample data loaded) produced the questionnaire alone in **1 A4 page** (programmatic check in `verifica-browser.mjs`: page count 1–2 allowed, A4 portrait MediaBox, content size); the results PDF of the same sample state is **4 A4 portrait pages** (allowed 1–8) and shows the tally page only, not the questionnaire.
- **Desktop:** a 1200 px screenshot of the real page seeded with sample data (respondents 120; q01 12/30/40/18/20; q02 10/20; q03 24×5; one invalid q07 count 100000) was inspected: clean layout, BOZZA tag and banner on top, toolbar wraps, red warning «Valori non validi, esclusi dai calcoli: D7 — Paura di ritorsioni: fuori intervallo (0–99999)», four summary cards in one row (`120` / `3 / 15` / `300–400` / `BOZZA`), respondents box and the per-question section below.
- **Mobile 390 px:** verified by the automated CDP check with `Emulation.setDeviceMetricsOverride` (no page-level overflow, cards and wrappers inside the viewport); the 390 px CDP screenshot was saved but not reviewed page by page. Windows `--window-size=390` is not used as proof.
- **Inspection model caveat:** the PDFs were checked programmatically (page count, MediaBox, size, print CSS/media states), not read page by page as images.

## 4. How to debug the project, not only the page

- **First, the review.** Do not distribute this questionnaire. Ask a psychologist or sociologist to read `questionario.md` and `codebook.md` against `strategia-continua.md` §6 and record their changes; only then does the group decide whether to field it.
- **What the study asks.** `the-solution.md` §7 piece 7: 15 anonymous questions, 5 minutes, 300–400 answers, distributed through school, parish and associations, read by the town team and a university. The kit covers the paper questionnaire and the tally; online distribution and university reading are not in this kit.
- **S19 stays as it is.** S19 «Fiducia nel Comune» baseline «nessuna indagine», target «Indagine ogni 2 anni». This kit is a draft instrument; it does not change the baseline or the target and cannot mark S19 done. A single fielded survey would be one data point, not «indagine ogni 2 anni».
- **Never fill a gap with a number.** If no questionnaires have been collected, `respondents` stays blank and every percentage is `—`. A local tally is not a representative estimate of the town.
- **Anonymity is the design.** No name, address, age, health, politics, free text, individual sheet or cross-tab. If someone asks to add a field for a name, an age band or a cross-tab, the answer is no until the review and a privacy decision — the kit is built so that the data cannot be personal even by accident.
- **If a response suggests danger** (a minor or a person at risk): the strategy file says report it to the right service, not publish it. The kit is not a reporting channel and holds no contact details.

## 5. Known limits and next improvements

- **Level of proof:** artifact level only (19 static/logic checks + 10 browser checks + programmatic PDF/mobile checks). The questionnaire has not been reviewed by a psychologist or sociologist and no group has used the sheet with real data; Level 2 proof is pending.
- **Draft, not a validated instrument:** wording, order, options, Likert scales and the «perché i cittadini non parlano» question are ours. A reviewer may change any of them; the tests force `questionario.md`, `codebook.md` and `foglio-raccolta.html` to be updated together.
- **No sampling design:** the kit has a sampling note only (`come-usarlo.md` §7). It cannot produce a probabilistic or representative sample, and the tally does not weight answers. Results describe respondents only.
- **No online form, no reading by a university:** the study mentions paper and online and a university reading; this kit is the paper questionnaire plus local tally only.
- **Backup validation checks the saved shape, not each cell:** `isValidBackup` requires a version-1 object with `respondents` (string or number) and an array for every question `q01`–`q15` (unknown extra keys are allowed and then dropped by `normalizeState`); a file with empty `counts` or missing questions is rejected without touching data. Cell values are not rejected wholesale: `normalizeState` canonicalises numeric strings (comma accepted) and non-numeric cells become blank, and out-of-range or over-sum counts are flagged in the table and excluded from percentages rather than aborting the whole import. The browser test covers wrong version, missing counts, empty `counts`, a valid restore and a file with person-shaped keys and notes.
- **Single-browser storage:** `localStorage` lives in one browser profile; backup JSON is the only way to move data. A cleared browser without backup loses data.
- **No paper-to-digital audit trail:** whoever tallies the paper sheets can make a data-entry error; the cross-rule `sum ≤ respondents` catches overcounts but not a count entered under the wrong option. Double-tallying or a second reader is a manual control, not built here.
- **CSV formula guard is tested on the pure function** (`csvCell`); the sheet stores only numbers and fixed labels, so the browser CSV check covers content rather than a formula-shaped input.
- **Next improvements (not scheduled as a round):** after the review, add the reviewer's name/date and change log in `questionario.md`; if the group wants, add an online form as a separate artifact only after a privacy decision; a coherence check can later include the survey anchors (S19 baseline/target, piece 7, §6 sentences) in `agente/verifica-coerenza.mjs`.
