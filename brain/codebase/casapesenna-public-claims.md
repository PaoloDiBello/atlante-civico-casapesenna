# Casapesenna public atlas — claims and exclusions

- Atlas counts (31 Dec 2026): 336 sources, 21 indicators (10 with source code, 3 number without code, 8 not published), 13 public claims shown (4 wrong, 7 partly, 2 unconfirmed), 16 open gaps.
- The study claims table has 17 rows. Rows 2–4 are the author's own investigation leads, not public claims: excluded from the atlas, the note says so, no personal name or testimony wording.
- Row 6 («Costa brutta.», a non-confirmed local saying) was removed from the public atlas at the author's request (R18).
- Removing a claim from the public page does not erase the study record: `cause-profonde.md` Part 1 and `dati/serie.json` still hold row 6. Keep `dati/` a full mirror; exclude only at the presentation layer (`EXCLUDED_CLAIMS` in `agente/costruisci-atlante.mjs`).
- The synthesis («Cinque cose che i dati dicono», section 01) only repeats figures already asserted in `buildAtlante()` and must not add new numbers; verifier check 20 checks its five takeaways, their links, the 9-chapter navigation, the progress bar and the back-to-top link.
- When a card changes, update every count and label together: heading («Tredici cose che si dicono»), verdict dek, verdict bar, filter counts, live count, meta description, claims note, `README.md`, `agente/README.md`, `indice.md`, state docs.
- `agente/verifica-atlante.mjs` check 8 requires the exact card count, fails if an excluded row returns (or the phrase appears), and has a self-test mutation that reinserts the removed card. The browser test asserts the filter counts and the printed card count.
- Presentation edits stay local until the user asks to publish; then follow [[codebase/casapesenna-publishing]].
