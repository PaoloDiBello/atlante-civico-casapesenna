// Static + pure-logic checks for the "Scuola" (school leaver follow-up) kit.
// Run: node kit-scuola/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'pagina-scuola.html'));
const solution = read(path.join(ROOT, 'the-solution.md'));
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
function excludes(haystack, needle, label) {
  assert.ok(!haystack.includes(needle), `${label || 'text'} should NOT include: ${needle}`);
}

// ---------------------------------------------------------------------------
// Load the pure Kit object from the HTML.
// ---------------------------------------------------------------------------
const scripts = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
assert.equal(scripts.length, 1, 'pagina-scuola.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;
const body = html.slice(0, html.indexOf('<script>'));

function clone(x) { return JSON.parse(JSON.stringify(x)); }
function setRow(state, year, values) {
  const row = state.years.find((r) => r.year === year);
  assert.ok(row, 'school year row ' + year);
  Object.assign(row, values);
  return state;
}
function fields(errors) { return errors.map((e) => e.field); }

// ---------------------------------------------------------------------------
// 1. Static: single file, offline, no tracking, no external requests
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
  assert.ok(!/<textarea\b/i.test(html), 'no free-text area: counts and short aggregate notes only');
  assert.ok(!/localStorage\.clear\s*\(/.test(script), 'never calls localStorage.clear');
});

check('document shell: Italian, viewport, title, print stylesheet, controls, noscript', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Scuola / School leaver follow-up</title>');
  includes(html, '@media print');
  includes(html, '@page{size:A4; margin:11mm}');
  for (const id of ['btn-print', 'btn-csv', 'btn-backup', 'file-import', 'btn-clear', 'warn', 'status', 'note-warning']) {
    includes(html, `id="${id}"`, 'control');
  }
  includes(html, 'role="alert"');
  includes(html, 'aria-live="polite"');
  includes(html, '<noscript>');
});

