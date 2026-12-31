// Static + pure-logic checks for the "Sondaggio" (draft resident survey) kit.
// Run: node kit-sondaggio/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'foglio-raccolta.html'));
const questionario = read(path.join(HERE, 'questionario.md'));
const codebook = read(path.join(HERE, 'codebook.md'));
const comeUsarlo = read(path.join(HERE, 'come-usarlo.md'));
const verificaDoc = read(path.join(HERE, 'verifica.md'));
const solution = read(path.join(ROOT, 'the-solution.md'));
const strategia = read(path.join(ROOT, 'strategia-continua.md'));
const cruscotto = read(path.join(ROOT, 'kit-comune-aperto', 'cruscotto.html'));

let passed = 0;
const failures = [];
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok   ' + name);
  } catch (err) {
    failures.push({ name, err });
    console.log('FAIL ' + name + '\n     ' + String(err.message).split('\n').join('\n     '));
  }
}
function includes(haystack, needle, label) {
  assert.ok(haystack.includes(needle), `${label || 'text'} should include: ${needle}`);
}

// ---------------------------------------------------------------------------
// Load the pure Kit object from the HTML.
// ---------------------------------------------------------------------------
const scripts = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
assert.equal(scripts.length, 1, 'foglio-raccolta.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;
const body = html.slice(0, html.indexOf('<script>'));

function clone(x) { return JSON.parse(JSON.stringify(x)); }
function stateWith(respondents, counts) {
  const s = Kit.defaultState();
  s.respondents = respondents;
  if (counts) {
    for (const [q, arr] of Object.entries(counts)) {
      if (arr) { s.counts[q] = arr.slice(); }
    }
  }
  return s;
}
function reportOf(state, qid) {
  return Kit.questionReport(state, Kit.findQuestion(qid));
}

// ---------------------------------------------------------------------------
// 1. Static: single file, offline, no tracking, no free-text, draft notice
// ---------------------------------------------------------------------------
check('single offline file: no external resources, no network calls, no cookies, no textarea', () => {
  assert.ok(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html), 'no external src/href');
  assert.ok(!/@import/i.test(html), 'no CSS @import');
  assert.ok(!/\bfetch\s*\(/.test(script), 'no fetch()');
  assert.ok(!/XMLHttpRequest/.test(script), 'no XMLHttpRequest');
  assert.ok(!/sendBeacon/.test(script), 'no sendBeacon');
  assert.ok(!/new\s+WebSocket/.test(script), 'no WebSocket');
  assert.ok(!/document\.cookie/.test(script), 'no cookies');
  assert.ok(!/<link\b/i.test(html), 'no external <link>');
  assert.ok(!/<iframe\b/i.test(html), 'no iframes');
  assert.ok(!/<textarea\b/i.test(html), 'no textarea');
  assert.ok(!/type\s*=\s*["']text["']/.test(html), 'no text input in the markup');
  assert.ok(!/input\.type\s*=\s*['"]text['"]/.test(script), 'no text input builder: counts only');
  assert.ok(!/localStorage\.clear\s*\(/.test(script), 'never calls localStorage.clear');
});

check('document shell: Italian, viewport, title, print stylesheet, controls, draft banner, noscript', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Sondaggio residenti (BOZZA) / Resident survey tally</title>');
  includes(html, '@media print');
  includes(html, '@page{size:A4; margin:11mm}');
  for (const id of ['btn-print', 'btn-print-q', 'btn-csv', 'btn-backup', 'file-import', 'btn-clear', 'warn', 'status', 'draft-banner']) {
    includes(html, `id="${id}"`, 'control');
  }
  includes(html, 'role="alert"');
  includes(html, 'aria-live="polite"');
  includes(html, '<noscript>');
  includes(html, 'BOZZA');
  includes(html, "da rivedere con uno psicologo o sociologo prima dell'uso");
  assert.ok(!/non è una bozza|non e una bozza/i.test(html), 'never presents itself as final');
});

check('all four sections, nav anchors and dynamic targets exist', () => {
  for (const id of ['sintesi', 'domande', 'regole', 'fonti']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
  for (const id of ['v-resp', 's-resp', 'v-done', 's-done', 'v-range', 's-range', 'v-draft', 's-draft', 'c-done',
    'resp-input', 'qgrid', 'foglio-questionario', 'fq-questions']) {
    includes(body, `id="${id}"`, 'markup target');
  }
});

check('every static button is type=button; static inputs are labelled; no person or free-text fields', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 5, 'buttons present');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  const staticInputs = body.match(/<input\b[^>]*>/g) || [];
  assert.equal(staticInputs.length, 2, 'only the file input and the respondents count are static');
  assert.ok(/type="file"/.test(staticInputs[0]) && /id="file-import"/.test(staticInputs[0]), 'first static input is the file input');
  assert.ok(/type="number"/.test(staticInputs[1]) && /id="resp-input"/.test(staticInputs[1]), 'second static input is the respondents count');
  assert.ok(/<label[^>]+for="file-import"/.test(body), 'file input has a label');
  assert.ok(/<label[^>]+for="resp-input"/.test(body), 'respondents input has a label');
  assert.ok(/id="resp-input"[^>]*aria-label="Questionari raccolti/.test(body), 'respondents input has an aria-label');
  assert.equal((script.match(/input\.type\s*=\s*'number'/g) || []).length, 1, 'one numeric-input builder (option counts)');
  assert.ok(!/\b(?:name|id)\s*=\s*["'](?:nome|cognome|indirizzo|telefono|email|eta|età|nascita|scheda|rispondente)/i.test(html), 'no person-shaped field names');
});

// ---------------------------------------------------------------------------
// 2. Output of the draft: questionario.md, codebook.md, print questionnaire
// ---------------------------------------------------------------------------
function parseQuestionario(md) {
  const lines = md.split(/\r?\n/);
  const qs = [];
  let current = null;
  let area = null;
  for (const line of lines) {
    const areaM = /^### (.+)$/.exec(line);
    if (areaM) { area = areaM[1].trim(); continue; }
    if (/^## /.test(line)) { area = null; continue; }
    const qM = /^\*\*D(\d+) — (.+?)\*\*$/.exec(line);
    if (qM) {
      current = { n: Number(qM[1]), text: qM[2], area, options: [] };
      qs.push(current);
      continue;
    }
    const oM = /^- \[ \] (.+)$/.exec(line);
    if (oM && current) { current.options.push(oM[1]); }
  }
  return qs;
}
function mdParagraphAfter(md, heading) {
  const lines = md.split(/\r?\n/);
  const i = lines.findIndex((l) => l.trim() === heading);
  assert.ok(i >= 0, 'heading present: ' + heading);
  for (let j = i + 1; j < lines.length; j++) {
    if (lines[j].trim() === '') { continue; }
    return lines[j].trim();
  }
  return null;
}
const mdQuestions = parseQuestionario(questionario);
const CONSENT = mdParagraphAfter(questionario, '## Consenso e anonimato');
const HOWTO = mdParagraphAfter(questionario, '## Come rispondere');

check('questionario.md and the page carry the same 15 questions, options, areas, consent and instructions', () => {
  assert.equal(mdQuestions.length, 15, 'questionario.md has 15 questions');
  assert.equal(Kit.QUESTIONS.length, 15, 'Kit has 15 questions');
  assert.equal(Kit.AREAS.length, 6, 'six areas');
  const mdAreas = [];
  for (let i = 0; i < Kit.QUESTIONS.length; i++) {
    const q = Kit.QUESTIONS[i];
    const md = mdQuestions[i];
    assert.equal(q.n, i + 1);
    assert.equal(q.id, 'q' + String(i + 1).padStart(2, '0'));
    assert.equal(md.n, q.n, 'question number D' + q.n);
    assert.equal(md.text, q.text, 'question text D' + q.n + ' differs between questionario.md and the page');
    assert.equal(md.area, q.area, 'area of D' + q.n);
    assert.deepEqual(md.options, q.options.map((o) => o.label), 'options of D' + q.n);
    assert.deepEqual(q.options.map((o) => o.code), q.options.map((_, idx) => idx + 1), 'option codes are 1..n in printed order');
    if (!mdAreas.includes(q.area)) { mdAreas.push(q.area); }
  }
  assert.deepEqual(mdAreas, Kit.AREAS, 'area list and order match the questionnaire');
  for (const q of Kit.QUESTIONS) {
    assert.ok(!/\b(?:nome|cognome|indirizzo|età|salute|malattia|partito|voto|candidato|sindaco|politic)/i.test(q.text), 'D' + q.n + ' asks no identifying/political/health thing');
    for (const o of q.options) {
      assert.ok(!/\b(?:nome|cognome|indirizzo|età|salute|malattia|partito|voto|candidato|sindaco|politic)/i.test(o.label), 'option of D' + q.n + ' is not identifying/political/health');
    }
  }
  // The three areas asked by the study (trust, fear, priorities) plus waste, water, school are all covered.
  assert.ok(Kit.QUESTIONS.filter((q) => q.area === 'Fiducia nel Comune').length >= 3, 'trust questions');
  assert.ok(Kit.QUESTIONS.filter((q) => q.area === 'Voce e paura di parlare').length >= 2, 'fear-of-speaking questions');
  assert.ok(Kit.QUESTIONS.filter((q) => q.area === 'Priorità').length >= 2, 'priorities questions');
  assert.ok(Kit.QUESTIONS.some((q) => q.area === 'Rifiuti'), 'waste question');
  assert.ok(Kit.QUESTIONS.some((q) => q.area === 'Acqua'), 'water question');
  assert.ok(Kit.QUESTIONS.some((q) => q.area === 'Scuola'), 'school question');

  assert.ok(CONSENT && CONSENT.startsWith('Questo questionario è anonimo.'), 'consent paragraph in questionario.md');
  assert.ok(HOWTO && HOWTO.startsWith('Scegli una sola risposta'), 'instructions paragraph in questionario.md');
  assert.ok(html.includes(CONSENT), 'the page prints the same consent paragraph verbatim');
  assert.ok(html.includes(HOWTO), 'the page prints the same instructions verbatim');
  includes(questionario, "da rivedere con uno psicologo o sociologo prima dell'uso");
  includes(questionario, 'BOZZA');
});

check('codebook.md mirrors every question, area, type and option code; draft notice in all docs', () => {
  includes(codebook, "da rivedere con uno psicologo o sociologo prima dell'uso");
  includes(codebook, 'BOZZA');
  for (const q of Kit.QUESTIONS) {
    const row = codebook.split(/\r?\n/).find((l) => l.startsWith('| ' + q.id + ' |'));
    assert.ok(row, 'codebook row for ' + q.id);
    const cells = row.split('|').map((c) => c.trim());
    assert.equal(cells[2], q.area, q.id + ' area');
    assert.equal(cells[3], q.text, q.id + ' question text');
    assert.equal(cells[4], 'scelta singola', q.id + ' type');
    for (const o of q.options) {
      assert.ok(cells[5].includes(o.code + ' ' + o.label), q.id + ' option ' + o.code + ' ' + o.label);
    }
  }
  includes(codebook, 'casapesenna-sondaggio-v1');
  includes(codebook, '| `respondents` |');
  includes(codebook, '| `counts.qNN` |');
  includes(comeUsarlo, "da rivedere con uno psicologo o sociologo prima dell'uso");
  includes(comeUsarlo, 'BOZZA');
  includes(verificaDoc, "da rivedere con uno psicologo o sociologo prima dell'uso");
  includes(verificaDoc, 'BOZZA');
});

check('printable questionnaire is embedded in the single file and driven by the same questions', () => {
  includes(body, 'id="foglio-questionario"');
  includes(body, '<h1 class="fq-title">Casapesenna — Questionario anonimo per i residenti</h1>');
  includes(body, CONSENT);
  includes(body, HOWTO);
  includes(body, 'BOZZA — da rivedere con uno psicologo o sociologo prima dell\'uso. Non distribuire ancora.');
  includes(html, '#foglio-questionario{display:none');
  includes(html, 'body.print-q .wrap{display:none !important}');
  includes(html, 'body.print-q #foglio-questionario{display:block !important}');
  includes(script, "p.textContent = 'D' + q.n + ' — ' + q.text;");
  includes(script, "s.textContent = '☐ ' + o.label;");
  includes(script, "document.body.classList.add('print-q')");
  includes(script, "window.addEventListener('afterprint'");
});

// ---------------------------------------------------------------------------
// 3. Mirror invariants: the study and cruscotto statements match
// ---------------------------------------------------------------------------
check('study mirror: piece 7, S19, psychology rules, 300–400 range and draft status', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-sondaggio-v1');
  assert.equal(Kit.VERSION, 1);
  assert.equal(Kit.RESPONDENTS_MIN, 300);
  assert.equal(Kit.RESPONDENTS_MAX, 400);
  assert.equal(Kit.SMALL_SAMPLE, 30);
  assert.equal(Kit.COUNT_MAX, 99999);
  assert.equal(Kit.S19.id, 'S19');
  assert.equal(Kit.S19.name, 'Fiducia nel Comune');
  assert.equal(Kit.S19.freq, 'Ogni 2 anni');
  assert.equal(Kit.S19.base, 'nessuna indagine');
  assert.equal(Kit.S19.target, 'Indagine ogni 2 anni');

  includes(cruscotto, "{ id: 'S19', name: 'Fiducia nel Comune', freq: 'Ogni 2 anni', base: 'nessuna indagine', target: 'Indagine ogni 2 anni' }");
  includes(solution, '| Trust in the town hall | no town survey | Town team survey | Every 2 years |');
  includes(solution, '| 7. The simple resident survey | 15 anonymous questions, 5 minutes, on paper and online: trust in the town hall, fear of speaking, priorities, waste, water, school | Nothing but 300–400 answers | School, parish and associations to distribute it; the town team and a university to read the answers |');
  includes(strategia, 'A survey of 300–400 anonymous answers is the first tool (`the-solution.md` piece 7). It must be designed with a psychologist or a sociologist, not by us.');
  includes(strategia, 'No diagnosis of people or groups from a distance. Use measured constructs (surveys, interviews with consent).');

  includes(html, 'Fiducia nel Comune');
  includes(html, 'Ogni 2 anni');
  includes(html, 'nessuna indagine');
  includes(html, 'Indagine ogni 2 anni');
  includes(html, 'Trust in the town hall | no town survey | Town team survey | Every 2 years');
  includes(html, '15 anonymous questions, 5 minutes');
  includes(html, 'Nothing but 300–400 answers');
  includes(html, 'School, parish and associations to distribute it; the town team and a university to read the answers');
  includes(html, 'A survey of 300–400 anonymous answers is the first tool');
  includes(html, 'It must be designed with a psychologist or a sociologist, not by us.');
  includes(html, '300–400');
  includes(html, '30');
  includes(html, 'non dichiara raggiunto nessun obiettivo');
});

check('no invented contacts, no legal citations, privacy statements present', () => {
  assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), 'no email addresses');
  assert.ok(!/mailto:|tel:/i.test(html), 'no mailto/tel links');
  assert.ok(!/(?:\+39|081\s?\d{3}|0823\s?\d{3})/.test(html), 'no invented phone numbers');
  assert.ok(!/articolo\s+\d+|art\.\s*\d+|D\.Lgs|legge\s+\d+/i.test(html), 'no legal citations');
  includes(html, 'nessun nome, codice, iniziale, indirizzo, numero di telefono o data di nascita');
  includes(html, 'Nessun testo libero');
  includes(html, 'Nessuna scheda individuale');
  includes(html, 'Nessun incrocio');
  includes(codebook, 'There is no free-text field in the tally sheet.');
});

// ---------------------------------------------------------------------------
// 4. Storage, import/export safety
// ---------------------------------------------------------------------------
check('single versioned storage key; clear is confirm-guarded and removes only its key', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-sondaggio-v1');
  assert.equal(Kit.VERSION, 1);
  assert.ok(!/casapesenna-comune-aperto|casapesenna-dati-rifiuti|casapesenna-screening|casapesenna-beni-confiscati|casapesenna-scuola/.test(script), 'does not reference other kits keys');
  includes(script, 'window.confirm(');
  includes(script, 'lsRemove(STORAGE_KEY)');
  includes(script, 'window.localStorage.removeItem(key)');
  includes(script, 'isValidBackup(raw)');
  const removeCalls = script.match(/removeItem\([^)]*\)/g) || [];
  assert.deepEqual(removeCalls, ['removeItem(key)'], 'only the helper removes a key, always its own key');
});

// ---------------------------------------------------------------------------
// 5. Parsing, field validation, percentages and sample states
// ---------------------------------------------------------------------------
check('num and countError: blanks stay missing, zero is valid, integers 0–99999 only, junk rejected', () => {
  assert.equal(Kit.num('30.21'), 30.21);
  assert.equal(Kit.num('30,21'), 30.21);
  assert.equal(Kit.num('0'), 0);
  assert.equal(Kit.num(''), null);
  assert.equal(Kit.num('abc'), null);
  assert.equal(Kit.canonicalNumber('12'), '12');
  assert.equal(Kit.canonicalNumber(0), '0');
  assert.equal(Kit.canonicalNumber('abc'), '');
  assert.equal(Kit.countError(''), null);
  assert.equal(Kit.countError('0'), null);
  assert.equal(Kit.countError('120'), null);
  assert.equal(Kit.countError('99999'), null);
  assert.equal(Kit.countError('100000'), 'fuori intervallo (0–99999)');
  assert.equal(Kit.countError('-1'), 'fuori intervallo (0–99999)');
  assert.equal(Kit.countError('1.5'), 'serve un numero intero');
  assert.equal(Kit.countError('1,5'), 'serve un numero intero');
  assert.equal(Kit.countError('abc'), 'numero non valido');
});

check('default state: 15 questions, respondents blank, every option count blank (never zero)', () => {
  const s = Kit.defaultState();
  assert.equal(s.version, 1);
  assert.equal(s.respondents, '');
  assert.equal(s.updatedAt, '');
  assert.equal(Object.keys(s.counts).length, 15);
  let totalOptions = 0;
  for (const q of Kit.QUESTIONS) {
    assert.ok(Array.isArray(s.counts[q.id]), 'counts array for ' + q.id);
    assert.equal(s.counts[q.id].length, q.options.length, 'one count per option in ' + q.id);
    assert.ok(s.counts[q.id].every((v) => v === ''), 'default count blank in ' + q.id);
    totalOptions += q.options.length;
  }
  assert.equal(totalOptions, 74, '74 option counts across 15 questions');
  const sum = Kit.summary(s);
  assert.equal(sum.respondents, null);
  assert.equal(sum.valid, 0);
  assert.equal(sum.compiled, 0);
  assert.equal(sum.empty, 15);
  assert.equal(sum.sample.status, 'none');
  assert.equal(sum.sample.label, 'nessun questionario raccolto');
  assert.equal(sum.errors.length, 0);
});

check('questionReport: valid counts give one-decimal percentages, partial answers keep missing visible, zero is valid', () => {
  const s120 = stateWith('120', {
    q01: ['12', '30', '40', '18', '20'],
    q02: ['10', '20', '', ''],
    q04: ['5', '', '', '']
  });
  const r1 = reportOf(s120, 'q01');
  assert.equal(r1.status, 'ok');
  assert.equal(r1.label, 'valida');
  assert.equal(r1.sum, 120);
  assert.equal(r1.missing, 0);
  assert.equal(r1.missingPct, 0);
  assert.deepEqual(r1.options.map((o) => o.pct), [10, 25, 33.3, 15, 16.7]);
  assert.equal(r1.errors.length, 0);

  const r2 = reportOf(s120, 'q02');
  assert.equal(r2.status, 'ok');
  assert.equal(r2.sum, 30);
  assert.equal(r2.missing, 90);
  assert.equal(r2.missingPct, 75);
  assert.deepEqual(r2.options.map((o) => o.pct), [8.3, 16.7, null, null]);
  assert.equal(r2.options[2].count, null, 'blank option stays blank, never zero');
  assert.equal(r2.options[2].blank, true);

  const r4 = reportOf(s120, 'q04');
  assert.equal(r4.status, 'ok');
  assert.equal(r4.sum, 5);
  assert.equal(r4.missing, 115);
  assert.equal(r4.missingPct, 95.8);
  assert.deepEqual(r4.options.map((o) => o.pct), [4.2, null, null, null]);

  // A measured zero is valid data, not missing.
  const zero = stateWith('120', { q05: ['0', '0', '0', '0', '0'] });
  const r5 = reportOf(zero, 'q05');
  assert.equal(r5.status, 'ok');
  assert.equal(r5.sum, 0);
  assert.equal(r5.missing, 120);
  assert.equal(r5.missingPct, 100);
  assert.deepEqual(r5.options.map((o) => o.pct), [0, 0, 0, 0, 0]);
  assert.deepEqual(r5.options.map((o) => o.count), [0, 0, 0, 0, 0]);

  // Empty question is not zero.
  const r6 = reportOf(s120, 'q06');
  assert.equal(r6.status, 'empty');
  assert.equal(r6.label, 'non compilata');
  assert.equal(r6.sum, null);
  assert.equal(r6.missing, null);
  assert.deepEqual(r6.options.map((o) => o.pct), [null, null, null, null, null]);
});

check('field errors are flagged and excluded; cross-rule sum <= respondents; fixing recovers', () => {
  // Junk, out of range and non-integer: each flagged, question excluded from percentages.
  const bad = stateWith('120', {
    q01: ['12', '30', '40', '18', '20'],
    q03: ['100000', '0', '0', '0', '0'],
    q02: ['10', '1.5', '', ''],
    q09: ['abc', '', '', '', '']
  });
  const r3 = reportOf(bad, 'q03');
  assert.equal(r3.status, 'invalid');
  assert.equal(r3.options[0].error, 'D3 — Molto: fuori intervallo (0–99999)');
  assert.deepEqual(r3.options.slice(1).map((o) => o.pct), [null, null, null, null]);
  assert.equal(r3.errors.length, 1);
  const r2 = reportOf(bad, 'q02');
  assert.equal(r2.status, 'invalid');
  assert.equal(r2.options[1].error, 'D2 — Solo a volte: serve un numero intero');
  const r9 = reportOf(bad, 'q09');
  assert.equal(r9.status, 'invalid');
  assert.equal(r9.options[0].error, 'D9 — Molto: numero non valido');

  // Sum above respondents: question flagged, every filled option carries the error, percentages withheld.
  const over = stateWith('10', { q01: ['4', '4', '4', '', ''] });
  const ro = reportOf(over, 'q01');
  assert.equal(ro.status, 'invalid');
  assert.equal(ro.sum, 12);
  assert.equal(ro.missing, null);
  assert.equal(ro.errors.length, 1);
  assert.equal(ro.errors[0].message, 'D1: i conteggi (12) superano i questionari raccolti (10)');
  assert.deepEqual(ro.options.map((o) => o.error), [
    'D1: i conteggi (12) superano i questionari raccolti (10)',
    'D1: i conteggi (12) superano i questionari raccolti (10)',
    'D1: i conteggi (12) superano i questionari raccolti (10)',
    null,
    null
  ]);
  assert.deepEqual(ro.options.map((o) => o.pct), [null, null, null, null, null]);

  // Boundary: sum equal to respondents is valid.
  const equal = stateWith('10', { q01: ['4', '4', '2', '', ''] });
  const re = reportOf(equal, 'q01');
  assert.equal(re.status, 'ok');
  assert.equal(re.sum, 10);
  assert.equal(re.missing, 0);
  assert.deepEqual(re.options.map((o) => o.pct), [40, 40, 20, null, null]);
  // Fixing the invalid q03 recovers it.
  const fixed = clone(bad);
  fixed.counts.q03 = ['10', '20', '30', '40', '20'];
  assert.equal(reportOf(fixed, 'q03').status, 'ok');
  assert.deepEqual(reportOf(fixed, 'q03').options.map((o) => o.pct), [8.3, 16.7, 25, 33.3, 16.7]);
});

check('missing or zero respondents: counts kept, percentages withheld; invalid respondents flagged', () => {
  const noBase = stateWith('', { q01: ['12', '30', '40', '18', '20'] });
  const r = reportOf(noBase, 'q01');
  assert.equal(r.status, 'no-base');
  assert.equal(r.label, 'conteggi inseriti; manca il numero di questionari raccolti: percentuali non calcolabili');
  assert.equal(r.sum, 120);
  assert.deepEqual(r.options.map((o) => o.pct), [null, null, null, null, null]);
  assert.equal(Kit.summary(noBase).sample.status, 'none');

  const zeroBase = stateWith('0', { q01: ['0', '0', '0', '0', '0'] });
  const rz = reportOf(zeroBase, 'q01');
  assert.equal(rz.status, 'zero-base');
  assert.equal(rz.label, '0 questionari raccolti: percentuali non calcolabili');
  assert.deepEqual(rz.options.map((o) => o.pct), [null, null, null, null, null]);
  const zeroOver = stateWith('0', { q01: ['1', '', '', '', ''] });
  assert.equal(reportOf(zeroOver, 'q01').status, 'invalid');

  for (const badResp of ['-1', '12.5', '1,5', 'abc', '100000']) {
    const s = stateWith(badResp, { q02: ['1', '2', '', ''] });
    const sum = Kit.summary(s);
    assert.ok(sum.respondentsError, 'respondents error for ' + badResp);
    assert.equal(sum.errors[0].message, 'Questionari raccolti: ' + Kit.countError(badResp));
    assert.equal(sum.sample.label, 'numero di questionari non valido');
    const rr = reportOf(s, 'q02');
    assert.equal(rr.status, 'invalid', 'invalid respondents cannot be combined with valid percentages for ' + badResp);
    assert.deepEqual(rr.options.map((o) => o.pct), [null, null, null, null]);
  }
});

check('summary: counts compiled / valid / invalid / empty questions and collects all errors', () => {
  const s = stateWith('120', {
    q01: ['12', '30', '40', '18', '20'],
    q02: ['10', '20', '', ''],
    q03: ['100000', '0', '0', '0', '0'],
    q04: ['5', '', '', '']
  });
  const sum = Kit.summary(s);
  assert.equal(sum.total, 15);
  assert.equal(sum.compiled, 4);
  assert.equal(sum.valid, 3);
  assert.equal(sum.invalid, 1);
  assert.equal(sum.empty, 11);
  assert.equal(sum.errors.length, 1);
  assert.equal(sum.errors[0].message, 'D3 — Molto: fuori intervallo (0–99999)');
  assert.equal(sum.respondents, 120);
  assert.equal(sum.respondentsError, null);
  assert.equal(sum.rows.length, 15);
  assert.equal(sum.rows[14].q, 'q15');
});

check('sample size states follow the kit rule (<30 small) and the study planning range 300–400', () => {
  function sampleOf(resp) {
    return Kit.summary(stateWith(String(resp), {})).sample;
  }
  assert.equal(sampleOf(0).status, 'none');
  assert.equal(sampleOf(1).status, 'small');
  assert.equal(sampleOf(29).status, 'small');
  assert.ok(sampleOf(29).label.includes('campione piccolo (<30)'));
  assert.equal(sampleOf(30).status, 'ongoing');
  assert.ok(sampleOf(30).label.includes('30 sotto le 300–400 risposte previste'));
  assert.equal(sampleOf(299).status, 'ongoing');
  assert.equal(sampleOf(300).status, 'range');
  assert.equal(sampleOf(300).label, 'nella fascia 300–400 risposte previste dallo studio');
  assert.equal(sampleOf(400).status, 'range');
  assert.equal(sampleOf(401).status, 'over');
  assert.equal(sampleOf(401).label, 'oltre la fascia 300–400 risposte previste dallo studio');
});

check('normalizeState and isValidBackup: canonical numbers, junk blank, person-shaped keys dropped, bad files rejected', () => {
  const raw = {
    version: 1,
    respondents: ' 120 ',
    counts: {
      q01: ['12', 30, '40,0', '18', '20', '999', 'extra'],
      q02: ['10', 'abc', null, '1.5'],
      q99: [1, 2, 3],
      nome: 'Mario Rossi',
      note: 'testo libero'
    },
    years: [{ year: 2026 }],
    extra: 'x'
  };
  const s = Kit.normalizeState(raw);
  assert.equal(s.respondents, '120');
  assert.deepEqual(s.counts.q01, ['12', '30', '40', '18', '20']);
  assert.deepEqual(s.counts.q02, ['10', '', '', '1.5']);
  assert.equal(Object.prototype.hasOwnProperty.call(s.counts, 'q99'), false, 'unknown question code dropped');
  assert.equal(Object.prototype.hasOwnProperty.call(s.counts, 'nome'), false, 'person-shaped key dropped');
  assert.equal(Object.prototype.hasOwnProperty.call(s.counts, 'note'), false, 'free-text key dropped');
  assert.equal(Object.prototype.hasOwnProperty.call(s, 'years'), false, 'unknown top-level key dropped');
  assert.equal(JSON.stringify(Kit.normalizeState(s)), JSON.stringify(s), 'round-trip is stable');
  for (const junk of [null, undefined, [], 'x', 42, { counts: 'nope' }]) {
    const d = Kit.normalizeState(junk);
    assert.deepEqual(d, Kit.defaultState(), 'junk becomes the default state');
  }
  const noCounts = Kit.normalizeState({ version: 1, respondent: '99' });
  assert.deepEqual(noCounts, Kit.defaultState(), 'misspelt top-level fields are ignored');

  const fullCounts = {};
  for (const q of Kit.QUESTIONS) fullCounts[q.id] = q.options.map(() => '');
  assert.equal(Kit.isValidBackup({ version: 1, respondents: '', counts: fullCounts }), true, 'full empty backup accepted');
  assert.equal(Kit.isValidBackup({ version: 1, respondents: 120, counts: { ...fullCounts, q99: [] } }), true, 'extra keys allowed and later dropped');
  assert.equal(Kit.isValidBackup({ version: 1, counts: {} }), false, 'backup without respondents rejected');
  assert.equal(Kit.isValidBackup({ version: 1, counts: { q01: [] } }), false, 'backup missing question arrays rejected');
  assert.equal(Kit.isValidBackup({ version: 1, respondents: '', counts: {} }), false, 'blank counts object rejected (would wipe current data)');
  assert.equal(Kit.isValidBackup({ version: 1, respondents: '', counts: { ...fullCounts, q07: 'x' } }), false, 'non-array question rejected');
  assert.equal(Kit.isValidBackup({ version: 1, respondents: [], counts: fullCounts }), false, 'non-string/number respondents rejected');
  for (const bad of [null, [], 'x', {}, { version: 2, counts: {} }, { version: 1 }, { version: 1, counts: [] }, { version: 1, years: [] }]) {
    assert.equal(Kit.isValidBackup(bad), false, 'backup rejected: ' + JSON.stringify(bad));
  }
});

check('CSV: formula guard, quoting, CRLF, counts with percentages, non-responses, invalid section, S19, blank default', () => {
  assert.equal(Kit.csvCell('=cmd "x", y'), '"\'=cmd ""x"", y"');
  assert.equal(Kit.csvCell('+39'), "'+39");
  assert.equal(Kit.csvCell('-1'), "'-1");
  assert.equal(Kit.csvCell('@x'), "'@x");
  assert.equal(Kit.csvCell('\tx'), "'\tx");
  assert.equal(Kit.csvCell('=1'), "'=1");
  assert.equal(Kit.csvCell('plain, text'), '"plain, text"');
  assert.equal(Kit.csvCell('quote " here'), '"quote "" here"');
  assert.equal(Kit.csvCell(null), '');
  assert.equal(Kit.csvCell(undefined), '');

  const s = stateWith('120', {
    q01: ['12', '30', '40', '18', '20'],
    q02: ['10', '20', '', ''],
    q03: ['100000', '0', '0', '0', '0'],
    q04: ['5', '', '', '']
  });
  const csv = Kit.csvAll(s, '2026-12-29');
  const Q1 = 'In generale, quanto ti fidi del Comune di Casapesenna?';
  const Q2 = 'Secondo te, il Comune risponde alle richieste dei cittadini in tempi ragionevoli?';
  const Q3 = "Quanto pensi che le decisioni del Comune siano prese nell'interesse di tutti i cittadini?";
  assert.ok(csv.startsWith('Casapesenna — Sondaggio residenti (BOZZA) (export)\r\nGenerato il,2026-12-29\r\nBOZZA — da rivedere con uno psicologo o sociologo prima'), csv.slice(0, 120));
  assert.ok(csv.includes('QUESTIONARI RACCOLTI\r\nQuestionari raccolti,120\r\nCampione,in corso: 120 sotto le 300–400 risposte previste\r\n'));
  assert.ok(csv.includes('Codice domanda,Area,Domanda,Codice risposta,Risposta,Conteggio,Percentuale sui questionari %,Stato della domanda'));
  assert.ok(csv.includes(`q01,Fiducia nel Comune,"${Q1}",1,Molto,12,10.0,valida`), 'q01 option 1 row');
  assert.ok(csv.includes(`q01,Fiducia nel Comune,"${Q1}",3,Poco,40,33.3,valida`), 'q01 option 3 row');
  assert.ok(csv.includes(`q01,Fiducia nel Comune,"${Q1}",5,Non so,20,16.7,valida`), 'q01 option 5 row');
  assert.ok(csv.includes(`q01,Fiducia nel Comune,"${Q1}",,Non risposte,0,0.0,valida`), 'q01 non-response row');
  assert.ok(csv.includes(`q02,Fiducia nel Comune,"${Q2}",1,"Sì, quasi sempre",10,8.3,valida`), 'q02 quoted option with comma');
  assert.ok(csv.includes(`q02,Fiducia nel Comune,"${Q2}",,Non risposte,90,75.0,valida`), 'q02 non-response row');
  assert.ok(csv.includes(`q03,Fiducia nel Comune,${Q3},1,Molto,100000,,"da controllare: conteggi non validi, esclusa dalle percentuali"`), 'q03 invalid row');
  assert.ok(csv.includes('VALORI NON VALIDI (esclusi dai calcoli)\r\nCodice domanda,Messaggio\r\nq03,D3 — Molto: fuori intervallo (0–99999)\r\n'));
  assert.ok(csv.includes('S19,Fiducia nel Comune,Ogni 2 anni,nessuna indagine,Indagine ogni 2 anni'));
  assert.ok(csv.includes('Fascia risposte prevista dallo studio,300–400'));
  assert.ok(csv.includes("da rivedere con uno psicologo o sociologo prima dell'uso"));
  assert.ok(!/[^\r]\n/.test(csv), 'CRLF line endings only');
  assert.ok(csv.endsWith('\r\n'), 'ends with CRLF');
  assert.ok(!/undefined|null/.test(csv), 'no undefined/null leaked into CSV');

  // Header + 5 metadata section lines + 7 wording lines + 89 data rows (74 options + 15 non-response rows) + ... = check row counts directly.
  const dataPart = csv.split('VALORI NON VALIDI')[0];
  const dataRows = dataPart.split('\r\n').filter((l) => /^q\d\d,/.test(l));
  assert.equal(dataRows.length, 74 + 15, 'one row per option plus one non-response row per question');

  // Empty state: no invented numbers, blank stays blank and the sample is "nessuno".
  const empty = Kit.csvAll(Kit.defaultState(), '2026-12-29');
  assert.ok(empty.includes('Questionari raccolti,\r\nCampione,nessun questionario raccolto\r\n'));
  assert.ok(empty.includes(`q01,Fiducia nel Comune,"${Q1}",1,Molto,,,non compilata`), 'blank counts never become zero');
  assert.ok(empty.includes('Nessun valore non valido'));
  assert.ok(/^q\d\d,.*,,,non compilata\r?$/m.test(empty), 'every default question row has blank count and blank percentage');
  assert.ok(!/[^\r]\n/.test(empty), 'CRLF line endings only in the empty CSV');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
