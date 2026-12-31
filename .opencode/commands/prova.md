---
description: Re-run every suite and report exact proof (prove mode)
agent: verificatore
subagent: true
---

Run `node agente/verifica-tutto.mjs` from the repository root with the shell, then follow `agente/LOOP.md` §7 (Prove mode) for: $ARGUMENTS

Report the exact final line of every suite, the narrowest check that would fail if the claim were false, the level of proof (artifact / use / outcome), what would falsify it, and what is still unknown. Change no files. If $ARGUMENTS is empty, report the proof run only.
