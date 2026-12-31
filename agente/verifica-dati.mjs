// Checks for the machine-readable evidence pack (dati/).
// Run: node agente/verifica-dati.mjs
//      node agente/verifica-dati.mjs --self-test
// Zero dependencies. Read-only. Exits 1 on failure.
//
// What it protects:
//   - dati/*.json and dati/10-numeri.md are a fresh mirror of the study files
//     (never hand-edited, never stale after a study change);
//   - every source has a link or a stated reason; every cited code exists;
//   - claims and indicators cite existing source codes, with documented
//     exceptions only (no silent unsourced numbers);
//   - key-number facts appear in the study text;
//   - the pack is wired into AGENTS.md, the test table, verificatore and the map.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROOT,
  buildAll,
  buildDieciNumeri,
  extractBracketCitations
} from './costruisci-dati.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// Documented exceptions (see dati/README.md "Known gaps"). Any change here is a
// conscious decision, not a silent pass.
const NO_URL_SOURCES = ['S19', 'S109', 'D54', 'D55', 'D56', 'D63', 'D64', 'D65', 'D66', 'D78'];
const CLAIMS_WITHOUT_CODE = [9, 16];
const INDICATORS_NUMERIC_WITHOUT_CODE = ['S04', 'S16', 'S17', 'S18', 'S21'];
const LABELS = ['FOUND', 'NOT FOUND', 'INFERRED', 'ASSUMPTION', 'PROJECTION', 'COURT-FOUND', 'CLAIMED', 'ALLEGED', 'REMEMBERED'];
const STUDY_MD = [
  'casapesenna-study.md', 'deeper-4.md', 'casi-proven.md', 'dati-nuovi.md',
  'tendenze.md', 'esperti-e-metodo.md', 'scuola-e-notizie.md', 'cause-profonde.md',
  'debug-dati.md', 'debug-primi-principi.md', 'the-solution.md', 'summary.md',
  'indice.md', 'how-it-could-be-solved.md', 'sistema-e-bug.md',
  'lavoro-minorile.md', 'where-the-gaps-are.md', 'strategia-continua.md'
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') { continue; }
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) { walk(abs, out); }
    else if (/\.(md|html|json|mjs)$/i.test(e.name)) {
      out.set(path.relative(ROOT, abs).split(path.sep).join('/'), fs.readFileSync(abs, 'utf8'));
    }
  }
  return out;
}

function parseJson(text, rel, errors) {
  if (typeof text !== 'string') { errors.push('missing file: ' + rel); return null; }
  try { return JSON.parse(text); }
  catch (err) { errors.push(rel + ' is not valid JSON: ' + err.message); return null; }
}

function loadState() {
  const files = walk(ROOT, new Map());
  const errs = [];
  const fonti = parseJson(files.get('dati/fonti.json'), 'dati/fonti.json', errs);
  const serie = parseJson(files.get('dati/serie.json'), 'dati/serie.json', errs);
  const domande = parseJson(files.get('dati/domande.json'), 'dati/domande.json', errs);
  const dieci = files.get('dati/10-numeri.md');
  if (typeof dieci !== 'string') { errs.push('missing file: dati/10-numeri.md'); }
  return { files, fonti, serie, domande, dieci, loadErrors: errs };
}

