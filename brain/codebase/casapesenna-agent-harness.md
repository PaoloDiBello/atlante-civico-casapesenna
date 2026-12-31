# Casapesenna agent harness and brain

- Agent entry point: `AGENTS.md` (start-of-session reading list, triggers, tests, end-of-round updates). `opencode.json` loads `agente/ISTRUZIONI.md` every session, asks before editing study sources, and denies some shell network/publish prefixes — a guardrail, not a sandbox (L16).
- Subagents: `verificatore` (read-only, runs only Node test scripts) and `ricercatore` (read-only research). Slash commands: `/giro`, `/stato`, `/prova`.
- State conventions enforced by `agente/verifica-agente.mjs`: one `NEXT` item, Done archive, test-table rows, latest `REGISTRO` round in `STATO`, `agente/README.md` lists every file in `agente/`. Update state files together (L11).
- Brain vault: `brain/` (brainmaxxing). Read `brain/index.md` first; write corrections and durable learnings here; one topic per file; index files hold links only.
- Skills: `.opencode/skills/` is what OpenCode discovers (`brain`, `reflect`, `ruminate`, `meditate`, `plan`, `review`, project `kit-di-campo`); `.agents/skills/` holds the same copies. Keep both in sync when adding a skill.
- `CLAUDE.md` and `.claude/hooks/` are Claude Code wiring of the same brainmaxxing install. Those hooks do not run in OpenCode; the standing rule in `AGENTS.md` replaces the session-start hook.

See [[codebase/casapesenna-project]], [[principles/encode-lessons-in-structure]].
