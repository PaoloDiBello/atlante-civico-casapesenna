---
name: Kit di campo
description: Build or change an offline Casapesenna field kit: single-file HTML, one versioned localStorage key, CSV/JSON export, A4 print, 390 px mobile, accessibility, pure logic + CDP browser tests, come-usarlo.md and verifica.md. Use when creating a new kit (C05+) or fixing one.
---

# Kit di campo — build and prove an offline field kit

All paths are relative to the repository root (`C:\debug-casapesenna`).

## Read first (in this order)

1. `agente/ISTRUZIONI.md` §3 (sources) and §4 (kit constraints).
2. The item block (`Why`, `Deliverable`, `DoD`, `Proof`) in `agente/BACKLOG.md`, and `agente/LEZIONI.md`.
3. The numbers the kit mirrors: `the-solution.md` (§6 metrics, §9 gates), `cause-profonde.md` Part 1, and the source file that holds them (e.g. `[S49]`). Copy them exactly; cite the code in the UI and mirror them in tests.
4. The newest kit as the working pattern: `kit-screening/` (page, `verifica.mjs`, `verifica-browser.mjs`, `come-usarlo.md`, `verifica.md`). Older kits: `kit-comune-aperto/`, `kit-differenziata/`.

## Non-negotiable contract (ISTRUZIONI §4)

- One self-contained HTML file that runs from `file://`: no external `<script>`, `<link>`, font, image, `<iframe>` or `@import`; no `fetch`/`XMLHttpRequest`/`sendBeacon`/`WebSocket`; no cookies or analytics.
- `lang="it"`, viewport meta, one inline `<style>` and exactly one inline `<script>`.
- One versioned storage key (`casapesenna-<kit>-v1`). Never touch another key; never call `localStorage.clear`; clear is confirm-guarded and removes only its own key.
- CSV export: UTF-8 BOM on download, CRLF line endings, RFC quoting, formula-injection guard (`=`, `+`, `-`, `@` prefixed with `'`).
- JSON backup + validated import: a bad file is rejected without touching current data. `normalizeState` canonicalises numeric strings (comma decimal → dot; non-numeric junk → blank, never zero).
- Honest numbers: blank = «non pubblicato» / «dato mancante», never zero; `0` is a valid measured value; invalid rows are flagged (`aria-invalid`) and excluded from aggregates; a total with no valid values shows `—`; mark small samples (<30) as small where relevant.
- Print: `@media print` hides `.no-print`, nav and toolbar (the selector must match the class the markup actually uses); fits A4; table wrappers stop scrolling.
- Mobile: 390 px viewport with no page-level horizontal overflow; wide tables scroll inside their own wrapper (`overflow-x:auto`).
- Accessibility: every input labelled, every static button `type="button"`, visible focus, verdicts in `aria-live="polite"` / `role="alert"`.
- Privacy: aggregate counts only; no names, phones, diagnoses, patient data or minors; no free-text field except an explicit source/note field; no invented contacts, legal articles or clinical advice.

## Code pattern

- Wrap everything in one IIFE. Build a pure `Kit` object (constants, default state, parsing/validation, normalize, summaries, gate logic, CSV builders) and export it **before** any DOM access:

  ```js
  if (typeof module !== 'undefined' && module.exports) { module.exports = Kit; }
  if (typeof document === 'undefined') { return; }
  window.Casapesenna<Name> = Kit;
  ```

- Baseline numbers, publication dates and source strings live at the top of `Kit` and are mirrored in the study text; a test must fail if they drift.
- Pure functions take `today` (or the year) as an argument so tests pin every boundary; never read ambient `Date` inside gate logic.
- Save: debounced `localStorage` write; flush on `pagehide` / `beforeunload` / `visibilitychange`.
- Escape every user-supplied string with an `esc()` helper before inserting into HTML.

## Tests (write them with the feature)

