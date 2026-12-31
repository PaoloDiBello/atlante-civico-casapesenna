# LOOP — the exact protocol for every round

*26 December 2026 (round R1; harness notes added R5). Read with `STATO.md`, `BACKLOG.md`, `ISTRUZIONI.md`, `LEZIONI.md`. This is the "go on" engine.*

## 1. Triggers

| User says | Mode | What you do |
|---|---|---|
| "go on", "continua", "vai avanti", "avanti", "next", "proceed" | **Round** | One round on the top unblocked item (section 3). |
| "go on N" (e.g. "go on 3") | **N rounds** | Repeat the round N times, in order, reporting once per round. If an item turns BLOCKED mid-run, log it, promote the next READY item, continue. |
| "status", "stato" | **Status** | Read-only: state summary, tests last result, next item, open questions. Change no files. |
| "prove it", "prova", "show the proof" | **Prove** | Section 7. |
| "do X first", "change priority" | **Override** | X becomes this round's item; insert/move it in `BACKLOG.md` with the reason; log the deviation in `REGISTRO.md`. |
| an answer to a question in `DOMANDE-APERTE.md` | **Answer** | Record it in `STATO.md` decisions, close the question with the date, apply it to any affected item; then continue the round if the message also said "go on". |
| anything else specific | **Task** | Do what the user asked within `ISTRUZIONI.md`; update the state files at the end; log the round. |

A round must never start by asking the user what to do. If the top item needs a decision only the user can make, write the question with a default in `DOMANDE-APERTE.md`, take the default, and continue.

The same triggers exist as project slash commands (`.opencode/commands/`): `/giro` or `/giro N` (Round), `/stato` (read-only Status via the `verificatore` subagent), `/prova [claim]` (Prove via the `verificatore` subagent). They expand to the same rules; the files here remain the single source of truth.

## 2. What one round is

One round = **the smallest complete slice of one backlog item** that leaves the repository in a passing, usable state.

- One item at a time (WIP = 1). If the item is large, execute its **a** slice this round, leave the rest as a split item marked `NEXT` for the next round.
- A round has a hard proof: at least one command or check that fails before (or proves absence) and passes after; for document items, the proof is a mirror/consistency check or `verifica-agente.mjs`/`verifica-coerenza.mjs`.
- A round ends with all test suites green (new and old) and the state files updated — never with an open half-failure.
- No unrelated refactors, no polishing of files not touched by the item.

## 3. The seven steps of a round

### Step 1 — READ (slow is fast; about 2 minutes)

Read, in this order:
1. `agente/STATO.md` (current focus, last test results, decisions, blockers).
2. `agente/DOMANDE-APERTE.md` (any answer? any default now invalid?).
3. Last entry of `agente/REGISTRO.md`.
4. `agente/BACKLOG.md` — the item marked `NEXT`.
5. The parts of the study/source the item references (never work from memory on a number).
6. If the item touches a kit: the kit's `verifica.md` §5 (limits) and the test files' check names.

### Step 2 — CHOOSE (or confirm)

- Default: the single item marked `NEXT`.
- If it is `BLOCKED` (tool, source or user decision missing) and the block is real: do not silently skip. Record the reason and date in `STATO.md` blockers, change the item to `BLOCKED` in `BACKLOG.md`, promote the next `READY` item to `NEXT`, and continue with it in the same round. Log the swap in the Round Report.
- If a trust-breaking bug in an existing artifact is known (reported by the user, or found in step 1), it takes the round ahead of `NEXT` (see `ISTRUZIONI.md` §7).
- If no item is `READY` and none is `NEXT`: propose two or three new backlog items from the study's open gaps (with Why/Deliverable/DoD/Proof), mark one `NEXT` with the default assumption, and tell the user in the report. Do not invent research results.

### Step 3 — DEFINE "DONE" FOR THIS ROUND (write it down before building)

Open `STATO.md` and set a short **Current focus** block: date, item id, what will exist at the end, the proof command(s), and what is explicitly out of scope. This block is replaced each round.

Check the item in `BACKLOG.md` is **Ready**:
- **Why** — the real-world decision or action it enables.
- **Deliverable** — file(s) with exact paths.
- **DoD** — observable conditions (counts, behaviour, edge cases).
- **Proof** — commands or checks and expected result.
- **Constraints** — source numbers it mirrors, privacy, offline, non-goals.
If any is missing or vague, sharpen it in the backlog first (this is part of the round).

### Step 4 — BUILD

