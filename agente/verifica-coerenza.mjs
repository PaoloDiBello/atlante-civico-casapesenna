// Cross-file coherence test for the Casapesenna study and its field kits.
// Run: node agente/verifica-coerenza.mjs
//      node agente/verifica-coerenza.mjs --self-test
// Zero dependencies. Read-only (never edits repository files). Exits 1 on failure.
//
// What it protects against:
//   - a corrected study number/stale comparison drifting back into a study doc or a kit page;
//   - a kit baseline (scoreboard, screening, waste, seized assets) diverging from the study;
//   - a new kit folder or agent script missing from the map (`indice.md`, AGENTS.md, STATO.md);
//   - the checker itself passing trivially (the --self-test mutates an in-memory copy only).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);

// ---------------------------------------------------------------------------
// Loading (read-only): every text file is kept in memory so --self-test can
// mutate copies without ever touching the disk.
// ---------------------------------------------------------------------------
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') { continue; }
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) { walk(abs, out); }
    else if (/\.(md|html|mjs|json)$/i.test(e.name)) {
      out.set(path.relative(ROOT, abs).split(path.sep).join('/'), fs.readFileSync(abs, 'utf8'));
    }
  }
  return out;
}

function loadContext() {
  const files = walk(ROOT, new Map());
  const kitDirs = fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('kit-'))
    .map((e) => e.name)
    .sort();
  return { files, kitDirs };
}

const rootMdFiles = (files) => [...files.keys()].filter((r) => !r.includes('/') && r.endsWith('.md')).sort();
const kitHtmlFiles = (files) => [...files.keys()].filter((r) => /^kit-[^/]+\/.*\.html$/.test(r)).sort();
const scanTargets = (files) => [...rootMdFiles(files), ...kitHtmlFiles(files)];

// ---------------------------------------------------------------------------
// Context helpers for the employment correction (D5 / K1 / claims table row 1).
// The corrected facts: 36.0% is ages 15+, same series province 40.9%,
// Campania 40.0%, gap 4.9 points. 50.7% is a different 15-64 series, never a
// comparison for 36.0%; 14.7 was the wrong gap. Older files may mention those
// fragments ONLY to record/withdraw the correction, and 14.7% also occurs for
// school pupils (unrelated).
// ---------------------------------------------------------------------------
const CORRECTION_CUE = /\b(earlier|wrongly|withdrawn|not comparable|different\b[^.\n]{0,40}\b(?:series|measure)|correction|not 14[.,]7|not 15)\b/i;
const PUPIL_CUE = /\b(pupils?|students?|SVIMEZ)\b/i;

function checkStaleEmployment({ files }) {
  const errors = [];
  for (const rel of scanTargets(files)) {
    const lines = files.get(rel).split(/\r?\n/);
    lines.forEach((line, i) => {
      const at = rel + ':' + (i + 1);
      if (/50[.,]7(?!\d)/.test(line) && !CORRECTION_CUE.test(line)) {
        errors.push(at + ': stale 50.7 fragment outside a correction context');
      }
      if (/14[.,]7(?!\d)/.test(line) && !CORRECTION_CUE.test(line) && !PUPIL_CUE.test(line)) {
        errors.push(at + ': stale 14.7 gap fragment outside a correction/pupil context');
      }
    });
  }
  return errors;
}

function checkStaleAgeLabel({ files }) {
  const errors = [];
  for (const rel of scanTargets(files)) {
    const lines = files.get(rel).split(/\r?\n/);
    lines.forEach((line, i) => {
      if (/36[.,]0\s*%/.test(line) && /15\s*[–\-]\s*64/.test(line) && !CORRECTION_CUE.test(line)) {
        errors.push(rel + ':' + (i + 1) + ': 36.0% employment paired with the stale 15–64 age label');
      }
    });
  }
  return errors;
}

