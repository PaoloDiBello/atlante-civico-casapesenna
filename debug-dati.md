# Casapesenna: debug data (round 5, Part A)

*Hard data from official open sources. 26 December 2026. Simple English.*

**Labels used:** **FOUND** = a number in a public source (link and year given). **NOT FOUND** = searched and not found. **INFERRED** = our own arithmetic from found numbers. **ASSUMPTION** = a guess, marked as such.

**How the budget data was read (important).** The official BDAP portal (OpenBDAP, Ministry of Economy and Finance) shows budget data only through an interactive application. We could not extract a plain table from it. The budget numbers below come from two places:
1. **Delibo town pages** (accessed 26 December 2026), which state that they are built on OpenBDAP data: the 2025 final accounts (*rendiconto*) and the 2026 budget sent by the town. Delibo says its data were updated on 1 December 2026.
2. **The town's own council minutes of 10 June 2026** (Delibera del Consiglio Comunale n. 10), which approve the 2025 *rendiconto*. We read the PDF of that act through Delibo. The mayor and councillors quote the same 2025 accounts.

Where these sources differ, both numbers are shown. This is an access limit, not an official BDAP export. The old third-party figures [S84] differ from the new ones and are shown at the end of table 1.

---

## A1. The town's money

### A1.1 Final accounts 2025 (*rendiconto 2025*)

| Item | 2025 | Label | Source |
|---|---|---|---|
| Final accounts approved | Council, 10 June 2026 (Delibera C.C. n. 10) | FOUND | Council minutes; Delibo |
| Current revenue | €5.8m (€775 per resident) | FOUND | OpenBDAP via Delibo, 2025 |
| — own taxes (IMU, TARI, IRPEF surcharge, others) | €3.3m (€443 per resident); **28% of all revenue**; **57% of current revenue** (our division) | FOUND / share of current revenue INFERRED | OpenBDAP via Delibo, 2025 |
| — Fondo di solidarietà comunale | €825k (7% of all revenue) | FOUND | OpenBDAP via Delibo, 2025 |
| — transfers from State, Region, others | €1.2m (10%) | FOUND | OpenBDAP via Delibo, 2025 |
| — fees and own service revenue | €363k (3%) | FOUND | OpenBDAP via Delibo, 2025 |
| — fines | €81k (1%) | FOUND | OpenBDAP via Delibo, 2025 |
| Capital revenue | €5.9m (€799 per resident): investment grants €5.7m (49% of all revenue), building permits €120k, sales and other €140k | FOUND | OpenBDAP via Delibo, 2025 |
| Current spending | €4.7m (€629 per resident): staff €1.1m, goods and services €3m, transfers €186k, interest €148k | FOUND | OpenBDAP via Delibo, 2025 |
| Investment spending | €5.5m (€736 per resident) | FOUND | OpenBDAP via Delibo, 2025 |
| Debt capital repayments | €482k (€65 per resident) | FOUND | OpenBDAP via Delibo, 2025 |
| Spending by mission (all, current + investment) | Environment/waste/land €4.3m (40%, €576 per resident); school €2.4m (22%); administration €1.8m (17%); roads €612k; debt €482k; local police €340k; social €274k; planning €256k; culture €133k; youth/sport €39k; tourism €29k; economic development €4.2k | FOUND | OpenBDAP via Delibo, 2025 |
| TARI and IMU split of revenue | — | **NOT FOUND** | see A2 |
| Number of staff | — | **NOT FOUND** | see A1.4 |
| Staff cost | €1.1m; **34.9% of current spending** | FOUND (cost) | OpenBDAP via Delibo, 2025 |

**Note on a different tax figure.** In the same council debate the mayor said 2025 tax revenue was **€4.112m** and current spending in title 1 about €4.6m. Delibo/OpenBDAP gives own taxes of **€3.3m**. The two figures differ, probably because of different classifications (for example, the Fondo di solidarietà or gross versus net). We do not choose one: both are shown. **NOT FOUND** with certainty: which definition each figure uses.

### A1.2 Debt, surplus and payments at 31 December 2025

