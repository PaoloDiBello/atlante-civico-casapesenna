# agente/ — the operating folder for this project

*Created 26 December 2026 (round R1). Simple English. Town-facing products stay in Italian.*

This folder is the **instructions, strategy and loop** the agent follows so the work can continue for a long time with tiny prompts like "go on". The root file `AGENTS.md` loads it automatically at the start of every session.

## The files

| File | What it holds | When to read it |
|---|---|---|
| `README.md` | This map: what the folder is, the files, how the user drives the agent. | First time, or when lost. |
| `../README.md` | Repository front door under the chosen project name **Atlante civico di Casapesenna** (slug `atlante-civico-casapesenna`, live https://paolodibello.github.io/atlante-civico-casapesenna/): live link, screenshot, key sourced numbers, English summary, how the atlas is built and tested, verified vs not, test command. | First visit; before showing the project to anyone. |
| `../index.html`, `../screenshot.png` | `index.html` is the exact copy of `atlante.html` served by GitHub Pages; `screenshot.png` is the 1440×900 desktop hero used in the root README. | When publishing or moving the live site. |
| `../AGENTS.md` | Auto-loaded entry point: the "go on" trigger, hard rules, test commands. | Start of every session. |
| `ISTRUZIONI.md` | Who we are, role, source discipline, quality gates, what needs the user's decision, hard "do not". | Start of every session. |
| `STRATEGIA.md` | The real-world goal, diagnosis, theory of change, what we build and why, order of work, proof, red lines. | When choosing, re-scoping or refusing work. |
| `LOOP.md` | The round protocol: trigger words, steps 1–7, Definition of Done, report template, blocked items, bugs. | Every round. |
| `STATO.md` | Living state: inventory, test results, decisions log, current focus, blockers. | Every round (first read). |
| `BACKLOG.md` | Ordered queue of work items, each with why, deliverable, DoD, proof. Top item = next round. | Every round (second read). |
| `REGISTRO.md` | Append-only log of rounds: date, item, what changed, proof, next. | Every round (read the last entry; append at the end). |
| `DOMANDE-APERTE.md` | Decisions only the user can make, each with a default so work never stalls. | Every round; add questions here instead of waiting. |
| `LEZIONI.md` | Numbered, actionable lessons from fixed defects and corrections (`L#`); never overrides a rule or source. | Before building/testing a kit; add one when a general rule emerges. |
| `NOTA-R8-QUALITA-DELLA-VITA-E-STRADE.md` | R8 user-requested analysis note (English, labelled): demographic premise correction, quality-of-life debug map inside the top four, and the roads-after-fiber-works investigation/solution plan (hypotheses, evidence ladder, limits). Adds no study claim; C11 queued. | When discussing quality of life, civic information or roads/fiber works. |
| `verifica-agente.mjs` | Zero-dependency check that the loop files are consistent (required fields, one `NEXT`, all referenced paths exist), the OpenCode harness is wired, and the root `README.md` is the project front door under the chosen name (links resolve, no «scoreboard» wording). | Before closing every round. |
| `verifica-coerenza.mjs` | Zero-dependency, read-only cross-file coherence check: stale employment fragments, corrected anchors, scoreboard S01–S21 and kit baselines vs the study, `indice.md` coverage, wiring; `--self-test` mutates in-memory copies only. | Before closing any round that touches study numbers, kits or the map. |
| `costruisci-dati.mjs` | Compiler for the evidence pack: reads the eight study source lists, the claims table, the 21 indicators and the gaps; writes `dati/fonti.json`, `dati/serie.json`, `dati/domande.json`, `dati/10-numeri.md` (deterministic, zero dependencies; never hand-edit `dati/`). | After any change to a source list, the claims table, §6 indicators or `where-the-gaps-are.md`. |
| `verifica-dati.mjs` | Zero-dependency, read-only check of the evidence pack: fresh mirror, URL or stated reason per source, cited codes exist, claims/indicators cite existing sources with documented exceptions only, key-number tokens in the study, generated page in sync, wiring; `--self-test` mutates in-memory copies only. | Before closing every round; after rebuilding `dati/`. |
| `costruisci-atlante.mjs` | Generator for `atlante.html`: reads `dati/serie.json`, `dati/fonti.json`, `dati/domande.json`, `the-solution.md`, `cause-profonde.md`; fails (exit 1) if a number, target, gate or label in the page does not match those files. Output is deterministic (fixed date, no runtime clock). | After any change to `dati/`, the claims table, §6 indicators, §9 gates or `where-the-gaps-are.md`; then re-run the two atlante suites. |
| `verifica-atlante.mjs` | Zero-dependency, read-only check of `atlante.html`: byte-for-byte fresh from `buildAtlante()`, one offline file (no network/external resource/storage/form), accessible shell, real source codes only, key numbers, 21 indicators (10/3/8), 13 public claims shown (4/7/2; personal starting leads 2–4 and withdrawn local-saying row 6 excluded), Italian copy has no digit absent from the English record, 16 gaps, 336-source footer, computed arithmetic, print/mobile/reduced-motion CSS, wiring, study targets; `--self-test` mutates in-memory copies only. | Before closing every round that touches `dati/`, `atlante.html` or the generator. |
| `verifica-atlante-browser.mjs` | Headless Chrome/Edge via CDP end-to-end check of `atlante.html`: renders offline with zero network, all 8 top-bar nav links visible at 1280 px, verdict filter (4/7/2/13, `aria-pressed`, live count), 390 px mobile with no page overflow, reduced motion, print media hides toolbar/filters and prints all 13 claims, A4 PDF; prints `SKIP` if no browser (10 checks). | Before closing every round that touches `atlante.html` or its generator. |
| `verifica-tutto.mjs` | One command that reads the test commands in `AGENTS.md` `## Tests` and runs every suite once. | Before closing every round; serve as the `/prova` proof run. |
| `../atlante.html` | Presentation-grade, single-file civic data story (R14, user-directed): hero key numbers, population and income charts, waste/screening gauges with study targets and gates, 31 assets / PNRR tiles, 2025 budget, 21-indicator matrix by source status, 13 public claims with verdict filter (personal starting leads 2–4 and withdrawn local-saying row 6 excluded), 16 open questions, 336-source chart, method note. Generated, never hand-edited; works offline, printable A4, 390 px. | To show the study to people; it is a mirror of `dati/` + study targets, not a new source. |
| `../dati/` | Machine-readable evidence pack generated from the study: `fonti.json` (336 sources), `serie.json` (17 claims, 21 indicators, 10 key numbers), `domande.json` (16 gaps, 6 linked request templates), `10-numeri.md` (sourced summary, Italian number format), `README.md` (schema, rules, known gaps). | When reusing study data or checking a source link. |

## OpenCode project harness

Outside this folder, at the repository root, `opencode.json` plus `.opencode/` wire the same rules into every OpenCode session:

| Path | What it does |
|---|---|
| `../opencode.json` | Loads `agente/ISTRUZIONI.md` in every session; asks before editing study source files; denies a list of shell network/publishing command prefixes (guardrail, not a sandbox). |
| `../.opencode/commands/giro.md`, `stato.md`, `prova.md` | Slash commands `/giro [N]` (run rounds), `/stato` (read-only status), `/prova [claim]` (run `verifica-tutto.mjs` and report proof) — `stato` and `prova` run in the read-only `verificatore` subagent. |
| `../.opencode/agents/verificatore.md`, `ricercatore.md` | Read-only subagents: fresh-eyes audit/proof (`verificatore` can run only the 20 listed Node test commands plus the three `--self-test` flags for the coherence, evidence-pack and atlante checkers) and web/source research (`ricercatore`: read + web, no shell, no edits). |
| `../.opencode/skills/kit-di-campo/SKILL.md` | Skill loaded before building or changing a field kit: contract, code pattern, tests, visual proof, traps. |

`verifica-agente.mjs` checks that these files exist, have valid frontmatter, and still point to the loop files. The files in this folder remain the single source of truth; the slash commands are shortcuts to the same rules.

## How the user drives it

| The user says | What happens |
|---|---|
| **"go on" / "continua" / `/giro`** | One round: the top unblocked backlog item is built, proven, recorded, reported. |
| "go on 3" / `/giro 3` | Three rounds in sequence (if one is blocked, the next unblocked item is taken). |
| "status" / `/stato` | Read-only report: what is done, test results, next item, open questions. |
| `/prova [claim]` | Same as "prova" below, run through the read-only `verificatore` subagent (`node agente/verifica-tutto.mjs`). |
| "do X first" | X becomes this round's item; the backlog is updated (with reason). |
| "prova / prove it" | Run all checks, show exact outputs, manual check, and what would falsify the claim. |
| an answer to a question in `DOMANDE-APERTE.md` | The agent records the answer in `STATO.md` decisions, closes the question, and applies it. |

## What a round is, in one line

**Pick the next item → build the smallest complete slice → run the proof → update the three state files → report.**

The full protocol is in `LOOP.md`. The strategy behind the queue is in `STRATEGIA.md`. The backlog order is justified in `BACKLOG.md`.
