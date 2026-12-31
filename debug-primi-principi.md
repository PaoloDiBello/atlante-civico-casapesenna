# Casapesenna: first-principles debug (round 5, Part B)

*26 December 2026. Simple English. Every number has a source or a label: **FOUND** / **NOT FOUND** / **INFERRED** / **ASSUMPTION**. Old numbers carry their study code: [S#] = Section 8 of `docs/casapesenna-study.md`, [D#] = `docs/deeper-4.md`. New numbers are in `docs/debug-dati.md` (called "Part A" here). Scores and judgments in this file are **ASSUMPTION** unless evidence is named.*

---

## 1. The system in words

Casapesenna is a pump, not a tank. The land (3.05 km²), the people (7,427), the houses and the school stay. Money, goods and people flow through every day. Most of the wages come from outside: 946 of 1,480 resident workers (63.9%) leave the town every day for work, mainly to Aversa, San Cipriano, Casal di Principe, Naples and Caserta (Part A3). Their pay comes home, but it is earned in someone else's town. The town hall is a small filter in the middle. It takes in about €11.7m a year (€5.8m current + €5.9m capital; INFERRED sum), but only €3.3m is its own taxes. It spends €4.7m on current services and €5.5m on investments, pays its bills 126 days late on average, and has €6.4m of debt. The waste service is the biggest single line (€4.3m in 2025, including works). The town is not in financial collapse: the 2012 *dissesto* closed in 2017, and there is no active procedure (Part A1.5). But it is thin: free cash is €2.465m, a €6.314m treasury advance is still open, and €26m of credits are unpaid. The land and the water carry an old wound: TCE and PCE above the limit in groundwater (May 2026) [S94], and the ex-FS Albanova site is on the State clean-up list [S95]. Two in three commuters bring money in; the town's own machine takes little of it and gives back slow services. That is the machine to debug.

**Stocks (slow or fixed)**

- **Land:** 3.05 km²; 2,437 people per km² [S1]. Old housing stock, almost all before 1966; about 72% of residents own their home [S25].
- **People:** 7,427 residents [S1]; 13.3% aged 0–14 and 16.6% aged 65+ [S2]; school-age residents fell 28% from 2011 to 2026 (1,513 to 1,086) [S2]; taxpayers 3,931 with average declared income €16,182 (2024) [S7].
- **Housing and buildings:** old houses, a school (Pascoli: 278 pupils, 17 classes; older figure 606 in two main sites [S111]), a sports building in works (€3.24m) [S83], a cemetery extension, roads.
- **Seized property:** 31 confiscated properties (2023) [S91]; Agrorinasce lists 11 in use, in works or in design [S87]; a 2022 sample found 3 jobs on 3 valued assets [S88].
- **Natural capital:** farmland, wells and aquifer; groundwater with TCE/PCE above the limit [S94]; contaminated ex-FS site [S95]; waste: 571 kg per resident and 58.77% separate collection (2025) [S12].
- **Institutional capital:** a small town hall, 25 staff contacts on the website [S85], a €1.1m staff cost, a 2012 *dissesto* closed in 2017, 3 of 8 deficit parameters above the threshold, and a €6.314m treasury advance still open (Part A1.2, A1.5).
- **Social capital:** low general trust in the South (43.5% trust their town hall, against 53.2% in the North) [S66]; a history of failed promises, fear of standing out, and three council dissolutions for mafia infiltration (1991, 1996, 2012) [S26].

**Flows in**

- **Wages earned outside:** 946 daily out-commuters (Part A3). Amount in euros: **NOT FOUND**.
- **Pensions and transfers to families:** 16.6% of residents are 65+ [S2]. Amount: **NOT FOUND**.
- **State and regional money (2025):** Fondo di solidarietà €825k, other current transfers €1.2m, investment grants €5.7m, building permits €120k, sales €140k (Part A1.1).
- **Own taxes and fees (2025):** own taxes €3.3m, fees €363k, fines €81k (Part A1.1).
- **Outside works money:** 10 PNRR projects for €1,110,256.77 [S83]; Agrorinasce/State works on seized assets (animal centre €513,274.72, cheese factory about €1.4m, social housing and others) [S27, S90].
- **Remittances from abroad:** **NOT FOUND**.

**Flows out**

- **Taxes and fees paid by residents:** accrued own taxes €3.3m; cash collected against current revenue accrued is about €2.8m of €5.8m (about 48%, our division, definition not verified; Part A2).
- **Commuting cost:** fuel, cars, tickets. **NOT FOUND**.
- **Waste bill:** the 2025 environment mission is €4.3m (current + investments); the waste service cost per resident is **NOT FOUND** (Part A2).
- **Payments to outside firms:** suppliers wait 126 days on average; €13.009m residual debts at end 2025 (Part A1.2).
- **Money that never arrives:** €26m credits still to collect at end 2025; bad-debt fund rising (Part A1.2, A2).
- **Young people leaving:** school-age residents down 28% since 2011 [S2]; daily commuters outside Campania only 46 of 1,480, so the "leaving" today is mostly daily, not permanent (Part A3). Long-term migration: **NOT FOUND** in this round.
- **Clean-up cost:** paid by the State and the Commissioner, not by the town [D41].

**The loop in one line:** outside wages flow in → the town's own revenue is small and badly collected → the town hall pays late and delivers slowly → daily services stay weak → people who can, commute or leave → the local tax base and the demand for better services stay small. Fear and weak trust reduce the flow of cooperation. Waste is the clearest place where the loop is visible at every door.

---

## 2. What is the real goal

The real goal is not "more money for the town", not "more projects", and not "the budget in order". It is the **living index of the 7,427 people**: income in wallets + services they can use + safety + health + choice (the power to stay, to leave, to come back, to start something). A number that does not move one of these five is not progress. Money and projects are inputs.

**How the goal would be measured (baseline)**

| Part | Today | Source |
|---|---|---|
| Income | average declared income €16,182 (2024); province €20,525 | [S7] |
| Work | 36.0% of residents aged 15+ have a job (2023); same-series province 40.9%, Campania 40.0% (gap 4.9 points) | [S8, K1] |
| Services | separate waste collection 58.77%, 571 kg per person (2025) | [S12] |
| Health | screening take-up about 30.21% breast / 27.93% bowel in ASL Caserta (2024); water exceedance in 2026 | [S49], [S94] |
| Safety | council dissolved three times; 31 seized properties; no current crime figure found | [S26], [S91] |
| Choice / future | early leaving: not published; 3 jobs on Casapesenna assets in the 2022 sample; school-age −28% since 2011 | Part A5, [S88], [S2] |
| Trust | no town survey | — |

**What a town can really change in 2, 5 and 20 years (honest):**

- **2 years (what the town controls or can demand in writing):** waste collection model and separate %; missed pickups; a monthly published data page; screening letters, booked invitations and rides (ASL does the tests); written answers from ASL, ARPAC and the Commissioner on water; the list of the 31 seized properties published; a free phone follow-up for pupils leaving middle school. Trust may move a little, only if small promises are kept. Income, employment and health outcomes will **not** move in 2 years. **ASSUMPTION/INFERENCE**, based on the slow time tables in the study.
- **5 years:** service levels and trust can move: separate collection 65% and then 72–75% (the San Cipriano proof [S14, S107]); screening 45–50%; more assets active and more workers on them; a published early-leaving figure and better staying-on; the budget and tax collection published, with collection rising; payment delay down. Employment may rise a few points through a few dozen jobs; income will barely move. **INFERENCE**.
- **20 years:** education, health, environment and income gaps can change, but only if the 2-year and 5-year things repeat many times. Clean-up is a decades-long State job: 89% of open clean-up cases are still at the notification stage [study]. Income convergence with the province is possible but not promised; no single project gets there.

**One rule from this goal:** measure the thing the resident feels (clean streets, a letter from the ASL, a job on a seized asset, a stayed-on pupil), not the money spent.

---

## 3. Basic needs, and how the five projects score

The basic needs of a town at its simplest: **a clean place, money in wallets, a future for the young, safety, basic services, health.** Score each project 0–5 per need. **These scores are my judgment (ASSUMPTION)**, not a measurement. They only make our reasoning visible.

| Action | Clean | Money | Future | Safety | Basic services | Health | Total (max 30) |
|---|---|---|---|---|---|---|---|
| P1 Waste: "Differenziata 75" | 5 | 2 | 1 | 2 | 4 | 2 | **16** |
| P2 Screening from 30% to 50% | 0 | 1 | 2 | 1 | 3 | 5 | **12** |
| P3 Water and ex-FS Albanova | 3 | 1 | 1 | 3 | 2 | 4 | **14** |
| P4 Seized assets to jobs | 1 | 5 | 5 | 3 | 1 | 1 | **16** |
| P5 School: stay in school | 0 | 3 | 5 | 2 | 3 | 2 | **15** |
| Z1 Protocol letters (water, waste, assets) | 2 | 0 | 1 | 2 | 2 | 3 | **10** |
| Z2 Monthly one-page scoreboard | 1 | 1 | 1 | 1 | 2 | 1 | **7** |
| Z3 Free school-leaver phone follow-up | 0 | 1 | 2 | 0 | 1 | 0 | **4** |
| Z4 Publish the 31-asset list (legal duty) | 1 | 1 | 2 | 2 | 1 | 1 | **8** |

**How to read the scores:**

- **Waste (16)** and **assets/jobs (16)** tie. Waste is the only one where the town already holds the money (the TARI) and the service reaches every household every day. Assets have the stronger long-run effect on money and the young, but the town is not the main actor: Agrorinasce is [S27].
- **School (15)** scores high on the future, but results take 5–15 years and the paid part needs money and a coordinator. Its free part (phone follow-up) costs nothing.
- **Water (14)** scores high on health and safety and costs almost nothing to start: it is mostly letters and public results, not a new service.
- **Screening (12)** scores highest on health, but ASL owns the tests and the invitations [S49].
- **Zero-cost moves** do not score high on "clean" or "money", but they can lift the one thing the six needs do not include: **trust**, which is a means, not an end. Z1 and Z2 are the cheapest way to test whether the town hall is a partner or a wall.

**Lowest cost per point, in order (ASSUMPTION):** protocol letters and scoreboard first; then the waste model change (uses TARI money); then the asset list and worker agreements; water answers come with the letters; the paid school part and the screening rides need money and partners.

---

## 4. The binding constraint: one thing that unlocks the rest

A binding constraint is the one factor that, if changed, makes most other things easier now. It is not the deepest cause; it is the tightest knot we can actually loosen in 2–5 years.

| Candidate | Evidence for | Evidence that weakens it | Can the town change it in 2–5 years? |
|---|---|---|---|
| **Low income from commuting jobs** | Income €16,182 vs €20,525 in the province [S7]; employment 36.0% vs 40.9% province on the same 15+ series [K1, S8]; 63.9% of daily commuters leave town (Part A3); construction is 40.79% of local units (Part A4), so many jobs are small and low-paid | The wages come home: 946 commuters bring outside pay in; only 46 of 1,480 work outside Campania, and none in Milan in the matrix (Part A3); neighbours in the same labour market reach 75% separate collection [S14, S107]; income is the deep cause, not a lever the town holds | **No.** The town cannot move the regional labour market in 2–5 years |
| **Weak town hall: delivery and collection capacity** | Suppliers paid in 126 days vs 30 by law; V2 −€304,470 and V3 −€315,009 negative; €6.314m treasury advance open; bad-debt fund rising; €26m credits to collect; about 48% of current revenue accrued collected in cash (proxy); mayor: collection was "almost impossible" before 2017; staff cost €1.1m and mayor cites staff shortages; budget readable only through a third-party mirror (Part A1, A2) | The town is not in *dissesto* (closed 2017), not in active riequilibrio; €14.5m surplus on paper; 10 PNRR projects with 5 completed [S83]; 3 of 8 deficit parameters only; Agrorinasce builds and runs assets [S27] | **Yes, partly**, with small steps, partners and published numbers. It is exactly what the five projects test |
| **Distrust and fear** | Low trust in the South (43.5% trust town hall vs 53.2% in the North) [S66]; history of failed promises; the 2012 dissolution [S26]; Agrorinasce's own 2012 note names distrust [S27] | Trust is an outcome of performance and reliability; no town survey exists; the same culture did not stop San Cipriano from reaching 75% [S14]; people do cooperate when a small ask is safe | **Slowly**, and only after visible kept promises. Treating it as the first cause would mean waiting for trust before acting, a trap |
| **Low skills** | At least upper secondary 56.8% (2022, up from 49.2% in 2018), tertiary 19.9%; early leaving not published (Part A5, [S111]) | Rising over time; the school is present and active (DM 19/2024 and DM 66/2024 projects [S111]); adult skills change in 5–15 years, not 2 | **Only in the long run.** The school project is right, but it cannot unlock 2027 |
| **Distance from services** | Province is 102nd of 107 for quality of life [study]; local transport and station passenger numbers not found | Not remote: 1 km from Albanova station, 6–7 km from Aversa, inside a 19-town area of about 225,000 people [S25, S59]; 63.9% of commuters leave daily, so movement works | **No need:** the evidence kills this candidate |
| **Protection economy and its grip** | Three council dissolutions (1991, 1996, 2012); Casalesi clan origin; 31 seized properties [S26, S91]; extortion and illegal building in the local history [study] | No current town-level extortion, racket or illegal-work figure found; assets now work (animal centre, cheese factory, youth community) [S27]; changing this needs the State, courts and Agrorinasce, not the town hall | **Partly, via the State and Agrorinasce**; not the knot that stops a waste scheme or a letter to ASL |

**My pick: the weak town hall — its delivery capacity to finish, pay and publish small things on time. Tax collection is the money side of the same weakness.**

**Why this and not income.** Income is the deepest cause, but the town hall cannot change it, and the commuters already bring outside wages in. The same regional economy did not stop San Cipriano from reaching 75% separate collection [S14, S107]. Meanwhile, the money the town already owns (TARI, IMU, fees) is collected badly and spent late: the waste mission costs €4.3m a year, the town pays suppliers in 126 days, and a €6.314m treasury advance is still open. A weak delivery machine turns any money, inside or outside, into a late service. Fix the machine on small things, and waste, water answers, assets and school all get easier.

**What proves the town hall is not the binding constraint (I would change my mind if):**
1. The 2025 TARI + IMU collection rate is **85% or more** of accrued, and the bad-debt fund is falling, not rising. Then tax collection is not the problem.
2. In 2026 the average payment delay falls below **60 days** and the treasury advance is repaid or shrinking. Then cash management is stronger than the 2025 accounts show.
3. The town finishes and publishes a new service (for example door-to-door waste in two zones) within 12 months, with monthly data. Then delivery capacity is not binding.
4. A resident survey shows trust in the town hall is average or high and fear of speaking is low. Then distrust is not the barrier.
5. The waste contractor and the contract (not the town hall) are the only cause of the waste result for 2–3 years. Then the constraint is external: contract and EDA.

If 1 and 2 are true, my diagnosis is wrong: the constraint becomes **low income and the local job structure**, and the first move becomes a different one (jobs and assets first, waste as a maintenance task).

---

## 5. The 80/20: three actions with the largest effect per euro and per hour

A weak administration has little desk time. Assume 1–2 days a week of one clerk and the mayor's signature. Spend that time only where one action unlocks several needs.

**Top 3 actions**

1. **"Open the books and open the letters" (first 30 days).** Put the 2025 accounts on one page from public data (already read; Part A1–A2), and send three protocol letters: to ASL/ARPAC and the Commissioner (water and ex-FS site), to the EDA and San Cipriano (waste contract end date, value, data, model), to Agrorinasce (the 31-asset list and workers). Cost: about €5–100 and 2–3 days. Effect: forces written answers, tests whether the town hall is a partner or a wall, and starts the trust loop. (Project 3 and zero-cost moves 1–3.)
2. **Waste model change through the EDA and the town's own contract (months 0–24).** The money is already in the TARI; the target and the proof exist next door (San Cipriano 75% [S14, S107]); the province tender is deserted (9 December 2026) [D19], so the town's contract and the next EDA procedure are the real levers. Cost: staff hours and existing TARI money; possible extra €20–50 per resident per year at first (estimate in `docs/the-solution.md`). Effect: the biggest visible daily change; the biggest spending mission (€4.3m in 2025) is finally measured.
3. **Seized assets: publish the 31 and put workers on record (months 0–12).** Publishing the list is a legal duty [D49]; Agrorinasce already runs 11 assets in the town and about 250 workers in its system [S87, S27]. Cost to the town: about 1 day to exchange the list and write "workers and where they live" into the agreements. Effect: the strongest money and youth effect, carried by a partner, not by the weak town hall.

**One of the five projects should wait: Project 5, the paid after-school part ("Scuola al centro").** It needs €40,000–70,000 a year and a coordinator, and its results come in 5–15 years. The town hall has no spare staff. Keep the **free** parts now: the school-leaver phone follow-up, the list of pupils who enter upper school and stay in year 2, and the school's own application to Scuola Viva [D39]. If Scuola Viva or another school fund awards the after-school, run it through the school, not through a new town office. (Project 4 is not "waiting": it runs through Agrorinasce.)

**Low-value actions to drop or delay (for a weak administration):**
- A new plan, study, festival, museum, new sports team or "big event": no lasting effect shown [S71, S76].
- 1-euro houses: wrong model for a dense, growing town [S41].
- A new business incubator: a study of 2,544 Italian start-ups found no job effect and a negative sales effect [D58].
- Waiting for a big employer: none in sight.
- Applying to many calls at once: most windows are closed or too big for the town; prepare one file per project instead.
- Opening projects with a photo but no monthly number.
- Big works (sports building €3.24m, school seismic upgrade €1.38m [S83]): they matter, but they are the technical office's job. Finish and report them; do not use them as the test of the town hall.

---

## 6. Debugging table (symptom → cause → cheapest test → confirm / kill)

| # | Symptom | Likely cause | Cheapest test | Result that confirms | Result that kills it |
|---|---|---|---|---|---|
| 1 | Mixed waste stays high: 58.77% separate, 571 kg per person (2025) [S12] | Street bins open to all; no door-to-door; contract has no penalties; contractor trouble | Ask EDA/town for contract end date, value, penalties, monthly data; 10-minute look at the bins; read San Cipriano's model [S107] | Contract lacks door-to-door or penalties; bins open; monthly data missing; cost per resident ≥ neighbours with worse results | Contract already requires door-to-door with penalties; bins are attended; misses are low; collection is high and the gap is only in one or two fractions |
| 2 | Water: TCE/PCE above limit (May 2026) [S94]; ex-FS site on the clean-up list [S95] | Old industrial/landfill pollution and the aquifer; wells and network; nobody has told residents the facts | One protocol letter to ASL/ARPAC: which wells/areas, results, 45-day risk assessment under the ASL plan [D16]; send private-wells list | Exceedance located in the town's wells or network; no well census; no public results | Exceedance only elsewhere; town network tested clean; results already published and communicated |
| 3 | Screening low: 30.21% breast / 27.93% bowel (ASL Caserta, 2024) [S49] | Invitations are open letters, not booked times; only two GPs for the town [D15]; fear and no transport | Ask ASL for invitation numbers and non-attendance for the town/district; call 30 non-attenders | Many invited got only an open letter; non-attenders say "did not know" or "could not get there" | Invitations are already booked; most invited attend; the limit is ASL capacity/waiting time, not demand |
| 4 | Seized assets empty: 31 properties (2023) [S91]; 11 listed; 3 jobs (2022 sample) [S87, S88] | Legal and works delays; no worker plan; most assets outside the Agrorinasce list | Publish/exchange the 31 list; count active, in works, in design; ask each manager for workers and residence | Most of the 31 have no destination or manager; few workers live in the town | Most assets are active with workers living in Casapesenna; the "3 jobs" was a small 2022 sample effect |
| 5 | Early leaving unknown / pupils lost after middle school | Poverty or informal work; distance to upper schools; no follow-up | School calls families of last year's class (free); school gives year-1 enrolment and staying-on; ask the regional school office for the town figure | Many pupils do not enrol or stop in year 1 | 90%+ enrol and stay; leaving happens later or after leaving town |
| 6 | Low trust (no town survey; South 43.5% trust town hall [S66]) | Promises failed; fear; no feedback loop | Anonymous 15-question survey via school/parish (300–400 answers); count published promises kept | Low trust in town hall, high fear of speaking, low belief that reporting works | Trust average or high; distrust only toward "politics", not neighbours; people would cooperate if asked |
| 7 | Staff too few: cost €1.1m (34.9% of current spending); 25 website contacts [S85]; number not found | Vacant posts, turnover, external consultants; or poor organisation | Ask for PIAO/staff plan and filled posts; compare with similar towns; time one simple protocol reply | Many posts vacant; replies take over 30 days; work depends on outside consultants | Posts filled, work done through shared offices or partners; the problem is organisation only |
| 8 | Tax not collected: own taxes €3.3m (or €4.112m); 48% cash proxy; €26m credits; bad-debt fund rising (Part A1–A2) | Low enforcement capacity; culture of not paying (mayor's words); external collector since 2017; weak base | Ask the treasurer for TARI and IMU accrued vs collected 2023–2025 and credit stock; external collector's contract and recovery % | Collection under 70% of accrued; credits high; fund growing; collector fee high vs recovered | Collection above 85% and fund stable; the gap is only old credits or slow State transfers |
| 9 | Suppliers paid in 126 days; €6.314m treasury advance open; V2/V3 negative (Part A1.2) | Waiting for PNRR/State/Region refunds; cash-flow; slow internal approvals | Ask for average payment time by project and the reason; list of works waiting for reimbursement; treasury plan | Delay linked to external refunds; no liquidity plan; advance open | Delay linked to internal approvals or invoices; advance small or repaid |
| 10 | Environment mission costs €4.3m (40% of spending, incl. investments; €576 per resident) (Part A1.1) | Waste contract cost; plus capital works for bins, vehicles, isola ecologica | Get mission 09 split current vs capital, TARI PEF and cost per resident; compare with EDA median | Running waste cost per resident above peers with worse results; contract not re-tendered; TARI revenue not covering the cost | Most of the €4.3m is funded works; running cost normal; the problem is only the collection model |

---

## 7. The 8 numbers that decide the diagnosis

| # | Number | Latest known value | Where it comes from | Office or person who holds it | Found in Part A? |
|---|---|---|---|---|---|
| 1 | TARI + IMU accrued and collected 2025; collection rate by tax | Total own taxes €3.3m (or tax revenue €4.112m); overall cash proxy €2.8m of €5.8m (about 48%); TARI/IMU split and rates **not found** | Town final accounts; tax roll; external collector's report | Treasurer / Ragioneria; Tributi office (Area economico-finanziaria); external collector | **Partly:** totals found, split and collection rate not |
| 2 | Waste cost per resident (PEF 2025–2026) and contract end date, value, penalties | Mission 09 total €4.3m in 2025 incl. investments; cost per resident **not found**; contract end date **not found** | PEF; EDA/ATO contract; town environment office | Environment office; EDA Caserta (president Gino Pellegrino); contractor | **No:** only the mission total |
| 3 | Staff in post vs posts in the staff plan; staff cost | Cost €1.1m (34.9% of current spending); 25 website contacts [S85]; number in post **not found** | PIAO; staff plan (*dotazione organica*); annual staff report | Secretary Alessandro Tafuri; personnel office | **Partly** |
| 4 | Average payment delay, arrears stock, treasury advance | 126 days; €13.009m residual debts; €26m credits; treasury advance €6,314,285.72 open | 2025 final accounts; treasury | Treasurer (Ragioneria) | **Yes** (but Delibo's €19m supplier debt is unverified) |
| 5 | Daily commuters leaving town, and destinations | 1,480 resident workers; 946 leave (63.9%); 534 inside; Aversa 83, San Cipriano 81, Casal di Principe 79, Naples 65, Caserta 47 | ISTAT 2021 commuting matrix | ISTAT (already public) | **Yes** |
| 6 | Local units by sector; artisan share | Construction 40.79% of units; artisan 17.19%; about 429 local units (inferred) | ISTAT "A misura di Comune" 2023 | ISTAT; Registro Imprese / Camera di Commercio di Caserta | **Partly:** ISTAT shares found, registry count not |
| 7 | Pupils, classes; early leaving and staying-on | Pascoli 278 pupils, 17 classes (current page); older 606 in two main sites [S111]; early leaving **not found** | Scuola in Chiaro; school register | Head teacher Rosaria Coronella; school office; regional school office (USR Campania) | **Partly** |
| 8 | Workers on Casapesenna seized assets and where they live; state of the 31 | 3 jobs in a 2022 sample on 3 valued assets [S88]; 31 properties [S91]; 11 in Agrorinasce list [S87] | Agrorinasce; ANBSC; town office for seized assets | Agrorinasce; ANBSC platform; town office | **No** (not in Part A: it is the next ask) |

**Why these 8:** numbers 1, 2, 3, 4 and 8 test the town hall's delivery and money machine (the chosen constraint); numbers 5 and 6 describe the economy the town cannot change; number 7 tests the future. Any diagnosis built on fewer numbers is a guess.

---

## 8. What would make THIS plan fail, and the cheapest counter-move

| Failure mode | Cheapest test we can run now | Counter-move we can do now |
|---|---|---|
| **No reply** from the mayor, ASL, ARPAC, Commissioner or EDA | Send one protocol letter with a 30-day reply request to two bodies at once; keep the protocol number | Publish the letter and the protocol number; if no reply in 60 days, ask a councillor to put a formal question and go up a level (Region, Prefect); work through the school or Agrorinasce in the meantime |
| **The mayor uses the plan for politics** (photos, claims, no numbers) | One 20-minute meeting; ask "which number will you publish in 30 days, and where?" | Publish an independent citizens' scoreboard from public data, with source and date; label it "citizens' version"; give copies to both majority and minority; accept no exclusive partnership |
| **The waste contract runs for years** | Ask the contract end date, value and penalties in the first letter to the town and EDA | Work inside the existing contract (penalties, monthly data), ask EDA to prepare the next procedure, start door-to-door in two zones; do not wait for the province tender (deserted 9 December 2026 [D19]) |
| **A contractor with a deal** or a conflict of interest | Request contract, payments and penalties applied; compare with the EDA contract list | Keep the EDA as counterpart; publish payments, penalties and missed pickups; ask the Prefect or ANAC if needed; document every step |
| **Scare of standing out** for residents who report or participate | Include a fear question in the anonymous survey; count how many people report dumping or missed pickups | Never publish the name of a resident who reports; work through the school, parish and associations (a group protects the person); start with a promise that protects people (no names on the dumping list) |
| **No local person to carry it** | In the first meeting ask: "Who on staff is the named owner of each project?" Count named owners after 30 days | Two named owners plus one partner per project; if no owner exists, give the project to Agrorinasce or the school; the outsider prepares files and data, not local operations |
| **The regional call closes again** (Scuola Viva, 8×1000 Waldensian, L.R. 7/2012) | Check the dates and whether the school applied to Scuola Viva 2027–2028 [D39] | Keep a one-year calendar; prepare the file before the window opens; never let a project depend on one call; free moves first |
| **Money arrives with strings** (tight deadlines, reporting, only buildings, no staff) | Read the call and grant terms; check staff time and cash the town must advance; list reimbursement delay (PNRR and others) | Accept only what the town can report and pay; use funds for works already planned; ask the partner (Agrorinasce, school, Region) to co-manage; publish grant vs actual |

**The one failure that cannot be fixed by a counter-move:** the resident team and the named staff owners both disappear. Then stop the plan, publish what was measured, and hand the data to whoever comes next. That is a result too.

---

## 9. First principles of the social problem

**What makes an ordinary resident act for the town:** (1) belief that the action will change something (efficacy); (2) trust that others will do their part and that the rules are fair; (3) a small, clear, low-cost ask; (4) safety: no risk of retaliation, no name published, no shame; (5) a visible result or a benefit soon; (6) seeing other people like them do it (social proof).

**What stops them:** distrust of the town hall and of neighbours; fear of standing out or of retaliation; fatalism after 20 years of failed promises; envy and the feeling that "someone else gets everything"; time and transport costs; clientelism (help arrives only through a patron, so formal channels feel useless); and the belief that reporting changes nothing. These are a common picture in the South and in the town's history; they are not a character flaw, and general trust in the South is not lower because of character (the study finds Southerners and Northerners do not differ in cooperation or altruism, only in trustworthiness, and good institutions raise trust) [study, Section 5].

**Design rule for every action:** small ask, named beneficiary, fast visible result, protect the person, publish the count, keep the promise exactly, repeat. Do not ask people to "believe"; give them one cheap chance to see a promise kept.

**Three tests we can run with zero money:**

| Test | What we do | How we measure if it worked |
|---|---|---|
| **1. One small named promise, kept and published** | Pick one tiny promise the town hall controls: for example, answer every written request within 15 days; or publish the waste table on the 5th of every month; or fix and publish the opening hours of the isola ecologica. Run it for 3 months. | Share of dates kept (for example 3 of 3 months); date of each publication; number of people who saw it; comments and questions; size of the audience; repeat rate after month 3. Trust items: "the town hall does what it says" in the survey before and after |
| **2. Ten residents, one small fix in 7 days** | Ten residents sign one letter on one visible thing (one dumping point cleared; one question to ASL on water; the waste data). Publish the letter and the answer with dates. | How many signed; how many of those join the **next** ask (retention); how many **new** people join; reply time; whether the fix happened |
| **3. Anonymous report channel with feedback** | A simple paper box or phone number run by a neutral group (parish, school, association) for missed pickups and dumping points. Publish monthly: number of reports, number fixed, average days. | Reports per month; share fixed; share of reporters who report again; share of respondents who believe "my report will be acted on" (survey before and after) |

**How to measure if trust moved (cheap, honest):** the same 15-question anonymous survey at baseline and after 6–12 months, 300–400 answers, distributed by the school, parish and associations (paper and online). Core items: trust in the town hall (0–10); "I can influence decisions" (0–10); fear of speaking out (0–10); "a report will be acted on" (0–10); willingness to separate waste or volunteer (yes/no); one open question. Report the whole distribution, not only the average. With 300–400 answers, a change of about 1 point on a 0–10 scale (or 10 points on a yes/no item) is worth noting; smaller changes are noise. Add behavioural measures that do not depend on questions: sign-ups, reports, attendance, repeat participation. **ASSUMPTION:** thresholds are judgment, not statistical power.

**What would make this fail:** asking people to report without feedback; publishing names; a promise kept once and then dropped; a survey used as propaganda. The tests above avoid this because the count is public and the person is protected.

---

## 10. Verdict (one page)

**Is waste still the first call after this data? Yes, with a new first move: open the books and open the letters first; then the waste model.**

**Why waste is still first:**
- It is the one daily service where the town holds money (the TARI), a clear target (65% law, 75% next door [S14, S107]), and a visible daily result. It is also the biggest mission: €4.3m, 40% of 2025 spending (Part A1.1).
- The new data do not remove the town's control over waste. They weaken the two excuses: the town is not in *dissesto* (closed 2017; no active procedure), and it is not a remote village (1 km from Albanova station; 946 of 1,480 daily commuters leave, but only 46 work outside Campania; Part A1.5, A3).
- San Cipriano d'Aversa, in the same labour market, reaches 75.03% separate collection [S14, S107]. The difference is the collection model and its management, not income or distance.

**What changes after the new data:**
1. **A new first move (first 30 days): "open the books".** Publish the 2025 accounts on one page (the data are now public) and send three protocol letters: water (ASL/ARPAC/Commissioner), waste contract and data (EDA and San Cipriano), seized assets and workers (Agrorinasce). This is cheap and tests the partner before any money is spent.
2. **The binding constraint is now named and evidenced:** the town hall's delivery capacity (finish, pay, publish), with tax collection as its money side: 126-day payment delay, V2/V3 negative, €6.314m treasury advance open, rising bad-debt fund, €26m credits, collection weakness admitted, staff shortages. Low income is the deeper cause; it is not the knot the town can untie in 2–5 years.
3. **One project waits:** the paid after-school part of Project 5 (school), until a school fund pays for it; the free phone follow-up stays.
4. **A new 2027 fund is real but small:** DL 177/2026, art. 2 (law in force 2 December 2026) gives €11m a year for 2027–2041 for municipal environmental investments (waste-cycle crises, water and ecological damage), max €1m per event; the rules are still to be issued (Part A6). The 2027 budget law is still a draft (Senate vote expected 29 December 2026): the road fund up to 50,000 residents and the €45m/year local police fund matter; the €200m fund for 2028–2029 is only for towns in *dissesto* or *riequilibrio* at 1 January 2027, so Casapesenna is not eligible.

**What did NOT change:** waste is still first; health protection and the water letters remain second; seized assets (through Agrorinasce) third; school fourth; income last.

**The one number that would flip the decision:** the **2025 TARI + IMU collection rate** (collected / accrued, by tax, from the treasurer). If it is **85% or more** of accrued, the "money does not come in" part of my diagnosis is wrong: the binding constraint is no longer collection and the first move becomes the **waste contract audit and re-procurement through the EDA**, not a collection push. (If collection is high **and** the average payment delay is below 60 days, my whole "weak town hall" constraint is wrong; then low income and the job structure become the constraint, and jobs and assets move to first place.)

**One number to watch next (not the flip):** the waste contract end date. If it is locked for 3 years or more with no door-to-door and no penalties, the first move becomes "audit the contract" before anything else. The fastest way to learn it is the first letter to the EDA.

*Bottom line to Paolo: the town is not bankrupt and not remote. It is a commuter town with a thin, slow machine. Change the machine first on small visible things: open the books, publish a monthly scoreboard, fix the waste model through the EDA, and put workers on record on the seized assets. Ask the treasurer for the TARI + IMU collection rate and the contract end date in the first 30 days.*
