// Static + pure-logic checks for the "Beni confiscati" kit (register of the 31 seized assets).
// Run: node kit-beni-confiscati/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'beni-31.html'));
const study = read(path.join(ROOT, 'casapesenna-study.md'));
const solution = read(path.join(ROOT, 'the-solution.md'));
const cruscotto = read(path.join(ROOT, 'kit-comune-aperto', 'cruscotto.html'));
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
assert.equal(scripts.length, 1, 'beni-31.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;

function clone(x) { return JSON.parse(JSON.stringify(x)); }
function row(s, n) { return s.rows.find((r) => r.n === n); }

// Parse the 11-asset table in casapesenna-study.md (section 10.3, [S87]) so prefilled
// names/places/states/managers must match the study table verbatim.
function studyAssets() {
  const start = study.indexOf('**Assets in Casapesenna (11 in the Agrorinasce list');
  const end = study.indexOf('**The wider estate', start);
  assert.ok(start > 0 && end > start, 'study table 10.3 present');
  const block = study.slice(start, end);
  const out = [];
  for (const line of block.split(/\r?\n/)) {
    const m = line.match(/^\|\s*(\d+)\s*\|(.+)\|(.+)\|(.+)\|(.+)\|(.+)\|\s*$/);
    if (!m) { continue; }
    out.push({
      n: Number(m[1]),
      name: m[2].trim(),
      place: m[3].trim(),
      sourceState: m[4].trim(),
      managerName: m[5].trim(),
      money: m[6].trim()
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Static: single file, offline, no tracking, no external requests
// ---------------------------------------------------------------------------
check('single offline file: no external resources, no network calls, no cookies', () => {
  assert.ok(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html), 'no external src/href');
  assert.ok(!/<script\b[^>]*\bsrc\s*=/i.test(html), 'no external/relative <script src>');
  assert.ok(!/<(?:img|audio|video|source|embed|object)\b[^>]*\bsrc\s*=/i.test(html), 'no resource src attributes');
  const styles = Array.from(html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)).map((m) => m[1]).join('\n');
  assert.ok(!/url\s*\(/i.test(styles), 'no CSS url(...) resources');
  assert.ok(!/@import/i.test(html), 'no CSS @import');
  assert.ok(!/\bfetch\s*\(/.test(script), 'no fetch()');
  assert.ok(!/XMLHttpRequest/.test(script), 'no XMLHttpRequest');
  assert.ok(!/sendBeacon/.test(script), 'no sendBeacon');
  assert.ok(!/new\s+WebSocket/.test(script), 'no WebSocket');
  assert.ok(!/document\.cookie/.test(script), 'no cookies');
  assert.ok(!/<link\b/i.test(html), 'no external <link>');
  assert.ok(!/<iframe\b/i.test(html), 'no iframes');
  assert.ok(!/<textarea\b/i.test(html), 'no free-text area');
  assert.ok(!/<img\b/i.test(html), 'no images');
});

check('document shell: Italian language, viewport, title, print stylesheet, controls', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Beni confiscati / Seized assets</title>');
  includes(html, '@media print');
  includes(html, '@page{size:A4');
  for (const id of ['btn-print', 'btn-print-lista', 'btn-csv', 'btn-backup', 'file-import', 'btn-clear', 'warn', 'status']) {
    includes(html, `id="${id}"`, 'control');
  }
  includes(html, 'role="alert"');
  includes(html, 'aria-live="polite"');
});

check('all sections, anchors and dynamic targets exist', () => {
  for (const id of ['sintesi', 'registro', 'lista', 'fonti']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
  const body = html.slice(0, html.indexOf('<script>'));
  for (const id of [
    'v-checked', 's-checked', 'v-active', 's-active', 'v-workers', 's-workers', 'd-workers', 'v-missing',
    'v-listed', 'v-notlisted', 'tbody-elencati', 'tbody-non-elencati', 'tabella-lista',
    'lista-sum', 'lista-invalid-note', 'lista-elencati', 'lista-non-elencati'
  ]) {
    includes(body, `id="${id}"`, 'dynamic target');
  }
});

check('every static button is type=button; static file input labelled; no person/private fields', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 5, 'buttons present (print, print list, CSV, backup, clear)');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  const body = html.slice(0, html.indexOf('<script>'));
  const staticInputs = body.match(/<input\b[^>]*>/g) || [];
  for (const el of staticInputs) {
    assert.ok(/type="file"/.test(el) && /id="file-import"/.test(el), 'unexpected static input: ' + el);
  }
  assert.equal(staticInputs.length, 1, 'one static input (file import)');
  assert.ok(/<label[^>]+for="file-import"/.test(body), 'file input has a label');
  assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), 'no email addresses');
  assert.ok(!/mailto:|tel:/i.test(html), 'no mailto/tel links');
  assert.ok(!/(?:\+39|081\s?\d{3}|0823\s?\d{3})/.test(html), 'no phone numbers');
  assert.ok(!/articolo\s+\d+|art\.\s*\d+|D\.Lgs|legge\s+\d+/i.test(html), 'no legal citations');
  assert.ok(!/<input[^>]+name="(?:nome|cognome|telefono|email|codice)/i.test(html));
  for (const bad of ['colpevole', 'mafioso', 'camorra', 'reato', 'indagato', 'condannato']) {
    excludes(html.toLowerCase(), bad, 'accusatory or personal-data word');
  }
});

// ---------------------------------------------------------------------------
// 2. Mirror invariants: baselines and targets match the study
// ---------------------------------------------------------------------------
check('S08/S09 baselines and targets mirror the-solution.md, cruscotto.html and sistema-e-bug.md', () => {
  assert.equal(Kit.STORAGE_KEY, 'casapesenna-beni-confiscati-v1');
  assert.equal(Kit.VERSION, 1);
  assert.equal(Kit.TOTAL, 31);
  assert.equal(Kit.LISTED_COUNT, 11);
  assert.equal(Kit.NOT_LISTED_COUNT, 20);
  assert.equal(Kit.DEFAULT_CHECKED, '2026-12-26');
  assert.equal(Kit.S08_BASE, '31 totali (2023) [S91]; 11 elencati da Agrorinasce (2026) [S87]');
  assert.equal(Kit.S08_TARGET, '31 righe con stato e lavoratori');
  assert.equal(Kit.S09_BASE, '3 in un campione di 5 beni (2022) [S88]; oggi sconosciuto');
  assert.equal(Kit.S09_TARGET, 'Pubblicare ogni 6 mesi');
  includes(solution, '| Confiscated properties in use | 31 total (2023) [S91]; 11 listed by Agrorinasce (2026) [S87] |');
  includes(solution, '| Workers on Casapesenna assets (and where they live) | 3 in a 5-asset sample (2022) [S88]; today unknown |');
  includes(cruscotto, "id: 'S08'");
  includes(cruscotto, "base: '31 totali (2023) [S91]; 11 elencati da Agrorinasce (2026) [S87]', target: '31 righe con stato e lavoratori'");
  includes(cruscotto, "id: 'S09'");
  includes(cruscotto, "base: '3 in un campione di 5 beni (2022) [S88]; oggi sconosciuto', target: 'Pubblicare ogni 6 mesi'");
  includes(bugsDoc, 'Publish all 31 with state and workers');
  includes(bugsDoc, '31 rows with state and worker count, updated every 6 months');
  includes(html, Kit.S08_BASE);
  includes(html, Kit.S08_TARGET);
  includes(html, Kit.S09_BASE);
  includes(html, Kit.S09_TARGET);
  includes(html, '16 destinati al Comune, 15 in gestione');
  includes(html, '[S91]');
  includes(html, '[S87]');
  includes(html, '[S88]');
});

// ---------------------------------------------------------------------------
// 3. The 11 prefilled rows mirror the study table; the other 20 invent nothing
// ---------------------------------------------------------------------------
check('the 11 listed assets match the study table [S87] verbatim; the 20 others stay "da verificare"', () => {
  const mirror = studyAssets();
  assert.equal(mirror.length, 11, 'study table has 11 asset rows');
  assert.deepEqual(Kit.ASSETS.map((a) => a.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const a of Kit.ASSETS) {
    const m = mirror.find((x) => x.n === a.n);
    assert.ok(m, 'mirror row ' + a.n);
    assert.equal(a.name, m.name, 'name row ' + a.n);
    assert.equal(a.place, m.place, 'place row ' + a.n);
    assert.equal(a.sourceState, m.sourceState, 'source state row ' + a.n);
    assert.equal(a.managerName, m.managerName, 'manager row ' + a.n);
    assert.ok(['In uso', 'Inattivo', 'Da verificare'].includes(a.state), 'state vocabulary row ' + a.n);
    assert.ok(['Agrorinasce', 'altro', 'da verificare'].includes(a.manager), 'manager vocabulary row ' + a.n);
  }
  // Every populated asset name must exist as a string in the study files.
  for (const a of Kit.ASSETS) {
    includes(study, a.name, 'asset name in study');
    includes(study, a.place, 'asset place in study');
    includes(study, a.managerName, 'asset manager in study');
  }
  // Source-preserving mapping: only explicit Active/opened-completed rows are "In uso";
  // "Listed" and the contradictory "Works in progress; opened 10 July 2026" stay "Da verificare".
  assert.deepEqual(Kit.ASSETS.map((a) => a.state), [
    'In uso', 'Da verificare', 'In uso', 'In uso', 'Inattivo', 'In uso', 'In uso', 'In uso', 'Da verificare', 'Inattivo', 'Inattivo'
  ]);
  assert.equal(Kit.ASSETS.find((a) => a.n === 2).sourceState, 'Listed');
  assert.equal(Kit.ASSETS.find((a) => a.n === 7).sourceState, 'Works completed; opened 10 July 2026');
  assert.equal(Kit.ASSETS.find((a) => a.n === 9).sourceState, 'Works in progress; opened 10 July 2026');
  // Manager type: only rows 4, 10, 11 are managed by Agrorinasce itself.
  assert.deepEqual(Kit.ASSETS.filter((a) => a.manager === 'Agrorinasce').map((a) => a.n), [4, 10, 11]);

  const rows = Kit.defaultRows();
  assert.equal(rows.length, 31);
  assert.deepEqual(rows.map((r) => r.n), Array.from({ length: 31 }, (_, i) => i + 1));
  for (let n = 1; n <= 11; n++) {
    const r = rows[n - 1];
    const a = Kit.ASSETS[n - 1];
    assert.equal(r.name, a.name);
    assert.equal(r.state, a.state);
    assert.equal(r.manager, a.manager);
    assert.equal(r.workers, '', 'no worker number is invented for row ' + n);
    assert.equal(r.source, '[S87]');
    assert.equal(r.checked, '2026-12-26');
    assert.equal(r.note, '');
    assert.deepEqual(Kit.rowErrors(r), [], 'prefilled row ' + n + ' is valid');
  }
  const blank = Kit.blankRow(12);
  for (let n = 12; n <= 31; n++) {
    const r = rows[n - 1];
    assert.deepEqual(r, Object.assign({}, blank, { n }), 'row ' + n + ' starts blank');
    assert.equal(r.name, 'da verificare');
    assert.equal(r.place, 'da verificare');
    assert.equal(r.state, 'Da verificare');
    assert.equal(r.sourceState, 'da verificare');
    assert.equal(r.manager, 'da verificare');
    assert.equal(r.managerName, 'da verificare');
    assert.equal(r.workers, '');
    assert.equal(r.source, '');
    assert.equal(r.checked, '');
    assert.equal(r.note, '');
    assert.equal(Kit.rowHasFact(r), false, 'blank row has no fact');
    assert.equal(Kit.groupOf(n), Kit.GROUP_NOT_LISTED);
  }
  for (let n = 1; n <= 11; n++) { assert.equal(Kit.groupOf(n), Kit.GROUP_LISTED); }
  assert.equal(Kit.groupOf(0), null);
  assert.equal(Kit.groupOf(32), null);
  assert.equal(Kit.groupOf(1.5), null);
});

check('no invented addresses or names: every street name in the page comes from the study list', () => {
  const allowedStreets = new Set(['Via Raffaello', 'Via Cagliari', 'Via Perugia', 'Via S.', 'Corso Europa', 'Via Genova', 'Via Limitone', 'Via Rossini']);
  const found = html.match(/\b(?:Via|Viale|Corso|Piazza|Piazzale|Largo|Strada|Contrada)\s+[A-Z][\p{L}.]*/gu) || [];
  assert.ok(found.length > 0, 'addresses present');
  for (const v of found) {
    assert.ok(allowedStreets.has(v), 'unexpected address in page: ' + v);
  }
  for (const v of allowedStreets) {
    assert.ok(study.includes(v), 'allowed address must exist in the study: ' + v);
  }
  // The printed list repeats the non-official disclaimer in caption, footer and the print rules keep the footer visible.
  const caption = /<table id="tabella-lista">[\s\S]*?<caption>([\s\S]*?)<\/caption>/.exec(html);
  assert.ok(caption && /non un elenco ufficiale/i.test(caption[1]), 'list caption carries the non-official disclaimer');
  const foot = /<p class="lista-foot"[^>]*>([\s\S]*?)<\/p>/.exec(html);
  assert.ok(foot && /non un elenco ufficiale/i.test(foot[1]), 'list footer carries the non-official disclaimer');
  assert.ok(/body\.print-lista\s+\.lista-foot/.test(html) && /body\.print-lista\s+#lista-invalid-note/.test(html), 'print-list rules keep footer and invalid-row note');
  // Public money figures appear only with their study source labels.
  includes(html, '19.800 m²');
  includes(html, '750 m²');
  includes(html, '500 m²');
  // No worker number is pre-filled in the default state or shown as a current total.
  for (const a of Kit.ASSETS) { assert.equal(a.workers, undefined); }
});

// ---------------------------------------------------------------------------
// 4. Storage and import safety
// ---------------------------------------------------------------------------
check('single versioned storage key; clear is confirm-guarded and removes only its key', () => {
  assert.ok(!/casapesenna-screening|casapesenna-comune-aperto|casapesenna-dati-rifiuti/.test(script), 'does not touch other kits keys');
  assert.ok(!/localStorage\.clear\s*\(/.test(script), 'never calls localStorage.clear');
  includes(script, 'window.confirm(');
  includes(script, 'lsRemove(STORAGE_KEY)');
  includes(script, 'window.localStorage.removeItem(key)');
  includes(script, 'isValidBackup(raw)');
  const removeCalls = script.match(/removeItem\([^)]*\)/g) || [];
  assert.deepEqual(removeCalls, ['removeItem(key)'], 'only the helper removes a key, always its own key');
});

// ---------------------------------------------------------------------------
// 5. Pure parsing and validation
// ---------------------------------------------------------------------------
check('num parses dot/comma numbers and zero; rejects junk and blanks', () => {
  assert.equal(Kit.num('12'), 12);
  assert.equal(Kit.num('0'), 0);
  assert.equal(Kit.num(0), 0);
  assert.equal(Kit.num(' 7 '), 7);
  assert.equal(Kit.num('12,0'), 12);
  assert.equal(Kit.num(''), null);
  assert.equal(Kit.num('   '), null);
  assert.equal(Kit.num(null), null);
  assert.equal(Kit.num(undefined), null);
  assert.equal(Kit.num('abc'), null);
  assert.equal(Kit.num('12abc'), null);
  assert.equal(Kit.num('1,2,3'), null);
  assert.equal(Kit.canonicalNumber('3'), '3');
  assert.equal(Kit.canonicalNumber(' 3 '), '3');
  assert.equal(Kit.canonicalNumber('3,0'), '3');
  assert.equal(Kit.canonicalNumber('abc'), '');
  assert.equal(Kit.canonicalNumber(''), '');
});

check('workers: blank allowed (non pubblicato), 0 valid, integers 0–99999 only; date strict; enums strict', () => {
  assert.equal(Kit.workersError(''), null);
  assert.equal(Kit.workersError('   '), null);
  assert.equal(Kit.workersError(null), null);
  assert.equal(Kit.workersError('0'), null);
  assert.equal(Kit.workersError(0), null);
  assert.equal(Kit.workersError('7'), null);
  assert.equal(Kit.workersError('99999'), null);
  includes(Kit.workersError('1.5'), 'serve un numero intero');
  includes(Kit.workersError('1,5'), 'serve un numero intero');
  includes(Kit.workersError('-1'), 'fuori intervallo (0–99999)');
  includes(Kit.workersError('100000'), 'fuori intervallo (0–99999)');
  includes(Kit.workersError('abc'), 'numero non valido');

  assert.equal(Kit.checkedError(''), null);
  assert.equal(Kit.checkedError('2026-12-26'), null);
  assert.equal(Kit.checkedError('2028-02-29'), null);
  includes(Kit.checkedError('2026-02-30'), 'data non valida');
  includes(Kit.checkedError('2026-13-01'), 'data non valida');
  includes(Kit.checkedError('26/12/2026'), 'data non valida');

  assert.equal(Kit.enumError('Stato', Kit.STATES, 'In uso'), null);
  includes(Kit.enumError('Stato', Kit.STATES, 'Active'), 'Stato: valore non valido');
  assert.equal(Kit.enumError('Gestore', Kit.MANAGERS, 'Agrorinasce'), null);
  includes(Kit.enumError('Gestore', Kit.MANAGERS, 'Comune'), 'Gestore: valore non valido');
  assert.equal(Kit.isValidDate('2026-12-26'), true);
  assert.equal(Kit.isValidDate('2027-02-29'), false);
});

check('row errors: blank row valid; any fact needs a source; invalid fields flagged', () => {
  assert.deepEqual(Kit.rowErrors(Kit.blankRow(20)), []);
  assert.equal(Kit.rowValid(Kit.blankRow(20)), true);
  assert.deepEqual(Kit.rowErrors(Kit.prefilledRow(4)), []);

  // A fact without source is flagged on the source field.
  let r = Kit.blankRow(12);
  r.workers = '2';
  let errs = Kit.rowErrors(r);
  assert.equal(errs.length, 1);
  assert.equal(errs[0].field, 'source');
  includes(errs[0].message, 'manca il codice fonte');

  // With a source it becomes valid.
  r.source = '[S91]';
  assert.deepEqual(Kit.rowErrors(r), []);

  // A note is a fact too: needs a source.
  r = Kit.blankRow(13);
  r.note = 'nota pubblica';
  assert.ok(Kit.rowErrors(r).some((e) => e.field === 'source'));

  // A checked date alone is a fact too.
  r = Kit.blankRow(14);
  r.checked = '2026-12-26';
  assert.ok(Kit.rowErrors(r).some((e) => e.field === 'source'));

  // Empty name/place/managerName/sourceState are flagged.
  r = Kit.blankRow(15);
  r.name = '';
  r.place = '';
  r.managerName = '';
  r.sourceState = '';
  errs = Kit.rowErrors(r);
  assert.deepEqual(errs.map((e) => e.field).sort(), ['managerName', 'name', 'place', 'sourceState']);
  assert.equal(Kit.rowHasFact(Kit.blankRow(15)), false);

  // Invalid enum, workers and date are each flagged.
  r = Kit.prefilledRow(1);
  r.state = 'Active';
  r.manager = 'Giosef';
  r.workers = '1.5';
  r.checked = '26/12/2026';
  errs = Kit.rowErrors(r);
  assert.deepEqual(errs.map((e) => e.field).sort(), ['checked', 'manager', 'state', 'workers']);
});

// ---------------------------------------------------------------------------
// 6. State defaults, normalization and backup validation
// ---------------------------------------------------------------------------
check('default state: 11 prefilled, 20 blank, version 1, no invented workers', () => {
  const s = Kit.defaultState();
  assert.equal(s.version, 1);
  assert.equal(s.rows.length, 31);
  assert.equal(s.updatedAt, '');
  assert.equal(s.rows.filter((r) => r.source === '[S87]').length, 11);
  assert.equal(s.rows.filter((r) => r.state === 'In uso').length, 6);
  assert.equal(s.rows.filter((r) => r.state === 'Inattivo').length, 3);
  assert.equal(s.rows.filter((r) => r.state === 'Da verificare').length, 22);
  assert.equal(s.rows.every((r) => r.workers === ''), true);
  assert.equal(Kit.rowDefault(5).name, 'Social agriculture centre');
  assert.equal(Kit.rowDefault(21).name, 'da verificare');
});

check('normalizeState drops junk, canonicalises worker numbers, keeps invalid stored values flagged, round-trips', () => {
  const s = Kit.defaultState();
  row(s, 1).workers = '2';
  row(s, 12).source = '[S91]';
  row(s, 12).workers = '4';
  row(s, 12).checked = '2026-12-27';
  s.updatedAt = '2026-12-26T10:00:00.000Z';
  const rt = Kit.normalizeState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(rt, s);

  const junk = Kit.normalizeState({
    version: 99,
    rows: [
      { n: 1, name: 'X', place: 'Y', state: 'In uso', sourceState: 'Active', manager: 'altro', managerName: 'Z', workers: 2, source: '[S87]', checked: '2026-12-26', note: 'n' },
      { n: 2, state: 'Boh', workers: 'abc', source: '' },
      { n: 2, state: 'Inattivo', workers: '9' },
      { n: 99, state: 'In uso' },
      'bad',
      null
    ],
    updatedAt: 't',
    extra: 'drop me'
  });
  assert.equal(junk.version, 1);
  assert.equal(junk.rows.length, 31);
  assert.equal(junk.rows[0].name, 'X');
  assert.equal(junk.rows[0].workers, '2', 'numeric workers stored as string');
  assert.equal(junk.rows[0].note, 'n');
  assert.equal(junk.rows[1].state, 'Inattivo', 'duplicate n: the last valid entry wins');
  assert.equal(junk.rows[1].workers, '9');
  assert.equal(junk.rows[1].name, 'da verificare', 'fields missing from the kept entry fall back to placeholders');
  assert.equal(junk.rows[2].name, 'da verificare', 'missing row becomes blank, not prefilled');
  assert.equal(junk.rows[2].workers, '');
  assert.equal(junk.rows[2].source, '');
  assert.equal(junk.rows[2].state, 'Da verificare');
  assert.equal(junk.updatedAt, 't');
  assert.equal(junk.extra, undefined);
  assert.deepEqual(Kit.normalizeState(null), Kit.defaultState());
  assert.deepEqual(Kit.normalizeState([]), Kit.defaultState());
  // Junk numbers become blank, never zero.
  const bad = Kit.normalizeState({ version: 1, rows: [{ n: 3, workers: 'abc' }] });
  assert.equal(bad.rows[2].workers, '');
  // Comma decimals canonicalise to a dot; still flagged as non-integer at validation time.
  const comma = Kit.normalizeState({ version: 1, rows: [{ n: 3, workers: '1,5' }] });
  assert.equal(comma.rows[2].workers, '1.5');
  includes(Kit.workersError(comma.rows[2].workers), 'serve un numero intero');
});

check('isValidBackup accepts only version 1 backups with 31 unique rows numbered 1–31', () => {
  assert.equal(Kit.isValidBackup(Kit.defaultState()), true);
  assert.equal(Kit.isValidBackup(null), false);
  assert.equal(Kit.isValidBackup([]), false);
  assert.equal(Kit.isValidBackup({}), false);
  assert.equal(Kit.isValidBackup('text'), false);
  assert.equal(Kit.isValidBackup({ version: 2, rows: Kit.defaultRows() }), false);
  assert.equal(Kit.isValidBackup({ version: 1, rows: Kit.defaultRows().slice(0, 30) }), false);
  assert.equal(Kit.isValidBackup({ version: 1, rows: Kit.defaultRows().concat([Kit.blankRow(31)]) }), false);
  const dup = Kit.defaultRows();
  dup[30] = Object.assign({}, dup[30], { n: 30 });
  assert.equal(Kit.isValidBackup({ version: 1, rows: dup }), false);
  const gap = Kit.defaultRows().map((r, i) => (i === 5 ? Object.assign({}, r, { n: 40 }) : r));
  assert.equal(Kit.isValidBackup({ version: 1, rows: gap }), false);
  const strN = Kit.defaultRows();
  strN[0] = Object.assign({}, strN[0], { n: '1' });
  assert.equal(Kit.isValidBackup({ version: 1, rows: strN }), false);
  const junkRow = Kit.defaultRows();
  junkRow[3] = 'bad';
  assert.equal(Kit.isValidBackup({ version: 1, rows: junkRow }), false);
  // A backup with extra top-level fields is still valid (forward-compatible reader).
  const extra = Kit.defaultState();
  extra.extra = 1;
  assert.equal(Kit.isValidBackup(extra), true);
});

// ---------------------------------------------------------------------------
// 7. Summaries, totals and printable rows
// ---------------------------------------------------------------------------
check('rowSummary: initial counts, published-only worker sum, zero is data, missing counted, invalid excluded', () => {
  const s = Kit.defaultState();
  let sum = Kit.rowSummary(s.rows);
  assert.equal(sum.total, 31);
  assert.equal(sum.checked, 11);
  assert.equal(sum.active, 6);
  assert.equal(sum.inactive, 3);
  assert.equal(sum.toVerify, 22);
  assert.equal(sum.workersTotal, null, 'no published worker number: total is missing, not zero');
  assert.equal(sum.workersRows, 0);
  assert.equal(sum.workersMissing, 31);
  assert.equal(sum.invalidRows, 0);
  assert.deepEqual(sum.errors, []);

  row(s, 1).workers = '2';
  row(s, 3).workers = '0';
  row(s, 12).source = '[S91]';
  row(s, 12).workers = '4';
  sum = Kit.rowSummary(s.rows);
  assert.equal(sum.workersTotal, 6, '2 + 0 + 4');
  assert.equal(sum.workersRows, 3);
  assert.equal(sum.workersMissing, 28);
  assert.equal(sum.checked, 11, 'row 12 has no checked date yet');

  row(s, 12).checked = '2026-12-27';
  sum = Kit.rowSummary(s.rows);
  assert.equal(sum.checked, 12);

  // Explicit zero on every row is data, not missing (each unlisted row carries a source).
  const zeros = Kit.defaultState();
  zeros.rows.forEach((r) => { if (!r.source) { r.source = '[S91]'; } r.workers = '0'; });
  sum = Kit.rowSummary(zeros.rows);
  assert.equal(sum.invalidRows, 0);
  assert.equal(sum.workersTotal, 0);
  assert.equal(sum.workersRows, 31);
  assert.equal(sum.workersMissing, 0);

  // Out-of-range workers: whole row flagged and excluded from all counts and totals.
  row(s, 5).workers = '100000';
  sum = Kit.rowSummary(s.rows);
  assert.equal(sum.invalidRows, 1);
  assert.equal(sum.errors.length, 1);
  assert.equal(sum.errors[0].n, 5);
  assert.equal(sum.errors[0].field, 'workers');
  assert.ok(sum.errors[0].message.includes('fuori intervallo (0–99999)'));
  assert.equal(sum.workersTotal, 6, 'invalid row does not change the total');
  assert.equal(sum.workersRows, 3);
  assert.equal(sum.workersMissing, 28);
  assert.equal(sum.checked, 11, 'invalid row 5 (prefilled date) is excluded from checked');
  assert.equal(sum.inactive, 2, 'invalid row 5 is excluded from state counts');
  assert.equal(sum.active, 6);
  assert.equal(sum.toVerify, 22);

  // Missing source on a row with a fact: excluded, total drops, warning in words.
  row(s, 12).source = '';
  sum = Kit.rowSummary(s.rows);
  assert.equal(sum.invalidRows, 2);
  assert.ok(sum.errors.some((e) => e.n === 12 && e.field === 'source' && e.message.includes('manca il codice fonte')));
  assert.equal(sum.workersTotal, 2, 'rows 1 (2) and 3 (0) only');
  assert.equal(sum.workersRows, 2);
  assert.equal(sum.workersMissing, 29);
  assert.equal(sum.checked, 10, 'row 5 and row 12 checked dates both excluded with their invalid rows');
  assert.equal(sum.active, 6);
  assert.equal(sum.inactive, 2, 'row 5 is still invalid too');
  assert.equal(sum.toVerify, 21, 'row 12 (Da verificare) excluded, rows 13–31 counted');
});

check('printRows: 31 rows with group, missing worker shown as "non pubblicato", invalid rows never printed as data', () => {
  const s = Kit.defaultState();
  row(s, 1).workers = '1234';
  row(s, 12).source = '[S91]';
  row(s, 12).workers = '5';
  row(s, 12).checked = '2026-12-27';
  row(s, 14).workers = '-2';
  row(s, 14).source = '[S91]';
  const rows = Kit.printRows(s.rows);
  assert.equal(rows.length, 31);
  assert.equal(rows.filter((r) => r.group === Kit.GROUP_LISTED).length, 11);
  assert.equal(rows.filter((r) => r.group === Kit.GROUP_NOT_LISTED).length, 20);
  assert.equal(rows[0].workers, '1.234');
  assert.equal(rows[0].name, 'Euro-Mediterranean centre and youth hostel');
  assert.equal(rows[0].source, '[S87]');
  assert.equal(rows[1].workers, 'non pubblicato');
  assert.equal(rows[1].state, 'Da verificare');
  assert.equal(rows[11].workers, '5');
  assert.equal(rows[11].source, '[S91]');
  assert.equal(rows[12].workers, 'non pubblicato');
  assert.equal(rows[12].source, '—');
  assert.equal(rows[12].checked, '—');
  assert.equal(rows[13].invalid, true, 'negative workers row is invalid');
  assert.equal(rows[13].name, 'da correggere (vedi avvisi)');
  assert.equal(rows[13].workers, '—');
  assert.equal(rows[13].source, '—');
  assert.equal(rows.every((r) => typeof r.errorCount === 'number'), true);
});

// ---------------------------------------------------------------------------
// 8. CSV export
// ---------------------------------------------------------------------------
check('csvCell and csvAll: formula guard, quoting, CRLF, 31 rows, labelled totals, study references', () => {
  assert.equal(Kit.csvCell('plain'), 'plain');
  assert.equal(Kit.csvCell('=cmd'), "'=cmd");
  assert.equal(Kit.csvCell('+1'), "'+1");
  assert.equal(Kit.csvCell('-1'), "'-1");
  assert.equal(Kit.csvCell('@SUM'), "'@SUM");
  assert.equal(Kit.csvCell('\tX'), "'\tX");
  assert.equal(Kit.csvCell('a,b'), '"a,b"');
  assert.equal(Kit.csvCell('a"b'), '"a""b"');
  assert.equal(Kit.csvCell('a\nb'), '"a\nb"');
  assert.equal(Kit.csvCell(null), '');

  const s = Kit.defaultState();
  row(s, 1).workers = '2';
  row(s, 3).workers = '0';
  row(s, 12).source = '[S91]';
  row(s, 12).state = 'In uso';
  row(s, 12).manager = 'altro';
  row(s, 12).note = '=cmd "x", y';
  row(s, 12).workers = '4';
  row(s, 12).checked = '2026-12-27';

  const csv = Kit.csvAll(s, '2026-12-26');
  assert.ok(!csv.startsWith('\ufeff'), 'pure csvAll does not prepend the BOM');
  assert.ok(csv.startsWith('Casapesenna — Beni confiscati (export)\r\nGenerato il,2026-12-26\r\n\r\n'), csv.slice(0, 90));
  assert.ok(csv.endsWith('\r\n'));
  includes(csv, 'REGISTRO DEI 31 BENI (solo informazioni pubbliche da elenchi ufficiali; vuoto = non pubblicato)');
  includes(csv, 'N,Gruppo,Nome / riferimento pubblico,Luogo pubblico,Stato,Stato nella fonte,Gestore,Nome gestore,Lavoratori (vuoto = non pubblicato),Fonte,Controllato il,Note,Stato riga');
  includes(csv, '1,Agrorinasce,Euro-Mediterranean centre and youth hostel,Via Raffaello,In uso,Active,altro,Giosef Italy,2,[S87],2026-12-26,,valida\r\n');
  includes(csv, '2,Agrorinasce,Youth centre for art and culture,Via Cagliari,Da verificare,Listed,altro,APS Circolo Letterario MaeditActio,,[S87],2026-12-26,,valida\r\n');
  includes(csv, '3,Agrorinasce,Sports centre,Via Perugia 7,In uso,Active,altro,Coop. sociale Autonomy Onlus,0,[S87],2026-12-26,,valida\r\n');
  includes(csv, '9,Agrorinasce,"Centre for pets (750 m², confiscated from Alfredo Zara)","Via Limitone IV trav., Monte della Taglia",Da verificare,Works in progress; opened 10 July 2026,altro,ANPAA,,[S87],2026-12-26,,valida\r\n');
  includes(csv, '11,Agrorinasce,Nursery,Via Rossini,Inattivo,In design,Agrorinasce,Agrorinasce,,[S87],2026-12-26,,valida\r\n');
  includes(csv, '12,non elencato,da verificare,da verificare,In uso,da verificare,altro,da verificare,4,[S91],2026-12-27,"\'=cmd ""x"", y",valida\r\n');
  includes(csv, '31,non elencato,da verificare,da verificare,Da verificare,da verificare,da verificare,da verificare,,,,,valida\r\n');
  includes(csv, 'SINTESI (calcolata sulle righe valide; le righe con valori non validi sono escluse)');
  includes(csv, 'Righe controllate,12,di,31\r\n');
  includes(csv, 'In uso,7\r\n');
  includes(csv, 'Inattivo,3\r\n');
  includes(csv, 'Da verificare (stato),21\r\n');
  includes(csv, 'Lavoratori (somma sui soli dati pubblicati),6\r\n');
  includes(csv, 'Righe con lavoratori pubblicati,3\r\n');
  includes(csv, 'Righe senza lavoratori pubblicati,28\r\n');
  includes(csv, 'Righe con valori non validi (escluse),0\r\n');
  includes(csv, 'S08 — Beni confiscati in uso,Base: 31 totali (2023) [S91]; 11 elencati da Agrorinasce (2026) [S87],Traguardo: 31 righe con stato e lavoratori');
  includes(csv, 'S09 — Lavoratori sui beni di Casapesenna (e dove vivono),Base: 3 in un campione di 5 beni (2022) [S88]; oggi sconosciuto,Traguardo: Pubblicare ogni 6 mesi');

  // Default state: workers total cell is empty (missing), missing count = 31.
  const empty = Kit.csvAll(Kit.defaultState(), '2026-12-26');
  includes(empty, 'Lavoratori (somma sui soli dati pubblicati),\r\n');
  includes(empty, 'Righe senza lavoratori pubblicati,31\r\n');
  includes(empty, 'Righe con valori non validi (escluse),0\r\n');

  // Explicit zero everywhere: total is 0, not blank.
  const zeros = Kit.defaultState();
  zeros.rows.forEach((r) => { if (!r.source) { r.source = '[S91]'; } r.workers = '0'; });
  const zcsv = Kit.csvAll(zeros, '2026-12-26');
  includes(zcsv, 'Righe con valori non validi (escluse),0\r\n');
  includes(zcsv, 'Lavoratori (somma sui soli dati pubblicati),0\r\n');
  includes(zcsv, 'Righe con lavoratori pubblicati,31\r\n');
  includes(zcsv, 'Righe senza lavoratori pubblicati,0\r\n');

  // Invalid rows: counted in the summary, excluded from the totals, never zeroed silently.
  const bad = Kit.defaultState();
  row(bad, 5).workers = '100000';
  const bcsv = Kit.csvAll(bad, '2026-12-26');
  includes(bcsv, 'Lavoratori (somma sui soli dati pubblicati),\r\n');
  includes(bcsv, 'Righe con valori non validi (escluse),1\r\n');
  includes(bcsv, 'Inattivo,2\r\n', 'invalid row 5 excluded from state count');
  includes(bcsv, 'Righe controllate,10,di,31\r\n');
  includes(bcsv, '5,Agrorinasce,Social agriculture centre,Via S. Antonio,Inattivo,Works in progress,altro,Coop. sociale Apeiron,100000,[S87],2026-12-26,,non valida (esclusa dai conteggi)\r\n', 'invalid row 5 flagged in CSV');
  includes(bcsv, '1,Agrorinasce,Euro-Mediterranean centre and youth hostel,Via Raffaello,In uso,Active,altro,Giosef Italy,,[S87],2026-12-26,,valida\r\n', 'valid row 1 flagged valida');

  // Every registry row is present exactly once (30 numeric data lines + row 31).
  const dataLines = csv.split('\r\n').filter((l) => /^(?:[1-9]|[12]\d|3[01]),(?:Agrorinasce|non elencato),/.test(l));
  assert.equal(dataLines.length, 31);
  assert.deepEqual(dataLines.map((l) => Number(l.split(',')[0])), Array.from({ length: 31 }, (_, i) => i + 1));
  assert.equal(dataLines.slice(0, 11).every((l) => l.split(',')[1] === 'Agrorinasce'), true);
  assert.equal(dataLines.slice(11).every((l) => l.split(',')[1] === 'non elencato'), true);
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
