# Beni confiscati — what "correct" means and how to debug it

*26 December 2026. Companion to `beni-31.html` and `come-usarlo.md`. Source of truth for targets: `the-solution.md` §6 (S08, S09) and §3 progetto 4 ("publish the map of the 31"); baselines: [S87], [S88], [S91] and [S27] in `casapesenna-study.md` §8 and §10.3; closure test: `sistema-e-bug.md` B05.*

## 1. The goal

**The town goal (`how-it-could-be-solved.md`).** Turn Casapesenna into a town where a skilled young person can stay, work legally and be proud. Measure it; do not declare it.

**Why this kit is part of action 1 ("open the books").** The study's action 1 has a second half beyond the scoreboard: **publish the map of the 31 seized assets**. The 2023 asset count is **31** (16 destined to the town, 15 in management, same number as the 2021 catalogue) [S91]; Agrorinasce's public pages list **11** of them in Casapesenna with state, manager, funding and address [S87]. The only worker number in the study is a 2022 sample: **3 labour units (ULA) in a 5-asset sample, of which 3 valued** (1.0 per valued asset) [S88] — the sample does not say which assets, so the number cannot be placed on any row and is not today's figure. B05's closure test is explicit: **31 rows with state and worker count, updated every 6 months.**

**The kit goal.** Give a civic group one offline, private register of the 31 rows, prefilled **only** from the study's public sources and honest about what is not public:

| What | Rule | Source |
|---|---|---|
| 31 rows | Rows 1–31; 11 Agrorinasce-listed rows + 20 not-listed rows in two separate tables and two separate groups in the print list | [S91], [S87] |
| Prefilled data | Only the 11 listed assets: public reference/name, public place, state, manager, source `[S87]`, date checked `2026-12-26`; exact strings mirrored from the study table | `casapesenna-study.md` §10.3 [S87] |
| Blank rows | Rows 12–31 start «da verificare» everywhere, no source, no date, no workers — no invented name, address or state | [S91]; `where-the-gaps-are.md` items 7–8 |
| Source rule | Any fact entered on a row (name, place, state, manager, source state, workers, note, checked date) requires a source code on that row; otherwise the row is flagged and excluded from every count and total | `ISTRUZIONI.md` §3; kit validation |
| Workers | Integer 0–99,999, or blank = «non pubblicato»; `0` is valid data; sum only over published values; rows without data counted and shown; a total with no valid values shows `—`, never 0 | `ISTRUZIONI.md` §4; L1 |
| Small sample | When the published-worker rows are fewer than 30, the KPI says «campione ridotto … non è il totale dei 31 beni» | `ISTRUZIONI.md` §4 |
| KPIs | Rows checked; In uso with Inattivo / Da verificare; published worker total (or `—`); missing worker rows; listed 11; not listed 20 | `the-solution.md` §6 S08, S09 |
| Printable list | One A4 page «Lista dei 31 beni confiscati a Casapesenna» with both groups, summary, invalid-row note and footer; invalid rows never printed as data | item DoD |
| Exports | CSV (UTF-8 BOM on download, CRLF, quoting, formula guard) and JSON backup with validated import; clear is confirm-guarded and removes only this key | `ISTRUZIONI.md` §4 |

State mapping is **source-preserving** (the original wording stays in «Stato nella fonte»):

| Row(s) | Study wording in [S87] | Kit `state` | Why |
|---|---|---|---|
| 1, 3, 4, 6, 8 | `Active` | In uso | source says active |
| 7 | `Works completed; opened 10 July 2026` | In uso | works completed and opened |
| 5, 10, 11 | `Works in progress` / `In design` | Inattivo | source says works in progress or in design (study: «empty or not active») |
| 2 | `Listed` | Da verificare | source gives no state tag |
| 9 | `Works in progress; opened 10 July 2026` | Da verificare | contradictory wording; ask Agrorinasce/Comune before changing |
| 12–31 | not in [S87] | Da verificare | not listed; study publishes no state |

