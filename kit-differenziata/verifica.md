# Differenziata 75 — what "correct" means and how to debug it

*26 December 2026. Companion to `pagina-dati.html`, `misurare.md` and `piano-30-90-giorni.md`. Master plan: `the-solution.md` §3 (Project 1) and §9.*

## 1. The goal

**The town goal (`how-it-could-be-solved.md`).** Turn Casapesenna into a town where a skilled young person can stay, work legally and be proud. Measure it; do not declare it. The bottleneck is local institutional capacity, joined with a low tax base and low trust. The first lever is **"finish and publish"**: choose small things, finish them, publish before-and-after facts.

**Why waste is Project 1.** It is the daily service the town already pays for through TARI (environment mission: €4.3m, 40% of 2025 spending), the target is clear and legal (65%), and the neighbour San Cipriano d'Aversa reaches 75.03% with door-to-door collection. The town does not control the contract alone: the EDA/ATO does, and the province-wide 15-year tender was declared deserted on 9 December 2026. So the first job is to get the contract facts and a written route, not to promise a date.

**The kit goal.** Make the waste project run on verifiable numbers:

| What | Value | Source |
|---|---|---|
| Baseline separate collection, 2025 | **58.77%**; 2,490,610 kg separate out of 4,237,650 kg total; 571 kg per resident | Regione Campania/ORGR [S12] |
| Month 24 checkpoint | **65% or more** (2,754,473 kg separate; 1,483,177 kg mixed) | `the-solution.md` §3 |
| Month 48 checkpoint | **72–75%** (at 75%: 3,178,238 kg separate; 1,059,412 kg mixed) | `the-solution.md` §3 |
| Stop/redesign rule | Below **63% at month 24** (not month 12) | `the-solution.md` §9 |
| Publish every month | separate %, kg per resident, missed pickups, reports (segnalazioni), cost per resident | `misurare.md` §6 |
| First asks | contract end date and value, TARI plan/cost per resident, position after the deserted tender, San Cipriano model | `lettera-sindaco.md`, `lettera-ato.md` |

`pagina-dati.html` is the public, offline-capable data page. It must be true, honest about uncertainty, hard to break with bad input, durable across years, self-contained (no network/tracking), and readable on a phone and in print.

## 2. What was wrong, and what is fixed

| Defect found on 26 Dec 2026 | Why it mattered | Fix |
|---|---|---|
| Kit used **4,237,040 kg** total and **2,490,000 kg** separate. Source [S12] says **4,237,650 kg** total; with 1,747,040 kg mixed, separate is **2,490,610 kg** (58.7734%, rounded 58.77%). | Every target kg on the page and in `misurare.md` was slightly wrong; the kit contradicted its own source. | Correct baseline and all splits: 65% → 2,754,473 / 1,483,177 kg; 75% → 3,178,238 / 1,059,412 kg. |
| Targets were 65% at **month 12** and 75% at **month 24**; stop rule said below 63% after **12 months**. | Contradicted the master plan (`the-solution.md`: 65% at 24 months, 72–75% at 48 months, stop at 24 months below 63%). It set the project up to be declared a failure before the contract route can work. | All kit files now use 24 / 48 months and the month-24 stop rule. |
| "Risparmio stimato al 75%" implied the €965,510 comes from reaching 75%. | [D52] estimates a saving from introducing **pay-as-you-throw**, not from the 75% milestone alone. Overclaim. | Relabelled "Risparmio stimato con tariffa puntuale", with explicit caveat; `misurare.md` §3 corrected. |
| HTML monthly table had no **Segnalazioni** column, while `misurare.md` did; **cost per resident** had no field on the page. | The page could not hold two of its own four proof numbers. | Added reports column + total; added annual cost-per-resident field and card (`non pubblicato` until filled). |
| Monthly table had no year; one fixed `localStorage` key. | Entering 2027 would overwrite 2026; not usable for a 24–48 month project. | Per-year data (`casapesenna-dati-rifiuti-v2-<year>`), year selector, last-used year remembered, legacy v1 data migrated for 2026; clear removes only the selected year. |
| No validation: shares >100%, negative pickups and decimals in counts were accepted into averages. | A typo could produce a published figure above 100% or a false "target reached". | Ranges/integers enforced for share, kg, missed, reports, cost; invalid cells flagged red, excluded from averages, listed in a warning; zero is still a valid value. |
| Data trapped in the browser; no export. | A volunteer could lose months of data by clearing browser storage. | Added **CSV download** per year (BOM, escaped notes, guard against spreadsheet-formula injection, cost row). Print and CSV flush unsaved edits. |
| Progress bar `aria-label` stayed at 58.77% after data entry. | Screen-reader users got stale information. | Proper `role="progressbar"` with live `aria-valuenow` / `aria-valuetext`. |
| Print included the status line ("Pronto / Ready"); docs claimed it "prints one page". | A printed public copy carried UI noise and a false claim. | Status hidden in print. Print is an A4 copy with table + sources (usually two pages); wording corrected in `misurare.md` and `piano-30-90-giorni.md`. |