check('all six sections, nav anchors, script cards and dynamic targets exist', () => {
  for (const id of ['sintesi', 'conteggi', 'note', 'script', 'gate', 'fonti']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
  for (const id of ['v-leavers', 's-leavers', 'v-kpi', 's-kpi', 'v-rate', 's-rate', 'v-ind', 's-ind', 'c-kpi',
    'tbody-scuola', 'tbody-note', 'tabella-scuola', 'tabella-note', 'wrap-scuola', 'wrap-note',
    'gate-m24', 'gate-m24-status', 'gate-m24-detail', 'gate-m60', 'gate-m60-status', 'gate-m60-detail',
    'script-ottobre', 'script-gennaio']) {
    includes(body, `id="${id}"`, 'markup target');
  }
});

check('every static button is type=button; static inputs are labelled; no person/name fields', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 4, 'buttons present (print, CSV, backup, clear)');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  const staticInputs = body.match(/<input\b[^>]*>/g) || [];
  for (const el of staticInputs) {
    assert.ok(/type="file"/.test(el) && /id="file-import"/.test(el), 'only the file input is static: ' + el);
  }
  assert.ok(/<label[^>]+for="file-import"/.test(body), 'file input has a label');
  // No person-level fields anywhere: only numeric count inputs and aggregate notes are generated.
  assert.ok(!/\b(?:name|id)\s*=\s*["'](?:nome|cognome|studente|alunno|minore|telefono|email|indirizzo|codice|classe|sezione)/i.test(html));
  assert.equal((script.match(/input\.type\s*=\s*'number'/g) || []).length, 1, 'one numeric-input builder (counts)');
  assert.equal((script.match(/input\.type\s*=\s*'text'/g) || []).length, 1, 'one text-input builder (aggregate notes only)');
  assert.ok(!/\b(?:fetch|axios|FormData|navigator\.sendBeacon)\b/.test(script));
});

// ---------------------------------------------------------------------------
// 2. Mirror invariants: baseline, targets, gates and context match the study
// ---------------------------------------------------------------------------
check('baseline indicators S12/S13, targets, gates and context mirror the study and cruscotto', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-scuola-v1');
  assert.equal(Kit.START_YEAR, 2026);
  assert.deepEqual(Kit.YEARS, [2025, 2026, 2027, 2028, 2029, 2030, 2031]);
  assert.equal(Kit.yearLabel(2025), '2025/26');
  assert.equal(Kit.yearLabel(2031), '2031/32');

  assert.equal(Kit.BASELINE_S12.id, 'S12');
  assert.equal(Kit.BASELINE_S12.name, 'Alunni iscritti alle superiori e ancora presenti in 2ª');
  assert.equal(Kit.BASELINE_S12.base, 'non pubblicato');
  assert.equal(Kit.BASELINE_S12.target, 'Pubblicare ogni anno');
  assert.equal(Kit.BASELINE_S13.id, 'S13');
  assert.equal(Kit.BASELINE_S13.name, 'Abbandono scolastico comunale');
  assert.equal(Kit.BASELINE_S13.base, 'non pubblicato');
  assert.equal(Kit.BASELINE_S13.target, 'Pubblicare ogni anno');

  includes(cruscotto, "{ id: 'S12', name: 'Alunni iscritti alle superiori e ancora presenti in 2ª', freq: 'Annuale', base: 'non pubblicato', target: 'Pubblicare ogni anno' }");
  includes(cruscotto, "{ id: 'S13', name: 'Abbandono scolastico comunale', freq: 'Annuale', base: 'non pubblicato', target: 'Pubblicare ogni anno' }");
  includes(solution, '| Pupils entering upper school and still there in year 2 | not published | School | Yearly |');
  includes(solution, '| Early school leaving, town | not published | School / Region | Yearly |');
  includes(html, 'Alunni iscritti alle superiori e ancora presenti in 2ª');
  includes(html, 'Abbandono scolastico comunale');
  includes(html, 'baseline «non pubblicato»');
  includes(html, 'obiettivo «Pubblicare ogni anno»');
  includes(html, 'Pupils entering upper school and still there in year 2');
  includes(html, 'Early school leaving, town');
  includes(html, 'non pubblicato');
  includes(html, 'Pubblicare ogni anno');

  includes(solution, 'A named adult for every pupil leaving the middle school');
  includes(solution, 'calls each family in October and in January of the first year of upper school: Is he enrolled? Is she still going? Every answer is counted (no names published).');
  includes(html, 'A named adult for every pupil leaving the middle school');
  includes(html, 'calls each family in October and in January of the first year of upper school: Is he enrolled? Is she still going? Every answer is counted (no names published).');
  includes(html, 'chiamo come [insegnante / volontario del gruppo civico]');
  includes(html, 'Script di ottobre');
  includes(html, 'Script di gennaio');

  includes(solution, 'Residents aged 3–18 fell from 1,513 (2011) to 1,086 (2026) [S2].');
  includes(solution, 'The school has about 606 pupils in its two main sites [S111].');
  includes(html, '1.513 (2011) a 1.086 (2026) [S2]');
  includes(html, 'circa 606 alunni nei due plessi principali [S111]');

  // Study §9 gates: no school numeric threshold exists; the literal gate text is mirrored.
  assert.equal(Kit.GATES.length, 2);
  for (const g of Kit.GATES) {
    assert.equal(g.threshold, null, 'study has no numeric school threshold');
    assert.equal(Kit.START_YEAR + g.months / 12, g.year, 'gate year follows December 2026 reference');
  }
  assert.deepEqual(Kit.GATES.map((g) => [g.id, g.months, g.year]), [['m24', 24, 2028], ['m60', 60, 2031]]);
  includes(solution, 'Stop or redesign that project');
  includes(solution, 'no published early-leaving figure');
  includes(solution, 'Say it publicly: the plan failed on these points');
  includes(html, 'Stop or redesign that project');
  includes(html, 'no published early-leaving figure');
  includes(html, 'Say it publicly: the plan failed on these points');
  assert.equal(Kit.GATES[1].action, 'Say it publicly: the plan failed on these points', '60-month gate action is the full study quote');
  assert.equal(Kit.GATES[1].note.includes('Say it publicly: the plan failed on these points'), true, '60-month gate note keeps the full quote');
  assert.ok(!/pubblicare ogni anno/.test(html), 'target keeps the study capitalisation everywhere');
  includes(html, 'obiettivo: Pubblicare ogni anno');
  includes(html, 'nessuna soglia numerica');
  includes(html, 'dicembre 2028');
  includes(html, 'dicembre 2031');
  includes(html, 'dicembre 2026');
  assert.ok(!/sotto il \d+\s*%/i.test(html), 'no invented numeric school threshold');
});

