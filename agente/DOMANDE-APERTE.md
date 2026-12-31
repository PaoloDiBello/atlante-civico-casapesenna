# DOMANDE-APERTE — decisions that only the user can make

*26 December 2026. English. Every open question has a **default** so no round ever stalls: the agent takes the default, records it, and continues. When the user answers, record the answer in `STATO.md` (decisions log), change this question's status to `closed` with the date and the chosen option, and apply it to affected backlog items.*

### Q1 — Which repository or place did you mean?
- **Status:** closed (26 Dec 2026, R2 — user answer: **dovevannoivostrisoldi**, the website they wanted to mention)
- **Asked:** 26 Dec 2026 (R1)
- **Question:** In the earlier conversation you referred to a repository/place that is "trying to do things in a proper way and it's obviously not working"; the assistant misread it as Seattle and you corrected it. What was the actual repository, project or place?
- **Answer (26 Dec 2026, R2):** The user named **dovevannoivostrisoldi** as the website they meant (not Seattle). No exact URL was supplied; on 26 Dec 2026 `dovevannoivostrisoldi.it/.com/.org/.eu/.net` did not resolve from this machine, `webfetch` failed, and web search returned HTTP 402. It is recorded as a reference only: no study claim, number or kit content depends on it. If the user supplies a working URL or its contents, check whether it holds data or methods relevant to the top four actions.
- **Default if no answer:** Ignore it; do no Seattle-related research and do not guess. Build from the study and this queue.
- **Effect when answered:** add a research item or a kit improvement if it contains data/methods relevant to the top four actions. (Still pending a reachable URL/content.)

### Q2 — Who is the main user of the kits?
- **Status:** open
- **Asked:** 26 Dec 2026 (R1)
- **Question:** Are the kits mostly for a civic group ("versione dei cittadini", outside the town hall) or for town-hall staff (secretary, treasurer, environment office)?
- **Default if no answer:** Civic group / citizens' version, per the study's framing. UI wording stays neutral and usable by both; public outputs are labelled "versione dei cittadini" / "gruppo civico".
- **Effect when answered:** adjusts wording, defaults and the order of later items (e.g. internal town-hall tools would move the cruscotto's register style forward).

### Q3 — Name and identity on public outputs
- **Status:** open
- **Asked:** 26 Dec 2026 (R1)
- **Question:** Should the public bulletin (C02) carry a name (group, author, contact) or stay anonymous "gruppo civico"?
- **Default if no answer:** Neutral "gruppo civico" with an optional editable "nome del gruppo" field; no personal names, no contact details, no logos until the user provides them.
- **Effect when answered:** the user can fill the field; nothing in the code depends on it.

### Q4 — Research access and documents
- **Status:** open
- **Asked:** 26 Dec 2026 (R1)
- **Question:** Can web access be restored (web search last returned HTTP 402), or can you supply documents (budget/rendiconto, tax collection report, ASL/EDA replies, ANBSC list)?
- **Default if no answer:** Assume no web access; keep R01 blocked; spend rounds on build items C02–C10.
- **Effect when answered:** R01 unblocks; a document becomes a primary source and triggers a numbers-update round (propagate + re-test).

### Q5 — Working-kids stream
- **Status:** open
- **Asked:** 26 Dec 2026 (R1)
- **Question:** Is another agent/stream still producing the "working kids" (minors in work) data, or should this repository wait?
- **Default if no answer:** Leave `lavoro-minorile.md` as a skeleton; do not build minors-related tools; no work scheduled. Safety rules there are non-negotiable.
- **Effect when answered:** when dated, labelled data arrives under the W# contract, add a research item to integrate it (and only then consider tools).

### Q6 — Study-file inconsistency on the 2022 seized-asset sample (found by the R7 fresh-eyes audit, 27 Dec 2026)
- **Status:** open
- **Asked:** 27 Dec 2026 (R8)
- **Question:** `sistema-e-bug.md` B05 says "3 jobs in a 2022 3-asset sample" / "3 jobs on 3 assets", while the higher-priority `cause-profonde.md` Part 1 and [S88] (`casapesenna-study.md` §10.3, `the-solution.md` §6 S09) say the 2022 SI.VALUTA sample covered **5 assets, 3 valued, 3 ULA**. May the study source file `sistema-e-bug.md` be corrected to match the claims table and [S88] (5 assets sampled, 3 valued, 3 ULA)?
- **Default if no answer:** Do not edit any study source file (per `ISTRUZIONI.md` §3); the kits and this loop follow the claims table and [S88]; record the discrepancy here and leave C06 (coherence test) to catch it later. Since R9 the coherence checker (`agente/verifica-coerenza.mjs`, check 9) flags this B05 wording as the single explicitly logged exception and fails on any other "3-asset" wording anywhere in the study `.md` or kit HTML.
- **Effect when answered:** if yes, correct B05 wording in `sistema-e-bug.md`, remove the single Q6 exception in check 9 of `agente/verifica-coerenza.mjs`, and re-run tests (no kit change expected; the C05 kit already mirrors the claims table).

### Q7 — Review of the draft survey by a psychologist or sociologist (C08, 29 Dec 2026)
- **Status:** open
- **Asked:** 29 Dec 2026 (R12)
- **Question:** The resident survey kit (`kit-sondaggio/`) is a DRAFT and must be reviewed by a psychologist or sociologist before any real use (`strategia-continua.md` §6; C08 DoD). The agent cannot contact a real person. Will you arrange that review, or name a reviewer (role/institution, no personal data needed), and do you want the draft questionnaire sent to them?
- **Default if no answer:** Do not contact anyone; keep `kit-sondaggio/` marked DRAFT («da rivedere con uno psicologo o sociologo prima dell'uso»), do not print or distribute the questionnaire, do not field the survey; use a round for the review only if you bring reviewer feedback or a new instruction.
- **Effect when answered:** if a reviewer is named and accepts, record the review (date, role/reference, findings) in `REGISTRO.md`; if the reviewer asks for changes, edit `questionario.md` + `foglio-raccolta.html` together and re-run `verifica.mjs` (verbatim mirror tests) before any fielding; fielding remains the user's decision (no distribution, spending or contact by the agent).