// ---------------------------------------------------------------------------
// (b) Corrected anchors present where they belong.
// ---------------------------------------------------------------------------
function checkEmploymentAnchors({ files }) {
  const errors = [];
  const needed = [
    ['the-solution.md', false],
    ['summary.md', false],
    ['cause-profonde.md', false],
    ['casapesenna-study.md', false],
    ['kit-comune-aperto/cruscotto.html', true]
  ];
  for (const [rel, italian] of needed) {
    const text = files.get(rel);
    if (typeof text !== 'string') { errors.push('missing file: ' + rel); continue; }
    const r36 = italian ? /36,0\s*%/ : /36\.0\s*%/;
    const r409 = italian ? /40,9\s*%/ : /40\.9\s*%/;
    const r400 = italian ? /40,0\s*%/ : /40\.0\s*%/;
    const ok = text.split(/\r?\n/).some((l) => r36.test(l) && r409.test(l) && r400.test(l));
    if (!ok) {
      errors.push(rel + ': no single line carries the corrected employment trio ' +
        (italian ? '36,0% / 40,9% / 40,0%' : '36.0% / 40.9% / 40.0%'));
    }
  }
  return errors;
}

const CORE_ANCHORS = {
  'the-solution.md': [
    ['58.77%', /58\.77\s*%/],
    ['30.21%', /30\.21\s*%/],
    ['27.93%', /27\.93\s*%/],
    ['126 days', /126\s+days/],
    ['€16,182', /€16,182/],
    ['€20,525', /€20,525/],
    ['571 kg', /571\s*kg/],
    ['5-asset sample', /5-asset sample/]
  ],
  'cause-profonde.md': [
    ['58.77%', /58\.77\s*%/],
    ['126 days', /126\s+days/],
    ['€16,182', /€16,182/],
    ['€20,525', /€20,525/],
    ['5 assets', /5 assets/],
    ['3 valued', /3 valued/]
  ],
  'summary.md': [
    ['58.77%', /58\.77\s*%/],
    ['126 days', /126\s+days/],
    ['€16,182', /€16,182/],
    ['€20,525', /€20,525/],
    ['571 kg', /571\s*kg/]
  ],
  'casapesenna-study.md': [
    ['58.77%', /58\.77\s*%/],
    ['30.21%', /30\.21\s*%/],
    ['27.93%', /27\.93\s*%/],
    ['€16,182', /€16,182/],
    ['€20,525', /€20,525/],
    ['571 kg', /571\s*kg/]
  ],
  'sistema-e-bug.md': [
    ['58.77%', /58\.77\s*%/],
    ['30.21%', /30\.21\s*%/],
    ['27.93%', /27\.93\s*%/],
    ['126 days', /126\s+days/],
    ['571 kg', /571\s*kg/]
  ]
};

function checkCoreAnchors({ files }) {
  const errors = [];
  for (const [rel, anchors] of Object.entries(CORE_ANCHORS)) {
    const text = files.get(rel);
    if (typeof text !== 'string') { errors.push('missing file: ' + rel); continue; }
    for (const [label, re] of anchors) {
      if (!re.test(text)) { errors.push(rel + ': missing anchor ' + label); }
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// (c) Kit baseline strings equal the study text.
// ---------------------------------------------------------------------------
function normalizeNumText(text) {
  return text
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1') // Italian thousands dot
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')  // English thousands comma
    .replace(/(\d),(\d)/g, '$1.$2');          // Italian decimal comma
}
function numericTokens(text) {
  return new Set(normalizeNumText(text).match(/\d+(?:\.\d+)?/g) || []);
}
function sourceCodes(text) {
  return new Set((text.match(/\[[A-Z]\d+(?:\s*,\s*[A-Z]\d+)*\]/g) || []).map((s) => s.replace(/\s+/g, ' ')));
}

function parseStudyMetrics(solution) {
  const start = solution.indexOf('## 6.');
  const end = solution.indexOf('## 7.', start);
  if (start < 0 || end < 0) { return null; }
  const section = solution.slice(start, end);
  const rows = section.split(/\r?\n/).filter((l) => l.startsWith('|')).slice(2);
  return rows.map((l) => l.split('|').map((c) => c.trim())).filter((c) => c.length >= 3 && c[1]).map((c) => ({ name: c[1], today: c[2] }));
}

function parseScoreboard(kit) {
  const m = /var SCOREBOARD = \[([\s\S]*?)\n\s*\];/.exec(kit);
  if (!m) { return null; }
  const re = /^\s*\{\s*id:\s*'([^']+)',\s*name:\s*'([^']*)',\s*freq:\s*'([^']*)',\s*base:\s*'([^']*)',\s*target:\s*'([^']*)'\s*\},?\s*$/;
  const out = [];
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) { continue; }
    const e = re.exec(line);
    if (!e) { return { error: 'unparsed SCOREBOARD line: ' + line.trim().slice(0, 80) }; }
    out.push({ id: e[1], name: e[2], freq: e[3], base: e[4], target: e[5] });
  }
  return { entries: out };
}