check('no invented contacts, no legal citations, privacy warning present, no personal data fields', () => {
  assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), 'no email addresses');
  assert.ok(!/mailto:|tel:/i.test(html), 'no mailto/tel links');
  assert.ok(!/(?:\+39|081\s?\d{3}|0823\s?\d{3})/.test(html), 'no invented phone numbers');
  assert.ok(!/articolo\s+\d+|art\.\s*\d+|D\.Lgs|legge\s+\d+/i.test(html), 'no legal citations');
  includes(html, 'Non scrivere nomi, cognomi, iniziali, codici, date di nascita, indirizzi o numeri di telefono');
  includes(html, 'Solo note aggregate o di classe');
  includes(html, 'Solo conteggi aggregati');
});

// ---------------------------------------------------------------------------
// 3. Storage, import/export safety
// ---------------------------------------------------------------------------
check('single versioned storage key; clear is confirm-guarded and removes only its key', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-scuola-v1');
  assert.equal(Kit.VERSION, 1);
  assert.ok(!/casapesenna-comune-aperto|casapesenna-dati-rifiuti|casapesenna-screening|casapesenna-beni-confiscati/.test(script), 'does not touch other kits keys');
  includes(script, 'window.confirm(');
  includes(script, 'lsRemove(STORAGE_KEY)');
  includes(script, 'window.localStorage.removeItem(key)');
  includes(script, 'isValidBackup(raw)');
  const removeCalls = script.match(/removeItem\([^)]*\)/g) || [];
  assert.deepEqual(removeCalls, ['removeItem(key)'], 'only the helper removes a key, always its own key');
});

// ---------------------------------------------------------------------------
// 4. Parsing, field validation and cross-field rules
// ---------------------------------------------------------------------------
check('num parses dot/comma decimals and zero; rejects junk and blanks', () => {
  assert.equal(Kit.num('30.21'), 30.21);
  assert.equal(Kit.num('30,21'), 30.21);
  assert.equal(Kit.num('1.234,5'), 1234.5);
  assert.equal(Kit.num('0'), 0);
  assert.equal(Kit.num(0), 0);
  assert.equal(Kit.num(''), null);
  assert.equal(Kit.num('   '), null);
  assert.equal(Kit.num(null), null);
  assert.equal(Kit.num('abc'), null);
  assert.equal(Kit.num('12abc'), null);
});

