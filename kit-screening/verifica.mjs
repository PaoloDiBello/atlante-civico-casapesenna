// Static + pure-logic checks for the "Screening" kit.
// Run: node kit-screening/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'pagina-screening.html'));
const solution = read(path.join(ROOT, 'the-solution.md'));
const bugsDoc = read(path.join(ROOT, 'sistema-e-bug.md'));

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
assert.equal(scripts.length, 1, 'pagina-screening.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;

function clone(x) { return JSON.parse(JSON.stringify(x)); }
function setCoverage(state, year, values) {
  const row = state.coverage.find((r) => r.year === year);
  assert.ok(row, 'coverage row ' + year);
  Object.assign(row, values);
  return state;
}
function stateWithActivity(months, year = '2026') {
  const s = Kit.defaultState();
  s.activity[year] = months;
  s.lastYear = Number(year);
  return s;
}

// ---------------------------------------------------------------------------
// 1. Static: single file, offline, no tracking, no external requests
// ---------------------------------------------------------------------------
check('single offline file: no external resources, no network calls, no cookies', () => {
  assert.ok(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html), 'no external src/href');
  assert.ok(!/@import/i.test(html), 'no CSS @import');
  assert.ok(!/\bfetch\s*\(/.test(script), 'no fetch()');
  assert.ok(!/XMLHttpRequest/.test(script), 'no XMLHttpRequest');
  assert.ok(!/sendBeacon/.test(script), 'no sendBeacon');
  assert.ok(!/new\s+WebSocket/.test(script), 'no WebSocket');
  assert.ok(!/document\.cookie/.test(script), 'no cookies');
  assert.ok(!/<link\b/i.test(html), 'no external <link>');
  assert.ok(!/<iframe\b/i.test(html), 'no iframes');
  assert.ok(!/<textarea\b/i.test(html), 'no free-text area (aggregate counts only)');
});

check('document shell: Italian language, viewport, title, print stylesheet, controls', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Screening / Cancer screening</title>');
  includes(html, '@media print');
  for (const id of ['btn-print', 'btn-csv', 'btn-backup', 'file-import', 'btn-clear', 'year', 'warn', 'status']) {
    includes(html, `id="${id}"`, 'control');
  }
  includes(html, 'role="alert"');
  includes(html, 'aria-live="polite"');
});

check('all five sections and their anchors exist', () => {
  for (const id of ['sintesi', 'copertura', 'attivita', 'gate', 'fonti']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
  const body = html.slice(0, html.indexOf('<script>'));
  for (const id of ['v-breast', 'v-bowel', 'd-breast', 'd-bowel', 'v-gate', 's-gate', 'tbody-copertura', 'tbody-attivita', 'gate-m24-status', 'gate-m60-status']) {
    includes(body, `id="${id}"`, 'dynamic target');
  }
  for (const id of ['foot-calls', 'foot-booked', 'foot-rides', 'foot-accompanied', 'foot-outBooked', 'foot-outDone', 'foot-outPostponed', 'foot-outNoAnswer', 'gate-m24-detail', 'gate-m60-detail', 'gate-m24', 'gate-m60']) {
    includes(body, `id="${id}"`, 'gate/total target');
  }
});

check('every static button is type=button; static inputs are labelled; no patient fields', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 4, 'buttons present (print, CSV, backup, clear)');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  const body = html.slice(0, html.indexOf('<script>'));
  const staticInputs = body.match(/<input\b[^>]*>/g) || [];
  for (const el of staticInputs) {
    if (/type="file"/.test(el)) { continue; }
    assert.ok(/id="year"/.test(el), 'unexpected static input: ' + el);
  }
  assert.equal(staticInputs.filter((el) => /id="year"/.test(el)).length, 1, 'one year input');
  assert.ok(/<label[^>]+for="year"/.test(body), 'year input has a label');
  assert.ok(/<label[^>]+for="file-import"/.test(body), 'file input has a label');
  // Only the coverage source field is free text, never a name/phone/health field.
  assert.ok(!/<input[^>]+name="(?:nome|cognome|telefono|email|diagnosi|referto)/i.test(html));
});