- Smallest complete slice; no speculative extras.
- Follow the kit constraints (`ISTRUZIONI.md` §4) and the source hierarchy (§3). Before touching a kit, load the `kit-di-campo` skill and check `agente/LEZIONI.md`.
- Every number copied from the study is copied exactly (Italian formatting where the UI is Italian) with a pointer (source code or `the-solution.md §6`/`§9`).
- Write the test **with** the feature (pure logic exported for Node; DOM/flow in the browser test), not after.
- For a document item, write the check that keeps it honest (number mirror, required fields, no stale comparison).

### Step 5 — PROVE

Run, from the repository root, the item's own proof plus one command that runs every suite listed in `AGENTS.md`:

```powershell
node agente/verifica-tutto.mjs
node agente/verifica-coerenza.mjs
```

`verifica-coerenza.mjs` is the cross-file coherence proof (stale employment fragments, corrected anchors, kit baselines vs the study, `indice.md`, wiring). If the checker itself changes, also run `node agente/verifica-coerenza.mjs --self-test` (in-memory mutations only).
Use the individual suites (listed in `AGENTS.md` `## Tests`) only when debugging a failure.

Rules:
- Record the exact final lines (e.g. `22 checks passed, 0 failed.`). Do not claim a test passed without the output in this round.
- If a test fails: decide whether the **product** or the **expectation** is wrong. Product bug → fix the product. Wrong expectation → fix the test only with a one-line reason in the round entry. Never loosen an assertion to make the suite green.
- For UI items, also inspect the rendered result (desktop, 390 px mobile, A4 print) and say what was inspected; the screenshot/PDF check is part of the proof.
- Add a regression check for every fixed bug.
- A find that makes a number lie or data disappear stops feature work and is fixed now (trust-breaking rule).
- For a round that adds or changes a kit, ask the read-only `verificatore` subagent for a fresh-eyes audit against the DoD before closing; record its verdict or why it was skipped. (If the subagent is unavailable, say so and keep the manual DoD check.)
- If a defect or correction revealed a general rule, add or sharpen a lesson in `agente/LEZIONI.md`.

### Step 6 — RECORD (all four files, before reporting)

