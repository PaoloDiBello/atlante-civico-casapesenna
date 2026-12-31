# dati/ — the machine-readable evidence pack

*Created 28 December 2026 (round R10, C12). English. Generated mirror, not a source of truth.*

This folder is the **handoff layer** for anyone — a person, an agent, a developer — who wants to use the study's sources, claims and indicators without parsing 18 Markdown files. It is a compiled mirror of the study: **never edit `dati/` by hand**. The pack is `dati/fonti.json`, `dati/serie.json`, `dati/domande.json` and the generated `dati/10-numeri.md`, documented here. If a study file changes, run:

```powershell
node agente/costruisci-dati.mjs     # rebuild dati/*.json and dati/10-numeri.md from the study
node agente/verifica-dati.mjs       # prove the mirror, links, citations and rules (--self-test too)
```

If the registry and the study disagree, the study wins and the registry is rebuilt.

## Files

| File | What it is | Size (28 Dec 2026) |
|---|---|---|
| `fonti.json` | One record per source in the 8 study source lists (`id`, `famiglia`, `file`, verbatim `testo`, `url[]`, `senza_url`, `motivo_senza_url`, `letto_il`). | **336** sources: S 111, D 77, E 32, F 20, G 25, H 62, K 9. W# not populated yet. 326 with URL, **10 without URL with a stated reason**. |
| `serie.json` | `affermazioni` = the checked-claims table (`cause-profonde.md` Part 1, **17** rows: claim, record, verdict, source codes); `indicatori` = the 21 metrics (`the-solution.md` §6, ids S01–S21: name, today, descriptive source, frequency, source codes); `numeri_chiave` = **10** curated sourced numbers. | **17** claims, **21** indicators, **10** key numbers. |
| `domande.json` | The **16** open gaps from `where-the-gaps-are.md` (gap, why open, who holds it, how to close it, cited source codes) with `schede_richiesta` linked from `kit-comune-aperto/richieste/README.md` where the index names a gap number. | **16** gaps; **6** linked request templates (gaps 2, 3, 7, 8, 11, 14 → templates 02, 03, 05, 05, 06, 07). |
| `10-numeri.md` | Italian sourced sheet «Casapesenna in 10 numeri» generated from `serie.json` + `fonti.json` (generated 28 Dec 2026), with Italian number formatting, source codes and links. | 10 numbers, sources at the bottom; not a one-page print layout. |
| `README.md` | This file. | — |

## Schema in one glance

- `fonti.json`: `{ schema: "fonti-v1", totale, famiglie, fonti: [{ id, famiglia, file, testo, url, senza_url, motivo_senza_url, letto_il }] }`. `testo` is copied verbatim from the source bullet; publisher/title/date remain inside `testo` (no invented parsing).
- `serie.json`: `{ schema: "serie-v1", affermazioni: [{ numero, affermazione, cosa_dice_il_record, verdetto, verdetto_testo, fonti_testo, fonti, fonti_non_codificate }], indicatori: [{ id, nome, oggi, fonte_descrittiva, frequenza, fonti, ha_codice_fonte }], numeri_chiave: [{ posizione, titolo, testo, anno, etichetta, fonti }] }`.
- `domande.json`: `{ schema: "domande-v1", totale, domande: [{ numero, gap, perche, chi, come_chiudere, fonti, schede_richiesta }] }`.

## Rules (enforced by `agente/verifica-dati.mjs`)

1. **One source, one record.** Every source code has exactly one entry in `fonti.json`, with a URL or a stated reason why not.
2. **Every number or claim in the registry cites its source.** Claims and indicators carry source codes that exist in `fonti.json`; the 10 key numbers each cite at least one code and every numeric token in their text must appear in the study `.md` files.
3. **The registry is a mirror, never a source.** `dati/` is generated from the study; a drift test fails if a study file or `dati/` is edited without the other.
4. **No silent exceptions.** Known gaps are listed below and encoded as explicit allow-lists in the test; any new unsourced number fails the check.

## Known gaps (visible, not hidden)

- **10 sources have no URL** — with a stated reason in `motivo_senza_url`: `S19` (cited in S18), `S109` (no URL in the text), `D54`, `D63`, `D64`, `D65`, `D66`, `D78` ("Link not kept" in the study), and `D55`, `D56` (no URL in the source text).
- **Access dates are thin.** Only 33 of 336 source records state an access date explicitly (`letto_il` is `null` for the rest); some file-level notes give a range (e.g. "All links were read on 25–26 December 2026"). The registry does not infer per-source dates.
- **2 of 17 claims have no source code**: claims **9** and **16** cite `Part A1` / `A1.5` of `debug-dati.md` (the 2025 budget figures read through OpenBDAP via Delibo and the council minutes of 10 June 2026), not an S/D/E/F/G/H/K code. **Claim 8 has codes plus a partial non-code provenance**: `[S25, S59]; Part A3` — the commuting figures (946; 46 of 1,480) come from `Part A3` of `debug-dati.md` and are recorded in `fonti_non_codificate` (the structured `fonti` array holds only S25 and S59).
- **5 of 21 indicators carry numbers without a source code**: **S04** (waste cost / environment mission €4.3m), **S16** (town budget €5.8m etc.), **S17** (TARI/IMU cash proxy, INFERRED), **S18** (126 days to pay suppliers), **S21** (bug register 0 of 12, internal count). Their descriptive provenance is kept in `fonte_descrittiva`; **commuters (946 of 1,480, 63.9%, ISTAT 2021 matrix, `debug-dati.md` A3)** have the same descriptive-only provenance and are not among the 21 indicators.
- **Gaps without a linked request template.** Only gaps 2, 3, 7, 8, 11 and 14 are linked by `richieste/README.md` to a template; the other 10 gaps have no ready-made template yet. Mapping quirk (pre-existing, mirrored as written): gap 2 (tax collection, TARI) is linked to template 02 (waste contract) because `richieste/README.md` attaches `where-the-gaps-are.md n. 2` to template 02, while template 01 (taxes) carries no gap number; the registry does not invent a different mapping.
- **Registry is not proof of impact.** It proves what the study says and where it says it came from; it does not verify that a link still works (web access was blocked, HTTP 402, on 26–27 December 2026) or that the town changed. One pre-existing attribution to re-check if the study is ever edited: the screening 2024 take-up percentages (30.21% / 27.93%) carry `[S49]` in `casapesenna-study.md` (e.g. lines 188 and 981), while the `S49` source bullet (line 772) describes 2025 test volumes (51,736), not 2024 take-up; the pack mirrors the study's attribution and does not edit the study.

## How to use it (agent or person)

- To quote a number: take it from `serie.json` (`indicatori` or `numeri_chiave`), carry its `fonti` codes and labels; open the matching `fonti.json` record for the URL.
- To answer "what is still unknown and who to ask": read `domande.json`; use `schede_richiesta` where present.
- To check a claim's verdict: `serie.json` → `affermazioni` → `verdetto` and `fonti`.
- Do not cite `10-numeri.md` as an official document; it is a dated citizen summary generated from the study.