const SCOREBOARD_PHRASES = {
  S03: [/non pubblicato/i],
  S04: [/non pubblicato/i, /missione\s*09/i],
  S06: [/nessuno trovato/i],
  S07: [/documenti richiesti/i],
  S12: [/non pubblicato/i],
  S13: [/non pubblicato/i],
  S17: [/non pubblicato/i, /48\s*%/, /2025/, /inferito/i],
  S19: [/nessuna indagine/i],
  S20: [/non testato/i]
};

const SCOREBOARD_NUMERIC_OVERRIDES = {
  // S17: the study row states €2.8m of €5.8m (2025, inferred); the kit shows the
  // same inferred proxy as 48% (= 2.8 / 5.8, rounded; also sistema-e-bug B08).
  S17: { study: [/2\.8m of €5\.8m/, /2025/, /inferred/], kit: [/48\s*%/, /2025/, /inferito/i] }
};

const SCOREBOARD_TARGETS = [
  { id: 'S01', file: 'the-solution.md', study: [/24 months: 65% or more/, /48 months: 72[–-]75%/], kit: [/65\s*%/, /\b24\b/, /\b75\s*%/, /\b48\b/] },
  { id: 'S05', file: 'the-solution.md', study: [/12[–-]24 months: uptake of 45[–-]50%/, /screening below 35%/, /screening below 50%/], kit: [/45\s*[–-]\s*50\s*%/, /12\s*[–-]\s*24/, /35\s*%/, /\b24\b/, /50\s*%/, /\b60\b/] },
  { id: 'S14', file: 'the-solution.md', study: [/€20,525/], kit: [/20[.,]525/] },
  { id: 'S15', file: 'casapesenna-study.md', study: [/42[–-]45% or more/], kit: [/42\s*[–-]\s*45\s*%/, /15\+/] },
  { id: 'S18', file: 'cause-profonde.md', study: [/under 60 days/], kit: [/≤\s*60\s+giorni/] }
];

function checkScoreboard({ files }) {
  const errors = [];
  const solution = files.get('the-solution.md') || '';
  const kit = files.get('kit-comune-aperto/cruscotto.html') || '';
  const studyRows = parseStudyMetrics(solution);
  if (!studyRows) { return ['cannot parse "## 6." metrics table in the-solution.md']; }
  if (studyRows.length !== 21) { errors.push('the-solution.md §6 has ' + studyRows.length + ' metric rows, expected 21'); }
  const parsed = parseScoreboard(kit);
  if (!parsed || parsed.error) { return errors.concat(parsed && parsed.error ? [parsed.error] : ['cannot parse SCOREBOARD in cruscotto.html']); }
  const kitRows = parsed.entries;
  if (kitRows.length !== 21) { errors.push('cruscotto.html SCOREBOARD has ' + kitRows.length + ' entries, expected 21'); }
  for (let i = 0; i < 21; i++) {
    const wantId = 'S' + String(i + 1).padStart(2, '0');
    const sr = studyRows[i];
    const kr = kitRows[i];
    if (!sr) { continue; }
    if (!kr) { errors.push('SCOREBOARD missing ' + wantId); continue; }
    if (kr.id !== wantId) { errors.push('SCOREBOARD entry ' + (i + 1) + ' is ' + kr.id + ', expected ' + wantId); }
    const label = wantId + ' (' + sr.name + ')';
    // Every source code in the study row must be in the kit base, and no extra code may appear.
    const sc = sourceCodes(sr.today);
    const kc = sourceCodes(kr.base);
    for (const c of sc) { if (!kc.has(c)) { errors.push(label + ': kit base lacks study source ' + c); } }
    for (const c of kc) { if (!sc.has(c)) { errors.push(label + ': kit base has source not in study row: ' + c); } }
    // Every number in the study "Today" cell must appear in the kit base (formats normalised).
    if (SCOREBOARD_NUMERIC_OVERRIDES[kr.id]) {
      const ov = SCOREBOARD_NUMERIC_OVERRIDES[kr.id];
      for (const re of ov.study) { if (!re.test(sr.today)) { errors.push(label + ': study row changed (expected ' + re + ')'); } }
      for (const re of ov.kit) { if (!re.test(kr.base)) { errors.push(label + ': kit base missing ' + re); } }
    } else {
      const st = numericTokens(sr.today);
      const kt = numericTokens(kr.base);
      for (const n of st) { if (!kt.has(n)) { errors.push(label + ': kit base lacks study number ' + n); } }
    }
    for (const re of (SCOREBOARD_PHRASES[kr.id] || [])) {
      if (!re.test(kr.base)) { errors.push(label + ': kit base missing expected wording ' + re); }
    }
    if (!kr.base.trim() || !kr.target.trim() || !kr.freq.trim()) { errors.push(label + ': empty base/target/freq'); }
  }
  for (const t of SCOREBOARD_TARGETS) {
    const kr = kitRows.find((x) => x.id === t.id);
    const study = files.get(t.file) || '';
    if (!kr) { errors.push(t.id + ': missing for target check'); continue; }
    for (const re of t.study) { if (!re.test(study)) { errors.push(t.id + ': ' + t.file + ' missing study target anchor ' + re); } }
    const kitAll = kr.name + ' ' + kr.base + ' ' + kr.target;
    for (const re of t.kit) { if (!re.test(kitAll)) { errors.push(t.id + ': kit target/name missing ' + re); } }
  }
  return errors;
}