1. **`agente/STATO.md`** — update: snapshot date; current focus (done / next); inventory if files were added; **last test run** table with counts and date; decisions log (append D#); blockers; "recently done" list.
2. **`agente/BACKLOG.md`** — mark the finished item `DONE` with its round id; if the item was split, keep it `IN PROGRESS` and add the next slice; promote the next item in file order to `NEXT`; add newly discovered items in the right place with a reason; never reorder silently (say why).
3. **`agente/REGISTRO.md`** — append one entry (section 4).
4. **Connections** — if files were added or renamed: update `indice.md` and `agente/README.md`; if user-facing behaviour changed: update the kit's `come-usarlo.md`; if defects/limits changed: update its `verifica.md`; if a general lesson emerged: add it to `agente/LEZIONI.md`.
5. If a new question for the user appeared: add it to `DOMANDE-APERTE.md` with a default.
6. Close the current-focus block in `STATO.md` (state "Last round done: R# ...").

### Step 7 — REPORT (the Round Report)

Send the user this shape, concise:

```
## Round R{n} — {item id and title}

**What is now true** — 2–5 bullets: what exists / changed.

**Proof**
- `<command>` → `{exact counts, 0 failed}` (or: inspected desktop / 390 px / A4 print: what was seen)
- specific check that proves this item's DoD: …

**Files touched** — list with paths.

**State** — item status (DONE / IN PROGRESS, next slice), next `NEXT` item, new open questions (with defaults).

**Next** — one line: what "go on" will do.
```

Keep it short enough to read in a minute. No inflated claims: what is tested with sample data only, say so.

## 4. `REGISTRO.md` entry format (append at the end, newest last)

```md
## R# — YYYY-MM-DD — C## Title — DONE | IN PROGRESS | BLOCKED
- **Changed:** file paths, one line each on what changed.
- **Defects found/fixed:** list, or "none".
- **Test expectations corrected:** list with reason, or "none".
- **Proof:** command → exact result; visual: what was inspected; manual check if any.
- **Decisions:** D# added in STATO.md, or "none".
- **Backlog:** item status; NEXT promoted; items added/changed.
- **Next:** one line.
```

## 5. Definition of Done for a round (checklist)

- [ ] Exactly one backlog item advanced (or a trust-breaking bug fixed).
- [ ] Deliverable exists at the promised paths; no half-written files.
- [ ] Item's DoD is met and each line is checked by a test, check, or inspection stated in the report.
- [ ] New behaviour has a test; every bug fixed has a regression check.
- [ ] All affected suites pass; `node agente/verifica-tutto.mjs` run and exact results recorded in `STATO.md`.
- [ ] No invented numbers; labels/source codes correct; no third-party personal data.
- [ ] `STATO.md`, `BACKLOG.md`, `REGISTRO.md` updated; `NEXT` promoted; `DOMANDE-APERTE.md` updated if needed.
- [ ] `indice.md` / `agente/README.md` / kit docs updated if files or behaviour changed; new lesson added to `agente/LEZIONI.md` if one emerged.
- [ ] For a kit round, `verificatore` audit verdict recorded (or why skipped).
- [ ] Round Report sent; "Next" line names what "go on" will do.

A round that fails this checklist is not finished; either finish it or cut it to a clean slice and record `IN PROGRESS` with the exact next substep.

## 6. Handling special cases

**Blocked item.** Blocked means: the next step needs web access that is down, a document the user has, an official answer, or a user-only decision. Record `BLOCKED` + reason + date + what would unblock it in `BACKLOG.md`/`STATO.md`. Promote the next `READY`. Never fake research or fabricate a source. When the blocker clears, the item returns to its priority position as `READY`.

**A defect in an existing artifact.**
- Trust-breaking (wrong number, false target reached, silent data loss, test passing trivially): fix now, add regression check, report it prominently.
- Material (export/print/mobile/validation gap): add a `B-##` bug item to `BACKLOG.md` immediately below the current `NEXT`; if the fix is under ~10 minutes it may be done in the same round and recorded.
- Cosmetic: add to the `Polish (not scheduled)` list at the bottom of `BACKLOG.md`; never a whole round.

**Item bigger than one round.** Do the thinnest vertical slice that is useful on its own (e.g. for the screening kit: page + pure logic + tests first, guide/print second). Split the rest into the next item with the same prefix (`C04a`, `C04b`), mark `C04a` DONE, promote `C04b` to `NEXT` if it is now top.

**The user asks for something that contradicts the study or strategy.** Do not silently obey or silently refuse. Do the part that is compatible, and in the report state the conflict in one neutral sentence with the source (e.g. "this would change a baseline in `the-solution.md` §6; I left it untouched"). Record a decision only if the user explicitly overrides.

**The user is silent about open questions.** Use defaults; never block a round on `DOMANDE-APERTE.md`.

**Context or time runs short.** Prefer leaving a clean, passing slice over an ambitious broken one. Record `IN PROGRESS` with the exact next command/step if you must stop.

**Numbers change.** A dedicated round: primary source → update study files → grep all occurrences (including kits' baselines and tests) → update `indice.md` → run all suites → record in `REGISTRO.md`. See `ISTRUZIONI.md` §3 propagation.

## 7. Prove mode ("prova", "show the proof")

When the user asks to prove something, do not just repeat earlier claims:

1. Re-run every suite and `agente/verifica-agente.mjs` in this session; show exact final lines.
2. For the specific claim, show the narrowest check that would fail if the claim were false (test name and assertion), and optionally run a quick negative check (e.g. look for a stale number, or the falsifier thresholds).
3. State clearly the **level of proof** (`STRATEGIA.md` §7): artifact (tests), use (real person, only if it happened), outcome (study gates, only with real data).
4. State what would **falsify** the claim and what is still unknown.
5. Change no files in prove mode unless the user also triggered a round.

## 8. State-file conventions (so the checker works)

- `BACKLOG.md`: every item is a `### C## — Title` (or `R##`, `B##`) heading whose block contains the bold fields `Status:`, `Why:`, `Deliverable:`, `DoD:`, `Proof:`; `Status` is one of `NEXT`, `READY`, `IN PROGRESS`, `BLOCKED`, `DONE`, `DROPPED`; **exactly one** item is `NEXT` (the top unblocked one) unless no `READY`/`IN PROGRESS` item exists.
- `STATO.md`: contains a table with a `| Suite | ... | Result | ... |` row for each test script, each result starting with `pass` or `SKIP`; file `verifica-agente.mjs` checks every test script listed in `AGENTS.md` has a row.
- `DOMANDE-APERTE.md`: each question is `### Q# — ...` with bold `Status:`, `Question:`, `Default if no answer:`.
- `REGISTRO.md`: entries are `## R# — YYYY-MM-DD — ...`; rounds are unique and ascending.
- `LEZIONI.md`: numbered lessons are `### L# — Title (R#)`; numbers ascending and unique.
- `opencode.json` + `.opencode/` are the project harness (config, commands, agents, skills); `verifica-agente.mjs` checks that they exist and stay wired; `.opencode` files are not extra state — the files in this folder remain the source of truth.
- Do not reformat these files in a way that breaks the checker; if a convention must change, update `verifica-agente.mjs` in the same round.
