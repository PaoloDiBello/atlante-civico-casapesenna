# Screening — what "correct" means and how to debug it

*26 December 2026. Companion to `pagina-screening.html` and `come-usarlo.md`. Source of truth for targets and gates: `the-solution.md` §3 (Project 2) and §9; baseline: [S49] in `casapesenna-study.md` §8.*

## 1. The goal

**The town goal (`how-it-could-be-solved.md`).** Turn Casapesenna into a town where a skilled young person can stay, work legally and be proud. Measure it; do not declare it.

**Why screening is action 3 (health protection).** The town already has a clear baseline, a cheap evidence-backed lever and fixed failure gates. In ASL Caserta, screening take-up in 2024 was **30.21% for breast cancer and 27.93% for bowel cancer** — less than one person in three [S49]. The area carries excess cancer deaths, and the May 2026 groundwater finding adds a reason to find disease early; only two GPs serve the town, about 2,500 patients each, after the 2024–2025 retirements [D15]; the cheapest lever is a booked appointment with a phone reminder and a ride, not paying for tests.

**The kit goal.** Make the screening project run on verifiable numbers:

| What | Value | Source |
|---|---|---|
| Baseline breast / bowel, ASL Caserta 2024 | **30.21% / 27.93%** (published 31 January 2026) | ISPRA, «Aspetti di salute pubblica», IX agg., [S49] |
| Target | **45–50%** in **12–24 months** in the town or district | `the-solution.md` §3, Project 2 |
| Time to first result | 6 months: first full campaign round | `the-solution.md` §3, Project 2 |
| Gate month 24 (official year 2028) | below **35%** → stop or redesign that project | `the-solution.md` §9 |
| Gate month 60 (official year 2031) | below **50%** → say publicly the plan failed on this point | `the-solution.md` §9 |
| Gate 12 months | no screening numbers asked from ASL → change route | `the-solution.md` §9 |
| Evidence levers | booked appointment RR 1.26 breast / 1.79 bowel; phone reminder RR 1.45 vs letter; patient navigation RR 1.58; SMS +10.4 points at 30 days | [D61–D66], Project 2 |
| What the town pays | ASL pays the tests; town about **€3,000–10,000/yr** for letters, SMS, printing, rides (estimate) | Project 2 |
| Frame | ASL plan «Villa Literno Salute» (May 2026); regional plan about 20,000 screening checks/month in four ASLs; no dedicated 2027 prevention call found (uncertain) | [D16, D45] |

The kit is the public, offline-capable data page for the campaign: it must be true, honest about uncertainty, hard to break with bad input, durable across years, self-contained (no network/tracking), and readable on a phone and in print. It must hold **aggregate counts only**: no patient data, no names, no clinical advice, and no invented ASL contacts or local statistics.

## 2. What was wrong, and what is fixed

This kit is new in R4 (C04), so there are no old public numbers to correct. Defects found and fixed while building it, before closing the round:

| Defect found on 26 Dec 2026 | Why it mattered | Fix |
|---|---|---|
| First print CSS hid `.noprint`, while the markup uses `no-print`; the toolbar, status line and warnings stayed visible in print. | The printed A4 copy must be clean and must not show screen controls. | Print selector changed to `.no-print` (plus `nav.toc` and `.toolbar`); the browser check now enforces `display:none` for toolbar, status, warning and nav in print. |
| Stored/imported numeric strings were kept as text; a comma decimal (`"34,5"`) or junk (`"abc"`) would show as an invalid value in a `type="number"` input or break a clean re-import. | Backups and CSV should round-trip cleanly and bad input must stay visibly excluded. | `canonicalNumber`: dot/comma decimals become dot-decimal strings; non-numeric junk becomes blank, exactly as a number input would show it. Junk is therefore blank (missing), never silently zero. |
| Test harness race: `saved()` waited for the status text that already existed from an earlier save, so it read `localStorage` before the 250 ms debounce. | Tests could fail or pass against stale stored data. | `saved()` waits out the debounce (400 ms) before checking the status line. No production behaviour changed. |
| Test expectation wording: the browser check expected «non è stato toccato» while the UI says «non sono stati toccati» (plural). | The import-rejection message was correct; the test was wrong. | Test expectation corrected to the real UI message. |

Design choices that are part of "correct" here:

