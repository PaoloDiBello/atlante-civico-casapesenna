// Static + pure-logic checks for the two-zone waste companion page (zone.html).
// Run: node kit-differenziata/verifica-zone.mjs
// No dependencies. Browser behaviour is tested separately in verifica-zone-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'zone.html'));
const paginaDati = read(path.join(HERE, 'pagina-dati.html'));
const misurare = read(path.join(HERE, 'misurare.md'));
const verifica = read(path.join(HERE, 'verifica.md'));
const solution = read(path.join(ROOT, 'the-solution.md'));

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
function clone(x) { return JSON.parse(JSON.stringify(x)); }

// ---------------------------------------------------------------------------
// Load the pure Kit object from the HTML (single inline script).
// ---------------------------------------------------------------------------
const scripts = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
assert.equal(scripts.length, 1, 'zone.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;
const body = html.slice(0, html.indexOf('<script>'));

function stateWith(rowsZ1, rowsZ2, year = 2026) {
  const s = Kit.defaultState();
  s.years[String(year)] = { z1: rowsZ1 || Kit.defaultZoneRows(), z2: rowsZ2 || Kit.defaultZoneRows() };
  s.lastYear = year;
  return s;
}

// ---------------------------------------------------------------------------
// 1. Static: single offline file, no network, no tracking, no free-text area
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
  assert.ok(!/<script\s+src=/i.test(html), 'no external script');
  assert.ok(!/<textarea\b/i.test(html), 'no free-text area (aggregate counts only)');
  assert.ok(!/http:\/\/|https:\/\//.test(html), 'no URLs in the page');
  // localStorage is expected: data stays in this browser.
  assert.ok(script.includes('localStorage'));
});

// ---------------------------------------------------------------------------
// 2. Document shell, sections, controls and accessibility
// ---------------------------------------------------------------------------
check('document shell: Italian language, viewport, title, print stylesheet, controls', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Zone rifiuti / Waste zones</title>');
  includes(html, '@media print');
  includes(html, '@page{size:A4');
  for (const id of ['btn-print', 'btn-csv', 'btn-backup', 'file-import', 'btn-clear', 'year', 'warn', 'status']) {
    includes(html, `id="${id}"`, 'control');
  }
  includes(html, 'role="alert"');
  includes(html, 'aria-live="polite"');
  includes(html, 'input[aria-invalid="true"]');
});

check('all four sections, anchors and dynamic targets exist', () => {
  for (const id of ['sintesi', 'zone', 'segnalazioni', 'fonti']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
  for (const id of [
    'v-active', 's-active', 'k-z1', 'v-z1', 's-z1', 'k-z2', 'v-z2', 's-z2', 'v-reports', 's-reports',
    'tab-z1', 'tab-z2', 'tbody-z1', 'tbody-z2',
    'foot-z1-users', 'foot-z1-share', 'foot-z1-missed', 'foot-z1-reports',
    'foot-z2-users', 'foot-z2-share', 'foot-z2-missed', 'foot-z2-reports',
    'z1-name', 'z1-start', 'z1-badge', 'z1-title', 'cap-z1',
    'z2-name', 'z2-start', 'z2-badge', 'z2-title', 'cap-z2',
    'zona-z1', 'zona-z2',
    'tabella-segnalazioni', 'tbody-segnalazioni', 'cap-segnalazioni',
    'seg-foot-z1-missed', 'seg-foot-z1-reports', 'seg-foot-z2-missed', 'seg-foot-z2-reports',
    'seg-z1', 'seg-z2', 'th-z1-missed', 'th-z1-reports', 'th-z2-missed', 'th-z2-reports'
  ]) {
    includes(body, `id="${id}"`, 'target');
  }
});

check('every static button is type=button; static inputs are labelled; no person fields', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 4, 'buttons present (print, CSV, backup, clear)');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  const staticInputs = body.match(/<input\b[^>]*>/g) || [];
  const expected = ['id="year"', 'id="z1-name"', 'id="z1-start"', 'id="z2-name"', 'id="z2-start"', 'id="file-import"'];
  assert.equal(staticInputs.length, expected.length, 'exactly six static inputs');
  for (const marker of expected) {
    assert.equal(staticInputs.filter((el) => el.includes(marker)).length, 1, 'one input with ' + marker);
  }
  for (const id of ['year', 'z1-name', 'z1-start', 'z2-name', 'z2-start', 'file-import']) {
    assert.ok(new RegExp(`<label[^>]+for="${id}"`).test(body), 'label for ' + id);
  }
  assert.ok(!/<input[^>]+name="(?:nome|cognome|telefono|email|famiglia|indirizzo)/i.test(html));
  includes(html, 'Solo conteggi aggregati');
  includes(html.toLowerCase(), 'non scrivere nomi');
});