| Item | 2025 | Label | Source |
|---|---|---|---|
| Debt stock (loans) | €6.4m (€862 per resident) | FOUND | OpenBDAP via Delibo, 2025 |
| Treasury advance still open (*fondo anticipazioni di liquidità*) | €6,314,285.72 | FOUND | Council minutes, 10 June 2026 (minority question citing the finance officer's reply) |
| Total surplus (*risultato di amministrazione*) | €14.5m | FOUND | Council minutes (mayor: "14 million and a half"); Delibo: €14.5m |
| — free (spendable) part | €2.465m | FOUND | Council minutes (mayor and councillor); Delibo: €2.5m |
| — tied part | about €6m | FOUND (council minutes, rounded) | Council minutes |
| — provisioned part | about €12m (liquidity advance fund and bad-debt fund) | FOUND (council minutes, rounded; the stated parts do not add up exactly to €14.5m) | Council minutes |
| Cash at start / receipts / payments / cash at end | €779k / €8.5m / €8.1m / €1.234m | FOUND | Council minutes (mayor) |
| Credits still to collect (*residui attivi*) | €26m | FOUND | Council minutes (mayor) |
| Debts still to pay (*residui passivi*) | €13.009m ("13 million and 9") | FOUND | Council minutes (mayor) |
| Average time to pay suppliers | 126 days (law: 30 days) | FOUND | Council minutes (minority, citing the annual indicator; the mayor confirms the delay and links it to waiting for outside funds) |
| Legal cases paid (*contenzioso*) | €133,327.88 | FOUND | Council minutes (minority, citing the *rendiconto*) |
| Balance parameters V2 and V3 | negative: −€304,470.16 and −€315,009.16; the finance office says mandatory provisions cause it and a corrective variation under art. 193 TUEL is needed | FOUND | Council minutes, 10 June 2026 |
| Debt sustainability parameter P4 | "deficit" | FOUND (council minutes, minority) | Council minutes |
| "Debiti verso fornitori" €19m | Delibo shows €19m and says it is above the median. This is much larger than the €13.009m residual payables quoted in the council; the definition is not verified | FOUND as reported / interpretation NOT VERIFIED | Delibo **/bilancio** |
| 3 of 8 deficit parameters above the threshold | (5 would classify the town as structurally deficient) | FOUND | Delibo **/bilancio** |
| CDP loan renegotiation | Approved by council 25 Mar 2026 under circular 1310/2025 (renegotiation of Cassa Depositi e Prestiti loans) | FOUND | Council convocation 25 Mar 2026 |
| Facilitated settlement of uncollected revenues | Regulation approved 25 Mar 2026 under Law 199/2025 (art. 1, cc. 102–110): defines agevolata settlement of revenues not collected after injunctions | FOUND | Council convocation 25 Mar 2026 |
| Indicators | financial autonomy 64.8%; rigidity 34.1%; staff cost 34.9% of current spending; investment weight 53.6%; debt weight 10.9% | FOUND | OpenBDAP via Delibo, 2025 |

**What the mayor said about the free surplus.** He said the €14m surplus "cannot be used" because the town used a treasury advance and could not rebuild at 31/12/2025 the tied funds used as cash for current spending (council minutes, 10 June 2026). A councillor gave the same reason. This is a statement in the council, not an independent audit.

### A1.3 Forecast 2026 (approved budget 2026–2028; published 2 February 2026)

| Item | 2026 forecast | Label | Source |
|---|---|---|---|
| Current revenue | €7.8m | FOUND | OpenBDAP via Delibo, 2026 |
| Current spending | €7.4m | FOUND | OpenBDAP via Delibo, 2026 |
| 2026 budget balance (saldo) | **−€999,541** | FOUND | amministrazionicomunali.it; Delibo 2026 |
| Investment spending | €8.5m | FOUND | OpenBDAP via Delibo, 2026 |
| Capital revenue expected | €8.7m | FOUND | OpenBDAP via Delibo, 2026 |
| Biggest missions | Environment €5.7m; roads €2.4m; administration €2m; school €1.5m; youth/sport €725k | FOUND | OpenBDAP via Delibo, 2026 |

**Conflict with the old figures.** The earlier third-party source [S84] gave 2026 revenue €4.83m and spending €5.83m, and 2025 revenue €8.12m and spending €8.94m (and 7,022 residents). These figures differ from the OpenBDAP-based numbers above. The new numbers are closer to the town's own accounts and council debate; the old figures are kept only as a warning. **NOT FOUND:** an official reconciliation of the two sets.

### A1.4 Staff

| Item | Value | Label | Source |
|---|---|---|---|
| Staff cost 2025 | €1.1m; 34.9% of current spending | FOUND | OpenBDAP via Delibo, 2025 |
| Number of staff in post / posts in the staff plan (*dotazione organica*) | — | **NOT FOUND** | not in OpenBDAP/Delibo; no PIAO or staff plan PDF found on the town site in this round |
| Staff contacts on the town website | 25 contacts (office, phone, e-mail; no staff plan or vacancy data) | FOUND | [S85], accessed 26 Dec 2026 |
| Mayor's statement | the town works "despite administrative staff shortages" (*carenze di personale amministrativo*) | FOUND (statement) | Council minutes, 10 June 2026 |

### A1.5 Dissesto, riequilibrio, predissesto (official)

| Question | Answer | Label | Source |
|---|---|---|---|
| Has the town had a *dissesto*? | Yes, two: 1990 and 2012 | FOUND | Corte dei Conti, Delibera n. 15/SEZAUT/2026/FRG, 2 Oct 2026 |
| The 2012 *dissesto* | Declared 16 October 2012; **closed on 23 January 2017** ("dissesto risalente e dissesto chiuso nel 2017") | FOUND | Corte dei Conti, same report; Banca d'Italia/bancadaticomunf listing: rendiconto approved 23-01-2017 |
| Context of the 2012 *dissesto* | Council dissolved for mafia infiltration (commissioner by DPR 17 April 2012); 2011 deficit €4.190m; off-balance debts from court judgments €3.792m; inability to collect revenue | FOUND | Camera dei Deputati, 2013, Doc. XLVI n. 1 |
| Active *dissesto*, *riequilibrio* or *predissesto* in 2018–2026 | None found. Casapesenna is not among the 484 towns with an active crisis procedure at 31 Dec 2025 | FOUND | Corte dei Conti report, 2 Oct 2026 |
| Court orders / deficit | No recent court order or deficit procedure found. The town had deficits in the past (e.g. 2019, 2021 free surplus negative: see trend). In 2025: see A1.2 (V2, V3 negative; P4 deficit; legal cases paid €133k) | FOUND / NOT FOUND for a court order | Delibo trend; council minutes 10 June 2026 |

### A1.6 Trend 2016–2025 (Delibo/OpenBDAP, € millions, rounded)

| Year | Current revenue | Own taxes | Current spending | Investments | Debt | Free surplus |
|---|---|---|---|---|---|---|
| 2016 | 3.4 | 1.6 | 3.5 | 2.5 | 5.8 | 1.4 |
| 2019 | 3.5 | 1.8 | 2.8 | 2.4 | 1.9 | −1.7 |
| 2022 | 7.1 | 3.3 | 4.8 | 4.1 | 7.5 | 0.13 |
| 2023 | 5.5 | 3.0 | 4.6 | 7.5 | 7.2 | 0.23 |
| 2024 | 7.1 | 3.9 | 4.8 | 5.8 | 6.9 | 2.0 |
| 2025 | 5.8 | 3.3 | 4.7 | 5.5 | 6.4 | 2.5 |

*Label: FOUND, as reported by Delibo from OpenBDAP; not re-checked year by year against the official files.*

---

## A2. Tax collection: what the town actually collects

| Item | Value | Label | Source |
|---|---|---|---|
| Own taxes accrued 2025 | €3.3m (OpenBDAP via Delibo) / tax revenue €4.112m (mayor, council minutes) | FOUND, two definitions | OpenBDAP via Delibo; council minutes 10 June 2026 |
| Amount of TARI collected | — | **NOT FOUND** | no TARI revenue line or collection report found |
| Amount of IMU collected | — | **NOT FOUND** | same |
| TARI/IMU split of the €3.3m | — | **NOT FOUND** | Delibo TARI page says "TARI not available" for this town (tariff in a council act, not readable); TARI regulation 2023 is online but gives no revenue |
| TARI 2026 total amount | **€1,293,000** (down from €1,357,000 in 2025) | FOUND | Council deliberation of 31 Jul 2026 (TARI plan 2026–2029); MEF federalism portal |
| IMU rates 2026 | Published on the MEF federalism portal (ID 16136, approved by council 30 Dec 2025); secondary home 1.00% and others | FOUND | MEF portal; tuttocalcolo.it |
| Collection rate of TARI | — | **NOT FOUND** | no public figure |
| Treasury (tesoreria) contract 2026–2031 | **GE.TE.T. S.p.A.** won the 5-year tender (value €230,000 + VAT; CIG BA62419A8E), awarded with efficacy 8 Jun 2026; run through CUC Agrorinasce | FOUND | Agrorinasce transparency portal; town site |
| Collection rate of IMU | — | **NOT FOUND** | no public figure |
| Cash collected in 2025 against current revenue accrued | Delibo: "current revenue €5.8m … collected in the year €2.8m" (€377 per resident; Campania median on the same line €1,047 per resident). That is about 48% of current revenue accrued | INFERRED (our division; Delibo definition not fully verified) | Delibo **/bilancio**, 2025 |
| Credits still to collect at end 2025 | €26m | FOUND | Council minutes (mayor), 10 June 2026 |
| Bad-debt fund (*FCDE*) | increased compared with the previous year; the minority called it "a sign of uncertainty on collection, and on missed revenue from taxes and TARI" | FOUND (statement) | Council minutes, 10 June 2026 |
| Mayor on collection | Since 2017 the town uses an external company for tax collection, because collection "was almost impossible" and "the citizens of Casapesenna were not used to paying" | FOUND (statement, not measured) | Council minutes, 10 June 2026 |
| TARI regulation | Town TARI regulation 2023 online | FOUND | Town site (PDF) |
| IMU rates 2025 (secondary source) | luxury homes 0.6%; other buildings 1.06%; land 1.06% | FOUND (secondary, not official) | aliquota.it / comuni-italiani.it, 2025 |
| TARI cost per resident / waste service cost (PEF) | — | **NOT FOUND** | mission 09 total is €4.3m (2025, includes investments); no separate PEF found |

**Careful:** the 48% proxy is for all current revenue (State transfers, fees, fines included), not only taxes. Do not read it as the TARI collection rate. The one public tax-collection statement is the mayor's sentence above. The exact TARI and IMU collection rates remain a gap.

---

## A3. Do people leave to work? ISTAT commuting matrix, 2021 census

Source: ISTAT, "Matrice di pendolarismo per lavoro", Census 2021. Published 2 October 2025, updated 3 November 2025. Official page: istat.it (see bottom). The matrix file was read through a public mirror on GitHub (PalermoHub project, `flows.json`); town codes were mapped with the ISTAT list of comuni. Casapesenna code: 61103. Read 26 December 2026.

**What the matrix counts:** residents who are employed and go at least 3 days a week to their usual workplace, returning home daily. It **excludes** people working from home, people who do not commute daily, and people working abroad. It is 2021 data (pandemic years).

| Item | Number | Label | Source |
|---|---|---|---|
| Resident workers in the matrix (outgoing, including work inside the town) | **1,480** | FOUND | ISTAT matrix, 2021 |
| Work inside Casapesenna | **534** (36.1%) | FOUND / share INFERRED | same |
| Leave the town every day for work | **946** (63.9%) | FOUND / share INFERRED | same |
| Stay inside Caserta province (of the 946) | 700 (74%) | INFERRED | same |
| Go to another province in Campania (of the 946) | 200 (21%) | INFERRED | same |
| Go outside Campania (of the 946) | 46 (5%) | INFERRED | same |
| In-commuters from other towns | 459 (top: Casal di Principe 74, San Cipriano d'Aversa 69, San Marcellino 34, Aversa 23, Trentola Ducenta 21, Villa di Briano 21) | FOUND | same |
| Net daily outflow | 946 − 459 = 487 more leave than enter | INFERRED | same |

**Main destinations of residents who leave (all 946):**

| Destination | Residents | Label |
|---|---|---|
| Aversa | 83 | FOUND |
| San Cipriano d'Aversa | 81 | FOUND |
| Casal di Principe | 79 | FOUND |
| Naples | 65 | FOUND |
| Caserta | 47 | FOUND |
| San Marcellino | 38 | FOUND |
| Villa Literno | 38 | FOUND |
| Trentola Ducenta | 37 | FOUND |
| Villa di Briano | 27 | FOUND |
| Teverola | 23 | FOUND |
| Giugliano in Campania | 20 | FOUND |
| Castel Volturno | 19 | FOUND |
| Grazzanise | 19 | FOUND |
| Roma | 18 | FOUND |
| Santa Maria Capua Vetere | 18 | FOUND |
| Other 97 towns (together) | 334 | FOUND |
| **Abroad** | **not shown** (excluded by the matrix) | NOT FOUND |
| **Milan / the North** | **not shown** in the matrix; outside Campania only 46 people, mostly Rome 18, Formia 16, Gaeta 4; none in Milan in the data | FOUND (not present) / long-distance and non-daily commuters NOT FOUND |

**Reading:** about two in three daily commuters leave town. Most go to nearby towns (Aversa, San Cipriano, Casal di Principe) or to Naples and Caserta. The town is part of a local commuting area, not a dormitory for Milan. The 1,480 is not the total number of employed residents: remote workers, non-daily commuters and workers abroad are not in the matrix. Total employment is 36.0% of residents aged 15+ (2023) [S8].

---

## A4. Businesses (ISTAT "A misura di Comune", 2023)

Source: ISTAT, "A misura di Comune", files 12a–12f (index updated 26 May 2026; values for 2023; accessed 26 December 2026). These are rates and shares, not absolute counts. Counts marked INFERRED use our own arithmetic: density × 3.05 km² [S1].

| Item | Value | Label | Source |
|---|---|---|---|
| Local units (*unità locali*) density | 140.748 per km² (2023); 102.7 (2014) | FOUND | ISTAT 12a |
| Local units, approximate number | about **429** (140.748 × 3.05) | INFERRED | own arithmetic |
| Firms by sector (share of local units, 2023) | construction **40.79%**; traditional services 18.65%; business services 18.18%; consumer services 9.79%; manufacturing 7.46%; social services 4.90%; agriculture 0.23%; mining 0% | FOUND (shares) | ISTAT 12c |
| Approximate units by sector (if ~429) | construction ~175; traditional services ~80; business services ~78; consumer services ~42; manufacturing ~32; social services ~21; agriculture ~1 | INFERRED | own arithmetic |
| Artisan firms | 17.19% of firms; artisan workers 16.24% of workers (2023) | FOUND | ISTAT 12f |
| Approximate artisan local units | ~74 | INFERRED | own arithmetic |
| Transport as a separate sector | not shown separately (likely inside traditional services) | **NOT FOUND** | ISTAT 12c |
| Official Registro Imprese / Camera di Commercio di Caserta count | — | **NOT FOUND** | not queried in this round; Chamber open data not read |
| Private website figure | 970 firms with a Casapesenna address; 142 capital companies; turnover €80.87m (year not stated) | FOUND (weak, private, unverified) | [S108] |

**Reading:** construction is the largest sector (about 4 local units in 10). The town has many small units, not a few large firms. The number of local units (about 429, inferred) is not the number of firms: one firm can have more than one local unit. The Registro Imprese figure is still missing.

---

## A5. School and early leaving

| Item | Value | Label | Source |
|---|---|---|---|
| Istituto Comprensivo | IC Casapesenna–San Cipriano (code CEIC89600D); head Rosaria Coronella; 7 school sites (2 nursery, 3 primary, 2 lower secondary); covers two towns | FOUND | Scuola in Chiaro / school site, 26 Dec 2026 |
| "Pascoli" lower secondary site (code CEMM89601E) | **278 pupils, 17 classes** | FOUND (school year not shown on the page) | Scuola in Chiaro, read 26 Dec 2026 |
| Other school figures | primary 387 pupils + lower secondary 219 = 606 in the two main sites [S111]; another school page says Pascoli 12 classes and 182 pupils | FOUND (older or other year, conflicting) | [S111]; school site, accessed 26 Dec 2026 |
| Early school leaving, town or school | — | **NOT FOUND** | no town or school figure published |
| Staying-on rate after lower secondary | — | **NOT FOUND** | not published |
| Adult education, town (2022) | at least upper secondary qualification 56.8% (up from 49.2% in 2018); tertiary education 19.9% | FOUND | ISTAT "A misura di Comune" 4-Istruzione, 2022 |
| PON / PNRR school projects | school plans list PNRR labs ("Next Generation Classroom", DM 19/2024 and DM 66/2024) and Scuola Viva projects [S111]; PON open data not read | FOUND (school plans) / PON data NOT CHECKED | [S111] |

**Reading:** the newest figure found for the Pascoli site is 278 pupils in 17 classes (Scuola in Chiaro). Older school figures are higher (606 in the two main sites). Do not mix them. Early leaving is still unpublished: it is a gap, not a zero.

---

## A6. Laws and funds for small towns or Terra dei Fuochi, 2026–2027 (new or not yet listed)

| Measure | What it gives | Status on 26 Dec 2026 | For Casapesenna? | Link and year |
|---|---|---|---|---|
| **DL 177/2026, art. 2** (converted by Law 221/2026, in force 2 Dec 2026): "Fondo investimenti per la gestione di eventi imprevedibili correlati all'ambiente e al clima" | **€11m per year for each year 2027–2041** for municipal investments for unforeseen events that are not a civil-protection emergency: waste-cycle crises, damage to native flora and fauna, ecological damage (including water), other climate effects. **Max €1m per single event.** Access rules by decree of the Minister of Environment within 90 days of entry into force (decree not found yet) | Law in force. Implementing decree **NOT FOUND** | Yes, in principle: towns can apply. It is a small fund (€11m for the whole country per year, max €1m per event). It could fit a waste-cycle or water-degradation investment, but the rules are not yet published | Gazzetta Ufficiale, Law 221/2026; MASE press release 25 Nov 2026; Conferenza Stato-Città note, 16 Oct 2026 |
| Terra dei Fuochi clean-up, DL 177/2026, art. 5 | Up to €200m through the State Commissioner; about €10.9m more in 2027; €9.7m/year 2028–2030; €1m/year for the structure | Law in force (2 Dec 2026) | Yes, through the Commissioner (the town's ex-FS site is in his list) | [D41]; Law 221/2026 |
| **Legge di Bilancio 2027** (DDL A.C. 3174-bis-A/R) | (a) Road maintenance fund for comuni **up to 50,000 residents** (art. 38, cc. 8–9), from personalised-plate revenue; (b) **€45m/year from 2027** for local police hires (art. 102), allocation by decree; (c) **€200m for each of 2028 and 2029** for towns in *dissesto* with accounts not yet approved, in *riequilibrio* at 1 Jan 2027, or with State recovery agreements (art. 123); (d) advance up to 50% of State election refunds (reported) | **NOT LAW** on 26 Dec 2026: Camera approved 22 Dec 2026 (210 yes, 139 no); Senate final vote expected 29 Dec 2026; not yet in the Gazzetta | Possible: (a) applies to towns up to 50,000; (b) towns can apply when the allocation decree is issued; (c) **not for Casapesenna** (dissesto closed 2017; no active procedure at 1 Jan 2027) | Camera dossier, 2026; UPB note, Nov 2026; Lentepubblica, 23 Dec 2026 |
| **"Sostegno ai piccoli comuni a rilevanza turistica"** (Ministry of Tourism, DDG 24 Nov 2026 n. 429) | €88.8m for 2027–2036 (first cycle 2027–2031: €42.8m) for public buildings and spaces for tourism | Open; deadline extended to **1 Feb 2027** by DDG of 10 Dec 2026 | **No:** towns **under 5,000 residents**, peripheral/ultraperipheral, with tourist classification. Casapesenna has 7,427 residents [S1] | Ministero del Turismo page, 2026; DDG 24 Nov 2026 |
| Fondo per i piccoli comuni (L. 158/2017) and MIT road fund for small towns 2026 | Funds for towns up to 5,000 residents | Existing; already listed | **No** (over 5,000 residents) | [D32, D33] |
| "Sua" / "SUAP" fund or law for small towns | — | **NOT FOUND**: no 2026–2027 law or fund with this name found. The town has an ordinary SUAP office; PNRR digitalisation for SUAP is general, not a small-town fund | — | Town site (SUAP office) |

**Items already listed in the study and not new:** Fondo piccoli comuni (L. 158/2017), "Crescere nei piccoli comuni 2026", MIT road fund 2026, Prefect's Terra dei Fuochi money (€760,000 for 34 towns, March 2026) [D43], DL 177/2026 clean-up [D41]. **Not found:** a specific 2027 Terra dei Fuochi prevention or health fund; a regional 2027 waste call for bins and vehicles; a "Sua/SUAP" small-town fund.

---

## What Part A found and did not find (one list)

**Found (new in round 5):**
- 2025 final accounts: current revenue €5.8m, current spending €4.7m, capital revenue €5.9m, investments €5.5m, own taxes €3.3m (28% of all revenue), debt €6.4m.
- 2026 forecast: current revenue €7.8m, current spending €7.4m, investments €8.5m.
- Debt stress: 126-day average payment delay; €26m credits to collect; €13.009m debts to pay; €2.465m free surplus; treasury advance still open at €6.314m; V2 and V3 negative; P4 deficit; legal cases €133k.
- The 2012 *dissesto* was closed on 23 January 2017; no active *dissesto*, *riequilibrio* or *predissesto*; the town is not among the 484 towns in active crisis procedure at 31 Dec 2025.
- Daily commuting (Census 2021): 1,480 resident workers in the matrix, 534 work inside, 946 leave (63.9%); top destinations Aversa 83, San Cipriano 81, Casal di Principe 79, Naples 65, Caserta 47; 459 in-commuters; 46 work outside Campania; Milan and abroad not shown.
- Businesses (ISTAT 2023): about 429 local units (inferred), construction 40.79% of units, artisan firms 17.19%.
- School: Pascoli site 278 pupils, 17 classes (most recent figure found); older 606 in two main sites [S111]; adult education: 56.8% at least upper secondary (2022).
- A real 2027 fund for municipal environmental/waste-crisis investments: €11m/year 2027–2041, max €1m per event (law in force; rules pending).

**Still not found:**
- TARI and IMU amounts collected, and collection rate by tax (the TARI 2026 total amount, €1,293,000, is now found; the collection rate is not).
- TARI cost per resident / waste PEF; waste contract end date, value and penalties.
- Number of staff in post and the staff plan; only the staff cost (€1.1m) and 25 website contacts [S85].
- A reconciliation of the two tax figures (€3.3m vs €4.112m) and of the two supplier-debt figures (€13.009m vs Delibo €19m).
- Early school leaving and staying-on rate for the town/school.
- Official Registro Imprese firm count; transport as a separate business sector.
- Workers on Casapesenna confiscated assets and the state of all 31 properties (to be asked from Agrorinasce/town; not in Part A).
- The implementing decree for the €11m fund; the final text of the Legge di Bilancio 2027 (vote expected 29 Dec 2026); and the fate of the 2027 draft items.

---

## Links and years (all accessed 26 December 2026)

**Budget and accounts**
- OpenBDAP (official BDAP viewer, data updated 1 Dec 2026): https://openbdap.rgs.mef.gov.it/it/FET/Analizza#BilanciArmonizzati
- Delibo, Casapesenna budget page (OpenBDAP-based; 2025 and 2026; trend 2016–2025): https://www.delibo.it/casapesenna-061103/bilancio
- Council minutes approving the 2025 *rendiconto* (Delibera C.C. n. 10 of 10 June 2026; PDF, 22 pages): https://www.delibo.it/casapesenna-061103/delibere/approvazione-della-relazione-sulla-gestione-art-151-comma-6-e-art-231-wDx6efzc2XZ5cYnx ; PDF: https://www.delibo.it/api/documento/wDx6efzc2XZ5cYnx
- Delibo TARI page (says TARI tariff not available for Casapesenna): https://www.delibo.it/casapesenna-061103/tributi/tari
- Town TARI regulation 2023 (PDF, no revenue figures): https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/1502/allegati/documenti-pubblici/regolamento-per-la-disciplina-della-tassa-rifiuti-tari-2023.pdf

**Dissesto / Corte dei Conti**
- Corte dei Conti, Sezione Autonomie, Delibera n. 15/SEZAUT/2026/FRG, 2 Oct 2026 (Report to Parliament on towns in financial crisis; PDF copy): https://aliautonomie.it/wp-content/uploads/2026/10/Corte-dei-Contio_Comuni-in-dissesto_delibera_15_2026_sezaut-1.pdf
- Court of Auditors press release, 2 Oct 2026: https://www.corteconti.it/ (press area, "Comuni in crisi finanziaria")
- Banca d'Italia / bancadaticomunf listing of *dissesti* (shows 2012, rendiconto approved 23-01-2017): https://www.bancadaticomunf.eu/public/elen_diss_sap.php
- Camera dei Deputati, 2013, Doc. XLVI n. 1 (2012 dissolution and *dissesto* context, PDF): https://documenti.camera.it/_dati/leg17/lavori/documentiparlamentari/IndiceETesti/046/001_RS/00000034.pdf

**Commuting**
- ISTAT, "Matrice di pendolarismo per lavoro" (published 2 Oct 2025, updated 3 Nov 2025): https://www.istat.it/notizia/matrice-di-pendolarismo-per-lavoro/
- ISTAT data browser: https://esploradati.istat.it/databrowser/#/it/censpop/categories/IT1,Z1200CPA,1.0/MATRICE_PEND
- Mirror of the matrix file used for the arithmetic (PalermoHub, 2021 data): https://raw.githubusercontent.com/PalermoHub/Pendolarismo_2021/main/data/flows.json

**Businesses and education**
- ISTAT, "A misura di Comune" (index updated 26 May 2026; files 12a–12f and 4-Istruzione; 2023/2022): https://www.istat.it/statistica-sperimentale/aggiornamento-degli-indicatori-del-sistema-informativo-a-misura-di-comune
- Scuola in Chiaro (school site CEMM89601E, "Pascoli"; read 26 Dec 2026): https://cercalatuascuola.istruzione.it/
- IC Casapesenna–San Cipriano school site: https://www.comprensivocasapesenna.edu.it/

**2026–2027 measures**
- Law 221/2026 (conversion of DL 177/2026), Gazzetta Ufficiale, in force 2 Dec 2026, art. 2: https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=26A06397&art.dataPubblicazioneGazzetta=2026-12-07&art.flagTipoArticolo=0&art.idArticolo=2&art.idGruppo=0&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1
- MASE press release, 25 Nov 2026: https://www.mase.gov.it/portale/web/guest/-/dl-ambiente-bis-il-senato-approva-la-conversione-in-legge.-risorse-per-le-emergenze-climatiche-semplificazioni-e-nuove-misure-per-economia-circolare-e-bonifiche
- Conferenza Stato-Città, 16 Oct 2026: https://www.conferenzastatocitta.gov.it/home/notizie-e-comunicati/2026/ambiente-e-clima-dal-2027-un-fondo-da-11-milioni-di-euro-annui-per-gli-investimenti-dei-comuni
- Ministero del Turismo, "Sostegno ai piccoli comuni a rilevanza turistica" (DDG 24 Nov 2026 n. 429; deadline 1 Feb 2027): https://www.ministeroturismo.gov.it/fondo-per-gli-investimenti-e-lo-sviluppo-infrastrutturale-del-paese-pagina
- Camera dei Deputati, dossier on Legge di Bilancio 2027 (2026): https://documenti.camera.it/leg19/dossier/Pdf/ID0016vol2.pdf
- UPB, hearing note on the 2027 budget draft, Nov 2026: https://www.upbilancio.it/wp-content/uploads/2026/11/UPB_Audizione-DDL-bilancio-2027.pdf
- Lentepubblica, "La Legge di Bilancio 2027 è stata approvata alla Camera", 23 Dec 2026: https://lentepubblica.it/contabilita-bilancio-tasse-tributi/legge-di-bilancio-2027-camera

*Old study numbers are cited as [S#] (Section 8 of `docs/casapesenna-study.md`) and [D#] (`docs/deeper-4.md`). Companion file: `docs/debug-primi-principi.md`.*
