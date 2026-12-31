# Misurare — the numbers to publish every month

*Kit "Differenziata 75". [S#] = `docs/casapesenna-study.md`; [D#] = `docs/deeper-4.md`. All numbers below are public 2025 data unless they say "calcolato" (my own arithmetic) or "stima" (a rough figure).*

---

## 1. The baseline (2025): what we know, what we don't

| Item / Voce | Value / Valore | Where it comes from |
|---|---|---|
| Population / Popolazione | **7,427** | ISTAT [S1] |
| Separate collection / Raccolta differenziata | **58.77%** (2025) | Regione Campania/ORGR data [S12] |
| Waste per resident / Rifiuti per abitante | **571 kg** per year (2025) | Regione Campania/ORGR data [S12]; check: 4,237,650 ÷ 7,427 = 570.57 → 571 |
| Total waste / Rifiuti totali | **4,237,650 kg** per year (2025) | Regione Campania/ORGR data [S12] |
| Mixed waste / Rifiuti non separati | **1,747,040 kg** per year (41.23%) | working baseline figure used in this kit; cross-check: 1,747,040 ÷ 4,237,650 = 41.23% |
| Separate waste / Raccolta differenziata | **2,490,610 kg** per year (58.7734%, shown as 58.77%) | calculated: 4,237,650 − 1,747,040 = 2,490,610; 2,490,610 ÷ 4,237,650 = 58.7734% |
| Service cost per resident / Costo del servizio per abitante | **not published** at 26 Dec 2026 / *non pubblicato* | ask the treasurer (piano finanziario TARI, bilancio) |
| Yearly bill (town total) / Spesa annua del servizio | **not published** at 26 Dec 2026 / *non pubblicato* | ask the treasurer (piano finanziario TARI, bilancio) |
| Paid share of TARI / Quota pagata della TARI | **not published** at 26 Dec 2026 / *non pubblicato* | ask the treasurer (rendiconto, annual collection report) |
| San Cipriano d'Aversa, same year | **75.03%** (2025) | [S14]; model: [S107] |

**The yearly bill:** we cannot state a figure today. Ask the treasurer for the "piano finanziario TARI" and the last "bilancio di previsione/consuntivo" line for waste. Until then, write "non pubblicato". Do not guess.

---

## 2. The arithmetic to reach 75%

Use the official 2025 total, **4,237,650 kg** per year [S12]. Hold the total still (good: less waste means the target moves lower too). The source rate is rounded to two decimals, so the kilogram split below uses the baseline kg figures, not 58.77% × total.

- Today: **2,490,610 kg** separate (58.77% rounded) + **1,747,040 kg** mixed (41.23% rounded) = 4,237,650 kg.
- Target 65% (month 24): 4,237,650 × 0.65 = **2,754,472.5 kg** separate ≈ **2.75 million kg**; rounded split **2,754,473 kg** separate and **1,483,177 kg** mixed. Need **+263,863 kg** more separated than today.
- Target 75% (month 48): 4,237,650 × 0.75 = **3,178,237.5 kg** separate ≈ **3.18 million kg**; rounded split **3,178,238 kg** separate and **1,059,412 kg** mixed. Need **+687,628 kg** more separated (about **+27.6%** on today's 2,490,610 kg).
- Mixed in one line: **from 1,747,040 kg to 1,059,412 kg** per year. That is **−687,628 kg** mixed, about **−39.4%**.
- In tonnes: mixed falls from about **1,747 t/year** (about 146 t/month) to about **1,059 t/year** (about 88 t/month).
- Per resident (total still 570.57 kg): separate 335.3 kg → 427.9 kg at 75%; mixed 235.2 kg → 142.6 kg.

*Check:* 3,178,238 + 1,059,412 = 4,237,650. Good. At 65%: 2,754,473 + 1,483,177 = 4,237,650. Good.

---

## 3. What pay-as-you-throw could save (a rough figure, not a 75% saving)

The evidence: introducing pay-as-you-throw in Emilia-Romagna saved about **€130 per resident per year** in energy and environmental spending, in the model of that study [D52]. It is a saving from the tariff design (PAYT), not a guaranteed saving from reaching 75% separate collection.

- Arithmetic: 130 × 7,427 = **€965,510 per year** ≈ **€0.97 million per year**. This is a potential order of magnitude if a full PAYT scheme is introduced, not an amount attached to the 75% milestone.
- Say it honestly: "a rough figure from a study in another region; not a quote for Casapesenna; no promise on the bill; not a saving from the 75% target alone". The real saving depends on the contract, the tariff and the plant costs.
- If you want a per-family figure, do not invent one: it depends on household size and on the town's tariff. Ask the treasurer for "TARI media per famiglia".

---

## 4. The monthly table to update by hand

Copy this table. One row per month; write the year under the heading. Take numbers from the contractor's monthly report (ask the town) or from the EDA. If a number is missing, write **"non disponibile"** (in the HTML table, leave the cell empty).

**Anno / Year:** __________

| Mese | Differenziata % | kg per abitante | Ritiri saltati (n.) | Segnalazioni (n.) | Note |
|---|---|---|---|---|---|
| Gen [anno] | | | | | |
| Feb | | | | | |
| Mar | | | | | |
| Apr | | | | | |
| Mag | | | | | |
| Giu | | | | | |
| Lug | | | | | |
| Ago | | | | | |
| Set | | | | | |
| Ott | | | | | |
| Nov | | | | | |
| Dic | | | | | |

The same table is in `pagina-dati.html`: choose the year, type the numbers (the service cost per resident for that year goes in the field above the table), and it saves them in the browser, exports a CSV and prints an A4 copy with the table and the sources. Invalid entries (for example a share above 100) are highlighted and excluded from the averages.

---

## 4b. The two initial zones (`zone.html`)

The rollout starts with door-to-door in **two initial zones**, then the rest of the town. `zone.html` is a separate offline companion page (same single-file kit rules) that tracks those two zones month by month; `pagina-dati.html` keeps the town totals and its own storage (`casapesenna-dati-rifiuti-v2-<year>`). The zone page uses one versioned key, `casapesenna-zone-rifiuti-v1`, and never touches the town page's data.

For each zone: an optional name (max 60 characters, for example «Centro»; never a household name) and a start date (`YYYY-MM-DD`). A zone is **active** when its start date is a valid date; an invalid date is flagged and the zone counts as not active. Monthly rows per zone (12 rows for the selected year):

| Column | Allowed values | Notes |
|---|---|---|
| utenze/famiglie (users/households) | integer 0–99,999 | count of users or households in the zone, never names |
| Differenziata % | 0–100, decimals ok | separate collection in the zone |
| Ritiri saltati (missed pickups) | integer 0–9,999 | yearly total in the footer |
| Segnalazioni (reports) | integer 0–9,999 | yearly total in the footer |
| Note | text up to 240 characters | no names, addresses or personal data |

Blank means "dato mancante", never zero; 0 is a valid measured value. Invalid values are highlighted, listed in a warning and excluded from averages and totals. Every zone footer shows the simple average of filled months for users and share, and the yearly totals for missed pickups and reports.

**KPIs and reports view.** The summary shows how many zones are active (0–2), and for each zone the latest valid monthly share compared with the **65% target at month 24** (gap in points; from 65% up it shows the gap to 75% at month 48). A fourth card and the "Segnalazioni e ritiri saltati" table show, month by month and zone by zone, missed pickups and reports, with yearly totals and a per-zone sentence separating zero from missing data. The town totals stay on `pagina-dati.html`; the zone figures are entered by whoever uses the page and are not an official town figure.

**Targets still apply:** 65% or more at month 24; 72–75% at month 48; below 63% at month 24 the project must be stopped or redesigned. A zone page does not replace the town total and does not change the target.

**Export, backup and print.** CSV downloads both zones for the selected year (UTF-8 BOM, CRLF, quoting, formula guard); JSON backup downloads the whole zone state (both zones, all years) and a validated import rejects a bad file without touching current data; clear asks for confirmation and removes only `casapesenna-zone-rifiuti-v1`; print is A4 (toolbar, status, warnings and year selector hidden; the two zones stack) and the page works at 390 px with tables scrolling inside their boxes.

---

## 5. Where each monthly number comes from

| Number | Who has it | Ask in writing | If no answer |
|---|---|---|---|
| Separate collection % (monthly) | Contractor (monthly report); town environment office; EDA | Town environment office, PEC `comune.casapesenna@pec.it`, then EDA `edacaserta@pec.it` | Use the regional yearly figure ([S12]) and write "dato mensile chiesto il … — non ricevuto" |
| kg per resident (monthly) | Same: total kg ÷ population 7,427 | Same | Same |
| Missed pickups per month | Contractor's report; the town's protocol and URP; our volunteers' count | Protocol office; ask for the number of reports per month | Publish our count: "conteggio volontari, non dato ufficiale" |
| Complaints / segnalazioni | Town protocol and URP (public offices); the contractor's call centre | Protocol office: "numero di segnalazioni rifiuti ricevute nel mese" | Our own list, labelled as that |
| Cost per resident | Town treasurer (piano finanziario TARI, bilancio) | Treasurer, with the mayor letter | Write "non pubblicato" |
| Tonnes to landfill / to the plant | Contractor's data; EDA | EDA with the contract facts | Publish the mixed kg and write "tonnellate = kg ÷ 1000" |
| Isola ecologica: hours and deliveries | Agrorinasce; town office | Agrorinasce / town | Ask at the meeting; publish what you heard with the date |

**Regional data, yearly:** ORGR / Regione Campania publishes the yearly separate % and kg per resident per town (the 2025 figures we use: 58.77%, 571 kg [S12]). Use it for the yearly check, and the regional path to San Cipriano's numbers [S14].

**The source of the €130 figure:** [D52], a study on Emilia-Romagna. It is not a town figure.

---

## 6. The proof list (4 numbers for the monthly page)

These are the four numbers that show whether the service works:

1. **Missed pickups per month** (count; from the contractor or our volunteers).
2. **Complaints/segnalazioni per month** (count; from the town protocol office and the contractor).
3. **Cost per resident** (euro per year; from the treasurer; today "non pubblicato").
4. **Tonnes of mixed waste to the plant** (t/year = mixed kg ÷ 1000; today about 1,750 t).

Plus the two summary numbers: **separate %** and **kg per resident**.

**Rules for the page:**

- Every number has a source, a year and a "last updated" date.
- If a number is missing, write "non disponibile" and the date it was asked for. The gap itself is information.
- Never publish personal data (names, addresses of people who complain).
- If the town publishes different numbers, show both: "Comune: X — nostri dati: Y", and ask to reconcile.

---

## 7. Targets and checkpoints

| When | Target | What it means in kg/year (official total held at 4,237,650 kg) |
|---|---|---|
| Month 0 (2025 baseline) | 58.77% (rounded) | 2,490,610 kg separate; 1,747,040 kg mixed |
| Month 24 | **65%** | 2,754,473 kg separate; 1,483,177 kg mixed (rounded) |
| Month 48 | **75%** | 3,178,238 kg separate; 1,059,412 kg mixed (rounded) |

These checkpoints follow the master plan, `the-solution.md` §3 (Project 1: 24 months for 65% or more; 48 months for 72–75%) and §9. If after **24 months** the separate % is below 63%, the project is failing: say it publicly and stop or redesign it (`the-solution.md` §9). At 60 months, below 65% means the plan failed on this point. If a month is missing, write "non disponibile" — do not interpolate.
