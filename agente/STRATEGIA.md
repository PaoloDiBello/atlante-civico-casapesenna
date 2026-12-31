# STRATEGIA — what we are building, why, in what order, and how we know it works

*26 December 2026 (round R1). Simple English. Strategy for the build work, companion to the study's `strategia-continua.md` (field loop) and `the-solution.md` (plan, 21 metrics §6, failure gates §9). If this file conflicts with the study on a fact, number or target, the study wins and this file is fixed.*

## 1. The goal

**One line:** turn Casapesenna into a town where a skilled young person can stay, work legally and be proud. Measure it; do not declare it.

**Horizons** (from `how-it-could-be-solved.md`):

- **1 year:** two or three small things finished and published; budget and collection on one page; one trust survey as a baseline.
- **3 years:** separate collection at or above 65% by month 24 (58.77% in 2025 [S12]), toward 72–75% by month 48; employment rate (15+) from 36.0% (2023; same-series province 40.9% [K1, S8]) toward 42–45%; a published town early-leaving figure that falls; 2–4 more confiscated assets active; a citizen "town team" on waste meeting monthly.
- **10 years:** the income gap to the province falling (€16,182 against €20,525, 2024 [S7]); school-age population stable (1,086 in 2026 [S2]); clean-up moved from notification to action; the town known for its social economy. If the gap is not falling by year 10, it failed.

## 2. The diagnosis we build on (not re-argued every round)

- **Deepest cause:** a low-wage commuter economy. 946 of 1,480 daily commuters leave (63.9%); average income €16,182 vs €20,525 in the province (2024). The town cannot change this in 2–5 years.
- **Binding constraint the town can shift:** weak local institutional capacity — delivery, collection and information. 126 days to pay suppliers (law: 30); treasury advance open; TARI and IMU collection not published (a cash proxy of 48% is INFERRED, not a rate); waste contract end date and cost per resident not published; 58.77% separate collection, 571 kg per resident (2025) [S12].
- **Heavy background, shared with neighbours:** clan legacy and distrust. San Cipriano d'Aversa (75.03% separate) and Capodrise (75.41%) share labour market and history and do better on specific services — so "the people" or "the place" is not the explanation. Treat distrust as a reaction to conditions, not a character trait.
- **Falsifier (`debug-primi-principi.md` §4, §7):** if TARI+IMU collection is **≥85%** of accrued **and** payment delay is **<60 days**, the town hall is not the bottleneck → change plan, move assets/jobs up. If collection is **<70%** **or** delay is **>90 days**, the town hall stays first. In between: grey zone, ask for numbers. Today the needed numbers are NOT FOUND; the default stays "town hall first".
- **Other anchors:** screening 30.21% breast / 27.93% bowel (ASL Caserta, 2024) [S49]; children and teens 3–18: 1,086, down 28% from 1,513 in 2011 [S2, E21]; foreign residents 801 (11.0%); 31 seized properties (11 on the Agrorinasce list), 3 workers in a 5-asset 2022 sample. Full record: `summary.md`, `cause-profonde.md`, `indice.md`.

## 3. Theory of change — how small work makes a difference here

The town is a system with delays and feedback loops (`sistema-e-bug.md` L1–L8, B01–B12). Weak delivery lowers trust; low trust lowers participation and tax morale; that lowers capacity. A plan written in one prompt fixes a snapshot, not a system.

The lever that works with no money and no authority is **"finish and publish"**:

> **diagnose with a number → choose the smallest test with a control → publish the result (also if null) → read it against a threshold fixed in advance → keep / expand / kill → publish again.**

Every artifact we build exists to make one step of that loop cheaper for a volunteer:

| Loop step | What the volunteer needs | Our artifact |
|---|---|---|
| Ask | A written request with a 30-day clock and ready words | Request pack `kit-comune-aperto/richieste/` (8 templates; 08 roads/fiber added R8) + waste letters in `kit-differenziata/` |
| Track | Registers that show at a glance what is late | `kit-comune-aperto/cruscotto.html` (requests, contracts, bugs, gates) |
| Measure | A scoreboard with frozen baselines and targets, monthly | The 21 metrics in the cruscotto (S01–S21) and the waste page (`kit-differenziata/pagina-dati.html`) |
| Test | A small controlled test with a pre-set reading | Letter-test calculator in the cruscotto (+3–7 points expected; 500 + 500; read after 8 weeks) |
| Publish | A public, dated, honest output with limits | Public bulletin (section 8 of the cruscotto, C02) and the public baseline page |
| Decide | Gates that say when to stop, change or declare failure | Gates section in the cruscotto; thresholds from `the-solution.md` §9 |