- **One versioned key** `casapesenna-screening-v1` (allowed by C04 DoD: per-year storage or single v1 key): coverage rows for 2024–2031 plus `activity[year]` arrays of 12 months and `lastYear`. Clear removes only this key, after confirmation; backup import validates version/coverage/activity before replacing any data.
- **Empty is not zero.** Blank coverage = «non pubblicato»; blank activity = «dato mancante». `0` is a valid measured value and is included in totals; a total with no valid values shows `—`.
- **Gate reading rule.** Reference date of the plan is December 2026: month 24 is read on the official ASL Caserta year **2028**, month 60 on **2031**. Gate year fixed. Status: `pending` while the year has not passed and no data; `overdue` after the gate year with no data; `incomplete` when one type is missing/invalid and the other is not below threshold; `triggered` when any type is below the threshold (even if the other type is missing); `passed` only when both types are ≥ threshold. A triggered gate is not erased by another year's data.
- **No invented facts:** no ASL phone numbers, emails or addresses anywhere on the page; no legal article citations; no clinical advice words; only aggregate counts; the only free-text input is the coverage source note; no `<textarea>`; no patient/person fields.
- **Mirror invariants:** baseline values, baseline publication date/source, target range and months, gate years and thresholds are asserted against `the-solution.md` and `sistema-e-bug.md` by `verifica.mjs`.

## 3. How to debug properly (run these before trusting a change)

No npm install; Node 22+ and a local Chrome/Edge are enough.

