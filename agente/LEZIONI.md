# LEZIONI — lessons that keep the loop from repeating mistakes

*Created 26 December 2026 (round R5). Read before building or testing a kit. Add a lesson in the same round a generalizable defect is fixed.*

## How to use

- Each lesson is a rule you can apply, not a story. The `(R#)` tag says where it came from.
- Before closing a round: if a defect or a correction cost time and could happen again, add or sharpen a lesson here.
- Lessons never override `ISTRUZIONI.md` or a study source; if they conflict, the rule/source wins and the lesson is fixed.
- Keep each lesson short and actionable. Do not paste numbers here that live in the study; point to the file.

## Lessons

### L1 — Empty is not zero (R4)
A blank coverage or activity field means «non pubblicato» / «dato mancante». Only an explicit `0` is a measured zero and counts in totals. A total with no valid values shows `—`.

### L2 — Canonicalise imported numeric strings; junk becomes blank, never zero (R4)
Stored or imported numbers may use comma decimals (`"34,5"`) or contain junk (`"abc"`). Normalize comma decimals to dot-decimal strings so number inputs display them; turn non-numeric junk into blank (missing), never silently into 0.

### L3 — Invalid rows are flagged and excluded, not coerced (R4)
Out-of-range percentages, non-integer or negative counts, bad dates: set `aria-invalid`, warn in words, exclude from summaries/totals/gates, and clear the flag when fixed. Test both the visible flag and the excluded value.

### L4 — Print CSS must target the class the markup actually has (R4)
The screening page hid `.noprint` while the markup used `no-print`, so controls and warnings stayed in print. Use one class consistently (`.no-print`, `nav.toc`, `.toolbar`) and make the browser test assert `display:none` in print media.

### L5 — True 390 px mobile needs CDP device metrics (R4)
Chrome on Windows has a minimum window width, so `--screenshot --window-size=390,...` is cropped and misleading. Use CDP `Emulation.setDeviceMetricsOverride({width:390, height:844, deviceScaleFactor:1 or 2, mobile:true})` and check `innerWidth`, document scroll width and wrapper scroll widths.

### L6 — Wait out the debounce before asserting saved state (R4)
A browser test that waits on a status line already present from an earlier save can read `localStorage` before the debounced write. Sleep longer than the debounce (400 ms for a 250 ms timer) before asserting the status or stored state.

### L7 — Test bytes, not just file names (R3–R4)
For CSV, assert the downloaded bytes: UTF-8 BOM, CRLF line endings, quoting of fields with commas/quotes/newlines, and the formula-injection guard. For JSON, open the real file and assert content; test import rejection with the live state untouched.

### L8 — Pure logic lives in the page and takes time as an argument (R4)
Export `Kit` before any DOM access; guard the browser half with `typeof document === 'undefined'`. Pure gate/date functions take `today` (or year) explicitly so tests pin pending/overdue/boundary states without clock tricks.

### L9 — Tests must mirror the study, not duplicate it silently (R4)
Assert the exact baseline, publication date, target and gate thresholds against `the-solution.md` / `sistema-e-bug.md` inside `verifica.mjs`, so a study change or a kit drift fails loudly. Quote the same Italian phrases the study uses where the UI repeats them.

### L10 — Never weaken a test; fix the product or justify the expectation (R4)
When a check fails, decide which side is wrong. Product bug → fix the product and add a regression check. Wrong expectation → correct it only with a one-line written reason (source or rule) in the round entry. Do not loosen an assertion to make the suite green.

### L11 — The checker's conventions are part of the state (R1–R5)
`agente/verifica-agente.mjs` requires: at most one `NEXT` item, and exactly one when any `READY`/`IN PROGRESS` item exists; every command in `AGENTS.md` `## Tests` exists and has a `STATO.md` table row starting with `pass`/`SKIP`; the latest `REGISTRO.md` round number equals `STATO.md` "Last round done"; every `DONE` item appears in the Done archive; every `agente/` file is listed in `agente/README.md`. Update them together or the checker fails.

### L12 — Unavailable tools are reported, never faked (R2–R5)
Web search has returned HTTP 402 in this environment; `webfetch` worked for known URLs. When a tool fails, say so, mark the research `NOT FOUND` or `BLOCKED`, and never invent a source, URL, number or result.