// ---------------------------------------------------------------------------
// 3. Mirror invariants: baseline, targets, stop rule and companion page
// ---------------------------------------------------------------------------
check('baseline, targets and stop rule mirror the-solution.md and pagina-dati.html', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-zone-rifiuti-v1');
  assert.equal(Kit.VERSION, 1);
  assert.equal(Kit.POP, 7427);
  assert.equal(Kit.BASELINE_SHARE, 58.77);
  assert.equal(Kit.TARGET_65, 65);
  assert.equal(Kit.TARGET_75, 75);
  assert.equal(Kit.STOP_BELOW, 63);
  assert.equal(Kit.TARGET_MONTH_65, 24);
  assert.equal(Kit.TARGET_MONTH_75, 48);
  assert.ok(Kit.STOP_BELOW < Kit.TARGET_65 && Kit.TARGET_65 < Kit.TARGET_75);
  includes(solution, '24 months: 65% or more');
  includes(solution, '48 months: 72–75%');
  assert.match(solution, /Separate collection below 63%/);
  for (const token of ['58,77%', '7.427 abitanti', '65% o più', '72–75%', 'sotto il 63% al mese 24',
    'mese 24', 'mese 48', '[S12]', '[S14]', '[S1]']) {
    includes(html, token, 'zone.html mirror');
  }
  // The existing town page keeps its own targets and storage key untouched by this companion.
  includes(paginaDati, 'var BASELINE_SHARE = 58.77;', 'pagina-dati baseline');
  includes(paginaDati, 'var STORAGE_PREFIX = \'casapesenna-dati-rifiuti-v2-\';', 'pagina-dati storage');
  includes(paginaDati, 'var TARGET_65 = 65;');
  includes(paginaDati, 'var TARGET_75 = 75;');
  includes(paginaDati, 'var TARGET_MONTH_65 = 24;');
  includes(paginaDati, 'var TARGET_MONTH_75 = 48;');
  includes(paginaDati, 'sotto il 63% al mese 24');
});

check('page never invents contacts, legal citations or personal data', () => {
  assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), 'no email addresses');
  assert.ok(!/mailto:|tel:/i.test(html), 'no mailto/tel links');
  assert.ok(!/(?:\+39|081\s?\d{3}|0823\s?\d{3})/.test(html), 'no phone numbers');
  assert.ok(!/articolo\s+\d+|art\.\s*\d+|D\.Lgs|legge\s+\d+/i.test(html), 'no legal citations');
  // Reader-facing page must not name internal study files or cross-kit paths.
  for (const bad of ['the-solution.md', 'sistema-e-bug.md', 'casapesenna-study.md', 'cause-profonde.md',
    'esperti-e-metodo.md', 'deeper-4.md', 'where-the-gaps-are.md', 'strategia-continua.md',
    'kit-comune-aperto', 'kit-differenziata/', 'docs/', 'pagina-dati.html']) {
    excludes(html, bad, 'zone.html');
  }
});

// ---------------------------------------------------------------------------
// 4. Storage, import/export safety
// ---------------------------------------------------------------------------
check('single versioned storage key; other kits untouched; clear is confirm-guarded', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-zone-rifiuti-v1');
  assert.ok(!/casapesenna-dati-rifiuti|casapesenna-comune-aperto|casapesenna-screening|casapesenna-scuola|casapesenna-beni-confiscati|casapesenna-sondaggio/.test(script),
    'zone page must not touch or reference other kits keys');
  assert.ok(!/localStorage\.clear\s*\(/.test(script), 'never calls localStorage.clear');
  includes(script, 'window.confirm(');
  includes(script, 'lsRemove(STORAGE_KEY)');
  includes(script, 'window.localStorage.removeItem(key)');
  includes(script, 'isValidBackup(raw)');
  includes(script, "lsSet(STORAGE_KEY, JSON.stringify(state))");
  const removeCalls = script.match(/removeItem\([^)]*\)/g) || [];
  assert.deepEqual(removeCalls, ['removeItem(key)'], 'only the helper removes a key, always its own key');
  const setCalls = script.match(/setItem\([^)]*\)/g) || [];
  assert.ok(setCalls.length >= 1 && setCalls.every((c) => c.includes('key, value')), 'setItem only via helper: ' + setCalls.join(' | '));
});