## 3. How to debug properly (run these before trusting a change)

No npm install; Node 22+ and a local Chrome/Edge are enough.

```powershell
# 1. Arithmetic, input validation, aggregation, CSV, cross-file consistency (18 checks)
node kit-differenziata/verifica.mjs

# 2. Real browser end-to-end in headless Chrome/Edge (10 checks)
node kit-differenziata/verifica-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `18 checks passed, 0 failed.` and `Browser: 10 checks passed, 0 failed.`

What the browser test proves, in a fresh profile with no network:

- legacy `v1` data migrates into the 2026 record and comma decimals are canonicalised (`59,5` → input `59.5`);
- initial render, corrected cards, `Pronto / Ready`, no JS errors, no external requests;
- valid entries update averages/totals, last-point text, progress bar ARIA;
- data survives a page reload;
- invalid entries (share 120, kg 5000, missed −2, reports 1.5, cost 20000) are flagged, excluded from every aggregate, and recover when fixed;
- CSV file is really downloaded and contains the row, escaped note and cost;
- switching to 2027 keeps 2026 untouched, an empty year falls back to the 2025 baseline, last-used year is remembered after reload;
- clearing one year does not touch the other;
- at a 390px mobile viewport there is no page-level horizontal overflow; the wide table scrolls inside its wrapper.

### Manual 5-minute check before publishing a new version

1. Double-click `pagina-dati.html` (it must work offline; `file://`).
2. Enter January: 60 / 500 / 3 / 2 and a note with a comma and quotes. Footer shows `60,00%`, `500 kg`, `3`, `2`; last-point text names January; status says saved.
3. Reload the page: values are still there.
4. Enter `120` in February's share: cell turns red, warning names February, footer and progress bar do not move. Fix it to `65.5`: warning clears, target text says 65% reached and 9.50 points to 75%.
5. Change year to next year: empty table, baseline bar; enter one value; return to the previous year; both years intact.
6. Print preview: no buttons, no status line; year appears in the table caption; cost appears in the card if entered. Mobile view: table scrolls sideways inside its box, cards stack.
7. Run both scripts above. If you add a new number or target, add a source code, year and "last updated" date, and update the tests.

## 4. How to debug the project, not only the page

The page is an instrument; the project succeeds or fails on delivery. Track two layers separately so a slow contract does not look like a broken website:

**Layer A — transparency milestones (controlled by the group/town).** Monthly table published for 24 months; written request and protocol number; 5 answers recorded; contract end date and TARI cost obtained or formally refused; council question filed; CSV/print available; every number has source + date. Review monthly; these are the 12-month checkpoints in `the-solution.md` §9.

**Layer B — service outcomes (shared with EDA/contractor, slower).** Separate %; kg per resident; missed pickups; reports; cost per resident; tonnes of mixed waste to plant; door-to-door zones started. Checkpoints: month 24 ≥65% (below 63% → stop/redesign); month 48 72–75%; month 60 below 65% → declare failure on this point. Do not fill missing months by interpolation; write "non disponibile" and the date asked.