check('count fields: zero valid, integers 0–99999 only, blanks allowed, junk flagged', () => {
  assert.deepEqual(Kit.COUNT_FIELDS.map((f) => f.id), ['leavers', 'contactedOct', 'contactedJan', 'enrolled', 'stillY2', 'earlyLeavers']);
  for (const f of Kit.COUNT_FIELDS) {
    assert.equal(Kit.countFieldError(f.id, ''), null, 'blank allowed ' + f.id);
    assert.equal(Kit.countFieldError(f.id, '0'), null, 'zero valid ' + f.id);
    assert.equal(Kit.countFieldError(f.id, 0), null, 'numeric zero valid ' + f.id);
    assert.equal(Kit.countFieldError(f.id, '99999'), null, 'max valid ' + f.id);
    includes(Kit.countFieldError(f.id, '1.5'), 'serve un numero intero');
    includes(Kit.countFieldError(f.id, '10,5'), 'serve un numero intero');
    includes(Kit.countFieldError(f.id, '-1'), 'fuori intervallo (0–99999)');
    includes(Kit.countFieldError(f.id, '100000'), 'fuori intervallo (0–99999)');
    includes(Kit.countFieldError(f.id, 'abc'), 'numero non valido');
  }
  assert.equal(Kit.countFieldError('unknown', 'abc'), null);
  assert.equal(Kit.fieldLabel('leavers'), 'Usciti dalla 3ª media');
  assert.equal(Kit.fieldLabel('contactedOct'), 'Contattati a ottobre');
  assert.equal(Kit.fieldLabel('contactedJan'), 'Contattati a gennaio');
  assert.equal(Kit.fieldLabel('enrolled'), 'Iscritti alle superiori');
  assert.equal(Kit.fieldLabel('stillY2'), 'Ancora presenti in 2ª');
  assert.equal(Kit.fieldLabel('earlyLeavers'), 'Abbandoni');
});

check('cross-field validation: subsets and disjoint sum, boundaries valid, zero leavers valid', () => {
  // Valid boundary row: contacts = leavers, stillY2 + earlyLeavers = leavers.
  let row = { leavers: '10', contactedOct: '10', contactedJan: '10', enrolled: '8', stillY2: '7', earlyLeavers: '3' };
  assert.deepEqual(Kit.rowFieldErrors(row), []);
  // Zero leavers and all zeros is valid.
  assert.deepEqual(Kit.rowFieldErrors({ leavers: '0', contactedOct: '0', contactedJan: '0', enrolled: '0', stillY2: '0', earlyLeavers: '0' }), []);
  // Blank row is valid (missing data, not an error).
  assert.deepEqual(Kit.rowFieldErrors({}), []);

  row = { leavers: '10', contactedOct: '11', contactedJan: '10', enrolled: '8', stillY2: '7', earlyLeavers: '2' };
  let errs = Kit.rowFieldErrors(row);
  assert.deepEqual(fields(errs), ['contactedOct']);
  includes(errs[0].message, 'non può superare gli usciti dalla 3ª media (10)');

  errs = Kit.rowFieldErrors({ leavers: '10', contactedJan: '11' });
  assert.deepEqual(fields(errs), ['contactedJan']);
  includes(errs[0].message, 'Contattati a gennaio: non può superare gli usciti dalla 3ª media (10)');

  errs = Kit.rowFieldErrors({ leavers: '10', enrolled: '11' });
  assert.deepEqual(fields(errs), ['enrolled']);
  includes(errs[0].message, 'Iscritti alle superiori: non può superare gli usciti dalla 3ª media (10)');

  // still present <= enrolled
  errs = Kit.rowFieldErrors({ leavers: '10', enrolled: '8', stillY2: '9' });
  assert.deepEqual(fields(errs), ['stillY2']);
  includes(errs[0].message, 'non può superare gli iscritti alle superiori (8)');

  // still present <= leavers even when enrolled is blank
  errs = Kit.rowFieldErrors({ leavers: '10', stillY2: '11' });
  assert.deepEqual(fields(errs), ['stillY2']);
  includes(errs[0].message, 'non può superare gli usciti dalla 3ª media (10)');

  // early leavers <= leavers
  errs = Kit.rowFieldErrors({ leavers: '10', earlyLeavers: '11' });
  assert.deepEqual(fields(errs), ['earlyLeavers']);
  includes(errs[0].message, 'Abbandoni: non può superare gli usciti dalla 3ª media (10)');

  // still present + early leavers <= leavers
  errs = Kit.rowFieldErrors({ leavers: '10', enrolled: '10', stillY2: '7', earlyLeavers: '4' });
  assert.deepEqual(fields(errs), ['earlyLeavers']);
  includes(errs[0].message, 'insieme agli ancora presenti in 2ª supera gli usciti dalla 3ª media (10)');

  // If stillY2 is already invalid, the sum rule does not also blame earlyLeavers.
  errs = Kit.rowFieldErrors({ leavers: '10', enrolled: '8', stillY2: '9', earlyLeavers: '2' });
  assert.deepEqual(fields(errs), ['stillY2']);

  // No cross-field rule without a valid leavers count.
  assert.deepEqual(Kit.rowFieldErrors({ contactedOct: '11', contactedJan: '12', enrolled: '5', stillY2: '4', earlyLeavers: '3' }), []);
});