// ---------------------------------------------------------------------------
// 5. Pure parsing and validation
// ---------------------------------------------------------------------------
check('num accepts dot or comma decimals and zero; rejects junk and blanks', () => {
  assert.equal(Kit.num('58,77'), 58.77);
  assert.equal(Kit.num('58.77'), 58.77);
  assert.equal(Kit.num('1.234,56'), 1234.56);
  assert.equal(Kit.num(' 1 234 '), 1234);
  assert.equal(Kit.num('0'), 0);
  assert.equal(Kit.num(''), null);
  assert.equal(Kit.num('   '), null);
  assert.equal(Kit.num(null), null);
  assert.equal(Kit.num(undefined), null);
  assert.equal(Kit.num('abc'), null);
  assert.equal(Kit.num('1,2,3'), null);
  assert.equal(Kit.num('12abc'), null);
  assert.equal(Kit.num('Infinity'), null);
  assert.equal(Kit.canonicalNumber('58,5'), '58.5');
  assert.equal(Kit.canonicalNumber('0'), '0');
  assert.equal(Kit.canonicalNumber('junk'), '');
  assert.equal(Kit.canonicalNumber(''), '');
});

check('isValidDate accepts real ISO dates only', () => {
  assert.equal(Kit.isValidDate('2026-01-15'), true);
  assert.equal(Kit.isValidDate('2028-02-29'), true);
  assert.equal(Kit.isValidDate('2026-02-29'), false);
  assert.equal(Kit.isValidDate('2026-02-31'), false);
  assert.equal(Kit.isValidDate('2026-13-01'), false);
  assert.equal(Kit.isValidDate('2026-1-1'), false);
  assert.equal(Kit.isValidDate(''), false);
  assert.equal(Kit.isValidDate(null), false);
  assert.equal(Kit.isValidDate(20260115), false);
});

check('fieldError enforces ranges, integers and note length', () => {
  assert.equal(Kit.fieldError('users', ''), null);
  assert.equal(Kit.fieldError('users', '0'), null);
  assert.equal(Kit.fieldError('users', '99999'), null);
  assert.ok(Kit.fieldError('users', '100000'));
  assert.ok(Kit.fieldError('users', '-1'));
  assert.ok(Kit.fieldError('users', '1.5'));
  assert.ok(Kit.fieldError('users', 'abc'));
  assert.equal(Kit.fieldError('share', '0'), null);
  assert.equal(Kit.fieldError('share', '100'), null);
  assert.equal(Kit.fieldError('share', '58,77'), null);
  assert.ok(Kit.fieldError('share', '100.01'));
  assert.ok(Kit.fieldError('share', '-0.1'));
  assert.ok(Kit.fieldError('share', 'abc'));
  assert.equal(Kit.fieldError('missed', '0'), null);
  assert.equal(Kit.fieldError('missed', '9999'), null);
  assert.ok(Kit.fieldError('missed', '10000'));
  assert.ok(Kit.fieldError('missed', '-1'));
  assert.ok(Kit.fieldError('missed', '1.5'));
  assert.equal(Kit.fieldError('reports', '0'), null);
  assert.equal(Kit.fieldError('reports', '9999'), null);
  assert.ok(Kit.fieldError('reports', '10000'));
  assert.ok(Kit.fieldError('reports', '2.5'));
  assert.equal(Kit.fieldError('note', ''), null);
  assert.equal(Kit.fieldError('note', 'a'.repeat(240)), null);
  assert.ok(Kit.fieldError('note', 'a'.repeat(241)));
  assert.equal(Kit.fieldError('unknown', 'x'), null);
});

check('zoneFieldError checks optional name length and start date validity', () => {
  assert.equal(Kit.zoneFieldError('name', ''), null);
  assert.equal(Kit.zoneFieldError('name', 'a'.repeat(60)), null);
  assert.ok(Kit.zoneFieldError('name', 'a'.repeat(61)));
  assert.equal(Kit.zoneFieldError('start', ''), null);
  assert.equal(Kit.zoneFieldError('start', '2026-01-15'), null);
  assert.ok(Kit.zoneFieldError('start', '2026-02-31'));
  assert.ok(Kit.zoneFieldError('start', '2026-13-01'));
  assert.ok(Kit.zoneFieldError('start', 'abc'));
  assert.equal(Kit.zoneFieldError('unknown', 'x'), null);
});

