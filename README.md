# Cruscotto dei numeri pubblici — Casapesenna

A public scoreboard of 28 civic indicators for the town of Casapesenna (CE, Campania, Italy). Built only from public data. Every number carries its year and source. Where a number is not yet public, it says "Non pubblicato ancora" and the search date — the empty space is also information.

## Live site

**URL:** https://paolodibello.github.io/casapesenna-scoreboard/

The live scoreboard is a single HTML page. It loads fast and works on mobile and desktop. No login needed. Every number shows its year and source. Where a number is not public yet, it says "Non pubblicato ancora" and the search date.

**Last data update:** 27 December 2026 (cruscotto cittadini v2, 28 indicators).

![Screenshot of the scoreboard](screenshot.png)

*The screenshot shows v2 (27 December 2026).*

## What it shows

The scoreboard tracks 28 indicators across these areas:

- **Waste:** separate collection rate (58.77% vs 65% legal target), waste per inhabitant, missed collections, cost per inhabitant
- **Health:** breast/colorectal screening rates, well census and TCE/PCE solvent check results, ex-FS Albanova site status
- **Confiscated assets:** 20 seized properties (ANBSC), 11 managed by Agrorinasce, workers on seized assets
- **School:** enrolled pupils (Pascoli school), INVALSI results for grades 2, 5, and 8, school dropout, leaver destinations
- **Economy:** declared income, employment rate (36.0%), TARI/IMU collection rates
- **Budget:** current revenue (EUR 5.8M), debt (EUR 6.4M), treasury advance (EUR 6.3M), payment delay (126 days), FCDE, residui attivi, GISEC debt, net result
- **Trust:** citizen trust in the municipality (no survey yet)

## Sources

All data comes from public sources: ISTAT, Regione Campania, ASL Caserta, ANBSC, Agrorinasce, INVALSI, MIM, Agenzia delle Entrate, Delibo/OpenBDAP, and the Casapesenna town council minutes. Source codes (E1-E86) are documented in the project's data files.

## Status

Cruscotto cittadini v2 — published 27 December 2026 (v1: 26 December 2026). Draft PEC letters to Agrorinasce, the school, the town hall, ASL/ARPAC, and EDA are ready but not yet sent.

## Related

This scoreboard is part of a larger public-data study on Casapesenna. The study files (in Italian and English) are in the main project repository.

## Keeping the data up to date

The scoreboard is a static HTML file (`index.html`). To update it:

1. Edit `index.html` with the new numbers and sources.
2. Take a new screenshot and replace `screenshot.png`.
3. Update the "Last data update" line in this README.
4. Commit and push to `main`. GitHub Pages rebuilds automatically.

The data comes from public sources (ISTAT, Regione Campania, ASL Caserta, ANBSC, Agrorinasce, INVALSI, MIM, Agenzia delle Entrate, Delibo/OpenBDAP, and Casapesenna town council minutes). Source codes (E1-E86) are documented in the main project's data files.

## License

Public data. No personal data or names of minors appear anywhere.