check('rowReport excludes only invalid fields, computes rate only from valid counts', () => {
  // One cross-field invalid field does not erase unrelated valid counts.
  let rep = Kit.rowReport({ leavers: '10', contactedOct: '11', contactedJan: '10', enrolled: '8', stillY2: '7', earlyLeavers: '2' });
  assert.equal(rep.values.contactedOct, 11, 'own value retained for display');
  assert.equal(rep.valid.contactedOct, null, 'invalid field excluded from aggregates');
  assert.equal(rep.valid.leavers, 10);
  assert.equal(rep.valid.earlyLeavers, 2);
  assert.equal(rep.valid.stillY2, 7);
  assert.equal(rep.rate, 20);
  assert.equal(rep.kpi.status, 'pending');
  assert.equal(rep.kpi.label, 'in corso');
  includes(rep.kpi.detail, 'ottobre non valido');
  includes(rep.kpi.detail, 'gennaio 10/10');

  // Invalid own numeric values are null in values, errors flagged, rate missing.
  rep = Kit.rowReport({ leavers: '-1', contactedOct: '1.5', contactedJan: 'abc', enrolled: '100000', stillY2: '0', earlyLeavers: '0' });
  assert.equal(rep.values.leavers, null);
  assert.equal(rep.valid.leavers, null);
  assert.equal(rep.rate, null);
  assert.deepEqual(fields(rep.errors), ['leavers', 'contactedOct', 'contactedJan', 'enrolled']);

  // Zero early leavers is a valid 0% rate when leavers > 0.
  rep = Kit.rowReport({ leavers: '10', earlyLeavers: '0' });
  assert.equal(rep.rate, 0);

  // Zero leavers: rate not computable, zero is valid data.
  rep = Kit.rowReport({ leavers: '0', earlyLeavers: '0' });
  assert.equal(rep.rate, null);
  assert.equal(rep.kpi.status, 'zero');
  assert.equal(rep.kpi.label, 'nessuna famiglia');
  assert.deepEqual(rep.errors, []);

  // One third rounds to two decimals.
  rep = Kit.rowReport({ leavers: '3', earlyLeavers: '1' });
  assert.equal(rep.rate, 33.33);
  assert.equal(Kit.earlyLeavingRate({ leavers: '300', earlyLeavers: '1' }), 0.33);
  assert.equal(Kit.earlyLeavingRate({ leavers: '', earlyLeavers: '1' }), null);
});