// ---------------------------------------------------------------------------
// 6. State shape, backup validation and round-trip
// ---------------------------------------------------------------------------
check('default state is empty and invents no numbers; 12 blank rows per zone', () => {
  const s = Kit.defaultState();
  assert.deepEqual(s, {
    version: 1,
    zones: { z1: { name: '', start: '' }, z2: { name: '', start: '' } },
    years: {},
    lastYear: '',
    updatedAt: ''
  });
  const rows = Kit.defaultZoneRows();
  assert.equal(rows.length, 12);
  assert.deepEqual(rows.map((r) => r.month), Kit.MONTHS);
  for (const r of rows) {
    assert.equal(r.users, '');
    assert.equal(r.share, '');
    assert.equal(r.missed, '');
    assert.equal(r.reports, '');
    assert.equal(r.note, '');
  }
  assert.notEqual(rows[0].share, '0', 'blank is not zero');
});

check('normalizeState canonicalises numbers, drops junk, preserves zeros and round-trips', () => {
  const raw = {
    version: 99,
    zones: { z1: { name: 'Centro', start: '2026-01-15' }, z2: { name: 7, start: null }, bogus: { name: 'x' } },
    years: {
      2026: {
        z1: [{ users: '120', share: '58,5', missed: '0', reports: 'not-a-number', note: 'ok' }],
        z2: 'nope'
      },
      2027: { z1: [{ share: 'x', missed: '-0' }], z2: [] },
      1999: { z1: [], z2: [] },
      abc: { z1: [], z2: [] }
    },
    lastYear: '2026',
    updatedAt: 123
  };
  const s = Kit.normalizeState(raw);
  assert.equal(s.version, 1);
  assert.deepEqual(s.zones, { z1: { name: 'Centro', start: '2026-01-15' }, z2: { name: '7', start: '' } });
  assert.ok(!s.years['1999']);
  assert.ok(!s.years.abc);
  assert.equal(Object.keys(s.years).length, 2);
  assert.equal(s.years['2026'].z1[0].month, 'Gennaio');
  assert.equal(s.years['2026'].z1[0].users, '120');
  assert.equal(s.years['2026'].z1[0].share, '58.5');
  assert.equal(s.years['2026'].z1[0].missed, '0');
  assert.equal(s.years['2026'].z1[0].reports, '', 'junk becomes blank, never zero');
  assert.equal(s.years['2026'].z1[0].note, 'ok');
  assert.equal(s.years['2026'].z1.length, 12);
  assert.deepEqual(s.years['2026'].z2, Kit.defaultZoneRows());
  assert.equal(s.lastYear, 2026);
  assert.equal(s.updatedAt, '123');

  const empty = Kit.normalizeState(null);
  assert.deepEqual(empty, Kit.defaultState());
  assert.deepEqual(Kit.normalizeState([]), Kit.defaultState());
  assert.deepEqual(Kit.normalizeState('x'), Kit.defaultState());

  const s2 = stateWith(Kit.defaultZoneRows(), Kit.defaultZoneRows());
  s2.zones.z1 = { name: 'Centro', start: '2026-01-15' };
  s2.years['2026'].z1[0] = { month: 'Gennaio', users: '120', share: '60', missed: '3', reports: '0', note: 'test "quote", comma' };
  s2.updatedAt = '2026-12-31T10:00:00.000Z';
  const round = Kit.normalizeState(clone(s2));
  assert.deepEqual(round, s2, 'normalizeState is idempotent on a canonical state');
});

check('isValidBackup accepts only versioned backups with zones and years objects', () => {
  assert.equal(Kit.isValidBackup(Kit.defaultState()), true);
  assert.equal(Kit.isValidBackup({ version: 1, zones: {}, years: {} }), true);
  assert.equal(Kit.isValidBackup({ version: 1, zones: { z1: { name: 'A', start: '2026-01-01' } }, years: { 2026: { z1: [], z2: [] } } }), true);
  for (const bad of [
    null, [], 'x', {},
    { version: 2, zones: {}, years: {} },
    { version: 1 },
    { version: 1, zones: [], years: {} },
    { version: 1, zones: {}, years: [] },
    { version: 1, zones: { z1: 'x' }, years: {} },
    { version: 1, zones: { z2: [] }, years: {} },
    { version: 1, zones: {}, years: { 1999: {} } },
    { version: 1, zones: {}, years: { abc: {} } },
    { version: 1, zones: {}, years: { 2026: [] } }
  ]) {
    assert.equal(Kit.isValidBackup(bad), false, 'should reject: ' + JSON.stringify(bad));
  }
});