- `verifica.mjs`: extract the single inline script and load `Kit` with
  `new Function('module', 'exports', script)(mod, mod.exports)`; then check:
  static offline / no-network / no-cookie / no-textarea regexes; shell, anchors, labels, `type="button"`; study mirror invariants (same baseline/target/gate phrases exist in `the-solution.md` / `sistema-e-bug.md`); banned strings (emails, phone patterns, legal citations, advice words, person fields); storage key safety; pure parsing and validation boundaries; normalization and backup round-trip; summaries; gate boundaries; CSV body (CRLF, quoting, formula guard; the download adds the BOM); empty state.
- `verifica-browser.mjs`: no npm dependencies. Find Chrome/Edge (`CHROME_PATH` or known paths) and print `SKIP:` if absent. Launch headless with `--remote-debugging-port=0` and a temp `--user-data-dir`, read `DevToolsActivePort`, connect raw WebSocket CDP, enable Runtime/Page/Network/DOM. Assert: initial render; 390 px via `Emulation.setDeviceMetricsOverride` (not window size); boundary updates; invalid input flagged, excluded and recovered; zero vs blank; persistence after reload; CSV download bytes; JSON backup / clear-only-own-key / valid import / bad import untouched; print media hides chrome and `Page.printToPDF` yields a PDF; zero network requests; zero JS errors.
- Final lines: `N checks passed, 0 failed.` for logic, `Browser: N checks passed, 0 failed.` for browser; exit 1 on failure.
- After changing a kit: update its suite counts in `agente/STATO.md`, add the suite to `AGENTS.md` if new, and run `node agente/verifica-tutto.mjs`.

## Visual proof (required for UI rounds)

- PDF: headless Chrome `--headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf=... file:///...` (or `Page.printToPDF`); inspect page count and MediaBox with PyMuPDF (`fitz`) or `pypdf`; confirm controls/status/warnings are hidden and the footer is visible.
- Desktop screenshot: headless Chrome `--screenshot --window-size=1200,2600`.
- 390 px: use CDP `Emulation.setDeviceMetricsOverride({width:390, height:844, deviceScaleFactor:2, mobile:true})`. On Windows, `--window-size=390` is cropped/misleading (minimum window width); true mobile emulation is CDP only.
- On Windows set `PYTHONIOENCODING=utf-8` when printing Italian text through Python.

## Docs with every kit

- `come-usarlo.md` (Italian): what it is and is not, open/save/backup/CSV/print/clear, each section, monthly rhythm, honest-use rules, common errors, limits; include any required phone scripts with the boundary "no medical or legal advice, no personal data".
- `verifica.md` (English): goal, what was wrong/fixed, commands + full lists of logic and browser checks, manual 5-minute check, visual/PDF inspection, project-level debug, limits.
- Update `indice.md`, `agente/STATO.md`, `agente/BACKLOG.md`, `agente/REGISTRO.md`.

## Traps (full log: `agente/LEZIONI.md`)

- Debounce race in tests: wait longer than the debounce before reading status or `localStorage`.
- Print selector must match the markup class (`no-print`); the browser test must assert `display:none` in print media.
- Imported numeric strings: canonicalise comma decimals; junk becomes blank, never 0.
- Empty is not zero; never show a missing total as 0; invalid rows are excluded, never silently coerced.
- Test expectation vs product bug: fix the product for product bugs; correct an expectation only with a written reason; never weaken assertions.
- Confirm the harness cannot pass trivially (stale status text, unasserted check, boundary off by one).
- If a defect reveals a general rule, append it to `agente/LEZIONI.md` in the same round.

## Definition of done for a kit round

All `ISTRUZIONI.md` §4 bullets and the item DoD; `node kit-<name>/verifica.mjs` and `verifica-browser.mjs` green; `node agente/verifica-tutto.mjs` green with exact counts in `STATO.md`; visual/PDF inspection recorded; docs updated; Round Report sent.