// ---------------------------------------------------------------------------
// 5. KPI "every family called twice"
// ---------------------------------------------------------------------------
check('KPI every family called twice: none, incomplete, zero, yes, no, pending', () => {
  assert.equal(Kit.kpiState({}).status, 'none');
  assert.equal(Kit.kpiState({}).label, '—');

  let k = Kit.kpiState({ contactedOct: '5' });
  assert.equal(k.status, 'incomplete');
  assert.equal(k.label, '—');
  includes(k.detail, 'manca il numero degli usciti');

  k = Kit.kpiState({ leavers: '-1' });
  assert.equal(k.status, 'incomplete');
  includes(k.detail, 'non valido');

  k = Kit.kpiState({ leavers: '0', contactedOct: '0', contactedJan: '0' });
  assert.equal(k.status, 'zero');
  assert.equal(k.label, 'nessuna famiglia');
  includes(k.detail, '0 usciti');

  k = Kit.kpiState({ leavers: '10', contactedOct: '10', contactedJan: '10' });
  assert.equal(k.status, 'yes');
  assert.equal(k.label, 'sì');
  includes(k.detail, 'tutte le 10 famiglie raggiunte a ottobre e a gennaio');

  k = Kit.kpiState({ leavers: '10', contactedOct: '9', contactedJan: '10' });
  assert.equal(k.status, 'no');
  assert.equal(k.label, 'no');
  assert.equal(k.detail, 'ottobre 9/10 · gennaio 10/10');

  k = Kit.kpiState({ leavers: '10', contactedOct: '10', contactedJan: '' });
  assert.equal(k.status, 'pending');
  assert.equal(k.label, 'in corso');
  assert.equal(k.detail, 'ottobre 10/10 · gennaio da compilare');

  // If October already missed a family, the KPI is no even when January is blank.
  k = Kit.kpiState({ leavers: '10', contactedOct: '9', contactedJan: '' });
  assert.equal(k.status, 'no');
  assert.equal(k.detail, 'ottobre 9/10 · gennaio da compilare');

  // Cross-field-invalid contact is excluded and named in the detail, never counted.
  k = Kit.kpiState({ leavers: '10', contactedOct: '11', contactedJan: '10' });
  assert.equal(k.status, 'pending');
  includes(k.detail, 'ottobre non valido');
  assert.ok(k.oct === null);
});

// ---------------------------------------------------------------------------
// 6. Defaults, normalization and backup validation
// ---------------------------------------------------------------------------
check('default state: seven school years, all counts and notes blank (S12/S13 non pubblicato)', () => {
  const s = Kit.defaultState();
  assert.equal(s.version, 1);
  assert.deepEqual(s.years.map((r) => r.year), [2025, 2026, 2027, 2028, 2029, 2030, 2031]);
  for (const row of s.years) {
    for (const f of ['leavers', 'contactedOct', 'contactedJan', 'enrolled', 'stillY2', 'earlyLeavers', 'note']) {
      assert.equal(row[f], '', 'default is blank: ' + row.year + ' ' + f);
    }
    // The record has no field that can hold a person: only year, six counts and one aggregate note.
    assert.deepEqual(Object.keys(row).sort(), ['contactedJan', 'contactedOct', 'earlyLeavers', 'enrolled', 'leavers', 'note', 'stillY2', 'year']);
  }
  assert.equal(s.updatedAt, '');
  // No baseline counts are invented: baseline is «non pubblicato».
  assert.equal(s.years.some((r) => r.leavers !== ''), false);
});

check('normalizeState drops junk, canonicalises numeric strings, preserves notes, round-trips', () => {
  const s = Kit.defaultState();
  setRow(s, 2026, {
    leavers: '10', contactedOct: '10', contactedJan: '9', enrolled: '8', stillY2: '7', earlyLeavers: '2', note: '2 famiglie trasferite'
  });
  s.updatedAt = '2026-12-28T10:00:00.000Z';
  const rt = Kit.normalizeState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(rt, s);

  const junk = Kit.normalizeState({
    version: 99,
    years: [
      { year: 2026, leavers: 10, contactedOct: '9,5', contactedJan: 'abc', enrolled: '8', stillY2: '7', earlyLeavers: '2', note: 'x', name: 'drop me' },
      { year: 1999, leavers: '99' },
      'bad'
    ],
    updatedAt: 42,
    extra: 'drop me'
  });
  assert.equal(junk.version, 1);
  assert.equal(junk.years.length, 7);
  assert.deepEqual(junk.years.map((r) => r.year), [2025, 2026, 2027, 2028, 2029, 2030, 2031]);
  const y2026 = junk.years[1];
  assert.equal(y2026.leavers, '10');
  assert.equal(y2026.contactedOct, '9.5', 'comma decimal canonicalised for a number input');
  assert.equal(y2026.contactedJan, '', 'non-numeric junk becomes blank, never zero');
  assert.equal(y2026.note, 'x');
  const longNote = Kit.normalizeState({ version: 1, years: [{ year: 2026, note: 'x'.repeat(400) }] });
  assert.equal(longNote.years[1].note.length, Kit.NOTE_MAX, 'imported note is capped at NOTE_MAX characters');
  assert.equal(y2026.name, undefined, 'no person field survives normalization');
  assert.equal(junk.extra, undefined);
  assert.equal(junk.updatedAt, '42');
  assert.equal(junk.years[0].leavers, '');
  assert.deepEqual(Kit.normalizeState(null), Kit.defaultState());
  assert.deepEqual(Kit.normalizeState([]), Kit.defaultState());
  const reordered = Kit.normalizeState({ version: 1, years: [{ year: 2030, leavers: '4' }, { year: 2025, leavers: '0' }] });
  assert.equal(reordered.years[0].leavers, '0');
  assert.equal(reordered.years[5].leavers, '4');
  assert.equal(reordered.years[1].leavers, '', 'missing years stay blank, never invented');
});