// ---------------------------------------------------------------------------
// 2. Mirror invariants: baseline, target and gates match the study
// ---------------------------------------------------------------------------
check('baseline, target and gates mirror the-solution.md and sistema-e-bug.md', () => {
  assert.equal(Kit.BASELINE_YEAR, 2024);
  assert.equal(Kit.BASELINE_BREAST, 30.21);
  assert.equal(Kit.BASELINE_BOWEL, 27.93);
  assert.equal(Kit.BASELINE_PUBLISHED, '2026-01-31');
  includes(Kit.BASELINE_SOURCE, 'ISPRA');
  includes(Kit.BASELINE_SOURCE, '[S49]');
  assert.equal(Kit.TARGET_MIN, 45);
  assert.equal(Kit.TARGET_MAX, 50);
  assert.equal(Kit.TARGET_MONTHS, '12–24');
  assert.equal(Kit.START_YEAR, 2026);
  assert.equal(Kit.GATES.length, 2);
  assert.deepEqual(Kit.GATES.map((g) => [g.id, g.months, g.year, g.threshold]), [
    ['m24', 24, 2028, 35],
    ['m60', 60, 2031, 50]
  ]);
  for (const g of Kit.GATES) {
    assert.equal(Kit.START_YEAR + g.months / 12, g.year, 'gate year follows December 2026 reference');
  }
  includes(solution, '30.21% for breast cancer and 27.93% for bowel cancer');
  includes(solution, '45–50% in the town or district');
  includes(solution, 'screening below 35%');
  includes(solution, 'screening below 50%');
  includes(bugsDoc, 'Breast 30.21%, bowel 27.93%');
  includes(html, '30,21%');
  includes(html, '27,93%');
  includes(html, '45–50%');
  includes(html, 'sotto il 35%');
  includes(html, 'sotto il 50%');
  includes(html, 'dicembre 2026');
  for (const y of ['2024', '2025', '2026', '2027', '2028', '2029', '2030', '2031']) {
    assert.ok(Kit.YEARS.includes(Number(y)), 'coverage year ' + y);
  }
  assert.deepEqual(Kit.YEARS, [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031]);
});

check('page never invents ASL contacts, legal citations, clinical advice or personal data', () => {
  assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), 'no email addresses');
  assert.ok(!/mailto:|tel:/i.test(html), 'no mailto/tel links');
  assert.ok(!/(?:\+39|081\s?\d{3}|0823\s?\d{3})/.test(html), 'no invented ASL phone numbers');
  assert.ok(!/articolo\s+\d+|art\.\s*\d+|D\.Lgs|legge\s+\d+/i.test(html), 'no legal citations');
  for (const bad of ['farmaco', 'terapia', 'prescrizione', 'posologia', 'curare', 'diagnosi precoce']) {
    excludes(html.toLowerCase(), bad, 'clinical advice word');
  }
  // No fields asking for a person's name, phone, email or health data.
  assert.ok(!/nome\s*<\/label>|cognome|telefono\s*<\/label>|codice fiscale|tessera sanitaria/i.test(html));
});

// ---------------------------------------------------------------------------
// 3. Storage, import/export safety
// ---------------------------------------------------------------------------
check('single versioned storage key; clear is confirm-guarded and removes only its key', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-screening-v1');
  assert.equal(Kit.VERSION, 1);
  assert.ok(!/casapesenna-comune-aperto|casapesenna-dati-rifiuti/.test(script), 'does not touch other kits keys');
  assert.ok(!/localStorage\.clear\s*\(/.test(script), 'never calls localStorage.clear');
  includes(script, 'window.confirm(');
  includes(script, 'lsRemove(STORAGE_KEY)');
  includes(script, 'window.localStorage.removeItem(key)');
  includes(script, 'isValidBackup(raw)');
  const removeCalls = script.match(/removeItem\([^)]*\)/g) || [];
  assert.deepEqual(removeCalls, ['removeItem(key)'], 'only the helper removes a key, always its own key');
});