**Debug questions when a number looks wrong, in this order:**
1. Is it a data-entry error? (warning, range, sum vs. separate + mixed = total)
2. Is it a definition error? (rounding: 58.77% is rounded; use kg for exact splits; annual cost vs. monthly)
3. Is it a source error? (primary Burc/ORGR table, year, population 7,427 vs ISTAT 7,314)
4. Is it a service failure or a missing-data failure? (never treat "not published" as zero or as success)
5. Is it a timeline error? (contracts and EDA route take months/years; compare against the master-plan milestone, not against hope)

## 5. Known limits and next improvements

- **One browser owns the data.** `localStorage` is per device/profile. For now one named owner updates and publishes the printed/CSV copy. If several volunteers will enter data, the next step is a hosted form/JSON import-export or a shared spreadsheet export; do not pretend the page syncs between devices.
- **No rolling 12-month view.** The table is per calendar year (which is what the target years need). A rolling view can be computed from CSV.
- **Cost is annual, not monthly.** The page stores one cost per resident per year; monthly service cost needs contract data the town has not published.
- **Tonnes to plant** are not entered separately; once total monthly kg is available, add it rather than estimating from percentages.
- **"Differenziata 75" name**: 75% is the month-48 goal (72–75% at 48 months in the master plan). Keep the name, but never present 75% as a 24-month promise.
- **External facts age.** Contacts, tender status and Burc data were read on 26 Dec 2026. Re-check before sending letters; update the date in the footer when public numbers change.

## 6. The zone companion page (`zone.html`)

`zone.html` (added in R19, C10) is the companion page for the two initial door-to-door zones. It is a separate single offline file with the same kit contract as `pagina-dati.html`, and it never modifies the town page's behaviour or its storage key (`casapesenna-dati-rifiuti-v2-*`). The zone page stores everything under one versioned key, `casapesenna-zone-rifiuti-v1`:

```
{ version: 1,
  zones: { z1: { name, start }, z2: { name, start } },
  years: { "2026": { z1: [12 monthly rows], z2: [12 monthly rows] } },
  lastYear: 2026, updatedAt: "..." }
```

**What the page does.** Two zone columns: optional zone name (max 60 characters), start date (a zone is active when the date is a valid `YYYY-MM-DD`), then 12 monthly rows per zone with users/households (integer 0–99,999), separate % (0–100, decimals allowed), missed pickups (integer 0–9,999), reports (integer 0–9,999) and a note (max 240 characters). Summary cards show active zones (0–2), the latest valid share per zone against the 65% target at month 24 (then the gap to 75% at month 48), and yearly reports / missed pickups. A separate reports view shows missed pickups and reports month by month and zone by zone, with 0 as a real value and «—» for missing data. Town totals stay on `pagina-dati.html`. Targets mirror the study: 65% or more at month 24, 72–75% at month 48, stop or redesign below 63% at month 24. CSV (BOM, CRLF, quoting, formula guard on notes and zone names), JSON backup / validated import, confirm-guarded clear that removes only its key, A4 print, 390 px mobile, labelled inputs, `aria-invalid`, live warnings and status.

**Defects found and fixed while building (R19).**

| Defect | Why it mattered | Fix |
|---|---|---|
| Browser `<input type="date">` silently blanks an impossible saved date (for example `2026-02-31` from an imported backup) | A bad stored start date could look blank instead of being flagged, or could make a zone look active from raw string checks | Pure `isValidDate` + `zoneFieldError` validate any non-empty start; the UI flags the input with `aria-invalid`, lists the error and counts the zone as not active; the browser test seeds a bad stored date and checks the flag and recovery |
| Zone settings are shared across years while monthly rows are per year | Rebuilding or clearing one year must not drop the zone names or start dates, and active counts must stay consistent across years | State split into global `zones` and per-year `years[YYYY].z1/z2`; clear removes only the key; year switch keeps both; tested in the browser |
| A missing reports count could be shown as zero if the other zone had data | Mixing missing and zero would break the honesty rule | Totals stay `null` until at least one valid value exists; the summary reports missing and zero in words; tested in pure and browser suites |
| Reports view needed to distinguish zero reports from no data | «0 segnalazioni» is a fact; blank is a gap | Per-month cells show `0` vs `—`; the per-zone sentence says «nessuna segnalazione registrata nei mesi inseriti» only when valid zeros exist |
| A companion page could accidentally reuse or clear the town page's key | Data loss across the kit | Own key `casapesenna-zone-rifiuti-v1`; test scans the script for all other kit keys, checks there is no `localStorage.clear`, and that only its own key is removed |
| At 1280 px the two zone tables needed inner scrolling and clipped the Note column; fixed table widths also overlapped long headers | A volunteer on a normal desktop could not see all fields or headers | Wider page (`max-width:1200px`), fixed column widths with header wrapping, `min-width:520px` only for narrow screens; desktop viewport check asserts two zones sit side by side and each table fits its wrapper; mobile still scrolls inside its wrapper |
| In print, a long note was cut off inside the one-line input and a zone table split across pages with an orphan footer | The printed record could lose part of a note or look broken | A print-only wrapping note span replaces the note input in print; each zone block avoids page breaks; print check asserts note input hidden and print note visible; visual proof PDF (3 A4 pages) inspected |

