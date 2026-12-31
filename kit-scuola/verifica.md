# Scuola — what "correct" means and how to debug it

*29 December 2026. Companion to `pagina-scuola.html` and `come-usarlo.md`. Source of truth for targets, indicators and gates: `the-solution.md` §3 (Project 5) and §9, `kit-comune-aperto/cruscotto.html` (indicators S12/S13); baseline: [S2], [S111], [S11].*

## 1. The goal

**The town goal.** A Casapesenna where a skilled young person can stay, work legally and be proud. Measure it; do not declare it.

**Why school follow-up is Project 5's zero-cost lever.** Early leaving in the region is above the Italy rate [S11], and the town has **no published early-leaving figure**: «we do not know how many pupils in Casapesenna leave school early today, because nobody publishes it» (`the-solution.md` §3). The project's step 2 is a named adult who calls each family in October and January of the first year of upper school: *Is he enrolled? Is she still going? Every answer is counted (no names published).* The follow-up phone calls cost nothing and the first round starts with last year's class.

**The kit goal.** Make that follow-up count honestly, year after year, without ever holding a minor's identity.

| What | Value | Source |
|---|---|---|
| Residents aged 3–18 | **1,513 (2011) → 1,086 (2026)** | [S2], `the-solution.md` §3 |
| Pupils in the two main sites | **about 606** | [S111], `the-solution.md` §3 and §6 |
| Indicator **S12** — pupils enrolled in upper school and still there in year 2 | baseline **non pubblicato**; target **Pubblicare ogni anno** | `cruscotto.html`; `the-solution.md` §6 |
| Indicator **S13** — town early school leaving | baseline **non pubblicato**; target **Pubblicare ogni anno** | `cruscotto.html`; `the-solution.md` §6 |
| Early school leaving, town | **not published** | `the-solution.md` §3 and §6 |
| Gate month 24 (December 2028) | **no numeric school threshold in the study**; row says «Stop or redesign that project» for projects missing their listed results | `the-solution.md` §9 |
| Gate month 60 (December 2031) | «no published early-leaving figure» among failure conditions → «Say it publicly: the plan failed on these points» | `the-solution.md` §9 |
| Gate 12 months | no school number requested; row names the school among alternative counterparts | `the-solution.md` §9 |
| Regional context | early leaving in the region above the Italy rate | [S11], `the-solution.md` §3 |
| Not a staying-on figure | 218 middle-school pupils admitted to the next class in 2024/25 (100%) is passing the year, not upper-school destinations or staying-on | [H8], `scuola-e-notizie.md` |

The kit is a single offline HTML file with aggregate counts only: no names, codes, initials, dates of birth, addresses or phone numbers of minors or anyone else, and no individual records. Notes are aggregate or class-level only.

## 2. What was wrong, and what is fixed

This kit is new in R11 (C07), so there are no old public numbers to correct. Defects found while building it, before closing the round:

| Defect found on 29 Dec 2026 | Why it mattered | Fix |
|---|---|---|
| Static test expected the string `chiamata come [insegnante / volontario del gruppo civico]` while the page says `chiamo come […]`. | The October/January script text was right; the test was wrong and failed. | Test expectation corrected to the real script wording. |
| KPI test called `fields([Kit.kpiState({})])`, which mapped an object with no `errors` array to `[undefined]`. | A nonsense assertion that would fail regardless of behaviour. | Removed the line; KPI state on a blank row is asserted directly. |
| Summary card caption said `obiettivo: pubblicare ogni anno` in lowercase, while the target, the cruscotto and the study say `Pubblicare ogni anno`. | A kit string must mirror the study target exactly, even if CSS only changes the visual case. | Caption aligned to `obiettivo: Pubblicare ogni anno · cruscotto`. |
| 60-month gate quote was cut at «Say it publicly: the plan failed», dropping «on these points». | A quote from the study must not be silently truncated into a different sentence. | Gate note, detail and sources now quote «Say it publicly: the plan failed on these points» (same as `the-solution.md` §9). |
| Backup browser check expected the summary KPI to be `sì` after importing, while the highest year with any count (2028) had only `leavers = 10` and no calls, so the active-year KPI was correctly `in corso`. | The product rule (KPI refers to the most recent year with any count) was right; the test data was incomplete. | Test fills the 2028 row before the backup and asserts `sì`, then verifies the restored 2026 and 2028 rates and KPI. The active-year rule is now covered explicitly. |
| **Audit M1:** `come-usarlo.md` §5 and `verifica.md` §4 filed the June 2026 cohort under `2026/27`, while the page note, module convention and other sections use the leaving-year row `2025/26`. | A volunteer following the rhythm section would file the first cohort one year late and carry a wrong school-year label on every row; no test reads the docs. | Both occurrences corrected to `2025/26`, with the rule stated in the same sentence (row = year of leaving middle school). |
| **Audit C1:** exported `Kit.GATES` still had `action: 'Say it publicly: the plan failed'`, missing «on these points». | Invisible in the DOM, but the exported object and the doc claim disagreed with the full study quote; the test asserted only the stem. | `GATES` action set to the full quote; test now asserts the whole sentence in the study, in the HTML, in the gate `note` and in `Kit.GATES[1].action`. |
| **Audit C2:** the `<noscript>` message had the target in lowercase (`obiettivo: pubblicare ogni anno`). | Mirror string drifted from the study's `Pubblicare ogni anno`; the test passed because other occurrences matched. | Message aligned to `Pubblicare ogni anno`; test now rejects any lowercase `pubblicare ogni anno` anywhere in the file and requires `obiettivo: Pubblicare ogni anno`. |
| **Audit C5:** `normalizeState` stored an imported note without the 240-character cap. | The UI and guide say max 240; an oversized imported note would be kept and exported. | `normalizeState` caps the note at `NOTE_MAX`; test asserts a 400-character imported note is cut to 240. |
| **Audit C3/C4:** stale queue labels in `agente/STRATEGIA.md` (`No tool yet: backlog C07`, C06 as NEXT); small-cohort caution lived only in the English verify doc. | Misleading for a reader of STRATEGIA; the Italian guide and page did not warn that one pupil can move a small-class rate. | STRATEGIA §4/§5/§6 updated (`kit-scuola/` built R11, C06 done R9, C08 NEXT); small-cohort caution added to `come-usarlo.md` §6 and the summary note. |

Design choices that are part of "correct":

- **One versioned key** `casapesenna-scuola-v1` (version 1), seven school-year rows 2025/26–2031/32 keyed by the year of leaving middle school, six numeric counts and one short aggregate note each. Clear is confirm-guarded, removes only this key, and the only `removeItem` call is the helper using its own key.
- **Empty is not zero.** Blank = missing data; `0` is a valid measured count. A missing `stillY2` or `earlyLeavers` stays blank; the rate is `—` when `leavers` is blank or 0.
- **Validation:** integers 0–99999 only (blanks allowed, decimals, negatives, junk and > 99999 invalid), plus subset rules `contactedOct ≤ leavers`, `contactedJan ≤ leavers`, `enrolled ≤ leavers`, `stillY2 ≤ enrolled` (and `≤ leavers`), `earlyLeavers ≤ leavers`, and `stillY2 + earlyLeavers ≤ leavers` when both are valid. Invalid values get `aria-invalid`, are listed in `#warn` with year and field, and are excluded field-by-field from KPI, rate and summary (the other valid counts of the same row still count). The sum rule does not double-blame `earlyLeavers` when `stillY2` is already invalid.
- **KPI "every family called twice":** `sì` only when `leavers > 0`, `contactedOct = leavers` and `contactedJan = leavers`; `no` when a valid contact count is below `leavers`; `in corso` when a count is still missing (or invalid and excluded) and no shortfall is known; `nessuna famiglia` when `leavers = 0`; `—` when `leavers` is missing. The summary KPI uses the most recent year with at least one count entered.
- **No field can hold a person.** The record shape is fixed: `year`, six numeric counts, one 240-char note. The only static input is the labelled file-import control; the DOM contains exactly 1 file input + 42 number inputs + 7 aggregate-note text inputs and no `<textarea>`. Import normalises each row to the fixed keys, so a person-shaped extra field such as `nome` is dropped on import. Scripts only say `[nome]` as the caller's own self-introduction placeholder, never asking for a pupil's name.
- **Gates are notes, not verdicts.** The study gives no numeric school threshold; the page reports the month-24 and month-60 rows and says explicitly that it does not declare a gate passed or failed, and that a local count does not replace a published figure.
- **Mirror invariants:** `verifica.mjs` asserts S12/S13 id, name, baseline and target against `cruscotto.html` and `the-solution.md`, the 1,513→1,086 [S2] and about-606 [S111] context, the October/January follow-up sentence, the full gate sentences in the HTML and `Kit.GATES`, years 2025–2031, and start year 2026.