function checkScreening({ files }) {
  const errors = [];
  const req = (text, re, msg) => { if (!re.test(text)) { errors.push(msg); } };
  const study = files.get('the-solution.md') || '';
  const caseStudy = files.get('casapesenna-study.md') || '';
  const kit = files.get('kit-screening/pagina-screening.html') || '';

  req(study, /30\.21\s*%/, 'the-solution.md: missing 30.21% screening baseline');
  req(study, /27\.93\s*%/, 'the-solution.md: missing 27.93% screening baseline');
  req(study, /ASL Caserta, 2024/, 'the-solution.md: missing ASL Caserta, 2024 screening baseline year');
  req(study, /12[–-]24 months: uptake of 45[–-]50%/, 'the-solution.md: missing screening target 45–50% in 12–24 months');
  req(study, /screening below 35%/, 'the-solution.md §9: missing screening 24-month gate below 35%');
  req(study, /screening below 50%/, 'the-solution.md §9: missing screening 60-month gate below 50%');
  req(caseStudy, /breast 30\.21%; bowel 27\.93%/, 'casapesenna-study.md: missing breast 30.21%; bowel 27.93%');
  req(caseStudy, /ISPRA, "Aspetti di salute pubblica", IX update \(31 Jan 2026\)/, 'casapesenna-study.md: [S49] source line changed');

  for (const [re, msg] of [
    [/var BASELINE_YEAR = 2024;/, 'BASELINE_YEAR must be 2024'],
    [/var BASELINE_BREAST = 30\.21;/, 'BASELINE_BREAST must be 30.21'],
    [/var BASELINE_BOWEL = 27\.93;/, 'BASELINE_BOWEL must be 27.93'],
    [/var BASELINE_PUBLISHED = '2026-01-31';/, 'BASELINE_PUBLISHED must be 2026-01-31'],
    [/var BASELINE_SOURCE = 'ISPRA, Aspetti di salute pubblica, IX agg\. 31 gen 2026 \[S49\]';/, 'BASELINE_SOURCE must mirror the study [S49] ISPRA IX update dated 31 Jan 2026'],
    [/var TARGET_MIN = 45;/, 'TARGET_MIN must be 45'],
    [/var TARGET_MAX = 50;/, 'TARGET_MAX must be 50'],
    [/var TARGET_MONTHS = '12–24';/, 'TARGET_MONTHS must be 12–24'],
    [/var GATE24_YEAR = 2028;/, 'GATE24_YEAR must be 2028'],
    [/var GATE60_YEAR = 2031;/, 'GATE60_YEAR must be 2031'],
    [/id: 'm24', months: 24, year: GATE24_YEAR, threshold: 35,/, 'gate m24 must keep threshold 35'],
    [/id: 'm60', months: 60, year: GATE60_YEAR, threshold: 50,/, 'gate m60 must keep threshold 50'],
    [/30,21%/, 'kit static page missing 30,21%'],
    [/27,93%/, 'kit static page missing 27,93%'],
    [/ASL Caserta · 2024 · \[S49\]/, 'kit static page missing ASL Caserta · 2024 · [S49]'],
    [/45–50% in 12–24 mesi/, 'kit static page missing target 45–50% in 12–24 mesi'],
    [/sotto il 35% nel 2028/, 'kit static page missing gate 2028 below 35%'],
    [/sotto il 50% nel 2031/, 'kit static page missing gate 2031 below 50%']
  ]) {
    req(kit, re, 'screening kit: ' + msg);
  }
  if (!/mancano 14,79 punti/.test(kit)) { errors.push('screening kit: breast gap must be 14,79 points (45 − 30.21)'); }
  if (!/mancano 17,07 punti/.test(kit)) { errors.push('screening kit: bowel gap must be 17,07 points (45 − 27.93)'); }
  return errors;
}