// ---------------------------------------------------------------------------
// 7. Zone logic and summaries
// ---------------------------------------------------------------------------
check('zoneLabel, zoneActive, activeCount and zoneRows behave honestly', () => {
  const zones = { z1: { name: '  Centro  ', start: '2026-01-15' }, z2: { name: '', start: '2026-02-31' } };
  assert.equal(Kit.zoneLabel(zones, 'z1'), 'Centro');
  assert.equal(Kit.zoneLabel(zones, 'z2'), 'Zona 2');
  assert.equal(Kit.zoneLabel(null, 'z1'), 'Zona 1');
  assert.equal(Kit.zoneActive(zones.z1), true);
  assert.equal(Kit.zoneActive(zones.z2), false, 'impossible date is not an active zone');
  assert.equal(Kit.zoneActive({ name: 'X', start: '' }), false);
  assert.equal(Kit.zoneActive(null), false);
  assert.equal(Kit.activeCount({ zones }), 1);
  assert.equal(Kit.activeCount(Kit.defaultState()), 0);
  assert.equal(Kit.activeCount({ zones: { z1: { start: '2026-01-01' }, z2: { start: '2026-03-01' } } }), 2);

  const z1rows = Kit.defaultZoneRows();
  z1rows[0] = { month: 'Gennaio', users: '10', share: '50', missed: '', reports: '', note: '' };
  const st = stateWith(z1rows);
  assert.equal(Kit.zoneRows(st, 2026, 'z1')[0].share, '50');
  assert.deepEqual(Kit.zoneRows(st, 2027, 'z1'), Kit.defaultZoneRows());
  assert.deepEqual(Kit.zoneRows(st, 2026, 'z2'), Kit.defaultZoneRows());
});

check('summarizeZone averages valid months, sums counts, excludes invalid values', () => {
  const rows = Kit.defaultZoneRows();
  rows[0] = { month: 'Gennaio', users: '120', share: '60', missed: '3', reports: '2', note: '' };
  rows[1] = { month: 'Febbraio', users: '180', share: '70', missed: '5', reports: '0', note: '' };
  rows[2] = { month: 'Marzo', users: '1.5', share: '120', missed: '-2', reports: 'abc', note: 'x'.repeat(241) };
  const sm = Kit.summarizeZone(rows);
  assert.equal(sm.avgUsers, 150);
  assert.equal(sm.avgShare, 65);
  assert.equal(sm.missed, 8);
  assert.equal(sm.reports, 2);
  assert.deepEqual(sm.last, { month: 'Febbraio', share: 70, index: 1 });
  assert.equal(sm.errors.length, 5);
  assert.deepEqual(sm.errors.map((e) => e.field).sort(), ['missed', 'note', 'reports', 'share', 'users']);

  // Zero is a real measured value, empty is missing.
  const zr = Kit.defaultZoneRows();
  zr[0] = { month: 'Gennaio', users: '0', share: '0', missed: '0', reports: '0', note: '' };
  const z = Kit.summarizeZone(zr);
  assert.equal(z.avgUsers, 0);
  assert.equal(z.avgShare, 0);
  assert.equal(z.missed, 0);
  assert.equal(z.reports, 0);
  assert.equal(z.last.share, 0);
  assert.equal(z.errors.length, 0);

  const empty = Kit.summarizeZone(Kit.defaultZoneRows());
  assert.equal(empty.avgShare, null);
  assert.equal(empty.avgUsers, null);
  assert.equal(empty.missed, null);
  assert.equal(empty.reports, null);
  assert.equal(empty.last, null);
  assert.equal(empty.errors.length, 0);

  // An invalid value is excluded without shifting the other valid month.
  const oneBad = Kit.defaultZoneRows();
  oneBad[0] = { month: 'Gennaio', users: '100', share: '50', missed: '1', reports: '1', note: '' };
  oneBad[1] = { month: 'Febbraio', users: '200', share: '140', missed: '2', reports: '3', note: '' };
  const b = Kit.summarizeZone(oneBad);
  assert.equal(b.avgShare, 50);
  assert.equal(b.avgUsers, 150);
  assert.equal(b.last.month, 'Gennaio');
  assert.equal(b.missed, 3);
  assert.equal(b.reports, 4);
});