## 3. How to debug properly (run these before trusting a change)

No npm install; Node 22+ and a local Chrome/Edge are enough.

```powershell
# 1. Static, mirror invariants and pure logic (17 checks)
node kit-scuola/verifica.mjs

# 2. Real browser end-to-end in headless Chrome/Edge (9 checks)
node kit-scuola/verifica-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `17 checks passed, 0 failed.` and `Browser: 9 checks passed, 0 failed.`

**`verifica.mjs`** extracts the single inline `<script>` and loads its `Kit` export through `new Function('module','exports', script)`. It checks:

- single offline file: no external `src`/`href`, no `@import`, no `<link>`, no `<iframe>`, no `fetch`/`XMLHttpRequest`/`sendBeacon`/`WebSocket`, no `document.cookie`, no `<textarea>`, no `localStorage.clear`;
- Italian shell, viewport, title, print stylesheet (`@page{size:A4; margin:11mm}`), toolbar controls, six sections and nav anchors (`sintesi`, `conteggi`, `note`, `script`, `gate`, `fonti`), `role="alert"`, `aria-live="polite"`, `<noscript>`;
- every static button is `type="button"`; the only static input is the labelled file input; exactly one numeric-input builder and one text-input builder; no person/name field ids or names; no email, `mailto:`, `tel:`, phone patterns or legal citations; privacy warning text present;
- **mirror invariants** listed above (`S12`/`S13`, `non pubblicato`, `Pubblicare ogni anno` with the exact capitalisation everywhere, `[S2]`, `[S111]`, October/January script sentence, 24/60-month gate phrases including the full «Say it publicly: the plan failed on these points» in the HTML, gate note and `Kit.GATES`, December 2026/2028/2031, no invented numeric school threshold);
- storage: single key `casapesenna-scuola-v1`, version 1, other kits' keys untouched, one `removeItem` call on the helper's own key, clear confirm-guarded, import validated by `isValidBackup`;
- pure parsing and validation: `num` dot/comma decimals, thousands and zero, rejects junk/blanks; every count field allows blank, 0 and 99999, rejects `1.5`, `10,5`, `-1`, `100000`, `abc`; all cross-field rules and their boundaries, zero leavers, blanks without `leavers`; `rowReport` excludes only invalid fields and computes the rate from valid counts (0 early leavers = 0%, 1/3 = 33.33%, zero leavers = `—`);
- KPI states: none, incomplete (missing or invalid leavers), zero, yes, no, pending; a missed October is `no` even when January is blank; an invalid contact is named in the detail and never counted;
- defaults, normalization and backup: seven blank rows 2025–2031 with exact keys `year, leavers, contactedOct, contactedJan, enrolled, stillY2, earlyLeavers, note`; no invented baseline; junk years dropped, comma decimals canonicalised, non-numeric junk blank (never zero), imported notes capped at 240 characters, extra person-shaped keys dropped, round-trip preserved, missing years stay blank; `isValidBackup` accepts only version-1 objects with a `years` array;
- summary: latest valid leavers (0 valid), latest rate only when computable, active-year KPI, errors reported with year and field, invalid fields excluded without erasing lower valid years;
- CSV: BOM-less body (download adds BOM), CRLF only, title/date, all school years with counts, rate, KPI label and note, formula-injection guard (`=cmd "x", y` → `"'=cmd ""x"", y"`), invalid-values section, study references S12/S13, «Nessun valore non valido» on an empty state.

**`verifica-browser.mjs`** launches headless Chrome with a temporary profile, drives it over CDP, and proves in a real page:

1. initial render: title; summary cards `—` / `—` / `—` / baseline `non pubblicato` with target `Pubblicare ogni anno`; both gate notes; 7 year rows 2025/26–2031/32 × 6 number inputs (42) + 7 note inputs; every input labelled, note labels say «nessun nome», all buttons `type="button"`; empty totals `—`, no warning, status `Pronto / Ready`; DOM field census = 1 file input + 42 numeric counts (only the six allowed fields) + 7 aggregate notes, no textarea, no person-named field or placeholder;
2. 390 px mobile viewport: no page-level overflow, cards inside the viewport, the school table scrolls inside its `.tablewrap` (two wrappers present);
3. valid counts for 2026/27 (10 leavers, 10 Oct and 9 Jan contacts, 8 enrolled, 7 in year 2, 2 early leavers, note) → rate 20,00%, KPI `no` with `ottobre 10/10 · gennaio 9/10`, summary values, stored state; January set to 10 → KPI `sì`, card `ok` and row `kpi-yes`;
4. cross-field errors: October > leavers flagged with `aria-invalid` and warning, excluded from KPI (`in corso`, «ottobre non valido») while rate stays 20,00%; still-present > enrolled flagged; sum of still-present + early leavers > leavers flagged on early leavers; fixing clears `aria-invalid`; `-1`, `1.5`, `100000` flagged by field and excluded from latest figures; `0` accepted as a valid count and zero leavers gives KPI `nessuna famiglia` and rate `—`; clearing the year restores the previous year's latest values;
5. data survives a page reload (counts, note, computed rate, KPI);
6. CSV really downloaded: BOM, title/date, header and 2026/27 row with formula-guarded note, invalid row and message, S12/S13 references, CRLF, status;
7. JSON backup downloaded (version 1, 7 rows, saved values and note), clear with `confirm() = false` leaves data, with `true` removes only `casapesenna-scuola-v1` and leaves another key untouched, defaults restored; real file-input import restores the state and computed values; invalid JSON (`{version:1, notes:[]}`) rejected leaving data untouched; a backup carrying an extra `nome` field is imported with the name dropped and only the fixed keys stored;
8. print media hides toolbar, status, warning, nav and the screen-only note warning, keeps both tables, removes wrapper overflow; `Page.printToPDF` produces a valid A4 portrait PDF (1–4 pages, MediaBox ≈ 595.3 × 841.9 pt, content present);
9. no external network requests, no JavaScript exceptions or console errors, no `Uncaught` in browser stderr.

### Manual 5-minute check before publishing a new version

1. Open the page in a browser; confirm the four summary cards show `—`, `—`, `—` and baseline `non pubblicato`; gates show «Nota dello studio»; table has seven blank year rows and no warning.
2. Enter in 2026/27: leavers `10`, October `10`, January `9`, enrolled `8`, year 2 `7`, early leavers `2`: rate `20,00%`, KPI `no`, summary shows `10`, `20,00%`, `no`. Set January to `10`: KPI `sì` and card green.
3. Enter October `11` in the same row: the cell turns red, the warning names the year and field, rate stays `20,00%`, KPI becomes `in corso`; fix it back to `10` and the warning disappears.
4. Export CSV and backup JSON; clear the browser data; import the JSON and confirm values return. Try importing a random file: rejected with «I dati attuali non sono stati toccati.»
5. Print preview: A4, no buttons/status/warnings/nav; check the table still fits the page width.
6. Narrow the window to 390 px: no horizontal page scroll; the counts table scrolls inside its box.

### Visual/PDF inspection (R11, 29 Dec 2026)

- **PDF:** headless Chrome `--print-to-pdf --no-pdf-header-footer` on a temporary copy seeded with sample counts and notes produced **3 A4 pages** (MediaBox ≈ 594.96 × 841.92 pt, 151 KB); automated PDF inspection checks page count 1–4, A4 portrait and content. Controls, status, red warning and screen-only note warning are hidden in print.
- **Desktop** (1100 px screenshot with sample data): clean layout; four summary cards in one row (KPI `in corso` for an invalid higher year, rate `8,33%` for the latest valid year, baseline `non pubblicato`); school table shows the six number columns with right-aligned inputs, the invalid October cell tinted red with the warning above, rate and KPI columns, and the aggregate notes section below.
- **Mobile 390 px:** verified by the automated CDP check (no page-level overflow, cards within viewport, counts table scrolls inside `.tablewrap`). Note: `chrome --screenshot --window-size=390,...` on Windows does not emulate a 390 px layout (minimum window width crops the image); the CDP device-metrics check is authoritative.
- **Inspection model caveat:** this round's visual inspection used the desktop and mobile screenshots; the PDF was checked programmatically (page count, MediaBox, size, print CSS), not read page by page with a PDF reader.

## 4. How to debug the project, not only the page

- **First round now, free:** `the-solution.md` §3 — the school starts the first phone round with last year's class (free, no permission needed). October 2026 is the first October call for the class leaving in June 2026; the sheet's `2025/26` row is that class (rows are labelled by the year of leaving middle school).
- **Ask for the aggregate numbers in writing:** use `../kit-comune-aperto/richieste/06-scuola.md` (Scuola e USR: leavers from middle school, staying-on in year 2, early leaving, INVALSI — aggregate only) and log the request in `kit-comune-aperto/cruscotto.html` with its 30-day clock.
- **Separate the three questions:** (a) passing the year in middle school ([H8]: 218 of 218 admitted in 2024/25), (b) enrolling in upper school in October, (c) still there in January and in year 2. Only (b) and (c) are this kit's follow-up; (a) is not a staying-on figure.
- **12-month gate:** no school-specific number is requested. The row says to change counterpart and route if the plan is stuck (go to Agrorinasce, the school, the Region or the associations) and to publish the scoreboard from public data yourself.
- **24-month gate (December 2028):** the study fixes **no numeric school threshold**. The row says «Stop or redesign that project» for projects that miss their listed results. Publish the share of pupils enrolled in upper school and still there in year 2 (S12) every year; do not invent a threshold.
- **60-month gate (December 2031):** «no published early-leaving figure» is a failure condition → «Say it publicly: the plan failed on these points». A local count in this sheet does not replace a published figure.
- **Never fill a gap with a number.** Baseline S12/S13 is «non pubblicato»; leave blank until the school or a published act gives the aggregate figure, then record it with its source in the school notes.

## 5. Known limits and next improvements

- **Level of proof:** artifact level only (17 static/logic checks + 9 browser checks + visual/PDF inspection with sample data). No class or group has used the sheet with real data yet; Level 2 proof is pending.
- **No official baseline:** town early-leaving and staying-on figures are NOT FOUND / «non pubblicato». The kit therefore compares years to themselves and shows counts, not an official rate; its rate is a local arithmetic result.
- **Small numbers:** a single class is a small group (often well under 30 leavers); a rate can jump by tens of points for one pupil. Publish counts alongside the rate and never read a one-year change as a trend without the counts.
- **Year mapping:** rows follow the year of leaving middle school (2025/26–2031/32); the plan reference is December 2026, so gates fall in December 2028 and December 2031. If the plan reference date changes in the study, update `START_YEAR`, `GATES` and the mirror test together.
- **No contacts in the kit:** the kit contains no phone numbers, emails or addresses of the school, USR or Comune; verify them on the official school website before any request, and never use numbers found in chats.
- **No numeric school threshold invented:** the 24- and 60-month cards are notes from `the-solution.md` §9, not computed verdicts; do not turn them into a pass/fail badge without a user decision and a study change.
- **Backup validation is shallow by design:** `isValidBackup` checks only that the file is a version-1 object with a `years` array (same pattern as `kit-screening`); `normalizeState` then drops unknown years and extra person-shaped keys, canonicalises numeric strings and flags invalid counts in the table rather than rejecting the whole file. A junk file with one of the two required keys is therefore accepted as a blank/normalised state; the browser test covers the realistic wrong-kit/invalid-shape rejection (`{version:1, notes:[]}`).
- **Single-browser storage:** `localStorage` lives in one browser profile; backup JSON is the only way to move data. A cleared browser without backup loses data.
- **External risks:** families change number or do not answer; the caller list must stay outside the sheet and be deleted when done; the follow-up depends on an adult calling and on the school sharing aggregate counts.
- **Next improvements (not scheduled as a round):** if the school publishes a yearly aggregate series, add a short source note per year; once the school shares staying-on and early-leaving figures, consider adding the mirror of the published figure with date; a coherence check can later include the school anchors (`S12`/`S13` baseline, project 5 sentences) in `agente/verifica-coerenza.mjs`.