**How we judge our own work:** an artifact is good if a volunteer can do the task in **15 minutes**, offline, without us; if the number it shows is true and sourced; and if it makes a real-world ask or publication more likely. It is not good because it is clever, long or has many features.

## 4. The four actions and our place under them

The top four actions of `esperti-e-metodo.md` §2.6 are fixed until the money test flips:

1. **Open the books** — monthly one-page scoreboard; 30-day reply register; contract register (waste, works, treasury); 500+500 reminder-letter test; publish the 31-asset list. *Carrier: secretary + treasurer + tax office + one clerk. Money: €0–1,000 postage.* **Our main build line.**
2. **Waste** — door-to-door in two zones first, monthly table, contract rules and penalties; ask EDA for the contract end date and deserted-tender papers. *Carrier: environment office + EDA + contractor.* **Kit exists (`kit-differenziata/`); additions only when they help the two initial zones.**
3. **Health protection** — protocol letters to ASL/ARPAC/commissioner (water, ex-FS site); agreement with ASL for booked appointments, phone reminders, two school/parish evenings a year, rides two days a month. *Carrier: vicesindaco/social office + ASL. Money: €3,000–10,000/yr.* **Kit exists (`kit-screening/`); use it for the screening campaign.**
4. **School free part** — every family of a middle-school leaver called in October and January; staying-on and early-leaving figures published; paid after-school waits for a fund. *Carrier: school head + one teacher + social office. Money: €0 for calls.* **Kit exists (`kit-scuola/`); use it for the October and January calls.**

We do **not** build the assets/jobs expansion first: it moves up only if the money test flips. We do **not** touch the paid parts (after-school without a fund, new services) — the study says wait.

## 5. What we build: three layers

| Layer | Files | Purpose | Health check |
|---|---|---|---|
| **A. Evidence base** | `summary.md`, `indice.md`, `cause-profonde.md`, `the-solution.md`, the round files (rounds 1–11) | Say what is true, labelled, with sources; the 21 metrics and gates | Coherence test `agente/verifica-coerenza.mjs` (done R9); every number has a source or label |
| **B. Field kits** | `kit-comune-aperto/` (built), `kit-differenziata/` (built), `kit-screening/` (built), `kit-beni-confiscati/` (built R7), `kit-scuola/` (built R11), `kit-sondaggio/` (DRAFT built R12, not for distribution before psychologist/sociologist review), `kit-strade/` (C11 queued) | Make the loop doable offline by a volunteer; single HTML file + Italian guide + English verify doc + tests | Tests (`verifica.mjs` + `verifica-browser.mjs`) green; manual 5-minute check; printed A4 and 390 px mobile checked |
| **B2. Presentation** | `atlante.html` (built R14, user-directed), `agente/costruisci-atlante.mjs` | Show the real study data to people: single offline data story generated from the evidence pack and study targets (charts, 21 indicators, 14 public claims, 16 gaps, 336 sources) | `agente/verifica-atlante.mjs` (drift + content) and `agente/verifica-atlante-browser.mjs` green; a mirror, never a new source |
| **C. Operating system for the agent** | `AGENTS.md`, `agente/` | Keep the work continuing across sessions with small prompts ("go on"): strategy, instructions, loop, state, backlog, log, open questions | `agente/verifica-agente.mjs` green |

### Design standard for every kit (details in `ISTRUZIONI.md` §4)