```powershell
# 1. Static, mirror invariants and pure logic (19 checks)
node kit-screening/verifica.mjs

# 2. Real browser end-to-end in headless Chrome/Edge (13 checks)
node kit-screening/verifica-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `19 checks passed, 0 failed.` and `Browser: 13 checks passed, 0 failed.`

**`verifica.mjs`** extracts the single inline `<script>` and loads its `Kit` export through `new Function('module','exports', script)`. It checks:

- single offline file: no external `src`/`href`, no `@import`, no `<link>`, no `<iframe>`, no `fetch`/`XMLHttpRequest`/`sendBeacon`/`WebSocket`, no `document.cookie`, no `<textarea>`;
- Italian shell, viewport, title, print stylesheet, toolbar controls, all five sections and nav anchors (`sintesi`, `copertura`, `attivita`, `gate`, `fonti`), `role="alert"` and `aria-live="polite"`;
- every static button is `type="button"`; static inputs are labelled (only the year field in the shell; the file input is labelled); no patient/person field names;
- **mirror invariants**: baseline year 2024, breast 30.21, bowel 27.93, published 2026-01-31, ISPRA [S49]; target 45–50 in 12–24 months; start year 2026; gates `[m24, 24, 2028, 35]` and `[m60, 60, 2031, 50]` with `year = 2026 + months/12`; the same phrases are present in `the-solution.md` and `sistema-e-bug.md`; Italian page strings `30,21%`, `27,93%`, `45–50%`, `sotto il 35%`, `sotto il 50%`, `dicembre 2026`; coverage years 2024–2031;
- **no invented contacts / no clinical or legal overclaim / no personal data**: no email addresses, `mailto:`, `tel:`, phone-number patterns, legal article citations, clinical advice words, patient/person fields;
- storage: single key `casapesenna-screening-v1`, version 1, no other kit key touched, no `localStorage.clear`, clear confirm-guarded, only one `removeItem` helper (own key), backup validated by `isValidBackup`;
- pure parsing and validation: `num` parses dot/comma decimals, thousands and zero, rejects junk/blanks; percentages 0 and 100 valid, 100.01 and −1 out of range, junk invalid; strict ISO dates (`2024-02-29` valid; `2026-02-30`, `2026-13-01`, `31/01/2026` invalid); activity counts 0 and 99999 valid, 1.5 non-integer, −1 and 100000 out of range, junk invalid, blanks allowed; `fieldError` dispatch;
- default state: baseline 2024 prefilled (breast 30.21, bowel 27.93, published 2026-01-31, ISPRA [S49]); 2025–2031 blank; no activity; `lastYear` empty; 12 blank months;
- normalization/backup: `normalizeState` drops junk, canonicalises comma decimals (`34,5` → `34.5`), blanks non-numeric junk, preserves valid stored strings, keeps valid activity years only, ignores extra keys, round-trips through JSON; an imported coverage array without a 2024 row does not silently invent a baseline; `isValidBackup` accepts only version-1 objects with coverage array and activity object;
- summaries: `coverageSummary` latest valid value per type (2024 baseline; newer valid year wins; invalid values excluded, errors listed; zero is valid); `targetState` below 45 with gap (30.21 → 14.79 missing; 27.93 → 17.07; 44.99 → 0.01), 45–50 met, above 50, missing; `activitySummary` empty totals are `null`/missing, zero valid and included without changing sum, invalid excluded with errors, counts of valid values;
- gates: fresh state pending in 2026, pending on 2028-12-31, overdue from 2029-01-01, m60 overdue from 2032-01-01; boundaries: 2028 exactly 35 passes, 34.99 triggers, both 34 triggers; one type missing → incomplete; one below with the other missing → triggered; 2031 exactly 50 passes, 49.99 triggers; invalid value excluded like missing; 0/0 triggers;
- CSV: BOM-less body (the download adds BOM), CRLF only, title + generated date, coverage section (2024 row quoted because of the comma in the source), formula-injection guard (`=cmd "x", y` → `"'=cmd ""x"", y"`), activity section per year (months, blanks vs zeros, totals), empty state «Nessun mese inserito», gates section with statuses.

**`verifica-browser.mjs`** launches headless Chrome with a temporary profile, drives it over CDP, and proves in a real page:

1. initial render: title, baseline cards (`30,21%` / `27,93%`, ASL Caserta · 2024 · [S49], gaps 14.79 / 17.07 points), target card, gate card/status (`Non ancora valutabile`), 8 coverage rows × 4 inputs, 12 activity rows × 8 inputs, all inputs labelled, all buttons `type="button"`, empty totals `—`, no warning, status `Pronto / Ready`, exactly 8 free-text inputs (coverage source fields) and no textarea;
2. at a 390 px mobile viewport there is no page-level overflow; cards stay inside the viewport; both tables scroll inside their wrappers (client 368 vs scroll 580 / 916);
3. valid coverage updates latest values and the 24-month gate at the 35% boundary: 34.5/36 → triggered with below-35 detail and action; 35/36 → passed with `≥35%`; `aria-invalid` and warning shown/cleared; storage saved;
4. valid coverage updates the 60-month gate at the 50% boundary: 50/49.9 → triggered with «Il progetto è fallito su questo punto: dillo pubblicamente.»; 50/50 → passed; both gates passed; latest breast 50% «in obiettivo (45–50%)»;
5. invalid coverage (`120`, `-1`) flagged with `aria-invalid` and excluded from latest/gates; zeros accepted, stored and clearable; fixing recovers;
6. valid monthly activity updates totals (10+5=15 calls, rides 2+0=2, outcomes 3/3/1/4); blank stays missing; zero is a valid count and persisted; previous values untouched;
7. invalid activity (`-1`, `1.5`, `100000`, `-5`) flagged with `aria-invalid`, warned by month and field, excluded from totals; fixing and zero recover;
8. data survives a page reload;
9. year switch keeps separate monthly data (2026 vs 2027), remembers the last year across reload, and shares coverage;
10. CSV file really downloaded: BOM, title/date, coverage rows, formula guard, both activity year blocks, January/February/March zero rows, totals for 2026 and 2027, gate rows `Mese 24,2028,35,35,36,passed` and `Mese 60,2031,50,50,50,passed`;
11. JSON backup downloaded (version 1, last year, coverage and both activity years); **Azzera tutti i dati** with `confirm() = false` leaves data; with `true` removes only `casapesenna-screening-v1` and leaves another key untouched; defaults restored; real file-input import restores the full state; an invalid JSON backup (`{version:1, coverage:[]}`) is rejected and leaves current data untouched;
12. print media hides toolbar, status, warning and nav, keeps the table, removes wrapper overflow; `Page.printToPDF` produces a valid A4 portrait PDF with content;
13. no external network requests, no JavaScript exceptions or console errors, no `Uncaught` in browser stderr.

### Manual 5-minute check before publishing a new version

1. Open the page in a browser; confirm baseline 2024 (30.21% / 27.93%), target 45–50%, gates pending, empty totals `—`.
2. Enter `34.9` / `36` for 2028: gate month 24 should trigger; change to `35` / `36`: passed. Enter `50` / `49.9` for 2031: gate month 60 triggers; `50` / `50`: passed.
3. Enter `5` in Gennaio calls; enter `1.5` in Febbraio calls: warning appears, Febbraio flagged, total stays 5; clear/`0` to recover.
4. Export CSV and backup JSON; clear the browser data; import the JSON and confirm the values return.
5. Print preview: 2 A4 pages (with the baseline only), no buttons/status/warnings; check the last footer line is visible.
6. Narrow the window to 390 px: no horizontal page scroll; tables scroll inside their boxes.

### Visual/PDF inspection (R4, 26 Dec 2026)

- **PDF** rendered with headless Chrome (`--print-to-pdf`, no headers/footers) and inspected with PyMuPDF: **2 A4 pages** (MediaBox ≈ 594.96 × 841.92 pt), controls/status/warnings hidden, summary cards, 8-row coverage table, 12-month activity table with repeating header + total row, two gate cards, sources and footer all legible; page 2 ends with the footer and the source/limits list.
- **Desktop** (1200 px window screenshot) inspected: clean layout, two tables visible, gate cards side by side, nav and toolbar visible.
- **Mobile 390 px** (CDP `Emulation.setDeviceMetricsOverride`, width 390, mobile, DSF 2; screenshot captured via CDP and inspected): no page-level overflow (`innerWidth = docScroll = bodyScroll = 390`, cards right edge 380 px); toolbar wraps into rows; cards stack in two columns; the wide monthly and coverage tables scroll horizontally **inside** their wrappers (no page scroll).
- Note: `chrome --screenshot --window-size=390,...` on Windows does not emulate a 390 px layout (the window has a minimum width, so the CLI screenshot is cropped); the browser test and the inspection use CDP device metrics instead.

## 4. How to debug the project, not only the page

The page is only as good as the campaign around it. Use the study's own tests, not hope:

- **First test (`debug-primi-principi.md` test 3).** Ask ASL Caserta for the invitation numbers and non-attendance for the town or district; call 30 non-attenders. The study expects (to be tested, not a fact) that many invited people got only an open letter, and that non-attenders say they did not know or could not get there. Falsifier: invitations are already booked, and most non-attenders were invited and knew. A low take-up can also mean ASL did not invite the person: **ask for invitation numbers first** (`the-solution.md` §3, Project 2; request template `../kit-comune-aperto/richieste/04-screening.md`).
- **12-month gate:** no screening numbers asked from ASL → change route (go to the Region or associations; publish what you can from public data yourself). Register the request in the cruscotto with its 30-day clock.
- **24-month gate (official 2028 data):** below 35% → stop or redesign that project; move its money and people to what moves.
- **60-month gate (official 2031 data):** below 50% → say publicly the plan failed on this point, keep what works, hand the data to whoever comes next.
- **Early change only** for the plan's listed causes (partner is a wall, contractor collapses, money source cancelled, owner leaves), not for a slow first six months.
- **Never fill a gap with a number.** Only official ASL data goes in coverage; if a year is not published, leave it blank. The coverage is ASL Caserta area-wide, not the town alone, unless ASL publishes district/town data (write it in the source note).
- **Do not pay for tests.** ASL pays the tests; the town's estimated cost is letters, SMS, printing, rides (€3,000–10,000/yr, estimate). Subscribe only what the study supports: booked appointments + phone reminders + booked rides; the effect in Casapesenna is **untested here**.

## 5. Known limits and next improvements

- **Level of proof:** artifact level only (tests + visual/PDF inspection with the baseline and sample data). No real group has used the page yet; Level 2 proof is pending. Baseline data is the only real official figure in the kit.
- **Coverage geography:** the only published figure in the study is ASL Caserta area-wide 2024 [S49]; town/district screening take-up is NOT FOUND. If ASL publishes town/district data, enter it with the publication date and write the geography in the source note; do not relabel area data as town data.
- **Publication timing:** 2025–2031 rows depend on ASL reports; if a gate year passes without a published figure the page shows «dato ufficiale non pubblicato» (overdue), never a pass. The year mapping (2028 / 2031) comes from the plan reference of December 2026; if the plan's start date changes in the study, update the constants and the mirror test in `verifica.mjs` together.
- **No ASL contacts in the kit:** the official ASL Caserta website is the only place to verify phone numbers/addresses before contacting; no invented numbers are allowed (`verifica.mjs` rejects emails and phone patterns).
- **Not medical advice, not an official page:** the page does not book tests, collect reports or give clinical guidance; it holds aggregate counts only.
- **Print warning behaviour:** invalid values are excluded from all calculations, but warnings are hidden in print (clean A4); check and fix red warnings before printing/publishing. This is documented in `come-usarlo.md` §5 and §7.
- **Single-browser storage:** `localStorage` lives in one browser profile; backup JSON is the only way to move data. A cleared browser without backup loses data.
- **External risks:** ASL staff shortage, fear/distrust, and the need for a written agreement with ASL Caserta (Prevention) and GPs; no dedicated 2027 prevention call found (uncertain). The evidence levers (booked appointment, phone reminder, navigation, SMS) are from elsewhere [D61–D66] and untested in Casapesenna.
- **Next improvements (not scheduled as a round):** if ASL publishes district/town series, add a short note/field hint for geography; if the campaign starts, fill real monthly counts and record the first 30-day request in the cruscotto; possible later cross-file coherence check (backlog C06) can include the screening anchors.