check('reportsView separates zero from missing and lists per-month counts', () => {
  const rows = Kit.defaultZoneRows();
  rows[0] = { month: 'Gennaio', users: '', share: '', missed: '3', reports: '2', note: '' };
  rows[1] = { month: 'Febbraio', users: '', share: '', missed: '5', reports: '0', note: '' };
  rows[2] = { month: 'Marzo', users: '', share: '', missed: '-2', reports: 'abc', note: '' };
  const v = Kit.reportsView(rows);
  assert.equal(v.missed, 8);
  assert.equal(v.reports, 2);
  assert.equal(v.monthsWithCounts, 2);
  assert.deepEqual(v.lastReport, { month: 'Gennaio', count: 2, index: 0 });
  assert.equal(v.months.length, 12);
  assert.deepEqual(v.months[0], { month: 'Gennaio', missed: 3, reports: 2 });
  assert.deepEqual(v.months[2], { month: 'Marzo', missed: null, reports: null });

  const zeroOnly = Kit.defaultZoneRows();
  zeroOnly[0] = { month: 'Gennaio', users: '', share: '', missed: '0', reports: '0', note: '' };
  const zv = Kit.reportsView(zeroOnly);
  assert.equal(zv.missed, 0);
  assert.equal(zv.reports, 0);
  assert.equal(zv.monthsWithCounts, 1);
  assert.equal(zv.lastReport, null);

  const empty = Kit.reportsView(Kit.defaultZoneRows());
  assert.equal(empty.missed, null);
  assert.equal(empty.reports, null);
  assert.equal(empty.monthsWithCounts, 0);
  assert.equal(empty.lastReport, null);
});

check('targetState and pointsToGo follow the 65% / 75% targets; 63% stop below 65%', () => {
  assert.deepEqual(Kit.targetState(null), { status: 'missing' });
  assert.deepEqual(Kit.targetState(58.77), { status: 'below', gap: 6.23 });
  assert.deepEqual(Kit.targetState(64.99), { status: 'below', gap: 0.01 });
  assert.deepEqual(Kit.targetState(65), { status: 'mid', gap: 10 });
  assert.deepEqual(Kit.targetState(70), { status: 'mid', gap: 5 });
  assert.deepEqual(Kit.targetState(74.99), { status: 'mid', gap: 0.01 });
  assert.deepEqual(Kit.targetState(75), { status: 'met' });
  assert.deepEqual(Kit.targetState(80), { status: 'met' });
  assert.equal(Kit.pointsToGo(58.77, 65), 6.23);
  assert.equal(Kit.pointsToGo(58.77, 75), 16.23);
  assert.equal(Kit.pointsToGo(65, 65), 0);
  assert.equal(Kit.pointsToGo(80, 75), 0);
  assert.equal(Kit.pointsToGo(63, 65), 2);
  assert.ok(Kit.STOP_BELOW === 63 && Kit.STOP_BELOW < Kit.TARGET_65);
});

