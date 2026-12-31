# Casapesenna project — orientation

Independent civic study of Casapesenna (Caserta), offline field kits and a generated atlas. Front door: `README.md`; live page: `atlante.html` (GitHub Pages serves `index.html`, an exact copy).

## Source of truth
- Primary documents > `cause-profonde.md` Part 1 (claims) > `the-solution.md` (§6 indicators, §9 gates) > `agente/` operating files.
- `indice.md` maps the repo; `agente/ISTRUZIONI.md` holds the full rules; `agente/STATO.md`, `agente/BACKLOG.md`, `agente/REGISTRO.md` carry state.
- Every number has a label: FOUND / NOT FOUND / INFERRED / ASSUMPTION / PROJECTION. A missing value is «non pubblicato», never zero.
- Study and working files are in English; town-facing pages, kits and atlas are in Italian.

## Data flow
- Study `.md` → `agente/costruisci-dati.mjs` → `dati/` (`fonti.json`, `serie.json`, `domande.json`, `10-numeri.md`). `dati/` is a compiled mirror: never hand-edit it; `verifica-dati.mjs` fails on drift.
- `dati/` + study targets → `agente/costruisci-atlante.mjs` → `atlante.html`, then copy byte-identical to `index.html`. The atlas has nine chapters: section 01 is a five-point synthesis («Cinque cose che i dati dicono») linking to the chapters 02–08 and the sources footer 09; the 21-indicator matrix has a status filter (all 21 / code 10 / nocode 3 / gap 8); a reading progress bar and a back-to-top link frame the page. It follows the system light/dark preference and has a top-bar toggle («Tema scuro» / «Tema chiaro»); print stays light and prints all filtered cards.
- Six kits (`kit-*/`) are field tools; each page is a single offline HTML file with versioned `localStorage`, CSV/JSON export, A4 print and 390 px mobile. Tested with sample data only; not the product.
- `kit-differenziata` has two pages, each with its own key and browser test: `pagina-dati.html` (`verifica-browser.mjs`) and `zone.html` for the two initial door-to-door zones and the reports view (`verifica-zone-browser.mjs`).

## Hard boundaries
- No invented numbers, no personal data of third parties or minors, no contacting real people, no spending, no push without an explicit user instruction.
- No sixth project or new plan: the five projects and the top four actions stand.
- The local folder is not a git clone: files are the state; update state files every round.

See [[codebase/casapesenna-public-claims]], [[codebase/casapesenna-testing]].
