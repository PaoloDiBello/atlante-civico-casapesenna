---
description: Run the next round (or N rounds) exactly as agente/LOOP.md says
---

If $1 is a positive integer N, run N rounds in order; otherwise run one round.

Follow `AGENTS.md` and `agente/LOOP.md` exactly (the "go on" trigger). Do not ask what to do: take the single `NEXT` item in `agente/BACKLOG.md`, build the smallest complete slice, prove it with `node agente/verifica-tutto.mjs` plus the item's own proof, update `agente/STATO.md` / `agente/BACKLOG.md` / `agente/REGISTRO.md` / `agente/LEZIONI.md`, and send the Round Report. If an item is BLOCKED, apply the loop's swap rule and log it. Never invent numbers; never weaken a test.