- Single file, `file://`, zero network, zero cookies, no external assets.
- Storage: one versioned `localStorage` key; CSV (BOM, CRLF, formula guard), JSON backup + validated import, clear only its own key.
- Print: A4, UI hidden, tables fit; mobile: 390 px with no page overflow.
- Input honesty: invalid values flagged and excluded, never guessed; missing data shown as "dato mancante".
- Plain Italian UI; plain English dev docs (`verifica.md`), practical Italian guide (`come-usarlo.md`).
- Every baseline/target/threshold mirrors the study text, and a test fails if they drift.
- No personal data: roles, initials, protocol numbers, aggregate counts only.

## 6. Order of work (the queue, explained)

The full specs are in `BACKLOG.md`; this is the reasoning behind the order.

| Order | Item | Why here |
|---|---|---|
| — | C01 Continuity system (`agente/` + `AGENTS.md`) | **Done in R1.** Without it every prompt restarts from zero. |
| — | C02 Public bulletin in the cruscotto | **Done in R2.** "Finish **and publish**": one dated A4 page for citizens, aggregates only, print-isolated. |
| — | C03 Request pack for the missing numbers | **Done in R3; extended in R8.** Eight ready templates (`kit-comune-aperto/richieste/`) with addressee, protocol placeholder, 30-day clock, and which indicator/bug each answer closes; 08 (roads/fiber) added in R8. |
| — | C04 **Screening kit** (action 3) | **Done in R4.** `kit-screening/` page + guide + verify docs, 19 logic + 13 browser checks: baseline 30.21% / 27.93% [S49], target 45–50% in 12–24 months, gates 24 months <35% stop / 60 months <50%. |
| — | C05 **Register of the 31 seized assets** | **Done in R7.** `kit-beni-confiscati/` page + guide + verify docs, 17 logic + 10 browser checks: 11 Agrorinasce-listed rows prefilled from [S87], 20 not-listed rows `da verificare`, source required per fact, non-official printable list. |
| — | C06 **Cross-file coherence test** | **Done in R9.** Guards trust as files multiply: anchor numbers and corrected claims checked across study files and kits; catches drift after edits. |
| — | C07 **School leaver follow-up tracker** (action 4) | **Done in R11.** `kit-scuola/` page + guide + verify docs, 17 logic + 9 browser checks: aggregate-only counts per school year, October/January scripts, no names/codes of minors. |
| — | C08 **Resident survey kit (draft)** | **Done in R12.** `kit-sondaggio/` — questionario, codebook, tally sheet, guide, 19 logic + 10 browser checks. **Still DRAFT:** must be reviewed by a psychologist/sociologist before any real distribution (`strategia-continua.md` §6); not fielded. |
| — | C09 **Deadline calendar (.ics) from the cruscotto** | **Done in R13.** `Kit.buildICS(state, today)` + download button + optional persisted letter-sent date; 31 logic + 18 browser checks; generic labels only, no notes or personal data; manual calendar import, no sync. |
| - | C13 **Atlante civico** (presentation page, user-directed) | **Done in R14** as a logged deviation from the queue: `atlante.html` generated from `dati/` + study targets, 18 static + 10 browser checks. Not a sixth project and not a new source; queue unchanged. |
| 1 (NEXT) | C10 **Waste kit: two zones + reports** | Supports the real first step (door-to-door in two zones) and missed-pickup reporting; only when it helps the two-zone rollout, not a redesign. |
| 4 | C11 **Roads and utility-works restoration watch** (analysis slice done R8, kit READY) | Residents report roads damaged after fiber works; R8 added request template 08 and `agente/NOTA-R8-QUALITA-DELLA-VITA-E-STRADE.md`; the queued `kit-strade/` turns reports into evidence without accusations. User-requested; not a sixth project. |
| blocked | R01 **Research the missing numbers** (study items 1–10) | Needs web access or documents. Web search returned HTTP 402 in December 2026. Keep blocked; describe how to resume when access or a document arrives. |

**Rule:** one item `NEXT` at a time; finish it or split a clean slice before taking a lower one. Bugs (severity rules in `ISTRUZIONI.md` §7) jump the queue only if they make an artifact lie or lose data.

## 7. What proof means (three levels)

We never rely on "it seems right". Each level has its own proof, and a round's report states which level it reached.