function formatIt(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function checkDifferenziata({ files }) {
  const errors = [];
  const req = (text, re, msg) => { if (!re.test(text)) { errors.push(msg); } };
  const study = files.get('the-solution.md') || '';
  const caseStudy = files.get('casapesenna-study.md') || '';
  const kit = files.get('kit-differenziata/pagina-dati.html') || '';

  req(study, /58\.77\s*%/, 'the-solution.md: missing 58.77% waste baseline');
  req(study, /571\s*kg/, 'the-solution.md: missing 571 kg waste baseline');
  req(study, /24 months: 65% or more/, 'the-solution.md: missing 24-month 65% target');
  req(study, /48 months: 72[–-]75%/, 'the-solution.md: missing 48-month 72–75% target');
  req(study, /Separate collection below 63%/, 'the-solution.md §9: missing 24-month stop rule below 63%');
  req(caseStudy, /7,427 residents; 4,237,650 kg total; 571 kg\/person; separate collection 58\.77%/, 'casapesenna-study.md: [S12] waste baseline line changed');

  const grab = (re) => { const m = re.exec(kit); return m ? Number(m[1]) : NaN; };
  const POP = grab(/var POP = (\d+);/);
  const TOTAL = grab(/var TOTAL_KG = (\d+);/);
  const MIXED = grab(/var BASELINE_MIXED_KG = (\d+);/);
  const SHARE = grab(/var BASELINE_SHARE = ([\d.]+);/);
  const T65 = grab(/var TARGET_65 = (\d+);/);
  const T75 = grab(/var TARGET_75 = (\d+);/);
  const M65 = grab(/var TARGET_MONTH_65 = (\d+);/);
  const M75 = grab(/var TARGET_MONTH_75 = (\d+);/);
  if (POP !== 7427) { errors.push('waste kit: POP must be 7427 (waste-data denominator [S12])'); }
  if (TOTAL !== 4237650) { errors.push('waste kit: TOTAL_KG must be 4237650'); }
  if (MIXED !== 1747040) { errors.push('waste kit: BASELINE_MIXED_KG must be 1747040'); }
  if (SHARE !== 58.77) { errors.push('waste kit: BASELINE_SHARE must be 58.77'); }
  if (T65 !== 65 || T75 !== 75 || M65 !== 24 || M75 !== 48) {
    errors.push('waste kit: targets must stay 65% at month 24 and 75% at month 48');
  }
  if (!Number.isNaN(TOTAL) && !Number.isNaN(MIXED) && !Number.isNaN(SHARE)) {
    const sep = TOTAL - MIXED;
    if (sep !== 2490610) { errors.push('waste kit: TOTAL_KG − BASELINE_MIXED_KG must be 2,490,610 kg'); }
    if ((sep / TOTAL * 100).toFixed(2) !== SHARE.toFixed(2)) {
      errors.push('waste kit: BASELINE_SHARE does not match 2,490,610 / 4,237,650 = 58.77%');
    }
    if (!Number.isNaN(POP) && Math.round(TOTAL / POP) !== 571) {
      errors.push('waste kit: TOTAL_KG / POP no longer rounds to 571 kg per resident');
    }
    // Derived targets on the page must follow from the same baseline.
    const s65 = Math.round(TOTAL * 0.65);
    const s75 = Math.round(TOTAL * 0.75);
    for (const [n, label] of [[s65, '65% separated kg'], [TOTAL - s65, '65% mixed kg'], [s75, '75% separated kg'], [TOTAL - s75, '75% mixed kg']]) {
      if (!kit.includes(formatIt(n) + ' kg') && !kit.includes(formatIt(n))) {
        errors.push('waste kit: derived figure missing from page: ' + label + ' = ' + formatIt(n));
      }
    }
  }
  for (const [re, msg] of [
    [/58,77%/, 'static page missing 58,77%'],
    [/571 kg/, 'static page missing 571 kg'],
    [/sotto il 63% al mese 24/, 'static page missing stop rule below 63% at month 24'],
    [/7\.427 abitanti/, 'static page missing 7.427 abitanti [S12]'],
    [/4\.237\.650 kg/, 'static page missing 4.237.650 kg'],
    [/1\.747\.040 kg/, 'static page missing 1.747.040 kg']
  ]) { req(kit, re, 'waste kit: ' + msg); }
  return errors;
}

function checkBeni({ files }) {
  const errors = [];
  const req = (text, re, msg) => { if (!re.test(text)) { errors.push(msg); } };
  const solution = files.get('the-solution.md') || '';
  const cause = files.get('cause-profonde.md') || '';
  const kit = files.get('kit-beni-confiscati/beni-31.html') || '';

  req(solution, /31 total \(2023\) \[S91\]; 11 listed by Agrorinasce \(2026\) \[S87\]/, 'the-solution.md §6 S08 row changed');
  req(solution, /3 in a 5-asset sample \(2022\) \[S88\]; today unknown/, 'the-solution.md §6 S09 row changed');
  req(cause, /5 assets, 3 valued, 3 jobs/, 'cause-profonde.md Part 1 row 10 sample wording changed');
  req(cause, /\*\*31\*\* confiscated properties; Agrorinasce lists \*\*11\*\*/, 'cause-profonde.md Part 1 row 10 31/11 wording changed');

  const grab = (re) => { const m = re.exec(kit); return m ? Number(m[1]) : NaN; };
  const TOTAL = grab(/var TOTAL = (\d+);/);
  const LISTED = grab(/var LISTED_COUNT = (\d+);/);
  const NOT_LISTED = grab(/var NOT_LISTED_COUNT = (\d+);/);
  if (TOTAL !== 31) { errors.push('seized-assets kit: TOTAL must be 31'); }
  if (LISTED !== 11) { errors.push('seized-assets kit: LISTED_COUNT must be 11'); }
  if (NOT_LISTED !== 20) { errors.push('seized-assets kit: NOT_LISTED_COUNT must be 20'); }
  if (!Number.isNaN(TOTAL) && !Number.isNaN(LISTED) && !Number.isNaN(NOT_LISTED) && LISTED + NOT_LISTED !== TOTAL) {
    errors.push('seized-assets kit: 11 listed + 20 not listed must equal 31');
  }
  for (const [re, msg] of [
    [/var S08_BASE = '31 totali \(2023\) \[S91\]; 11 elencati da Agrorinasce \(2026\) \[S87\]';/, 'S08_BASE constant changed'],
    [/var S09_BASE = '3 in un campione di 5 beni \(2022\) \[S88\]; oggi sconosciuto';/, 'S09_BASE constant changed'],
    [/Base: 31 totali \(2023\) \[S91\]; 11 elencati da Agrorinasce \(2026\) \[S87\]\./, 'static S08 baseline changed'],
    [/Base: 3 in un campione di 5 beni \(2022\) \[S88\]; oggi sconosciuto\./, 'static S09 baseline changed'],
    [/campione di 5 beni, di cui 3 valorizzati/, 'static note must keep "campione di 5 beni, di cui 3 valorizzati"'],
    [/unità lavorative \(ULA\)/, 'static note must keep the ULA explanation']
  ]) { req(kit, re, 'seized-assets kit: ' + msg); }
  return errors;
}

function checkStaleThreeAsset({ files }) {
  const errors = [];
  const re = /\b3[- ]asset|\b3 assets\b|3 jobs on 3 assets|campione di 3 beni/i;
  for (const rel of scanTargets(files)) {
    const lines = files.get(rel).split(/\r?\n/);
    lines.forEach((line, i) => {
      if (!re.test(line)) { return; }
      // Known, logged exception Q6: sistema-e-bug.md B05 still says "3-asset sample".
      // Any OTHER occurrence is a regression and must fail.
      if (rel === 'sistema-e-bug.md' && /\*\*B05\*\*/.test(line)) { return; }
      errors.push(rel + ':' + (i + 1) + ': stale 3-asset sample wording outside the logged Q6 exception');
    });
  }
  return errors;
}

function checkIndice({ files, kitDirs }) {
  const errors = [];
  const indice = files.get('indice.md') || '';
  for (const dir of kitDirs) {
    if (!indice.includes(dir + '/')) { errors.push('indice.md does not list kit folder ' + dir + '/'); }
  }
  if (!indice.includes('agente/')) { errors.push('indice.md does not list agente/'); }
  if (!indice.includes('verifica-coerenza.mjs')) { errors.push('indice.md does not name agente/verifica-coerenza.mjs'); }
  return errors;
}

function checkWiring({ files }) {
  const errors = [];
  const need = (cond, msg) => { if (!cond) { errors.push(msg); } };
  const agents = files.get('AGENTS.md') || '';
  const aStart = agents.indexOf('## Tests');
  const aEnd = agents.indexOf('## End of every round', aStart);
  const tests = aStart >= 0 && aEnd > aStart ? agents.slice(aStart, aEnd) : '';
  need(/node\s+agente\/verifica-coerenza\.mjs/.test(tests), 'AGENTS.md "## Tests" does not list node agente/verifica-coerenza.mjs');

  const loop = files.get('agente/LOOP.md') || '';
  need(loop.includes('node agente/verifica-coerenza.mjs'), 'LOOP.md does not name the run command node agente/verifica-coerenza.mjs');

  const stato = files.get('agente/STATO.md') || '';
  const sStart = stato.indexOf('## Last test run');
  let sSection = '';
  if (sStart >= 0) {
    const rest = stato.slice(sStart);
    const next = rest.indexOf('\n## ', 1);
    sSection = next >= 0 ? rest.slice(0, next) : rest;
  }
  const row = sSection.split(/\r?\n/).filter((l) => /^\|/.test(l)).map((l) => l.split('|').map((c) => c.trim()))
    .find((cells) => cells.some((c) => c.includes('node agente/verifica-coerenza.mjs')));
  need(!!row, 'STATO.md "## Last test run" table has no row for node agente/verifica-coerenza.mjs');
  if (row) {
    const i = row.findIndex((c) => c.includes('node agente/verifica-coerenza.mjs'));
    need(/^(pass|SKIP)\b/.test(row[i + 1] || ''), 'STATO.md coherence row must start with pass or SKIP');
  }

  need((files.get('.opencode/agents/verificatore.md') || '').includes('resource: "node agente/verifica-coerenza.mjs"'),
    '.opencode/agents/verificatore.md allow-list missing node agente/verifica-coerenza.mjs');
  need((files.get('agente/verifica-agente.mjs') || '').includes("'agente/verifica-coerenza.mjs'"),
    'agente/verifica-agente.mjs expected command list missing agente/verifica-coerenza.mjs');
  need((files.get('agente/README.md') || '').includes('verifica-coerenza.mjs'),
    'agente/README.md does not list verifica-coerenza.mjs');
  return errors;
}

const CHECKS = [
  { key: 'staleEmployment', name: 'stale employment fragments (50.7 / 14.7) absent outside correction context', fn: checkStaleEmployment },
  { key: 'staleAgeLabel', name: "stale '15–64' age label not paired with 36.0% outside correction context", fn: checkStaleAgeLabel },
  { key: 'employmentAnchors', name: 'employment anchors 36.0 / 40.9 / 40.0 present in study and cruscotto', fn: checkEmploymentAnchors },
  { key: 'coreAnchors', name: 'core study anchors present where they belong', fn: checkCoreAnchors },
  { key: 'scoreboard', name: 'scoreboard S01–S21 mirrors the-solution.md §6 (ids, numbers, sources, targets)', fn: checkScoreboard },
  { key: 'screening', name: 'screening kit baseline/target/gates mirror the study', fn: checkScreening },
  { key: 'differenziata', name: 'waste kit baseline/targets mirror the study and arithmetic', fn: checkDifferenziata },
  { key: 'beni', name: 'seized-assets kit baseline and S08/S09 mirror the study', fn: checkBeni },
  { key: 'staleThreeAsset', name: '3-asset sample wording appears only in the logged Q6 exception (sistema-e-bug.md B05)', fn: checkStaleThreeAsset },
  { key: 'indice', name: 'indice.md lists every kit folder, agente/ and the coherence checker', fn: checkIndice },
  { key: 'wiring', name: 'coherence command wired into AGENTS.md, LOOP.md, STATO.md, verificatore, verifica-agente, README', fn: checkWiring }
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
// --self-test: mutate in-memory copies of the loaded files and require the
// intended check to fail. Nothing is written to disk.
// ---------------------------------------------------------------------------
function append(files, rel, text) {
  if (!files.has(rel)) { throw new Error('self-test target missing: ' + rel); }
  files.set(rel, files.get(rel) + '\n' + text + '\n');
}
function replaceIn(files, rel, from, to) {
  if (!files.has(rel)) { throw new Error('self-test target missing: ' + rel); }
  const s = files.get(rel);
  if (!s.includes(from)) { throw new Error('self-test pattern not found in ' + rel + ': ' + from); }
  files.set(rel, s.split(from).join(to));
}

const SELF_TESTS = [
  { key: 'staleEmployment', desc: 'inject 50.7% province comparison into summary.md', mutate: (f) => append(f, 'summary.md', 'Employment is 36.0% (province 50.7%).') },
  { key: 'staleEmployment', desc: 'inject 14.7-point gap into the-solution.md', mutate: (f) => append(f, 'the-solution.md', 'The employment gap is 14.7 points.') },
  { key: 'staleAgeLabel', desc: 'inject 36.0% with 15–64 into dati-nuovi.md', mutate: (f) => append(f, 'dati-nuovi.md', 'Employment rate 36.0% (2023), ages 15–64.') },
  { key: 'staleAgeLabel', desc: 'inject 36.0% with 15–64 into debug-dati.md', mutate: (f) => append(f, 'debug-dati.md', 'Total employment is 36.0% of residents aged 15–64.') },
  { key: 'employmentAnchors', desc: 'change 40.9% to 40.5% in the-solution.md', mutate: (f) => replaceIn(f, 'the-solution.md', '40.9%', '40.5%') },
  { key: 'coreAnchors', desc: 'change 58.77% to 58.78% in summary.md', mutate: (f) => replaceIn(f, 'summary.md', '58.77%', '58.78%') },
  { key: 'scoreboard', desc: 'tamper scoreboard S01 baseline in cruscotto.html', mutate: (f) => replaceIn(f, 'kit-comune-aperto/cruscotto.html', "base: '58,77% (2025) [S12]'", "base: '58,70% (2025) [S12]'") },
  { key: 'screening', desc: 'tamper screening BASELINE_BREAST constant', mutate: (f) => replaceIn(f, 'kit-screening/pagina-screening.html', 'var BASELINE_BREAST = 30.21;', 'var BASELINE_BREAST = 30.12;') },
  { key: 'differenziata', desc: 'tamper waste TARGET_65 constant', mutate: (f) => replaceIn(f, 'kit-differenziata/pagina-dati.html', 'var TARGET_65 = 65;', 'var TARGET_65 = 64;') },
  { key: 'beni', desc: 'drop "oggi sconosciuto" from seized-assets S09_BASE', mutate: (f) => replaceIn(f, 'kit-beni-confiscati/beni-31.html', "var S09_BASE = '3 in un campione di 5 beni (2022) [S88]; oggi sconosciuto';", "var S09_BASE = '3 in un campione di 5 beni (2022) [S88]';") },
  { key: 'staleThreeAsset', desc: 'inject a 3-asset sample claim into summary.md', mutate: (f) => append(f, 'summary.md', '3 jobs in a 2022 3-asset sample.') },
  { key: 'indice', desc: 'remove kit-screening/ from indice.md', mutate: (f) => replaceIn(f, 'indice.md', 'kit-screening/', 'kit-screening-old/') },
  { key: 'wiring', desc: 'remove the coherence command from AGENTS.md', mutate: (f) => replaceIn(f, 'AGENTS.md', 'node agente/verifica-coerenza.mjs', 'node agente/verifica-nulla.mjs') }
];

// ---------------------------------------------------------------------------
function printResults(results) {
  for (const r of results) {
    if (r.errors.length === 0) {
      console.log('ok   ' + r.name);
    } else {
      console.log('FAIL ' + r.name);
      for (const e of r.errors) { console.log('     ' + e); }
    }
  }
}

const ctx = loadContext();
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
      const copy = { files: new Map(ctx.files), kitDirs: ctx.kitDirs };
      t.mutate(copy.files);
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
