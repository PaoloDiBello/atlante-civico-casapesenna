# Casapesenna: strategy, information order, and the continuous work (round 11, updated in round 12)

*26 December 2026. Simple English. Round 12 added research notes (§11b) and updated the backlog (§7). No change to the strategy itself.* This file is the plan for how we keep working, not a new study of the town. It sets the rules, the loop, the order of information, and the way new topics (like "working kids") enter the record. Labels: **FOUND** / **NOT FOUND** / **INFERRED** / **ASSUMPTION** / **PROJECTION**. Codes: old codes [S#]…[K#] as in `docs/indice.md`; new working-kids sources will use [W#].*

## 1. Why one prompt is not enough

The town is a system with delays. Low pay lowers the tax base. A small tax base lowers services. Weak services push skilled young people to leave or commute. That takes demand and capacity with it. The services get weaker. Each step takes years. A plan written in one prompt fixes a snapshot, not a system.

The problems are also **wicked**: they have no agreed definition, no stopping rule, and no single true answer. Waste collection is *complicated* (the method exists; San Cipriano shows 75.03%). Trust, fear and the local economy are *complex* (you probe, watch and adapt). A water scare can be *chaotic* (act first for safety, explain after with data). Treating all of it as "clear" is how plans fail here.

So the work must be **continuous**: small dated steps, checked numbers, one owner per step, and a rule for when to change course. This file is that rule set.

## 2. The strategy loop (repeat this)

Run this loop every week. Each round is short. Nothing big is decided in one pass.

1. **Pick one concrete problem.** Not "poverty" or "the clan". Pick "missed waste pickups on Via Roma" or "letters not answered in 30 days".
2. **Map it.** Which loop in `docs/sistema-e-bug.md` does it sit in? Which cause layer in `docs/cause-profonde.md` Part 2? Which of the five projects does it touch?
3. **Find the evidence.** Public data first. One written request if needed. No consultant.
4. **Check the claim.** Add a row to the claims table in `docs/cause-profonde.md` Part 1 (or to the new topic's file). Verdict: confirmed / partly / not confirmed / wrong.
5. **Propose one small test.** Small, dated, owned by a named person, with a number that proves it. Cost in euros and days.
6. **Run it.** Two to twelve weeks.
7. **Publish the result.** Good or bad. Update the scoreboard.
8. **Decide.** Keep, change, or stop. Use the stop rules in section 10.

Rules for the loop:
- One problem at a time per owner. Parallel work is fine; parallel *decisions* are not.
- A test must have a number, a date and an owner before it starts.
- "We need more data" is allowed only if the data costs €0 and takes under two weeks.
- Every loop produces one dated document with a protocol number or a file version.

## 3. Information architecture (the order of things)

### 3.1 Single source of truth

- `docs/cause-profonde.md` Part 1 is the **permanent claims table**. When an old file and this table disagree, the table wins until a primary record says otherwise.
- `docs/indice.md` is the **map**. It lists every file, the reading order, the questions, the codes, the gaps, and the current state. Update it whenever a file is added or a key number changes.
- `docs/summary.md` is the **one-page town picture**. It must stay short.
- `docs/the-solution.md` is the **plan**. It holds the five projects, the order, the money and the metrics.
- `docs/esperti-e-metodo.md` holds the **ranking and the method**.

### 3.2 Codes and where they live

| Code | Round / topic | File |
|---|---|---|
| S# | First study | `casapesenna-study.md` §8 |
| D# | Round 4 (money, voice, power) | `deeper-4.md` |
| E# | Round 6 (cases, new town data) | `casi-proven.md`, `dati-nuovi.md` |
| F# | Round 7 (trends) | `tendenze.md` |
| G# | Round 8 (experts, method) | `esperti-e-metodo.md` |
| H# | Round 9 (school, news) | `scuola-e-notizie.md` |
| K# | Round 10 (corrections, new data) | `cause-profonde.md` |
| W# | Working kids (new topic) | `docs/lavoro-minorile.md` (to be created) |
| Part A / Part B | Round 5 data / debug | `debug-dati.md`, `debug-primi-principi.md` |

### 3.3 Labels

FOUND, NOT FOUND, INFERRED, ASSUMPTION, PROJECTION. Round 9 adds COURT-FOUND, CLAIMED, ALLEGED, REMEMBERED. Round 10 adds confirmed / partly / not confirmed / wrong for claims.

**Rule:** a number without a label is not allowed in any file. If you cannot label it, write "NOT FOUND" and the date you asked.

### 3.4 File roles (do not mix)

- **Data files** (`debug-dati.md`, `dati-nuovi.md`): numbers and where they come from.
- **Cause files** (`cause-profonde.md`, `sistema-e-bug.md`): why things happen.
- **Action files** (`the-solution.md`, `how-it-could-be-solved.md`, `kit-differenziata/`): what to do.
- **Source files** (one per round/topic): the full record with links.
- **Map files** (`indice.md`, `summary.md`): navigation and one-page picture.

A fact belongs in one place. Other files point to it by code. Do not copy a number into five files and let them drift.

### 3.5 Update rule

When a number or a claim changes:
1. Update the source file first.
2. Update `cause-profonde.md` Part 1 if it is a claim.
3. Update `indice.md` section (d) or (e) if it is a gap or a key number.
4. Update `summary.md` only if it changes the one-page picture.
5. Note the change in the file header ("Changes in round N").

Never edit a number in one file and leave the others. If you cannot update all, write "NOT UPDATED" and the date.

## 4. How to add a new topic: the working-kids integration plan

Another agent is working on "working kids" (minors who work, in the formal or informal economy, including work linked to the clan economy). That data is valuable and must enter the record without breaking it. This section is the contract for that integration.

### 4.1 What "working kids" means here (working definition)

For this study, "working kids" = people under 18 in Casapesenna (or the area) who do paid or unpaid work, including:
- Formal jobs (declared employment, apprenticeships, family business).
- Informal work (undeclared help in shops, building, farms, waste).
- Work linked to the clan or protection economy (lookouts, runners, couriers, unlicensed sales).
- Work that replaces school (early leaving plus work).

This definition is a proposal. The working-kids agent should confirm or change it with evidence. Until then, mark it ASSUMPTION.

### 4.2 Where it fits in the existing structure

- **Causes:** layer (b) local economy (informal work, low skills), layer (d) social/political (clan economy, rules half-applied), layer (f) history.
- **Projects:** Project 4 (assets and jobs) and Project 5 (school). It may add a sixth project or a sub-project.
- **Metrics:** add rows to `the-solution.md` §6 (minors in work, by type; early leaving; school staying-on).
- **Claims:** add rows to `cause-profonde.md` Part 1 if any existing claim is affected (e.g. "the people are lazy", "the school is bad").

### 4.3 Data contract for the working-kids stream

Every fact from that stream must arrive with:
- The claim in one sentence.
- Source: outlet, author, date, link (or "field observation" with date and who observed).
- Label: FOUND / NOT FOUND / INFERRED / ASSUMPTION / PROJECTION (plus COURT-FOUND / CLAIMED / ALLEGED / REMEMBERED where relevant).
- Age group, place, year, and how it was counted.
- Whether it is a count, an estimate, or a memory.

No number without these. If the other agent sends a number without them, send it back. Do not merge it into the record.

### 4.4 New file and code

- Create `docs/lavoro-minorile.md` (or `docs/working-kids.md` if the team prefers English). It follows the same shape as `scuola-e-notizie.md`: facts, sources, what is known, what is not, and how it connects.
- Sources use code **W#** (W1, W2, …). Add W# to `indice.md` section (c).
- Add a section to `indice.md` question list: "How many children and teens work, and at what?".
- Add the file to the reading order in `indice.md` section (a).

### 4.5 Cross-links to make (do not skip)

- `cause-profonde.md` Part 2(b): informal work row; early leaving row; low female/youth employment row.
- `cause-profonde.md` Part 2(d): clan economy row; rules half-applied row.
- `cause-profonde.md` Part 3: the "lazy" excuse and the "school is bad" excuse.
- `dati-nuovi.md`: population by age, youth out-migration, foreign residents.
- `scuola-e-notizie.md`: school leaving, staying-on, leaver destinations.
- `sistema-e-bug.md`: loops L1–L8 and leverage points.
- `the-solution.md` §6 metrics and §9 failure rules.
- `esperti-e-metodo.md`: expert roster (add psychology, criminology, child protection).

### 4.6 Questions the working-kids stream must answer

1. How many minors work in Casapesenna today, by age band (14–15, 16–17) and by type of work?
2. How many leave school early, and where do they go (work, other school, nothing)?
3. Is there work linked to the clan economy involving minors, and what is the evidence level (court-found vs claimed vs alleged)?
4. What do families say about children working (need for money, lack of alternatives, fear)?
5. What exists already (social services, school support, parish, associations, Agrorinasce community for minors)?
6. What laws and duties apply (child labour rules, school compulsory age, reporting duties)?
7. What has worked elsewhere for towns with similar problems (cases, not slogans)?

### 4.7 What we must not do with this data

- Do not name minors or families. Ever.
- Do not publish a number that could identify a child (small counts in a small town).
- Do not mix "claimed" and "court-found". Keep the legal level of each fact.
- Do not turn a serious topic into a headline. The tone stays factual and careful.

## 5. Expert and field roster

No single field solves this. The best fit is a small place-based delivery-and-learning team. Add fields as the work needs them. Fields already named in `esperti-e-metodo.md` Part 1 are kept; the new ones are marked **NEW**.

| Field | Why it matters here | Free or paid | Who |
|---|---|---|---|
| Systems thinking / system dynamics | Loops, delays, leverage points | Free (papers, student thesis) | Vanvitelli or Federico II student |
| Complexity science | Small tests, surprises, signals | Free mindset | University partner |
| Wicked problems / sense-making (Cynefin) | Match the method to the problem type | Free reading; paid facilitator €5k–20k | Council secretary + trained facilitator |
| PDIA (state capability) | Fix delivery muscle, not plans | Free toolkit | Council secretary + 2 service heads |
| Institutional economics (Ostrom) | Commons, rules, polycentric governance | Free papers | University partner |
| Place-based development (Barca, SNAI, LEADER, OECD/ESPON) | Services first, shared project, results by date | Free reports/events | SVIMEZ, Vanvitelli, ForumDD, ANCI |
| Behavioural science / nudge | Reminders, norms, feedback | Free trials | University partner |
| Legal / third sector (D.Lgs 117/2017) | Pacts, co-programmazione, seized assets | Free legal text | A lawyer or law student |
| Data and open data | Dashboards, one-page numbers | Free (public data) | Developer (Las Palmas) |
| Public health / epidemiology | Screening, water, excess deaths | Free (ASL, ARPAC) | ASL Caserta |
| Education research | Early leaving, INVALSI, staying-on | Free (school, USR) | School head |
| Labour economics | Female/youth employment, job quality | Free (ISTAT, INPS) | University partner |
| **Psychology (NEW)** | Trust, fear, fatalism, stigma, trauma, youth choices, motivation | Free (university, ASL mental health) | Psychologist or psychology student |
| **Criminology / organised crime studies (NEW)** | Clan economy, extortion, recruitment of minors, fear | Free (university, research centres) | Criminology researcher |
| **Child protection / social work (NEW)** | Working minors, early leaving, family support, reporting duties | Free (social services, ASL) | Social worker, child protection officer |
| **Communications / journalism (NEW)** | How news lands, stigma, rumours, public voice | Free (local outlets, students) | Journalist or communications student |
| **Youth work / pedagogy (NEW)** | After-school, tutoring, youth centres, staying in school | Free (parish, associations, school) | Youth worker, educator |

**Rule:** add a field only when a real question needs it. Do not build a roster for show.

## 6. Psychology layer (do not skip this)

Psychology is not a decoration. It is needed because several causes are mental and social, not financial. But it must be handled like data, not like opinion.

Questions psychology can help with (all need measurement, not guessing):
- Why do residents not report crimes or speak in public? (fear, distrust, norms)
- Why do young people leave school or not enrol? (motivation, family pressure, work pull, stigma)
- Why does "nothing changes" stick even when small things work? (learned helplessness, expectations)
- How does the town's name and its news affect identity and self-efficacy? (stigma)
- What makes a letter or a reminder work here? (trust in the sender, framing)
- What are the effects of growing up near clan recruitment and violence? (trauma, normalisation)

Rules for the psychology work:
- No diagnosis of people or groups from a distance. Use measured constructs (surveys, interviews with consent).
- A survey of 300–400 anonymous answers is the first tool (`the-solution.md` piece 7). It must be designed with a psychologist or a sociologist, not by us.
- Treat "fatalism" and "distrust" as reactions to conditions, not as character. Good institutions raise trust [S70].
- Keep clinical and research roles separate. A researcher studies patterns; a clinician helps a person. Do not blur them.
- If a finding suggests a person is in danger (a minor, a victim), the duty is to report to the right service, not to publish.

## 7. Research backlog (prioritised)

These are the open questions, in order. Each has a cost and an owner slot. The working-kids stream has its own backlog in section 4.6.

| # | Question | Where to look | Cost | What answer changes |
|---|---|---|---|---|
| 1 | Real TARI/IMU collection rate and net money after treasury advance and debts | 2025 accounts, treasury plan, collector contract | €0 | Confirms or weakens the "weak town hall" cause. **Update (round 12):** TARI 2026 total €1,293,000 found; treasury contract to GE.TE.T. S.p.A. (5 years, €230,000+VAT); 2026 budget saldo −€999,541; CDP loan renegotiation and Law 199/2025 settlement approved; collection rate still NOT FOUND |
| 2 | School: final cost and testing of Pascoli works; leaver destinations | School, town technical office, USR | €0 | Settles "bad school". **Update (round 12):** Pascoli reopened 17 Dec 2026 [H58]; final cost, testing record and actual return date still NOT FOUND; opposition safety/cost questions open [H59] |
| 3 | Female and youth employment in the town | ISTAT census, INPS data | €0 | Tests "lazy"; shapes care/transport policy. **Update (round 12):** province data found — female employment 28.5% (lowest of 107 provinces), youth 15–29 20.3%, inactivity 32.9% [E29, E30]; town-level by sex still NOT FOUND |
| 4 | Workers on the 31 seized assets; state of the ~20 not on Agrorinasce list | Agrorinasce, ANBSC | €0 | Settles the jobs plan |
| 5 | Early leaving, staying-on, leaver destinations, school INVALSI | School, USR | €0 | Shapes Project 5 |
| 6 | Recent town-level cancer and death rates; post-May 2026 water check results | ASL, ARPAC, commissioner | €0 | Settles health risk level. **Update (round 12):** Casapesenna is among the towns in the May 2026 ASL checks for TCE/PCE solvents [S94]; results NOT FOUND; no radioactive waste confirmed [H18] |
| 7 | Size of informal work; current protection/extortion level | Proxies now; survey later | €0–300 | Sizes the informal economy |
| 8 | Trust, fear, priorities, waste, water, school (resident survey) | 300–400 anonymous answers | €0–300 | Guides all projects |
| 9 | Working kids: counts, types, school links, clan links | Working-kids stream | TBD by that stream | May add a project |
| 10 | Rules for DL 177/2026; final 2027 budget law | Gazzetta Ufficiale, Senate | €0 | Money and clean-up options. **Update (round 12):** DL 177/2026 is now Law 221/2026 (in force 2 Dec 2026): Terra dei Fuochi focus, €200m for the commissioner; budget law 2027 approved by the Camera on 22 Dec 2026 (210–139), Senate vote expected 29 Dec 2026 |

**Rule:** item 1 first. One number set can change the whole plan. Items 2–4 are cheap and settle three open questions. Items 5–8 need a survey or official data. Items 9–10 wait on outside events.

## 8. Governance, cadence and roles

- **One owner per step.** A step without a named owner does not start.
- **Weekly (30 min):** one loop step per owner; update the scoreboard; note blockers.
- **Monthly:** publish the waste numbers; update the bug register; check the stop rules.
- **Every 6 months:** review the top four actions and the money test; decide whether to move the assets/jobs plan up.
- **Every 12 months:** re-run the strategy loop from section 2; re-check the claims table; update `indice.md`.
- **Roles:**
  - **Researcher (us):** find, check, label, write. No authority over the town.
  - **Owner (town, school, Agrorinasce, ASL):** signs, pays, decides.
  - **Partner (university, parish, associations):** does the work, brings skill.
  - **Resident team:** counts, publishes, asks.
- **Decision rule:** three "yes" answers out of five in `the-solution.md` §8 means partner. Two or more "no" means work around, through Agrorinasce, school, parish, Region. Keep the door open; repeat after 6 months.

## 9. What we will not do

- We will not run a broad test suite or audit of the whole town. Small tests only.
- We will not write a new plan every round. The five projects stand unless the money test changes them.
- We will not add a sixth project unless a new, measured fact demands it (and then we remove or merge another).
- We will not diagnose people or groups from a distance.
- We will not publish names of minors, families, or alleged offenders before a court ruling.
- We will not claim a result we did not see.
- We will not push a service (like a paid consultant) the user did not ask for.

## 10. Stop rules and change triggers

Change the plan earlier when:
- The partner is a wall (2 of 5 "no" answers and no movement after 6 months).
- The contractor collapses again.
- The money source is cancelled.
- The project needs a person who has left.
- The money test shows collection 85%+ and payment delay under 60 days (then move the assets/jobs plan up).
- The money test shows collection under 70% or delay over 90 days (then keep "open the books" first).

Do **not** change the plan because a project is slow in its first 6 months. Every one of these projects is slow at the start.

Failure looks like (from `the-solution.md` §9):
- **12 months:** no monthly waste numbers; no protocol letter on water; no screening numbers asked; no 31-property list shared.
- **24 months:** separate collection below 63%; screening below 35%; no well tested; no new asset active; no young person trained.
- **60 months:** separate collection below 65%; screening below 50%; three or more listed assets still inactive; no published early-leaving figure; income or employment not moving.

If a failure point is hit, say it publicly, keep what works, stop the rest, hand the data to whoever comes next.

## 11. First 30 days under this strategy

1. Write `docs/lavoro-minorile.md` skeleton and agree the data contract with the working-kids agent (section 4.3).
2. Add W# to `indice.md` and add the file to the reading order.
3. Run research item 1 (collection rate and net money). This is the single most useful number.
4. Ask the school about Scuola Viva and leaver counts (items 2 and 5).
5. Ask Agrorinasce for the 31-property list and worker counts (item 4).
6. Send the four zero-cost moves from `the-solution.md` §4 if not yet sent.
7. Publish the first version of the scoreboard from public data only.
8. Add a psychologist and a criminologist to the partner list (section 5) and ask one of each for a short call.

## 11b. Round 12 research notes (26 Dec 2026)

New facts found since round 11, with sources:

- **Pascoli reopened on 17 Dec 2026** after works that started 18 Jul 2023 and were suspended about 8 months for a changed design [H58, H2]. The last-phase delay was blamed on a transport strike blocking material delivery [H58]. Final cost, testing record, and actual return date are still NOT FOUND; the opposition's September 2026 safety and cost-duplication questions remain open [H59].
- **School dispersion (a.s. 2024/25, secondary I grade):** Casapesenna does not appear as its own row in the provincial table; the Pascoli school reports 218 pupils with 100% admission [H8]. Casal di Principe (778 pupils, 83 with 25–50% absence, 16 with >50%, 4 inadempienza reports) is the worst nearby neighbour [H60]. Town-level early leaving and leaver destinations remain NOT FOUND.
- **Employment:** province-level data now exist — female employment 28.5% (lowest of 107 provinces), youth 15–29 20.3%, inactivity 32.9%, employment 20–64 46.7% [E29, E30]. Caserta province ranked 101st of 107 in 2025 [E31]. Town-level by sex still NOT FOUND.
- **Water:** Casapesenna is among the towns in the May 2026 ASL checks for TCE/PCE solvents [S94]. Results NOT FOUND. The official register lists solvents and metals at the ex-FS Albanova site, not radionuclides [H18].
- **DL 177/2026:** converted to Law 221/2026, in force 2 Dec 2026, with a Terra dei Fuochi focus and €200m for the single commissioner. The 2027 budget law passed the Camera on 22 Dec 2026 (210–139) and goes to the Senate, vote expected 29 Dec 2026.
- **Agrorinasce:** two assets returned on 10 Jul 2026 (animal centre ~750 m², €513,274.72; social dairy ~500 m², €1.4m), plus two villas on via Limitone being rebuilt as social housing under PNRR. Full list of 31 assets still NOT FOUND.
- **Budget:** Delibo 2025 shows current revenue €5.8m, own taxes €3.3m, only €2.8m collected in-year (~48%), €26m credits to collect, treasury advance still open at €6.314m, 126-day payment delay. TARI 2026 total €1,293,000; 2026 budget saldo −€999,541; treasury contract to GE.TE.T. S.p.A. (5 years); CDP loan renegotiation and Law 199/2025 settlement approved by council.

**What this changes:** research items 2, 6 and 10 move from "not started" to "partly done". Item 1 (collection rate and net money) is still the single most useful number and is untouched.

## 12. Open questions for the user

1. Is "working kids" the right name, or should we use "minors in work" or "youth and work"? (Naming affects search and tone.)
2. Should the working-kids file be in Italian or English? The rest of the project is in English; the town-facing parts are in Italian.
3. Do you want the continuous loop to run as a weekly document update, or as a separate tracking file (e.g. `docs/loop-log.md`)?
4. Should we invite the psychologist and criminologist now, or after item 1 (the money number) is in?
5. Is there a budget for the resident survey (€0–300), or should it stay at €0?

---

*This file is the rule set. It changes only when the strategy changes. Every other file points to it for process, and to `indice.md` for navigation.*