check('isValidBackup accepts only versioned backup objects with a years array', () => {
  assert.equal(Kit.isValidBackup(Kit.defaultState()), true);
  assert.equal(Kit.isValidBackup({ version: 1, years: [] }), true);
  assert.equal(Kit.isValidBackup(null), false);
  assert.equal(Kit.isValidBackup([]), false);
  assert.equal(Kit.isValidBackup({}), false);
  assert.equal(Kit.isValidBackup({ version: 2, years: [] }), false);
  assert.equal(Kit.isValidBackup({ version: 1 }), false);
  assert.equal(Kit.isValidBackup({ version: 1, years: {} }), false);
  assert.equal(Kit.isValidBackup({ version: 1, years: 'text' }), false);
  assert.equal(Kit.isValidBackup('text'), false);
});

// ---------------------------------------------------------------------------
// 7. Summary across school years
// ---------------------------------------------------------------------------
check('summary: latest values, active-year KPI, errors with year; invalid fields excluded', () => {
  let s = Kit.defaultState();
  let sum = Kit.summary(s);
  assert.equal(sum.errors.length, 0);
  assert.equal(sum.latestLeavers, null);
  assert.equal(sum.latestRate, null);
  assert.equal(sum.active, null);
  assert.equal(sum.kpi.status, 'none');

  // Zero leavers is valid data and becomes the latest leavers value.
  setRow(s, 2025, { leavers: '0', contactedOct: '0', contactedJan: '0', enrolled: '0', stillY2: '0', earlyLeavers: '0' });
  sum = Kit.summary(s);
  assert.deepEqual(sum.latestLeavers, { year: 2025, value: 0 });
  assert.equal(sum.latestRate, null, '0 leavers: rate not computable');
  assert.equal(sum.kpi.status, 'zero');
  assert.equal(sum.active, 2025);

  setRow(s, 2026, { leavers: '10', contactedOct: '10', contactedJan: '9', enrolled: '8', stillY2: '7', earlyLeavers: '2', note: '2 famiglie trasferite' });
  setRow(s, 2028, { leavers: '20', contactedOct: '20', contactedJan: '20', enrolled: '18', stillY2: '17', earlyLeavers: '1' });
  sum = Kit.summary(s);
  assert.deepEqual(sum.latestLeavers, { year: 2028, value: 20 });
  assert.deepEqual(sum.latestRate, { year: 2028, rate: 5, earlyLeavers: 1, leavers: 20 });
  assert.equal(sum.active, 2028);
  assert.equal(sum.kpi.status, 'yes');
  assert.equal(sum.kpi.year, 2028);
  assert.equal(sum.errors.length, 0);

  // A higher year with a cross-field error becomes the active year, is flagged, and does not erase lower valid data.
  setRow(s, 2029, { leavers: '4', contactedOct: '5' });
  sum = Kit.summary(s);
  assert.equal(sum.active, 2029);
  assert.equal(sum.errors.length, 1);
  assert.equal(sum.errors[0].year, 2029);
  assert.equal(sum.errors[0].field, 'contactedOct');
  includes(sum.errors[0].message, 'non può superare gli usciti dalla 3ª media (4)');
  assert.equal(sum.kpi.status, 'pending');
  assert.equal(sum.kpi.year, 2029);
  assert.deepEqual(sum.latestRate, { year: 2028, rate: 5, earlyLeavers: 1, leavers: 20 }, 'invalid 2029 row has no rate');
  assert.deepEqual(sum.latestLeavers, { year: 2029, value: 4 }, 'leavers itself is valid; invalid contact is excluded');
});

