# Casapesenna publishing — GitHub snapshot and live atlas

- Repo: `PaoloDiBello/atlante-civico-casapesenna`. Live: https://paolodibello.github.io/atlante-civico-casapesenna/ (GitHub Pages from `main` root, serves `index.html`).
- The local folder is not a git clone. Publish only on explicit user instruction: compare local files with the remote tree via the GitHub API (git blob sha1), upload only changed files via Git Data API (blobs → tree → commit → fast-forward `main`).
- Get the token from `git credential fill` (host `github.com`, helper `manager`); never print it.
- `index.html` must equal `atlante.html` byte for byte (`verifica-agente.mjs` checks this).
- Verify from outside after pushing: Pages build for the new commit is `built`; live URL returns HTTP 200 with sha256 equal to local `index.html`; raw `README.md` and state files match local; live page shows the expected counts. A local rename is not a publication (L30).
- When you record a push in the state docs, commit that tiny docs update too; otherwise remote and local drift again.
- `README.md` is the front door: live link first, a few sourced numbers, repository map, what is verified and what is not, test command, naming note.

See [[codebase/casapesenna-project]], [[principles/prove-it-works]].