// ---------------------------------------------------------------------------
// 4. Pure parsing and validation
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
  assert.equal(Kit.num('1,2,3'), null);
});

check('percent fields: 0 and 100 valid, out-of-range and junk flagged; dates checked strictly', () => {
  assert.equal(Kit.coverageFieldError('breast', ''), null);
  assert.equal(Kit.coverageFieldError('bowel', '0'), null);
  assert.equal(Kit.coverageFieldError('breast', '100'), null);
  assert.equal(Kit.coverageFieldError('breast', '30,21'), null);
  assert.equal(Kit.coverageFieldError('breast', '30.21'), null);
  includes(Kit.coverageFieldError('breast', '100.01'), 'fuori intervallo (0–100)');
  includes(Kit.coverageFieldError('bowel', '-1'), 'fuori intervallo (0–100)');
  includes(Kit.coverageFieldError('breast', 'abc'), 'numero non valido');
  assert.equal(Kit.coverageFieldError('published', ''), null);
  assert.equal(Kit.coverageFieldError('published', '2026-01-31'), null);
  assert.equal(Kit.coverageFieldError('published', '2024-02-29'), null);
  includes(Kit.coverageFieldError('published', '2026-02-30'), 'data non valida');
  includes(Kit.coverageFieldError('published', '2026-13-01'), 'data non valida');
  includes(Kit.coverageFieldError('published', '31/01/2026'), 'data non valida');
  assert.equal(Kit.coverageFieldError('source', ''), null);
  assert.equal(Kit.coverageFieldError('source', '=anything'), null);
});

check('activity fields: zero valid, integers only, 0–99999 range, blanks allowed', () => {
  assert.equal(Kit.activityFieldError('calls', ''), null);
  assert.equal(Kit.activityFieldError('calls', '0'), null);
  assert.equal(Kit.activityFieldError('calls', 0), null);
  assert.equal(Kit.activityFieldError('calls', '99999'), null);
  assert.equal(Kit.activityFieldError('calls', '12'), null);
  includes(Kit.activityFieldError('calls', '1.5'), 'serve un numero intero');
  includes(Kit.activityFieldError('calls', '-1'), 'fuori intervallo (0–99999)');
  includes(Kit.activityFieldError('calls', '100000'), 'fuori intervallo (0–99999)');
  includes(Kit.activityFieldError('calls', 'abc'), 'numero non valido');
  assert.equal(Kit.fieldError('coverage', 'breast', '101').includes('fuori intervallo'), true);
  assert.equal(Kit.fieldError('activity', 'calls', '1.5').includes('intero'), true);
  assert.equal(Kit.fieldError('other', 'calls', 'abc'), null);
});

// ---------------------------------------------------------------------------
// 5. State defaults, normalization and backup validation
// ---------------------------------------------------------------------------
check('default state: baseline 2024 prefilled, 2025–2031 blank, no activity', () => {
  const s = Kit.defaultState();
  assert.equal(s.version, 1);
  assert.equal(s.coverage.length, 8);
  assert.deepEqual(s.coverage.map((r) => r.year), [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031]);
  const base = s.coverage[0];
  assert.equal(base.breast, '30.21');
  assert.equal(base.bowel, '27.93');
  assert.equal(base.published, '2026-01-31');
  includes(base.source, 'ISPRA');
  includes(base.source, '[S49]');
  for (const row of s.coverage.slice(1)) {
    assert.equal(row.breast, '');
    assert.equal(row.bowel, '');
    assert.equal(row.published, '');
    assert.equal(row.source, '');
  }
  assert.deepEqual(s.activity, {});
  assert.equal(s.lastYear, '');
  const months = Kit.defaultMonths();
  assert.equal(months.length, 12);
  assert.equal(months[0].month, 'Gennaio');
  assert.equal(months[11].month, 'Dicembre');
  for (const m of months) {
    for (const f of ['calls', 'booked', 'rides', 'accompanied', 'outBooked', 'outDone', 'outPostponed', 'outNoAnswer']) {
      assert.equal(m[f], '');
    }
  }
});

