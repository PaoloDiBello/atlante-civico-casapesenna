# AGENTS.md — Casapesenna project

This repository is **Atlante civico di Casapesenna** (repository slug `atlante-civico-casapesenna`): a civic study and field-kit workshop for Casapesenna (Caserta, Italy). It is not software for its own sake: every file serves a real-world loop (diagnose → smallest test → publish → gate → keep / expand / kill). Read this file at the start of every session.

## Start of session (always)

1. Read `agente/STATO.md`, `agente/BACKLOG.md`, `agente/LOOP.md`, `agente/ISTRUZIONI.md`.
2. Read `agente/DOMANDE-APERTE.md` and the last entry of `agente/REGISTRO.md`.
3. Skim `agente/STRATEGIA.md` when choosing, re-scoping or refusing work.
4. For study facts use `indice.md` and `cause-profonde.md` Part 1 (claims table). Do not trust memory for numbers.
5. Before building or changing a field kit: load the `kit-di-campo` skill (`.opencode/skills/kit-di-campo/SKILL.md`) and read `agente/LEZIONI.md`.
6. Read `brain/index.md` and the brain files relevant to your task (persistent memory vault; see Brain below).

## Brain (persistent memory)

`brain/` is a markdown vault shared across agent sessions (brainmaxxing).

- **Read first.** Read `brain/index.md` and the brain files relevant to your task before acting.
- **Write** after mistakes, corrections or notable learnings. One topic per file; link with `[[wikilinks]]`; keep indexes as links only.
- **Maintain:** delete outdated notes and stale artifacts.
- **Skills:** `brain`, `reflect`, `ruminate`, `meditate`, `plan`, `review` are in `.opencode/skills/` (also in `.agents/skills/`). `CLAUDE.md` and `.claude/hooks/` are the Claude Code wiring of the same install; the session-start hook has no OpenCode equivalent, so this section is the standing instruction.

## The "go on" trigger

When the user says **"go on"**, **"continua"**, **"vai avanti"**, **"avanti"**, **"next"**, **"proceed"** (or "go on N" for N rounds), do not ask what to do: run the next round exactly as `agente/LOOP.md` says — take the top unblocked item in `agente/BACKLOG.md`, build the smallest complete slice, prove it, update `STATO` / `BACKLOG` / `REGISTRO`, and send the Round Report.

- **"status" / "stato"** = read-only report; change nothing.
- Any concrete instruction from the user overrides the queue for that round; log the deviation in `agente/REGISTRO.md`.

## Project harness (OpenCode)

- `opencode.json` loads `agente/ISTRUZIONI.md` every session, asks before editing the study source files (`cause-profonde.md`, `the-solution.md`, `esperti-e-metodo.md`, `casapesenna-study.md`, `sistema-e-bug.md`) and denies a list of shell network/publishing command prefixes. That deny list is a guardrail, not a sandbox (the hard rules below still bind).
- Same triggers as slash commands: `/giro` (or `/giro N`) runs the next round(s) per `agente/LOOP.md`; `/stato` is a read-only status report; `/prova [claim]` runs every suite and reports exact proof (Prove mode).
- Subagents: `verificatore` (read-only independent verifier; can only run the Node test scripts) and `ricercatore` (read-only web/source research, labels only, no edits).
- The kit playbook is the `kit-di-campo` skill; `agente/LEZIONI.md` is the running lessons log (add a lesson when a generalizable defect is fixed).

## Hard rules (short list; full list in `agente/ISTRUZIONI.md`)

- **No invented numbers.** Every number has a source or a label: FOUND / NOT FOUND / INFERRED / ASSUMPTION / PROJECTION.
- **Source of truth:** primary documents > `cause-profonde.md` Part 1 (claims) > `the-solution.md` (§6 metrics, §9 gates) > `agente/` operating files. If a number changes, propagate it everywhere (grep all files) and say so.
- **Never weaken or skip a test** to make something pass. Run the checks before claiming done.
- **Kits:** single offline HTML file, no network / cookies / tracking, `localStorage`, CSV + JSON export, A4 print, 390 px mobile, keyboard and screen-reader labels.
- **No personal data** of third parties or minors; use roles, initials, protocol numbers. No publishing, no contacting real people, no spending.
- **No sixth project, no new plan.** The five projects and the top four actions stand until the money test flips (`agente/STRATEGIA.md`).
- **The local folder is not a git clone.** The files are the state; update them at the end of every round. The public repository is `PaoloDiBello/atlante-civico-casapesenna` (live: https://paolodibello.github.io/atlante-civico-casapesenna/), synced as a snapshot only when the user explicitly asks. No publishing or upload without that instruction.
- **If a tool is unavailable** (for example web search returns HTTP 402), say so, mark the item blocked, do not fake the result.

## Tests (must pass before a round is closed)

Run from the repository root (`C:\debug-casapesenna`) with Node 22+:

```powershell
node agente/verifica-tutto.mjs                # every suite below, one result; use before closing a round
node agente/verifica-agente.mjs               # this loop's own files are consistent
node agente/verifica-coerenza.mjs             # study/kit numbers, baselines and map agree across files
node agente/verifica-dati.mjs                 # evidence pack (dati/) mirrors the study; links and source codes valid
node agente/verifica-atlante.mjs              # atlante.html is fresh from dati/, offline, sourced, honest (19 checks + --self-test)
node agente/verifica-atlante-browser.mjs      # atlante.html in headless Chrome/Edge: filter, 390 px, A4 print; prints SKIP if none
node kit-comune-aperto/verifica.mjs           # static + pure logic
node kit-comune-aperto/verifica-browser.mjs   # headless Chrome/Edge; prints SKIP if none
node kit-differenziata/verifica.mjs
node kit-differenziata/verifica-browser.mjs
node kit-differenziata/verifica-zone.mjs            # zone.html static + pure logic
node kit-differenziata/verifica-zone-browser.mjs    # zone.html in headless Chrome/Edge; prints SKIP if none
node kit-screening/verifica.mjs
node kit-screening/verifica-browser.mjs
node kit-beni-confiscati/verifica.mjs
node kit-beni-confiscati/verifica-browser.mjs
node kit-scuola/verifica.mjs
node kit-scuola/verifica-browser.mjs
node kit-sondaggio/verifica.mjs
node kit-sondaggio/verifica-browser.mjs
```

The expected result for each is `0 failed`; the current counts are recorded in `agente/STATO.md`. `verifica-tutto.mjs` reads the commands in this block and runs each one once.

## End of every round

1. Update `agente/STATO.md` (state, inventory, test results, decisions, blockers).
2. Update `agente/BACKLOG.md` (item status, new items, promotion of the next `NEXT`).
3. Append one entry to `agente/REGISTRO.md`.
4. If a defect or correction revealed a general rule, add it to `agente/LEZIONI.md`.
5. Update `indice.md` and the kit's `come-usarlo.md` / `verifica.md` if files changed.
6. Send the user the **Round Report** (template in `agente/LOOP.md`).