**How to debug properly.**

```powershell
# zone page static + pure logic (21 checks)
node kit-differenziata/verifica-zone.mjs

# zone page real browser end-to-end in headless Chrome/Edge (13 checks)
node kit-differenziata/verifica-zone-browser.mjs
# optional: set CHROME_PATH if the browser is installed elsewhere
```

Expected: `21 checks passed, 0 failed.` and `Browser: 13 checks passed, 0 failed.`

What the zone browser test proves, in a fresh profile with no network:

- initial page renders empty zones, missing KPIs, blank rows and no invented zeros (12 rows × 5 inputs per zone, empty footers, reports table with 12 rows, no textarea, every button `type="button"`, labels on all inputs);
- at 390 px: no page-level overflow (document, body, cards, zones), zones stack, each zone table scrolls inside its wrapper; then at 1280 px: zones sit side by side and both tables fit their wrappers without hidden columns;
- zone name and valid start date activate a zone (0 → 1 → 2), labels follow in titles, captions and reports headers, and an over-long name is flagged and recovers;
- valid entries update zone averages, yearly totals, latest share and target text, the reports card and the per-month reports view;
- invalid entries (users 1.5, share 120, missed −2, reports 1.5, note 241 characters) are flagged, excluded from aggregates and recover when fixed;
- fixing entries clears the warning, reaches the 75% target text, and blanks restore «dato mancante» / «—» instead of zero;
- data and zone settings survive a reload; an invalid stored start date is flagged on load and recovers;
- year switch keeps separate monthly rows per year, shares zone settings, remembers the last year and does not touch the other year;
- CSV download contains both zones, zone settings, escaped names/notes, zeros, blanks and totals;
- JSON backup downloads; cancelled clear leaves data intact; confirmed clear removes only this kit key; valid import restores data; invalid import is rejected without touching current data;
- print media hides toolbar, status, warning, nav and year selector, stacks the zones, removes input borders, hides the note input in favour of the wrapping print note, and `Page.printToPDF` yields an A4 portrait PDF (page count and MediaBox checked);
- no external network requests and no JavaScript errors.

### Manual 5-minute check for `zone.html`

1. Double-click `zone.html` offline. Summary shows «0 di 2» active and «dato mancante».
2. Enter zone 1 name «Centro» and start date 2026-01-15; badge says «Zona attiva», summary says «1 di 2».
3. Enter January for zone 1: 120 / 60 / 3 / 2 and a note with comma and quotes. Footer shows 120 / 60,00% / 3 / 2; reports view shows 2 reports and 3 missed pickups.
4. Reload: values and zone settings are still there.
5. Enter 120 in February share and 241 characters in a note: cells turn red, warning names the zone and month, totals do not move; fix them to 65.5 and a short note: warning clears, target text says 65% reached and 10 points to 75%.
6. Switch to the next year: empty rows, same zone settings; enter one value; switch back: both years intact.
7. Print preview: no buttons/status/warning; two zones stacked; A4. At phone width (390 px) the zones stack and tables scroll sideways inside their box.
8. Run both zone scripts; expected counts above.