check('normalizeState drops junk, preserves stored strings and round-trips', () => {
  const s = Kit.defaultState();
  s.lastYear = 2026;
  s.updatedAt = '2026-12-26T10:00:00.000Z';
  s.coverage[4] = { year: 2028, breast: '34.5', bowel: '36', published: '2029-05-01', source: 'ASL Caserta' };
  s.activity['2026'] = Kit.defaultMonths();
  s.activity['2026'][0].calls = '10';
  s.activity['2026'][0].outNoAnswer = '3';
  const rt = Kit.normalizeState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(rt, s);

  const junk = Kit.normalizeState({
    version: 99,
    coverage: [
      { year: 2028, breast: 34.5, bowel: '36', published: '2029-05-01', source: 'x' },
      { year: 2027, breast: '34,5', bowel: 'abc' },
      { year: 1999, breast: '99', bowel: '99' },
      'bad'
    ],
    activity: {
      '2026': [{ calls: 10, booked: '3' }, 'bad'],
      '1999': Kit.defaultMonths(),
      junk: []
    },
    lastYear: '2030',
    extra: 'drop me'
  });
  assert.equal(junk.version, 1);
  assert.equal(junk.coverage.length, 8);
  assert.equal(junk.coverage[4].breast, '34.5');
  assert.equal(junk.coverage[4].bowel, '36');
  assert.equal(junk.coverage[4].source, 'x');
  assert.equal(junk.coverage[3].breast, '34.5', 'comma decimal is canonicalised for a number input');
  assert.equal(junk.coverage[3].bowel, '', 'non-numeric junk becomes blank, as a number input would show');
  assert.equal(junk.coverage[0].breast, '', 'imported coverage array without a 2024 row does not silently invent a baseline');
  assert.ok(junk.activity['2026']);
  assert.equal(junk.activity['2026'][0].calls, '10');
  assert.equal(junk.activity['2026'][0].booked, '3');
  assert.equal(junk.activity['2026'][1].month, 'Febbraio');
  assert.equal(junk.activity['2026'][1].calls, '');
  assert.equal(junk.activity['1999'], undefined);
  assert.equal(junk.lastYear, 2030);
  assert.equal(junk.extra, undefined);
  assert.deepEqual(Kit.normalizeState(null), Kit.defaultState());
  assert.deepEqual(Kit.normalizeState([]), Kit.defaultState());
});

check('isValidBackup accepts only versioned backup objects with coverage and activity', () => {
  assert.equal(Kit.isValidBackup(Kit.defaultState()), true);
  assert.equal(Kit.isValidBackup({ version: 1, coverage: [], activity: {} }), true);
  assert.equal(Kit.isValidBackup(null), false);
  assert.equal(Kit.isValidBackup([]), false);
  assert.equal(Kit.isValidBackup({}), false);
  assert.equal(Kit.isValidBackup({ version: 2, coverage: [], activity: {} }), false);
  assert.equal(Kit.isValidBackup({ version: 1, coverage: [] }), false);
  assert.equal(Kit.isValidBackup({ version: 1, activity: {} }), false);
  assert.equal(Kit.isValidBackup({ version: 1, coverage: [], activity: [] }), false);
  assert.equal(Kit.isValidBackup('text'), false);
});