function readFrom(files) {
  return (rel) => files.get(rel) ?? '';
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function hasStudyCorpus(files, token) {
  for (const rel of STUDY_MD) {
    const text = files.get(rel);
    if (typeof text === 'string' && text.includes(token)) { return true; }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------
function checkFontiMirror(ctx) {
  const errors = [];
  if (ctx.loadErrors.length) { return ctx.loadErrors.slice(); }
  if (!ctx.fonti || !Array.isArray(ctx.fonti.fonti)) { return ['dati/fonti.json has no fonti array']; }
  const expected = buildAll(readFrom(ctx.files)).fonti;
  if (!deepEqual(ctx.fonti, expected)) {
    errors.push('dati/fonti.json differs from a fresh build of the 8 study source lists — run node agente/costruisci-dati.mjs');
  }
  if (ctx.fonti.totale !== ctx.fonti.fonti.length) {
    errors.push('fonti.totale (' + ctx.fonti.totale + ') does not equal fonti.fonti.length (' + ctx.fonti.fonti.length + ')');
  }
  const ids = ctx.fonti.fonti.map((f) => f.id);
  if (new Set(ids).size !== ids.length) { errors.push('duplicate source ids in dati/fonti.json'); }
  if (ctx.fonti.totale !== 336) { errors.push('expected 336 source records, found ' + ctx.fonti.totale); }
  const sum = Object.values(ctx.fonti.famiglie || {}).reduce((a, b) => a + b, 0);
  if (sum !== ctx.fonti.totale) { errors.push('famiglie counts sum to ' + sum + ', expected ' + ctx.fonti.totale); }
  return errors;
}

function checkFontiLinks(ctx) {
  const errors = [];
  if (!ctx.fonti || !Array.isArray(ctx.fonti.fonti)) { return ['dati/fonti.json has no fonti array']; }
  let withUrl = 0;
  const without = [];
  for (const f of ctx.fonti.fonti) {
    if (!f.id || !f.testo || typeof f.testo !== 'string') { errors.push('source record without id/testo: ' + JSON.stringify(f.id)); continue; }
    if (!Array.isArray(f.url)) { errors.push(f.id + ': url must be an array'); continue; }
    if (f.url.length > 0) {
      withUrl++;
      if (f.senza_url) { errors.push(f.id + ': has URLs but senza_url is true'); }
      if (f.motivo_senza_url) { errors.push(f.id + ': has URLs but still carries motivo_senza_url'); }
      for (const u of f.url) {
        if (!/^https?:\/\/\S+$/.test(u) || u.length < 10) { errors.push(f.id + ': malformed URL ' + JSON.stringify(u)); }
      }
    } else {
      without.push(f.id);
      if (f.senza_url !== true) { errors.push(f.id + ': no URL and senza_url is not true'); }
      if (typeof f.motivo_senza_url !== 'string' || !f.motivo_senza_url.trim()) {
        errors.push(f.id + ': no URL and no stated reason');
      }
    }
    if (f.letto_il !== null && !/^\d{4}-\d{2}-\d{2}$/.test(String(f.letto_il))) {
      errors.push(f.id + ': letto_il must be YYYY-MM-DD or null');
    }
  }
  if (withUrl !== 326) { errors.push('expected 326 source records with URL, found ' + withUrl); }
  if (without.length !== NO_URL_SOURCES.length || !deepEqual([...without].sort(), [...NO_URL_SOURCES].sort())) {
    errors.push('sources without URL changed: expected ' + NO_URL_SOURCES.join(', ') + '; found ' + without.join(', '));
  }
  return errors;
}

function checkCitedCodes(ctx) {
  const errors = [];
  if (!ctx.fonti || !Array.isArray(ctx.fonti.fonti)) { return ['dati/fonti.json has no fonti array']; }
  const defined = new Set(ctx.fonti.fonti.map((f) => f.id));
  const scan = [...ctx.files.keys()].filter((rel) =>
    (!rel.includes('/') && rel.endsWith('.md')) ||
    (/^kit-[^/]+\/.*\.(?:md|html)$/.test(rel))
  ).sort();
  const missing = new Map();
  const seen = new Set();
  for (const rel of scan) {
    for (const id of extractBracketCitations(ctx.files.get(rel))) {
      seen.add(id);
      if (!defined.has(id) && !missing.has(id)) { missing.set(id, rel); }
    }
  }
  for (const [id, rel] of missing) {
    errors.push(id + ' cited in ' + rel + ' is not in dati/fonti.json');
  }
  if (seen.size < 300) {
    errors.push('citation scan found only ' + seen.size + ' distinct codes (expected at least 300) — parser guard');
  }
  return errors;
}

function checkClaims(ctx) {
  const errors = [];
  if (!ctx.serie || !Array.isArray(ctx.serie.affermazioni)) { return ['dati/serie.json has no affermazioni array']; }
  const expected = buildAll(readFrom(ctx.files)).serie.affermazioni;
  if (!deepEqual(ctx.serie.affermazioni, expected)) {
    errors.push('dati/serie.json affermazioni differ from cause-profonde.md Part 1 — run node agente/costruisci-dati.mjs');
  }
  if (ctx.serie.affermazioni.length !== 17) { errors.push('expected 17 checked claims, found ' + ctx.serie.affermazioni.length); }
  const ids = new Set((ctx.fonti?.fonti || []).map((f) => f.id));
  const without = [];
  for (const c of ctx.serie.affermazioni) {
    if (!c.affermazione || !c.cosa_dice_il_record || !c.verdetto) {
      errors.push('claim ' + c.numero + ': empty affermazione/record/verdetto');
    }
    for (const code of (c.fonti || [])) {
      if (!ids.has(code)) { errors.push('claim ' + c.numero + ': source ' + code + ' not in dati/fonti.json'); }
    }
    if (!c.fonti || c.fonti.length === 0) {
      without.push(c.numero);
      if (!c.fonti_non_codificate || c.fonti_non_codificate.length === 0) {
        errors.push('claim ' + c.numero + ': no source code and no documented non-code provenance');
      }
    }
    if (/Part\s+A\d/i.test(c.fonti_testo || '') && (!c.fonti_non_codificate || c.fonti_non_codificate.length === 0)) {
      errors.push('claim ' + c.numero + ': Part A provenance in fonti_testo is not recorded in fonti_non_codificate');
    }
  }
  if (!deepEqual([...without].sort((a, b) => a - b), CLAIMS_WITHOUT_CODE)) {
    errors.push('claims without a source code changed: expected ' + CLAIMS_WITHOUT_CODE.join(', ') + '; found ' + without.join(', '));
  }
  return errors;
}

function checkIndicators(ctx) {
  const errors = [];
  if (!ctx.serie || !Array.isArray(ctx.serie.indicatori)) { return ['dati/serie.json has no indicatori array']; }
  const expected = buildAll(readFrom(ctx.files)).serie.indicatori;
  if (!deepEqual(ctx.serie.indicatori, expected)) {
    errors.push('dati/serie.json indicatori differ from the-solution.md §6 — run node agente/costruisci-dati.mjs');
  }
  if (ctx.serie.indicatori.length !== 21) { errors.push('expected 21 indicators, found ' + ctx.serie.indicatori.length); }
  const ids = new Set((ctx.fonti?.fonti || []).map((f) => f.id));
  const numericNoCode = [];
  ctx.serie.indicatori.forEach((m, i) => {
    const wantId = 'S' + String(i + 1).padStart(2, '0');
    if (m.id !== wantId) { errors.push('indicator ' + (i + 1) + ' has id ' + m.id + ', expected ' + wantId); }
    if (!m.nome || !m.oggi || !m.frequenza) { errors.push(m.id + ': empty nome/oggi/frequenza'); }
    for (const code of (m.fonti || [])) {
      if (!ids.has(code)) { errors.push(m.id + ': source ' + code + ' not in dati/fonti.json'); }
    }
    const numeric = /\d/.test(m.oggi || '');
    if (numeric && (!m.fonti || m.fonti.length === 0)) {
      numericNoCode.push(m.id);
      if (!m.fonte_descrittiva) { errors.push(m.id + ': numeric value without code and without descriptive provenance'); }
    }
  });
  if (!deepEqual([...numericNoCode].sort(), [...INDICATORS_NUMERIC_WITHOUT_CODE].sort())) {
    errors.push('numeric indicators without a source code changed: expected ' + INDICATORS_NUMERIC_WITHOUT_CODE.join(', ') + '; found ' + numericNoCode.join(', '));
  }
  return errors;
}

function checkKeyNumbers(ctx) {
  const errors = [];
  if (!ctx.serie || !Array.isArray(ctx.serie.numeri_chiave)) { return ['dati/serie.json has no numeri_chiave array']; }
  const expected = buildAll(readFrom(ctx.files)).serie.numeri_chiave;
  if (!deepEqual(ctx.serie.numeri_chiave, expected)) {
    errors.push('dati/serie.json numeri_chiave differ from the compiler constant — run node agente/costruisci-dati.mjs');
  }
  if (ctx.serie.numeri_chiave.length !== 10) { errors.push('expected 10 key numbers, found ' + ctx.serie.numeri_chiave.length); }
  const ids = new Set((ctx.fonti?.fonti || []).map((f) => f.id));
  ctx.serie.numeri_chiave.forEach((n, i) => {
    if (n.posizione !== i + 1) { errors.push('key number ' + (i + 1) + ' has posizione ' + n.posizione); }
    if (!n.titolo || !n.testo || !n.anno) { errors.push('key number ' + (i + 1) + ': missing titolo/testo/anno'); }
    if (!LABELS.includes(n.etichetta)) { errors.push('key number ' + (i + 1) + ': invalid etichetta ' + n.etichetta); }
    if (!Array.isArray(n.fonti) || n.fonti.length === 0) {
      errors.push('key number ' + (i + 1) + ' (' + n.titolo + '): no source code');
    } else {
      for (const code of n.fonti) {
        if (!ids.has(code)) { errors.push('key number ' + (i + 1) + ': source ' + code + ' not in dati/fonti.json'); }
      }
    }
    const tokens = String(n.testo || '').match(/\d[\d.,]*/g) || [];
    if (tokens.length === 0) { errors.push('key number ' + (i + 1) + ': no number in testo'); }
    for (const t of tokens) {
      const clean = t.replace(/[.,]+$/, '');
      if (!hasStudyCorpus(ctx.files, clean)) {
        errors.push('key number ' + (i + 1) + ': token ' + clean + ' not found in any study .md file');
      }
    }
  });
  return errors;
}

function checkGaps(ctx) {
  const errors = [];
  if (!ctx.domande || !Array.isArray(ctx.domande.domande)) { return ['dati/domande.json has no domande array']; }
  const expected = buildAll(readFrom(ctx.files)).domande;
  if (!deepEqual(ctx.domande, expected)) {
    errors.push('dati/domande.json differs from where-the-gaps-are.md + richieste/README.md — run node agente/costruisci-dati.mjs');
  }
  if (ctx.domande.domande.length !== 16) { errors.push('expected 16 gaps, found ' + ctx.domande.domande.length); }
  if (ctx.domande.totale !== ctx.domande.domande.length) { errors.push('domande.totale does not equal domande.length'); }
  const ids = new Set((ctx.fonti?.fonti || []).map((f) => f.id));
  let linked = 0;
  for (const g of ctx.domande.domande) {
    if (!g.gap || !g.perche || !g.chi || !g.come_chiudere) { errors.push('gap ' + g.numero + ': empty field'); }
    for (const code of (g.fonti || [])) {
      if (!ids.has(code)) { errors.push('gap ' + g.numero + ': source ' + code + ' not in dati/fonti.json'); }
    }
    for (const s of (g.schede_richiesta || [])) {
      linked++;
      if (!ctx.files.has('kit-comune-aperto/richieste/' + s)) {
        errors.push('gap ' + g.numero + ': linked request template missing: ' + s);
      }
    }
  }
  if (linked < 6) { errors.push('expected at least 6 linked request templates across gaps, found ' + linked); }
  return errors;
}

function checkTenNumbers(ctx) {
  const errors = [];
  if (!ctx.serie || !ctx.fonti) { return ['dati/serie.json or dati/fonti.json missing']; }
  const gapTotale = ctx.domande && typeof ctx.domande.totale === 'number'
    ? ctx.domande.totale
    : (ctx.domande && Array.isArray(ctx.domande.domande) ? ctx.domande.domande.length : 0);
  const expected = buildDieciNumeri(ctx.serie, ctx.fonti, gapTotale);
  if (ctx.dieci !== expected) {
    errors.push('dati/10-numeri.md is not the generated output of dati/serie.json + dati/fonti.json — run node agente/costruisci-dati.mjs');
  }
  const titles = ['Popolazione residente', 'Bambini e ragazzi', 'Reddito medio dichiarato', 'Occupazione (15+)',
    'Raccolta differenziata', 'Rifiuti per abitante', 'Screening oncologici', 'Beni confiscati',
    'Lavoratori sui beni confiscati', 'Progetti PNRR'];
  for (const t of titles) {
    if (!String(ctx.dieci || '').includes(t)) { errors.push('dati/10-numeri.md missing key number: ' + t); }
  }
  const tablePart = String(ctx.dieci || '').split('## Fonti citate')[0];
  for (const bad of ['36.0%', '58.77%', '30.21%', '27.93%', '1,110,256.77', '7,314']) {
    if (tablePart.includes(bad)) { errors.push('dati/10-numeri.md table uses non-Italian number formatting: ' + bad); }
  }
  for (const good of ['36,0%', '58,77%', '7.314', '1.110.256,77']) {
    if (!tablePart.includes(good)) { errors.push('dati/10-numeri.md table missing Italian-formatted number: ' + good); }
  }
  return errors;
}

function checkReadme(ctx) {
  const errors = [];
  const text = ctx.files.get('dati/README.md');
  if (typeof text !== 'string') { return ['missing file: dati/README.md']; }
  const need = (token, label) => {
    if (!text.includes(token)) { errors.push('dati/README.md does not mention ' + JSON.stringify(label || token)); }
  };
  for (const token of [
    'dati/fonti.json', 'dati/serie.json', 'dati/domande.json', 'dati/10-numeri.md',
    'agente/costruisci-dati.mjs', 'agente/verifica-dati.mjs', 'Part A3'
  ]) { need(token); }
  if (ctx.fonti && Array.isArray(ctx.fonti.fonti)) {
    need('**' + ctx.fonti.totale + '** sources', 'the actual source count ' + ctx.fonti.totale);
    for (const f of ctx.fonti.fonti) {
      if (f.senza_url) { need(f.id, 'documented no-URL source ' + f.id); }
    }
  }
  if (ctx.serie && Array.isArray(ctx.serie.affermazioni)) {
    need('**' + ctx.serie.affermazioni.length + '** claims', 'the actual claim count ' + ctx.serie.affermazioni.length);
    need('**' + ctx.serie.indicatori.length + '** indicators', 'the actual indicator count ' + ctx.serie.indicatori.length);
    need('**' + ctx.serie.numeri_chiave.length + '** key numbers', 'the actual key-number count ' + ctx.serie.numeri_chiave.length);
  }
  if (ctx.domande && Array.isArray(ctx.domande.domande)) {
    need('**' + ctx.domande.domande.length + '** gaps', 'the actual gap count ' + ctx.domande.domande.length);
    const linked = ctx.domande.domande.reduce((n, g) => n + (g.schede_richiesta || []).length, 0);
    need('**' + linked + '** linked request templates', 'the actual linked-template count ' + linked);
  }
  for (const id of INDICATORS_NUMERIC_WITHOUT_CODE) { need(id); }
  if (text.includes('at least **5**')) {
    errors.push('dati/README.md still says at least 5 linked request templates (actual is 6)');
  }
  return errors;
}

function checkWiring(ctx) {
  const errors = [];
  const need = (cond, msg) => { if (!cond) { errors.push(msg); } };
  const agents = ctx.files.get('AGENTS.md') || '';
  const aStart = agents.indexOf('## Tests');
  const aEnd = agents.indexOf('## End of every round', aStart);
  const tests = aStart >= 0 && aEnd > aStart ? agents.slice(aStart, aEnd) : '';
  need(/node\s+agente\/verifica-dati\.mjs/.test(tests), 'AGENTS.md "## Tests" does not list node agente/verifica-dati.mjs');

  const stato = ctx.files.get('agente/STATO.md') || '';
  const sStart = stato.indexOf('## Last test run');
  let sSection = '';
  if (sStart >= 0) {
    const rest = stato.slice(sStart);
    const next = rest.indexOf('\n## ', 1);
    sSection = next >= 0 ? rest.slice(0, next) : rest;
  }
  const row = sSection.split(/\r?\n/).filter((l) => /^\|/.test(l)).map((l) => l.split('|').map((c) => c.trim()))
    .find((cells) => cells.some((c) => c.includes('node agente/verifica-dati.mjs')));
  need(!!row, 'STATO.md "## Last test run" table has no row for node agente/verifica-dati.mjs');
  if (row) {
    const i = row.findIndex((c) => c.includes('node agente/verifica-dati.mjs'));
    need(/^(pass|SKIP)\b/.test(row[i + 1] || ''), 'STATO.md dati row must start with pass or SKIP');
  }

  const ver = ctx.files.get('.opencode/agents/verificatore.md') || '';
  need(ver.includes('resource: "node agente/verifica-dati.mjs"'),
    '.opencode/agents/verificatore.md allow-list missing node agente/verifica-dati.mjs');
  need(ver.includes('resource: "node agente/verifica-dati.mjs --self-test"'),
    '.opencode/agents/verificatore.md allow-list missing node agente/verifica-dati.mjs --self-test');
  need(ver.includes('resource: "node agente/verifica-coerenza.mjs --self-test"'),
    '.opencode/agents/verificatore.md allow-list missing node agente/verifica-coerenza.mjs --self-test');
  need((ctx.files.get('agente/verifica-agente.mjs') || '').includes("'agente/verifica-dati.mjs'"),
    'agente/verifica-agente.mjs expected command list missing agente/verifica-dati.mjs');
  const readme = ctx.files.get('agente/README.md') || '';
  need(readme.includes('costruisci-dati.mjs'), 'agente/README.md does not list costruisci-dati.mjs');
  need(readme.includes('verifica-dati.mjs'), 'agente/README.md does not list verifica-dati.mjs');
  const indice = ctx.files.get('indice.md') || '';
  need(indice.includes('dati/'), 'indice.md does not list dati/');
  need(indice.includes('verifica-dati.mjs'), 'indice.md does not name agente/verifica-dati.mjs');
  return errors;
}

const CHECKS = [
  { key: 'fontiMirror', name: 'dati/fonti.json is a fresh mirror of the 8 study source lists (336 sources, unique ids)', fn: checkFontiMirror },
  { key: 'fontiLinks', name: 'every source has a URL or a stated reason (326 with URL, 10 documented without)', fn: checkFontiLinks },
  { key: 'citedCodes', name: 'every source code cited in study .md and kit files exists in dati/fonti.json', fn: checkCitedCodes },
  { key: 'claims', name: '17 checked claims mirror cause-profonde.md Part 1 and cite existing sources (2 without code, 1 partial Part A provenance documented)', fn: checkClaims },
  { key: 'indicators', name: '21 indicators mirror the-solution.md §6 and cite existing sources (5 numeric exceptions documented)', fn: checkIndicators },
  { key: 'keyNumbers', name: '10 key numbers cite existing sources and every number token appears in the study text', fn: checkKeyNumbers },
  { key: 'gaps', name: '16 gaps mirror where-the-gaps-are.md with valid sources and linked request templates', fn: checkGaps },
  { key: 'tenNumbers', name: 'dati/10-numeri.md equals the generated output of serie.json + fonti.json', fn: checkTenNumbers },
  { key: 'readme', name: 'dati/README.md documents files, counts, exceptions and commands', fn: checkReadme },
  { key: 'wiring', name: 'dati tools wired into AGENTS.md, STATO test table, verificatore, verifica-agente, README and indice.md', fn: checkWiring }
];

function runChecks(ctx) {
  return CHECKS.map((c) => {
    try {
      const errors = c.fn(ctx) || [];
      return { key: c.key, name: c.name, errors };
    } catch (err) {
      return { key: c.key, name: c.name, errors: ['check crashed: ' + (err && err.message ? err.message : err)] };
    }
  });
}

// ---------------------------------------------------------------------------
// --self-test: mutate deep copies in memory and require the intended check.
// ---------------------------------------------------------------------------
function cloneCtx(ctx) {
  return {
    files: new Map(ctx.files),
    fonti: ctx.fonti ? JSON.parse(JSON.stringify(ctx.fonti)) : null,
    serie: ctx.serie ? JSON.parse(JSON.stringify(ctx.serie)) : null,
    domande: ctx.domande ? JSON.parse(JSON.stringify(ctx.domande)) : null,
    dieci: ctx.dieci,
    loadErrors: ctx.loadErrors.slice()
  };
}

const SELF_TESTS = [
  { key: 'fontiMirror', desc: 'tamper a source record text in fonti.json', mutate: (c) => { c.fonti.fonti[0].testo += ' (tampered)'; } },
  { key: 'fontiLinks', desc: 'strip the URL of S1 without giving a reason', mutate: (c) => { c.fonti.fonti[0].url = []; } },
  { key: 'citedCodes', desc: 'cite a non-existent source S999 in summary.md', mutate: (c) => { c.files.set('summary.md', c.files.get('summary.md') + '\nSee [S999].\n'); } },
  { key: 'claims', desc: 'remove the sources from claim 1', mutate: (c) => { c.serie.affermazioni[0].fonti = []; } },
  { key: 'claims', desc: 'change the study claims table without rebuilding serie.json', mutate: (c) => { c.files.set('cause-profonde.md', c.files.get('cause-profonde.md').replace('**36.0%** (2023), but it covers', '**36.5%** (2023), but it covers')); } },
  { key: 'indicators', desc: 'remove source codes from numeric indicator S01', mutate: (c) => { c.serie.indicatori[0].fonti = []; } },
  { key: 'keyNumbers', desc: 'invent a key-number value 9,999 not present in the study', mutate: (c) => { c.serie.numeri_chiave[0].testo = '9,999 residenti al 1º gennaio 2026.'; } },
  { key: 'gaps', desc: 'drop one gap row from domande.json', mutate: (c) => { c.domande.domande = c.domande.domande.slice(0, 15); c.domande.totale = 15; } },
  { key: 'tenNumbers', desc: 'append text to dati/10-numeri.md', mutate: (c) => { c.dieci += '\n(tampered)\n'; } },
  { key: 'readme', desc: 'remove the documented exception S04 from dati/README.md', mutate: (c) => { c.files.set('dati/README.md', c.files.get('dati/README.md').split('S04').join('SXX')); } },
  { key: 'wiring', desc: 'remove the verifica-dati command from AGENTS.md', mutate: (c) => { c.files.set('AGENTS.md', c.files.get('AGENTS.md').split('node agente/verifica-dati.mjs').join('node agente/verifica-nulla.mjs')); } }
];

function printResults(results) {
  for (const r of results) {
    if (r.errors.length === 0) { console.log('ok   ' + r.name); }
    else {
      console.log('FAIL ' + r.name);
      for (const e of r.errors) { console.log('     ' + e); }
    }
  }
}

const ctx = loadState();
const selfTest = process.argv.includes('--self-test');
const base = runChecks(ctx);
const failedBase = base.filter((r) => r.errors.length > 0).length;

if (!selfTest) {
  printResults(base);
  console.log('\n' + (base.length - failedBase) + ' checks passed, ' + failedBase + ' failed.');
  if (failedBase) { process.exitCode = 1; }
} else {
  printResults(base);
  let detected = 0;
  let missed = 0;
  for (const t of SELF_TESTS) {
    try {
      const copy = cloneCtx(ctx);
      t.mutate(copy);
      const res = runChecks(copy);
      const target = res.find((r) => r.key === t.key);
      if (target && target.errors.length > 0) {
        detected++;
        console.log('ok   self-test: ' + t.desc + ' → detected by "' + target.name + '"');
      } else {
        missed++;
        console.log('FAIL self-test: ' + t.desc + ' → NOT detected by "' + t.key + '"');
      }
    } catch (err) {
      missed++;
      console.log('FAIL self-test: ' + t.desc + ' → ' + (err && err.message ? err.message : err));
    }
  }
  const selfFailed = missed + (failedBase > 0 ? 1 : 0);
  console.log('\n' + (base.length - failedBase) + ' checks passed, ' + failedBase + ' failed.');
  console.log('self-test: ' + detected + ' of ' + SELF_TESTS.length + ' mutations detected, ' + missed + ' missed; ' + selfFailed + ' failed.');
  if (failedBase || missed) { process.exitCode = 1; }
}
