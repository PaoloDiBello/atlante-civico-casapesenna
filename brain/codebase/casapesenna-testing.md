# Casapesenna testing — proof and traps

- One-command proof: `node agente/verifica-tutto.mjs` (19 suites; reads commands from `AGENTS.md` `## Tests`). Current counts live in `agente/STATO.md`; expected result is `0 failed`. Quote the exact result; never reuse an older run (L15).
- Logic and static suites come with a `--self-test` mutation pass; UI suites run headless Chrome via CDP (`verifica-atlante-browser.mjs`, each kit's `verifica-browser.mjs`, plus `kit-differenziata/verifica-zone-browser.mjs` for the zones page).
- Never weaken or skip a test: fix the product, or justify a changed expectation in writing (L10). A check that cannot fail is worse than none (L14).
- Tests mirror the study: baselines, gates and quoted sentences are asserted against `the-solution.md` / `cause-profonde.md`, not hard-coded silently (L9, L19).
- Generated artifacts get build-time assertions plus a byte-drift test (L25).

## Traps learned
- Indicator ids `S01`–`S21` are not source codes (real sources include `S16`–`S18`). Render ids unbracketed in their own class; test every bracketed code exists in `dati/fonti.json` (L24).
- True 390 px needs CDP device metrics, not `chrome --window-size` (L5).
- `overflow-x:auto` with a hidden scrollbar silently clips nav links; assert each link's rect lies inside the nav box (L27).
- Scroll-reveal must be progressive; headless tests must scroll with a dwell (L26).
- Print CSS must target the class the markup actually uses (L4). Dark-mode CSS stays inside `@media screen`, so print is always light; test the dark palette, the toggle and dark-to-print in headless Chrome.
- When a figure appears in two places (synthesis and chapter), a self-test mutation that uses `replace` hits only the first copy; replace every copy with `split(...).join(...)` so the intended check fails.
- A green browser suite is not a visual check: inspect seeded desktop/mobile screenshots and a real print PDF, then lock the fix in tests (L31).
- Italian keyword tests need word boundaries: «metà» contains «età» (L22).

Full list: `agente/LEZIONI.md`.