// ---------------------------------------------------------------------------
// 6. Coverage summary, target state, activity totals
// ---------------------------------------------------------------------------
check('coverageSummary: latest official value per type, invalid excluded, zero valid', () => {
  const s = Kit.defaultState();
  let sum = Kit.coverageSummary(s.coverage);
  assert.deepEqual(sum.latest, { breast: { value: 30.21, year: 2024 }, bowel: { value: 27.93, year: 2024 } });
  assert.deepEqual(sum.errors, []);

  setCoverage(s, 2028, { breast: '34,5', bowel: '36' });
  sum = Kit.coverageSummary(s.coverage);
  assert.deepEqual(sum.latest, { breast: { value: 34.5, year: 2028 }, bowel: { value: 36, year: 2028 } });
  assert.deepEqual(sum.errors, []);

  setCoverage(s, 2029, { breast: '', bowel: '' });
  sum = Kit.coverageSummary(s.coverage);
  assert.deepEqual(sum.latest, { breast: { value: 34.5, year: 2028 }, bowel: { value: 36, year: 2028 } });

  setCoverage(s, 2029, { breast: '120', bowel: '-2', published: '2029-02-30' });
  sum = Kit.coverageSummary(s.coverage);
  assert.deepEqual(sum.latest, { breast: { value: 34.5, year: 2028 }, bowel: { value: 36, year: 2028 } });
  assert.equal(sum.errors.length, 3);
  assert.ok(sum.errors.some((e) => e.year === 2029 && e.field === 'breast' && e.message.includes('fuori intervallo')));
  assert.ok(sum.errors.some((e) => e.year === 2029 && e.field === 'bowel' && e.message.includes('fuori intervallo')));
  assert.ok(sum.errors.some((e) => e.year === 2029 && e.field === 'published' && e.message.includes('data non valida')));

  setCoverage(s, 2030, { breast: '0', bowel: '0', published: '2031-01-15' });
  sum = Kit.coverageSummary(s.coverage);
  assert.deepEqual(sum.latest, { breast: { value: 0, year: 2030 }, bowel: { value: 0, year: 2030 } });
  assert.equal(Kit.coverageValueAt(s.coverage, 2030, 'breast'), 0);
  assert.equal(Kit.coverageValueAt(s.coverage, 2029, 'breast'), null);
  assert.equal(Kit.coverageValueAt(s.coverage, 2031, 'bowel'), null);
});

check('targetState: below 45, 45–50 met, above 50, missing', () => {
  assert.deepEqual(Kit.targetState(30.21), { status: 'below', gap: 14.79 });
  assert.deepEqual(Kit.targetState(27.93), { status: 'below', gap: 17.07 });
  assert.deepEqual(Kit.targetState(44.99), { status: 'below', gap: 0.01 });
  assert.deepEqual(Kit.targetState(45), { status: 'met' });
  assert.deepEqual(Kit.targetState(47.5), { status: 'met' });
  assert.deepEqual(Kit.targetState(50), { status: 'met' });
  assert.deepEqual(Kit.targetState(50.01), { status: 'above' });
  assert.deepEqual(Kit.targetState(null), { status: 'missing' });
  assert.deepEqual(Kit.targetState(undefined), { status: 'missing' });
});