### L13 — Windows shell habits that save time (R3–R5)
In PowerShell, set `PYTHONIOENCODING=utf-8` before printing Italian text from Python; use Python slices to inspect large Markdown without flooding the terminal; prefer dedicated read/edit tools over inline shell text replacement.

### L14 — A test that cannot fail is worse than no test (R4–R5)
After writing a check, confirm it would catch the defect: wrong boundary (34.99 vs 35; 49.9 vs 50), one missing type for an incomplete gate, an invalid value excluded rather than coerced, a stale status race. A check that passes for the wrong reason is trust-breaking.

### L15 — Run the one-command proof before reporting (R5)
`node agente/verifica-tutto.mjs` reads the commands in `AGENTS.md` `## Tests` and runs every suite once; a suite counts as passed only when it exits 0 and its final line contains `0 failed`; `SKIP` is reported separately, never as a pass. Quote its exact result and each suite's final line. Do not claim `0 failed` from an earlier run.

### L16 — Keep the harness deterministic where it matters (R5)
The project `opencode.json` loads `agente/ISTRUZIONI.md` every session, asks before editing study source files, and denies a list of shell network/publish command prefixes. That list is a guardrail, not a sandbox: other shell forms (one-liners in `node`/`python`, `powershell -Command`, redirection) are not blocked, so the hard rules in `ISTRUZIONI.md` still bind. Prefer specific commands and read-only subagents (`verificatore`, `ricercatore`) for fresh-eyes review and source work; do not describe the guard as stronger than it is (R5 audit).

### L17 — A coherence checker must be context-aware and prove it can fail (R9)
A correction in the claims table is not propagation: older files can still carry the pre-correction number or age label months later (`dati-nuovi.md`, `debug-dati.md` in R9). When writing or extending a coherence checker: (1) scan every root study `.md` and every kit HTML, but allow explicit correction wording ("earlier", "wrongly", "withdrawn", "not comparable", "different series") and legitimate homonyms (school-pupil `14.7%`), and use digit boundaries (`14[.,]7(?!\d)` so `14,79` does not match); (2) normalise Italian/English number formats before comparing study text with kit strings; (3) include a `--self-test` that mutates an in-memory copy (never the files) and fails if the intended check does not fire — a check that cannot fail is not a check; (4) keep known, logged exceptions explicit and narrow (e.g. Q6 B05), never silent; (5) treat any real drift the checker finds as a trust-breaking bug fixed in the same round.

### L18 — A compiled registry is a mirror, not a new source of truth (R10)
When you add a machine-readable data pack (`dati/`): generate it from the study with a script and make a drift test fail if generated files and study disagree — never hand-edit the JSON. Store prose verbatim and parse only what the source actually states (URLs, explicit access dates); do not invent publisher/title/type fields. Make every known unsourced number or missing link an explicit, documented allow-list in the test and in the pack README; a new one must fail. Scan cited codes across study prose and kits for dangling references. Test self-mutations in memory, and check number tokens against the study text rather than trusting the curated sheet. Keep display formatting (e.g. Italian decimals) as a separate generated view of the evidence tokens, never changing the stored mirror; document partial provenance (coded source plus Part A fragment) in a structured field rather than in prose only; and allow the verifier to re-run every `--self-test` command you quote as proof.

### L19 - Mirror strings are quoted, not paraphrased (R11)
A kit that mirrors a target, gate or script must copy the study's exact words: «Pubblicare ogni anno» keeps its capital, and the month-60 failure sentence ends «Say it publicly: the plan failed on these points», not a truncated version. Before closing, grep the study text for every quoted sentence and check test expectations against the rendered page (`chiamo come`, not a remembered phrase). A mirror that quietly re-cases or truncates a sentence can change what the page claims.

### L20 - Test data must satisfy the rule under test, and mobile width is CDP, not window size (R11)
In `kit-scuola`, after importing a backup the browser test first expected a completed-call KPI on the highest year, but that year had only one count — the page correctly showed `in corso` under the active-year rule; fix the fixture to fill the active year, not the rule. And on Windows, `chrome --screenshot --window-size=390,...` crops because of a minimum window width: use CDP `Emulation.setDeviceMetricsOverride` (already in `verifica-browser.mjs`) as the authoritative 390 px check.