// ---------------------------------------------------------------------------
// 8. CSV export
// ---------------------------------------------------------------------------
check('csvAll exports all school years, rates, KPI, invalid rows and study references; CRLF and formula guard', () => {
  const s = Kit.defaultState();
  setRow(s, 2025, { leavers: '0', contactedOct: '0', contactedJan: '0', enrolled: '0', stillY2: '0', earlyLeavers: '0' });
  setRow(s, 2026, { leavers: '10', contactedOct: '9', contactedJan: '10', enrolled: '8', stillY2: '7', earlyLeavers: '3', note: '=cmd "x", y' });
  setRow(s, 2027, { leavers: '10', contactedOct: '11' });
  const csv = Kit.csvAll(s, '2026-12-28');
  assert.ok(!csv.startsWith('\ufeff'), 'pure csvAll does not prepend the BOM');
  assert.ok(csv.startsWith('Casapesenna — Scuola (export)\r\nGenerato il,2026-12-28\r\n\r\n'), csv.slice(0, 100));
  assert.ok(csv.endsWith('\r\n'));
  assert.ok(!/[^\r]\n/.test(csv), 'CRLF only');
  includes(csv, 'SCUOLA — USCITI DALLA TERZA MEDIA (conteggi aggregati; vuoto = dato mancante)');
  includes(csv, 'Anno scolastico,Usciti 3ª media,Contattati ottobre,Contattati gennaio,Iscritti superiori,Ancora presenti 2ª,Abbandoni,Tasso abbandono %,Chiamate due volte,Nota aggregata');
  includes(csv, '2025/26,0,0,0,0,0,0,,nessuna famiglia,\r\n');
  includes(csv, '2026/27,10,9,10,8,7,3,30.00,no,"\'=cmd ""x"", y"\r\n');
  includes(csv, '2027/28,10,11,');
  includes(csv, 'VALORI NON VALIDI (esclusi dai calcoli)');
  includes(csv, 'Anno scolastico,Campo,Messaggio');
  includes(csv, '2027/28,Contattati a ottobre,Contattati a ottobre: non può superare gli usciti dalla 3ª media (10)');
  includes(csv, 'RIFERIMENTI DELLO STUDIO');
  includes(csv, 'Indicatore,Nome,Baseline,Obiettivo');
  includes(csv, 'S12,Alunni iscritti alle superiori e ancora presenti in 2ª,non pubblicato,Pubblicare ogni anno');
  includes(csv, 'S13,Abbandono scolastico comunale,non pubblicato,Pubblicare ogni anno');

  const empty = Kit.csvAll(Kit.defaultState(), '2026-12-28');
  includes(empty, 'Nessun valore non valido');
  includes(empty, '2025/26,,,,,,,,—,'); 
  includes(empty, 'S12,Alunni iscritti alle superiori e ancora presenti in 2ª,non pubblicato,Pubblicare ogni anno');
  assert.equal(Kit.csvCell('=1+1'), "'=1+1");
  assert.equal(Kit.csvCell('plain'), 'plain');
  assert.equal(Kit.csvCell('a, "b"'), '"a, ""b"""');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