check('activitySummary: empty is missing, zero is a valid total, invalid excluded', () => {
  let sum = Kit.activitySummary(Kit.defaultMonths());
  for (const f of Kit.ACTIVITY_FIELDS) {
    assert.equal(sum.totals[f.id], null, 'blank totals are missing, not zero: ' + f.id);
    assert.equal(sum.counts[f.id], 0);
  }
  assert.deepEqual(sum.errors, []);

  const m = Kit.defaultMonths();
  m[0] = Object.assign(m[0], { calls: '10', booked: '3', rides: '2', accompanied: '2', outBooked: '3', outDone: '1', outPostponed: '1', outNoAnswer: '3' });
  m[1] = Object.assign(m[1], { calls: '5', rides: '0', outDone: '2', outNoAnswer: '1' });
  sum = Kit.activitySummary(m);
  assert.equal(sum.totals.calls, 15);
  assert.equal(sum.totals.booked, 3);
  assert.equal(sum.totals.rides, 2);
  assert.equal(sum.totals.accompanied, 2);
  assert.equal(sum.totals.outBooked, 3);
  assert.equal(sum.totals.outDone, 3);
  assert.equal(sum.totals.outPostponed, 1);
  assert.equal(sum.totals.outNoAnswer, 4);
  assert.equal(sum.counts.calls, 2);
  assert.equal(sum.counts.rides, 2);
  assert.deepEqual(sum.errors, []);

  m[2] = Object.assign(m[2], { calls: '-1', booked: '1.5', rides: '100000', accompanied: 'abc', outDone: '0' });
  sum = Kit.activitySummary(m);
  assert.equal(sum.errors.length, 4);
  assert.ok(sum.errors.some((e) => e.row === 2 && e.field === 'calls' && e.message.includes('fuori intervallo')));
  assert.ok(sum.errors.some((e) => e.row === 2 && e.field === 'booked' && e.message.includes('intero')));
  assert.ok(sum.errors.some((e) => e.row === 2 && e.field === 'rides' && e.message.includes('fuori intervallo')));
  assert.ok(sum.errors.some((e) => e.row === 2 && e.field === 'accompanied' && e.message.includes('numero non valido')));
  assert.equal(sum.totals.calls, 15);
  assert.equal(sum.totals.booked, 3);
  assert.equal(sum.totals.rides, 2);
  assert.equal(sum.totals.accompanied, 2);
  assert.equal(sum.totals.outDone, 3, 'zero is a valid value and adds no change');
  assert.equal(sum.counts.outDone, 3);
});

// ---------------------------------------------------------------------------
// 7. Gates
// ---------------------------------------------------------------------------
check('gateState: fresh state is pending in 2026 and overdue after the gate year', () => {
  const s = Kit.defaultState();
  let g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'pending');
  assert.equal(g.m60.status, 'pending');
  assert.deepEqual(g.m24.missing, ['breast', 'bowel']);

  g = Kit.gateState(s.coverage, '2028-12-31');
  assert.equal(g.m24.status, 'pending', '2028 is the gate year, not late yet');
  assert.equal(g.m60.status, 'pending');

  g = Kit.gateState(s.coverage, '2029-01-01');
  assert.equal(g.m24.status, 'overdue');
  assert.equal(g.m60.status, 'pending');

  g = Kit.gateState(s.coverage, '2032-01-01');
  assert.equal(g.m24.status, 'overdue');
  assert.equal(g.m60.status, 'overdue');
});