**Level 1 — Artifact proof (every round).**
- Static + logic tests pass (exact counts reported).
- Real-browser test passes (headless Chrome/Edge; the page works, invalid input is rejected, saves survive a reload, exports contain the right numbers, print hides the UI, no external request, no JS error).
- Interface checked visually where relevant (desktop, 390 px mobile, A4 print/PDF).
- Mirror invariants: baseline strings and thresholds equal the study text, tested mechanically.

**Level 2 — Use proof (when someone runs it for real).**
- A named volunteer, with only `come-usarlo.md`, does the task in ≤15 minutes offline; enters real data; exports and prints.
- We record the first real use in `REGISTRO.md` when the user reports it. Until then the kit is "tested with sample data only", stated plainly.
- Manual 5-minute check passes.

**Level 3 — Outcome proof (months to years; the study's own gates).**
- 3 years (end 2029) green light (`esperti-e-metodo.md` §2.6): scoreboard monthly for 24 months; waste ≥65% for 6 consecutive months; screening ≥40%; a published staying-on figure; letters answered ≤30 days (median).
- Yellow = slow, adjust; red = change route or carrier, not the story.
- Failure gates of `the-solution.md` §9 at months 12 / 24 / 60, entered in the cruscotto's gates section. If one triggers, publish it and stop/redesign that project.
- What would prove the **strategy itself** wrong: the money test flips (collection ≥85%, delay <60 days) → the "town hall is the bottleneck" ordering is wrong and the plan changes; or a project gets no publication and no delivery after its 12-month gate → our tools are not the missing piece and the carrier/route changes.

**A claim is never stronger than its evidence.** Sample data proves the tool works, not that the town changes. Tests prove behaviour, not impact. Label accordingly.

## 8. Failure gates for our own build line (when to stop or simplify our work)

These are our internal quality gates. They are heuristics (ASSUMPTION), reviewed each round:

- **No real use within 60 days of an item being marked DONE** → ask why with the user; simplify or merge the tool; do not add features to it.
- **A kit entry takes more than three interactions or more than 15 minutes to understand** → cut fields or move detail behind `come-usarlo.md`.
- **A document does not change a decision or an action** → stop writing documents of that kind; prefer a test or a template.
- **A baseline or threshold exists in two places** → one place points to the other, and a test enforces it.
- **An item grows beyond three rounds** → split it; ship the smallest useful slice and park the rest.
- **Web/tool unavailable** → mark the related item BLOCKED and keep moving; never invent sources.
- **The study changes a number** → a dedicated round updates every file and all tests before new features.

## 9. Red lines (do not do)

- No sixth project, no new plan, no reordering of the top four unless the money test flips (`the-solution.md` §9, §10).
- No broad audit of the whole town, no new research round without data or a source.
- No paid consultants, no subscriptions, no services the user did not ask for and that cost money.
- No publishing, contacting offices, sending letters or speaking for the user. We prepare; the user or the group sends.
- No promises of deadlines that belong to the town hall, the Region, the ASL or the school.
- No personal data of third parties or minors, no names of alleged offenders, no injury to real people.
- No campaign politics, no candidate endorsements, no exploitation of the school or news cases.
- No implying that the "working kids" stream has data: `lavoro-minorile.md` is a skeleton awaiting the data contract; W# sources do not exist yet.
- No continuing the "Seattle" reference: it was a misunderstanding. Q1 is closed (R2): the user named **dovevannoivostrisoldi**, not reachable on 26 Dec 2026; reference only until a URL/content is supplied (D9).
- No presentational polish while a backlog item with real use is waiting. (The user overrode this for R14: the `atlante.html` presentation page was user-directed, logged as a deviation, and did not reorder the queue.)

## 10. Connections

- Field loop, cadence, roles: `strategia-continua.md`.
- The plan, 21 metrics, gates, brief: `the-solution.md`.
- Ranking and four actions: `esperti-e-metodo.md` §2.3, §2.6.
- Bugs and loops: `sistema-e-bug.md`.
- Why people act: `casi-proven.md` A1 (reminder letters).
- Gaps and data contract: `where-the-gaps-are.md`, `lavoro-minorile.md`.
- How the agent runs: `LOOP.md`, `ISTRUZIONI.md`; state: `STATO.md`; queue: `BACKLOG.md`.