### L21 - A green test suite does not check the guide (R11)
The fresh-eyes audit found `come-usarlo.md` §5 and `verifica.md` §4 telling volunteers to file the June 2026 cohort under `2026/27`, while the page note, the module convention and the other sections use the leaving-year row `2025/26` (2025/26 = usciti a giugno 2026). Read the guide against the page's own labels and dates, especially year mappings. When an audit finds a truncated or re-cased mirror string, fix every copy (`Kit` objects, `<noscript>`, visible cards) and strengthen the test to assert the whole quoted phrase and its exact capitalisation - a test that only matches a prefix cannot catch the next truncation.

### L22 - Word boundaries for Italian banned-word tests; fixtures must satisfy the rule under test (R12)
In `kit-sondaggio` the "no personal-data words" test rejected the legitimate option «Più della metà» / «Meno della metà» because the substring «età» sits inside «metà». Use word boundaries (`\b(?:...|età|...)\b`) for keyword pass/fail tests in Italian, and when a privacy keyword test fails first check it is not a false positive before changing the question. The same round showed two fixture traps: with `respondents = 0` and any count > 0 the rule «sum ≤ respondents» fires before the «zero base» state (a zero-base fixture needs a question whose counts are 0 or blank); and a `qNN,` row filter on the CSV must be applied before the invalid-values section, whose rows also start with a question code. Keep the fixture consistent with the rule you mean to test; fix the test, never weaken the rule.

### L23 - A backup validator must reject a valid-looking blank state, and hidden inputs need visible focus (R12)
In `kit-sondaggio`, `isValidBackup` originally accepted any version-1 object with a `counts` object, so a file like `{"version":1,"counts":{}}` passed and silently replaced current data with a blank state. Validate the full saved shape the app itself writes (version + `respondents` + an array for every question code) and add a test that an empty/incomplete-but-well-shaped file is rejected without touching data. Also, when a styled `<label>` stands in for a file input hidden with `.sr-only`, put the input inside the label and give the label a `:focus-within` outline; a visible focus check means the next keyboard user can see where they are.

### L24 — Scoreboard indicator ids are not source codes (R2, R14)
The 21 metric ids `S01`–`S21` share the letter `S` with the source-code registry, and real sources `S16`, `S17`, `S18` exist. Rendering an indicator id as a bracketed `[Sxx]` badge looks like a citation and can cite the wrong source (the same trap appeared in the R2 bulletin and again in the R14 Atlante). Give indicator ids their own element/class (`.icode`, no brackets) and show «nessun codice fonte» when the indicator has no coded source; add a test that every bracketed `[A-Z]#` code and every `.src` badge in visible text exists in `dati/fonti.json` (or is a named `Part A…` reference).

### L25 — Generated files are pure functions with build-time assertions and a byte-drift test (R13, R14)
Exports such as `.ics` or a generated HTML page must be built by a pure exported function (`buildICS(state, today)`, `buildAtlante()`) with a fixed explicit date instead of `new Date()` in prose, so output is deterministic and testable. Assert the contract at build time: `need()` checks every literal number and target/gate phrase against the source files and exits 1 on mismatch; translated prose is checked token-by-token (decimal digit tokens in the Italian claim copy must exist in the English claim/record/verdict); byte-level expectations are tested (CRLF, folding in octets not characters, exclusive next-day `DTEND`, script-literal escaping) and a drift test compares the committed output byte-for-byte with a fresh build. Write `--self-test` mutations that each map to an expected check, and never hand-edit the generated file.

### L26 — Scroll-reveal must be progressive, and browser tests must dwell (R14)
Never hide content by default: scope opacity/transform hiding to `.js .reveal` so the page reads with JavaScript off, force `.reveal` visible in print and under `prefers-reduced-motion`, and add `.in` immediately when `IntersectionObserver` is missing. IntersectionObserver callbacks arrive per frame, so a headless test that jumps down the page in 30 ms steps leaves most blocks without `.in`; scroll in steps with a dwell and wait for `.reveal:not(.in)` to reach 0. Also, when visual spacing between adjacent inline elements comes from CSS layout, `textContent` can concatenate words (`Casapesennain numeri`): assert visible text with `innerText`, not `textContent`.