// ---------------------------------------------------------------------------
// 8. CSV export
// ---------------------------------------------------------------------------
check('csvForYear exports both zones with BOM, CRLF, quoting, totals and formula guard', () => {
  const st = Kit.defaultState();
  st.zones.z1 = { name: 'Centro, "A"', start: '2026-01-15' };
  st.zones.z2 = { name: '=Zona2', start: '2026-02-31' };
  st.years['2026'] = { z1: Kit.defaultZoneRows(), z2: Kit.defaultZoneRows() };
  st.years['2026'].z1[0] = { month: 'Gennaio', users: '120', share: '60', missed: '3', reports: '2', note: 'test "quote", comma' };
  st.years['2026'].z1[1] = { month: 'Febbraio', users: '180', share: '70', missed: '0', reports: '0', note: '=HYPERLINK("http://example.invalid")' };
  st.years['2026'].z2[0] = { month: 'Gennaio', users: '0', share: '62.5', missed: '1', reports: '4', note: '' };
  const csv = Kit.csvForYear(st, 2026);
  assert.ok(csv.startsWith('\ufeffAnno,2026\r\n'), 'BOM + title line');
  assert.ok(!/[^\r]\n/.test(csv), 'CRLF only (no bare LF)');
  assert.ok(csv.endsWith('\r\n'), 'ends with CRLF');
  assert.ok(csv.includes('Zona,Nome zona,Data inizio,Zona attiva\r\n'));
  assert.ok(csv.includes('Zona 1,"Centro, ""A""",2026-01-15,sì\r\n'), 'quoted name and active yes');
  assert.ok(csv.includes("Zona 2,'=Zona2,2026-02-31,no\r\n"), 'formula-guarded zone name, invalid start = not active');
  assert.ok(csv.includes('Zona,Z1,"Centro, ""A""",Anno,2026\r\n'));
  assert.ok(csv.includes('Anno,Mese,Zona,Utenze/famiglie,Differenziata %,Ritiri saltati,Segnalazioni,Note\r\n'));
  assert.ok(csv.includes('2026,Gennaio,"Centro, ""A""",120,60,3,2,"test ""quote"", comma"\r\n'), csv);
  assert.ok(csv.includes('2026,Febbraio,"Centro, ""A""",180,70,0,0,"\'=HYPERLINK(""http://example.invalid"")"\r\n'), csv);
  assert.ok(csv.includes('2026,Gennaio,\'=Zona2,0,62.5,1,4,\r\n'), csv);
  assert.ok(!csv.includes(',"=HYPERLINK'), 'no unguarded formula cell');
  assert.ok(csv.includes(',Media / totale,"Centro, ""A""",150,65,3,2,\r\n'), 'zone 1 totals row');
  assert.ok(csv.includes("Zona,Z2,'=Zona2,Anno,2026\r\n"));
  assert.ok(csv.includes(',Media / totale,\'=Zona2,0,62.5,1,4,\r\n'), 'zone 2 totals row');

  // Empty year: blank rows, blank totals, no invented zero.
  const emptyCsv = Kit.csvForYear(st, 2027);
  assert.ok(emptyCsv.includes('2027,Gennaio,"Centro, ""A""",,,,,\r\n'));
  assert.ok(emptyCsv.includes(',Media / totale,"Centro, ""A""",,,,,\r\n'));
  assert.ok(!emptyCsv.includes(',0,0,'), 'no invented zero in empty export');
});

// ---------------------------------------------------------------------------
// 9. Print, mobile and save wiring
// ---------------------------------------------------------------------------
check('print and mobile CSS, flush wiring and no-print classes match the markup', () => {
  assert.match(html, /@media print\s*\{[\s\S]*?\.no-print[^{]*\{[^}]*display\s*:\s*none/);
  includes(html, '.zones{display:block}', 'zones stack in print');
  includes(html, '.tablewrap{overflow:visible}', 'print tables do not scroll');
  includes(html, 'grid-template-columns:repeat(2,minmax(0,1fr))', 'two zone columns on desktop');
  includes(html, '@media (max-width:760px)', 'mobile breakpoint');
  includes(html, '.zones{grid-template-columns:1fr}', 'single column on mobile');
  includes(html, '.tablewrap{overflow-x:auto', 'inner horizontal scroll');
  includes(html, 'class="toolbar no-print"');
  includes(html, 'class="warn no-print"');
  includes(html, 'class="status no-print"');
  includes(html, 'class="controls no-print"');
  assert.match(script, /window\.addEventListener\('pagehide'/);
  assert.match(script, /window\.addEventListener\('beforeunload'/);
  assert.match(script, /visibilitychange/);
  assert.match(script, /setTimeout\(function \(\) \{ saveTimer = null; if \(dirty\) \{ saveNow\(\); \} \}, 250\)/);
  assert.ok(!/document\.createElement\('textarea'\)/.test(script), 'no textarea created');
});

// ---------------------------------------------------------------------------
// 10. Documentation consistency
// ---------------------------------------------------------------------------
check('kit docs describe the zone page, its targets and its tests', () => {
  for (const token of ['zone.html', 'casapesenna-zone-rifiuti-v1', '65%', '72–75%', '63%', 'utenze']) {
    includes(misurare, token, 'misurare.md');
  }
  for (const token of ['zone.html', 'verifica-zone.mjs', 'verifica-zone-browser.mjs']) {
    includes(verifica, token, 'verifica.md');
  }
  assert.ok(fs.existsSync(path.join(HERE, 'come-usarlo.md')), 'come-usarlo.md exists');
  includes(read(path.join(HERE, 'come-usarlo.md')), 'zone.html', 'come-usarlo.md');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) {
  process.exitCode = 1;
}