check('gateState: 24-month boundary at 35% and 60-month boundary at 50%', () => {
  const base = Kit.defaultState();
  let s;

  s = clone(base); setCoverage(s, 2028, { breast: '35', bowel: '35' });
  let g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'passed', 'exactly 35 passes: below 35 triggers');
  assert.equal(g.m60.status, 'pending');

  s = clone(base); setCoverage(s, 2028, { breast: '34.99', bowel: '35' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'triggered');
  assert.deepEqual(g.m24.below, ['breast']);
  assert.deepEqual(g.m24.missing, []);

  s = clone(base); setCoverage(s, 2028, { breast: '34', bowel: '34' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'triggered');
  assert.deepEqual(g.m24.below, ['breast', 'bowel']);

  s = clone(base); setCoverage(s, 2028, { breast: '40', bowel: '' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'incomplete', 'one type missing -> not pass');
  assert.deepEqual(g.m24.missing, ['bowel']);

  s = clone(base); setCoverage(s, 2028, { breast: '34', bowel: '' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'triggered', 'any type below threshold triggers even if the other is missing');

  s = clone(base); setCoverage(s, 2028, { breast: '40', bowel: '40' }); setCoverage(s, 2031, { breast: '50', bowel: '50' });
  g = Kit.gateState(s.coverage, '2032-01-01');
  assert.equal(g.m24.status, 'passed');
  assert.equal(g.m60.status, 'passed', 'exactly 50 passes: below 50 triggers');

  s = clone(base); setCoverage(s, 2028, { breast: '40', bowel: '40' }); setCoverage(s, 2031, { breast: '50', bowel: '49.99' });
  g = Kit.gateState(s.coverage, '2032-01-01');
  assert.equal(g.m24.status, 'passed');
  assert.equal(g.m60.status, 'triggered');
  assert.deepEqual(g.m60.below, ['bowel']);
  assert.deepEqual(g.m60.missing, []);

  s = clone(base); setCoverage(s, 2028, { breast: '120', bowel: '40' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'incomplete', 'invalid value is excluded like a missing value');
  assert.deepEqual(g.m24.missing, ['breast']);

  s = clone(base); setCoverage(s, 2028, { breast: '0', bowel: '0' });
  g = Kit.gateState(s.coverage, '2026-12-26');
  assert.equal(g.m24.status, 'triggered');
  assert.deepEqual(g.m24.below, ['breast', 'bowel']);
});

// ---------------------------------------------------------------------------
// 8. CSV export
// ---------------------------------------------------------------------------
check('csvAll exports coverage, activity totals and gates with CRLF and formula guard', () => {
  const s = Kit.defaultState();
  setCoverage(s, 2028, { breast: '34,5', bowel: '36', published: '2029-05-01', source: '=cmd "x", y' });
  const m = Kit.defaultMonths();
  m[0] = Object.assign(m[0], { calls: '10', booked: '3', rides: '2', accompanied: '2', outBooked: '3', outDone: '1', outPostponed: '1', outNoAnswer: '3' });
  m[1] = Object.assign(m[1], { calls: '5', rides: '0', outDone: '2', outNoAnswer: '1' });
  s.activity['2026'] = m;
  s.lastYear = 2026;

  const csv = Kit.csvAll(s, '2026-12-26');
  assert.ok(!csv.startsWith('\ufeff'), 'pure csvAll does not prepend the BOM');
  assert.ok(csv.startsWith('Casapesenna — Screening (export)\r\nGenerato il,2026-12-26\r\n\r\n'), csv.slice(0, 80));
  assert.ok(csv.endsWith('\r\n'));
  includes(csv, 'COPERTURA ASL (dati ufficiali; vuoto = non pubblicato)');
  includes(csv, 'Anno,Mammella %,Colon-retto %,Data pubblicazione,Fonte / nota');
  includes(csv, '2024,30.21,27.93,2026-01-31,"ISPRA, Aspetti di salute pubblica, IX agg. 31 gen 2026 [S49]"');
  includes(csv, '2028,34.5,36,2029-05-01,"\'=cmd ""x"", y"');
  includes(csv, 'ATTIVITÀ DEL GRUPPO (conteggi aggregati)');
  includes(csv, 'Anno,2026');
  includes(csv, 'Mese,Promemoria telefonici,Appuntamenti prenotati,Passaggi/accompagnamenti offerti,Persone accompagnate,Esito: prenotata,Esito: fatta,Esito: rinviata,Esito: non risponde');
  includes(csv, 'Gennaio,10,3,2,2,3,1,1,3');
  includes(csv, 'Febbraio,5,,0,,,2,,1');
  includes(csv, 'Marzo,,,,,,,,');
  includes(csv, 'Totale,15,3,2,2,3,3,1,4');
  includes(csv, 'GATE (dati ufficiali ASL; riferimento dicembre 2026)');
  includes(csv, 'Mese 24,2028,35,34.5,36,triggered');
  includes(csv, 'Mese 60,2031,50,,,pending');

  const empty = Kit.csvAll(Kit.defaultState(), '2026-12-26');
  includes(empty, 'Nessun mese inserito');
  includes(empty, '2024,30.21,27.93,2026-01-31,"ISPRA, Aspetti di salute pubblica, IX agg. 31 gen 2026 [S49]"');
  includes(empty, 'Mese 24,2028,35,,,pending');
  includes(empty, 'Mese 60,2031,50,,,pending');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