### L27 — `overflow-x:auto` with a hidden scrollbar hides navigation; assert every link is inside the box (R14)
A single-row flex navigation with `overflow-x:auto` and `scrollbar-width:none` silently clips its last items when the container is narrower than the links — in `atlante.html` at 1280 px the `08 Fonti` link sat off-screen, reachable only by an invisible horizontal scroll. A test that only counts the links (`querySelectorAll('.nav a').length === 8`) passes anyway. Either let the nav wrap or give it its own full-width row; at every width where all links should be visible, assert for each link that its `getBoundingClientRect()` lies within the nav box (and `scrollWidth <= clientWidth`), not just that it exists in the DOM. Keep internal horizontal scrolling only where it is an explicit mobile choice, and test that too.

### L28 — Investigation prompts are not testimonies: keep personal leads out of public pages (R14, user correction 31 Dec 2026)
The study's claim table can start from the author's own memories as investigation leads, but those rows are not public claims and must not be published as testimonies. The user objected first to his name appearing on them («Paolo: "…"»), then to the anonymous «Testimonianza anonima» relabelling: they were only prompts to investigate. Exclude the personal leads (rows 2–4 of `cause-profonde.md` Part 1) from presentation pages, keep the remaining public claims, state the exclusion in the note, and make the static test fail if those cards return, if testimony wording appears, if the exclusion note is missing, or if a personal name is shown.

### L29 — Name a repository for what it shows, and make the README a working front door (R15, user correction 31 Dec 2026)
A repository name is a public claim about what the project is. The user rejected «town scoreboard»: the monthly indicator table is one working tool (empty until used), not the product, and «scoreboard» reads like grading the town. Name the repository after the useful, presentable thing it actually shows (the atlas), state that name and the repository slug in the root `README.md`, and make the README a front door: main link first, a few sourced numbers, what is verified and what is not, honest limits, and the exact test command. Do not stop at the atlas file: a visitor on GitHub sees the README before any HTML. Keep a test on the front door (chosen title, slug, key links resolve, no stale «scoreboard» wording) so a later edit cannot quietly undo the name or break its links.

### L30 — A local rename is not a publication: verify the live URL, not the files (R16, user correction 31 Dec 2026)
When the user says «update the GitHub repo», local edits and a new README are not the deliverable. The public repo was still named `casapesenna-scoreboard` and its URL still served the old cruscotto, so the user saw no change and called it bullshit. Do the real publish: rename the repo to the chosen slug, set description/homepage/topics, publish the full source tree with `index.html` as an exact copy of the single-file atlas so GitHub Pages serves it at the live URL, and update the README with the live link, screenshot and an English summary a recruiter can read. Then prove it from outside: Pages build status for the new commit, HTTP 200 on the live URL, exact byte hash equal to local `index.html`, screenshot and README reachable, old repo URL redirecting. Guard the front door in tests (`index.html` exists and equals `atlante.html`, live URL and screenshot tokens present). Also correct recorded artifact sizes only from a fresh deterministic build (the atlas size record 67,456 was stale: a rebuild gave 66,743 bytes, and after the R16 collapsible 336-source list the deterministic output is 157,204 bytes; never copy an old size into a new round's records). Real source text can also trip an over-broad guard: «Intesa Sanpaolo» contains the author's first name, so the no-author-name check must use word boundaries, not a bare substring.

### L31 — A green browser suite is not a visual check: inspect desktop, mobile and print output, then lock the fix in tests (R19)
In `kit-differenziata/zone.html`, 21 static + 13 browser checks passed while a 1280 px desktop view clipped the Note column behind inner scroll, and print cropped long notes inside one-line inputs and split a zone table across pages with an orphan footer. Headless assertion tests checked overflow and PDF page count but not whether every column was visible or print text wrapped. Always render a seeded sample state to desktop and 390 px screenshots and a real print PDF, read them, fix the layout, then add assertions for the specific failure: at 1280 px zones sit side by side and each `.tablewrap` has `scrollWidth <= clientWidth`; in print media the note input is hidden and the wrapping print span is visible. Use fixed table layout with explicit column widths and `min-width` only on narrow screens so the same table fits desktop without scroll and still scrolls inside its wrapper on mobile; give the header labels spaces around `/` and a soft hyphen for long English words.

### L32 — Repeated copy hides a one-spot mutation; replace every copy (R20)
When a figure is repeated in two places (the synthesis card and the chapter card both say «−21,2%, calcolato»), a self-test mutation that uses `html.replace(old, new)` changes only the first copy while the original still satisfies the intended check, so the mutation is missed. Use `split(old).join(new)` (or a regex with `/g`) when the text can appear in more than one place, and feed new presentation copy from the same build-time asserted values so a second copy cannot drift.