Manager type: rows **4, 10 and 11** are managed by `Agrorinasce` (row 4's manager name is «Agrorinasce and the town»); all other listed rows are `altro`; unlisted rows start `da verificare`.

The page must be a **mirror, not a source**: no invented names, addresses, workers or states; every prefilled string is checked against `casapesenna-study.md`; one offline HTML file, no network, no cookies; `localStorage` under one versioned key `casapesenna-beni-confiscati-v1`; CSV + JSON; clean A4 print; 390 px mobile; keyboard and screen-reader labels; rejects messy input.

## 2. What was wrong, and what is fixed

Defects found and fixed on 26 Dec 2026 while building and inspecting the page:

| Defect found | Why it mattered | Fix |
|---|---|---|
| In the list-only print mode (`body.print-lista`), the invalid-row warning `#lista-invalid-note` was hidden by the print rules along with the edit controls. | A printed «lista dei 31 beni» could look complete while rows were excluded from its totals, with no warning on paper. | `body.print-lista #lista-invalid-note` is kept visible (small amber note); regression covered by the print browser check and by inspecting the one-page PDF. |
| The list section heading read like an on-screen preview («anteprima di stampa») instead of the name of the printed document. | The A4 sheet did not carry a clear title for a public handout. | Heading is «3. Lista dei 31 beni confiscati a Casapesenna» (English subtitle «/ A4 print view» hidden in print); caption and footer repeat the title, the 11+20 split and «non è un elenco ufficiale». |
| Import/normalise could silently prefill missing rows from the study defaults (draft `normalizeRows` filled missing rows with `rowDefault`). | A backup missing rows would reappear with study data the user never saved; worse, a stale or partial file could look complete. | `normalizeRows` fills missing rows as **blank** (`blankRow`), never prefilled; `rowDefault` is used only to build the initial default state for rows 1–11. Duplicate row numbers keep the last valid entry. |
| A row with a typed value (workers, note, checked date) and no source code was still counted. | A number without a source breaks the study's core rule («no per-asset fact without a source code»). | `rowErrors` flags the `source` field («manca il codice fonte»); the whole row is invalid, `aria-invalid` is set, and the row is excluded from checked, state counts, worker total and missing count. Adding a source recovers it. |

Early test failures were **wrong test expectations, not product bugs** and were corrected with reason:
- the row-12 valid example needed `managerName` filled (`Agrorinasce`) as well as state/manager, because the validation requires non-empty name/place/manager name/source state on every row;
- with row 12 valid, the expected `Da verificare` count is 21 (not 22) because row 12 leaves that bucket and its blank date does not yet make it «checked»;
- the CSV line for row 12 includes both manager type and manager name (`altro,Agrorinasce`);
- the manager cell in the printable list is cell index 4 (0-based) after N, name, place, state.

**Follow-up after the fresh-eyes audit (27 Dec 2026, recorded in R8).** The read-only `verificatore` audit of R7 returned PASS with no trust-breaking defects and two material gaps, fixed in R8:
- the print-list warning regression was claimed in this document but the browser print check never created an invalid row or inspected `#lista-invalid-note` in `body.print-lista` → the check now sets an invalid workers value, asserts the warning text and computed visibility in list print mode, asserts the row prints as «da correggere (vedi avvisi)», generates the one-page PDF with the warning present, then restores the row;
- CSV export did not flag which rows are invalid → the CSV now has a 13th column `Stato riga` with `valida` or `non valida (esclusa dai conteggi)` per row; tests assert both the flag on row 5 (invalid) and its exclusion from totals;
- cosmetic test/doc accuracy: the address allow-list now scans all street prefixes (`Via`, `Viale`, `Corso`, `Piazza`, …) and allows `Corso Europa` (in the study), the offline check rejects relative `<script src>` and CSS `url(...)`, the list caption now carries «non un elenco ufficiale» and tests check caption/footer, the import wording and manual-check steps were corrected.

No study number, baseline, target or gate was changed. One study inconsistency was noted but not edited (source files need the user's approval): `sistema-e-bug.md` B05 says "3 jobs in a 2022 3-asset sample", while higher-priority `cause-profonde.md` Part 1 and [S88] say 5 assets sampled, 3 valued, 3 ULA. The kit follows the claims table and [S88].

## 3. How to debug properly (run these before trusting a change)

No npm install; Node 22+ and a local Chrome/Edge are enough.

```powershell
# 1. Static, mirror invariants, pure logic and CSV/print helpers (17 checks)
node kit-beni-confiscati/verifica.mjs

# 2. Real browser end-to-end in headless Chrome/Edge (10 checks)
node kit-beni-confiscati/verifica-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `17 checks passed, 0 failed.` and `Browser: 10 checks passed, 0 failed.`

**`verifica.mjs`** extracts the single inline `<script>` and loads its `Kit` export through `new Function('module','exports', script)`. It checks:
1. single offline file: no external `src`/`href`, no `@import`, no `<link>`, no `<iframe>`, no `<img>`, no `<textarea>`, no `fetch`/`XMLHttpRequest`/`sendBeacon`/`WebSocket`, no `document.cookie`;
2. Italian shell, viewport, title, print stylesheet (`@media print`, `@page{size:A4}`), toolbar controls, `role="alert"` and `aria-live="polite"`;
3. all four sections and nav anchors (`sintesi`, `registro`, `lista`, `fonti`) and every dynamic target id exist;
4. every static button is `type="button"`; the only static input is the labelled file-import input; no email, phone, legal citation or accusatory word; no person/private fields;
5. **mirror invariants**: `STORAGE_KEY`, `VERSION`, `TOTAL = 31`, `LISTED_COUNT = 11`, `NOT_LISTED_COUNT = 20`, `DEFAULT_CHECKED = 2026-12-26`; S08/S09 base and target strings appear verbatim in `the-solution.md` §6, `cruscotto.html` and `beni-31.html`; the B05 closure test is quoted in `sistema-e-bug.md`; «16 destinati al Comune, 15 in gestione» and source codes `[S91]`, `[S87]`, `[S88]` present;
6. the 11 listed assets: names, places, source states and manager names match the table in `casapesenna-study.md` §10.3 **verbatim**; state mapping `[In uso, Da verificare, In uso, In uso, Inattivo, In uso, In uso, In uso, Da verificare, Inattivo, Inattivo]`; manager type Agrorinasce only on rows 4, 10, 11; rows 12–31 start blank with no source and no workers; every prefilled asset name/place/manager exists as a string in the study file;
7. no invented addresses: every «Via …» in the page is one of the seven study addresses; public areas (19,800 m², 750 m², 500 m²) present; no prefilled worker number; no worker total shown as zero;
8. single versioned storage key; no other kit's key; never `localStorage.clear`; `confirm`-guarded clear removes only its own key through one helper; backup validation called before import;
9. `num` / `canonicalNumber`: dot/comma numbers, zero, junk and blanks; non-numeric becomes blank, never 0;
10. validation: workers blank allowed (non pubblicato), `0` valid, integers 0–99,999 only, negative/too-large/non-integer/junk flagged; dates strict ISO with real calendar (2026-02-30 and 26/12/2026 rejected); enums strict;
11. row errors: blank row valid; any fact (workers, note, checked date) needs a source; empty name/place/manager name/source state flagged; invalid enum/workers/date each flagged;
12. default state: 11 prefilled, 20 blank, version 1, 6 In uso / 3 Inattivo / 22 Da verificare, no workers, `rowDefault` only prefills 1–11;
13. `normalizeState`: junk dropped, worker numbers canonicalised as strings, comma decimals kept and still flagged, junk numbers blank, duplicate `n` last valid wins, missing rows blank (not prefilled), junk input falls back to default;
14. `isValidBackup`: only version 1 with 31 unique rows numbered 1–31 and object rows; extra top-level fields tolerated;
15. `rowSummary`: initial counts (checked 11, active 6, inactive 3, to verify 22, workers total `null`, published rows 0, missing 31); published-only sum with explicit zero; checked date count; all-zero is data; invalid rows excluded from every count and total; source-missing rows excluded with a warning in words;
16. `printRows`: always 31 rows, group split 11/20, thousands formatting, blank = «non pubblicato», invalid row printed as «da correggere (vedi avvisi)» with `—`;
17. CSV: `csvCell` formula guard on `= + - @` and tab, quoting of comma/quote/newline, CRLF only, header and generated date, 31 data lines in order with 11 listed + 20 not listed, per-row `Stato riga` flag (`valida` / `non valida (esclusa dai conteggi)`), labelled totals over valid rows only, invalid-excluded count, missing total blank, explicit zero everywhere shown as 0, S08/S09 reference lines.

**`verifica-browser.mjs`** launches headless Chrome/Edge with a temporary profile, drives it over CDP, and proves in a real page:
1. initial render: 11 listed + 20 not-listed rows, KPIs (11/31 checked, 6 active, 3 inactive / 22 to verify, workers `—`, missing 31/31, 11 listed, 20 not listed), and the 31-row printable list;
2. at a true 390 px mobile viewport (CDP device metrics) there is no page-level overflow; wide tables scroll inside their wrappers;
3. valid edits update KPIs, totals and the printable list; an explicit `0` is data, blank stays missing («non pubblicato»);
4. invalid workers are flagged (`aria-invalid`), excluded from totals and counts; fixing recovers; non-integer flagged;
5. a fact without a source code is flagged and excluded; adding the source recovers it;
6. data survives a page reload;
7. CSV file really downloaded: BOM bytes, CRLF, header with `Stato riga`, 31 rows, per-row flags, totals and formula guard;
8. JSON backup downloads; **Azzera** is confirm-guarded and removes only this key; valid import restores; a structurally invalid backup (`{version:1, rows:[]}`) is rejected without touching the data (malformed JSON and other invalid shapes are covered by the pure tests; the browser path wraps `JSON.parse` in try/catch);
9. print mode hides controls; with an invalid row the list print mode keeps the invalid-row warning and marks the row «da correggere (vedi avvisi)», then the fixed state prints cleanly; the «lista dei 31 beni» print fits **one A4 page** (`Page.printToPDF`, one page);
10. the page made no network requests and threw no JavaScript errors.

The browser checks clean up their temporary profile and download folder and kill the browser process (on Windows with `taskkill /T /F`). If no Chromium browser is found the script prints `SKIP` and exits 0.

### Manual 5-minute check before publishing a new version

1. Double-click `beni-31.html` (offline, `file://`). Title, subtitle, 4 sections. Summary shows «11 / 31» checked, «6» In uso (Inattivo 3 · Da verificare 22), «—» workers with «dato mancante su 31 righe di 31», missing «31 / 31», 11 listed, 20 not listed.
2. In **Registro**, the first table has 11 prefilled rows (1–11) with `[S87]` and `26/12/2026`; the second has 20 rows showing the literal `da verificare` in name, place, source state and manager name, `Da verificare` / `da verificare` selects, and blank workers/source/checked/note.
3. Put `2` in row 1 workers and `0` in row 3 workers: total workers becomes `2`, published rows 2, missing 29, and a note says the sample is small and not the total of the 31 assets. Clear row 1: total becomes `0`, not `—`.
4. Put `-1` or `100000` in a workers box (the `type="number"` input discards letters such as `abc`, leaving the field blank): the cell turns red (`aria-invalid`), a warning names row and field, and the row is excluded from checked/total counts until fixed.
5. Put a note on row 12 without a source: warning «manca il codice fonte», row 12 excluded from «Da verificare» (becomes 21); add `[S91]` as source and the row recovers.
6. Reload: values stay. Download CSV and JSON backup; Azzera (confirm) empties only this register; import the backup: all values return. Import a wrong file: message, data untouched.
7. Click **Stampa lista dei 31 beni (A4)**: print preview shows only the list titled «Lista dei 31 beni confiscati a Casapesenna», both groups, summary, invalid-row note if any, footer «non è un elenco ufficiale», on **1 A4 page**.
8. Mobile (DevTools 390 px): no horizontal page scroll; the wide register tables scroll inside their own box.

### Visual/PDF inspection (26 Dec 2026)

- Screenshots via the headless Chrome CDP script (`C:\Users\db1\AppData\Local\Temp\opencode\shot-beni.mjs`, outputs in `beni-shots/`): desktop `desktop-top.png` / `desktop-full.png` (1265 × 6440) and true 390 px CDP `mobile-full.png` (390 × 9685; `document.documentElement.scrollWidth` = 390, so no page-level overflow; wide tables scroll inside wrappers). Crops were inspected: header, summary cards, the two register tables, printable list.
- `lista-31-beni.pdf`: **1 page**, A4 MediaBox 594.96 × 841.92 pt, ~3,783 characters of text; image inspected: title, 11 listed rows, 20 not-listed rows, summary line, footer and sources note all legible, controls hidden.
- `report-full.pdf`: **3 pages** A4 (MediaBox 594.96 × 841.92 pt); pages 1 and 3 inspected: header/sources/footer present, edit controls hidden, register tables fit the page; page 2 holds the table continuation.

## 4. How to debug the project, not only the page

The kit is an instrument; the project goal is 31 rows of public fact, updated every 6 months. Track two layers separately:

**Layer A — transparency milestones (controlled by the group and the town).** Register opened and shared; written request `kit-comune-aperto/richieste/05-beni-confiscati.md` sent to Agrorinasce / ANBSC / Comune and logged in the cruscotto; the 20 not-listed rows filled **only** from a public list or an official answer with a source code and date; row states 2 and 9 confirmed with Agrorinasce; the published-worker total replaced by a published figure; list reprinted as a one-page A4 handout; register re-checked every 6 months (S09 target).

**Layer B — outcomes (shared with Agrorinasce and the town; slower).** An asset active with named jobs; workers on Casapesenna assets now (the 2022 sample figure is 3 ULA in 5 assets, not today's total); jobs held by residents; the paid jobs plan waits on the money test in `cause-profonde.md` Part 4.

**Debug questions when a row or total looks wrong, in this order:**
1. Is it a data-entry error? (workers non-integer/out of range, invalid ISO date, invalid enum — flagged and excluded, never coerced)
2. Is it a source error? (missing source code on a fact-bearing row; wrong asset name/place vs `[S87]`; a number copied from the 2022 sample into a row)
3. Is it a definition error? (In uso vs Inattivo vs Da verificare mapping; worker total is only over published values, never an estimate of the 31)
4. Is it a missing-data failure? (blank = «non pubblicato», not 0 and not success; total `—` when nothing is published)
5. Is it a privacy/allegation error? (no private-home addresses beyond the official list, no names of private people, no accusatory words; the three confiscating names appear only inside the public asset references as published in `[S87]`)

## 5. Known limits and next improvements

- **Only 11 of 31 rows have public details in the study.** The other 20 start «da verificare»; the study does not publish their names, places or states. The kit deliberately does not guess. Filling them requires a public list or written answer (`05-beni-confiscati.md`).
- **Workers today are not published anywhere in the study.** The default total is `—` and missing count 31. The 2022 SI.VALUTA figure (3 ULA in a 5-asset sample, 3 valued, 1.0 per valued asset) is **not** assignable to any row and is not used as a current total; the page and guide say so. The 2022 sample covered 5 of 31 assets, so it is not the total for the town.
- **State mapping is ours, source-preserving.** «Inattivo» groups «Works in progress» and «In design» (the study calls these assets empty or not active); rows 2 and 9 stay «Da verificare» because the source wording is missing or contradictory. The original wording is always shown in «Stato nella fonte». Ask Agrorinasce or the Comune before changing them.
- **The page is not an official list.** It is a civic-group working register («pagina del gruppo civico, non un elenco ufficiale»); the official lists remain `[S87]` and `[S91]`.
- **`localStorage` is per browser/device.** One named owner updates and publishes CSV/JSON/A4; moving devices means backup JSON. No sync, by design (offline).
- **One free-text field per row (Note).** It is meant for public, sourced facts only; the page warns not to enter private names, phones, emails or home addresses. There is no encryption: anyone with the device profile can read the data.
- **Invalid rows are excluded, not corrected.** A row with any invalid field is counted in the «righe non valide» warning and left out of every aggregate; its printed line says «da correggere (vedi avvisi)».
- **Print is 1 A4 page for the list** with the default data and short values; very long names/notes typed by a user may wrap and add lines, so check the print preview. The full report was 3 A4 pages with default data.
- **Baselines and targets are frozen at December 2026** ([S87] consulted 26 Dec 2026; [S91] October 2023; [S88] June 2022). If the study updates a baseline, `verifica.mjs` fails until both the study and the page are updated deliberately.
- **No real use yet (Level 2 proof pending).** The kit is tested with sample data only; no request has been sent and no real row has been filled. Sending the ask and recording official answers is the next real-world step.
