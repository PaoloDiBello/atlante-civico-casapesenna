// Static + pure-logic checks for the "Differenziata 75" kit.
// Run: node kit-differenziata/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'pagina-dati.html'));
const misurare = read(path.join(HERE, 'misurare.md'));
const piano = read(path.join(HERE, 'piano-30-90-giorni.md'));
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

// ---------------------------------------------------------------------------
// Load the pure Kit object from the HTML (it exports itself when module exists).
// ---------------------------------------------------------------------------
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, 'pagina-dati.html must contain one inline <script>');
const mod = { exports: {} };
new Function('module', 'exports', scriptMatch[1])(mod, mod.exports);
const Kit = mod.exports;

// ---------------------------------------------------------------------------
// 1. Arithmetic: official baseline, targets, rounding, evidence limits
// ---------------------------------------------------------------------------
check('baseline matches the official S12 source', () => {
  assert.equal(Kit.TOTAL_KG, 4237650);
  assert.equal(Kit.BASELINE_MIXED_KG, 1747040);
  assert.equal(Kit.BASELINE_SEPARATE_KG, 2490610);
  assert.equal(Kit.POP, 7427);
  assert.equal(Kit.BASELINE_SHARE, 58.77);
  // The displayed rate must be the rounded separate/total ratio.
  assert.equal((Kit.BASELINE_SEPARATE_KG / Kit.TOTAL_KG * 100).toFixed(2), '58.77');
  // 571 kg per resident is the rounded official figure.
  assert.equal(Math.round(Kit.TOTAL_KG / Kit.POP), 571);
  // kg per resident from the waste table must not drift from the official 571.
  assert.ok(Math.abs(571 * Kit.POP - Kit.TOTAL_KG) < 4000);
});

check('baseline split adds up to the official total', () => {
  assert.equal(Kit.BASELINE_SEPARATE_KG + Kit.BASELINE_MIXED_KG, Kit.TOTAL_KG);
});

check('65% target in kg (month 24)', () => {
  assert.equal(Kit.kgSeparateAt(65), 2754473);
  assert.equal(Kit.kgMixedAt(65), 1483177);
  assert.equal(Kit.kgSeparateAt(65) + Kit.kgMixedAt(65), Kit.TOTAL_KG);
  assert.equal(Kit.kgSeparateAt(65) - Kit.BASELINE_SEPARATE_KG, 263863);
});

check('75% target in kg (month 48)', () => {
  assert.equal(Kit.kgSeparateAt(75), 3178238);
  assert.equal(Kit.kgMixedAt(75), 1059412);
  assert.equal(Kit.kgSeparateAt(75) + Kit.kgMixedAt(75), Kit.TOTAL_KG);
  assert.equal(Kit.kgSeparateAt(75) - Kit.BASELINE_SEPARATE_KG, 687628);
});

check('points-to-go does not go negative', () => {
  assert.equal(Kit.pointsToGo(58.77, 65), 6.23);
  assert.equal(Kit.pointsToGo(58.77, 75), 16.23);
  assert.equal(Kit.pointsToGo(65, 65), 0);
  assert.equal(Kit.pointsToGo(80, 75), 0);
});

check('saving is the PAYT estimate, not 75% arithmetic', () => {
  assert.equal(Kit.savingWithPayt(), 965510);
  assert.equal(Kit.savingAt75(), 965510);
});

check('target months match the master plan (the-solution.md)', () => {
  assert.equal(Kit.TARGET_MONTH_65, 24);
  assert.equal(Kit.TARGET_MONTH_75, 48);
  includes(solution, '24 months: 65% or more. 48 months: 72–75%.', 'the-solution.md timeline');
  assert.match(solution, /\*\*24 months\*\* \| Separate collection below 63%/, 'the-solution.md stop rule');
});

// ---------------------------------------------------------------------------
// 2. Input parsing and validation
// ---------------------------------------------------------------------------
check('num accepts Italian and plain formats, rejects junk', () => {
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
});

check('fieldError enforces ranges and integers', () => {
  assert.equal(Kit.fieldError('share', ''), null);
  assert.equal(Kit.fieldError('share', '0'), null);
  assert.equal(Kit.fieldError('share', '100'), null);
  assert.equal(Kit.fieldError('share', '58,77'), null);
  assert.ok(Kit.fieldError('share', '100.01'));
  assert.ok(Kit.fieldError('share', '-0.1'));
  assert.ok(Kit.fieldError('share', 'abc'));
  assert.equal(Kit.fieldError('kg', '2000'), null);
  assert.ok(Kit.fieldError('kg', '2000.1'));
  assert.equal(Kit.fieldError('missed', '0'), null);
  assert.ok(Kit.fieldError('missed', '-1'));
  assert.ok(Kit.fieldError('missed', '1.5'));
  assert.equal(Kit.fieldError('reports', '0'), null);
  assert.ok(Kit.fieldError('reports', '2.5'));
  assert.ok(Kit.fieldError('reports', '10000'));
  assert.equal(Kit.fieldError('cost', '142.5'), null);
  assert.ok(Kit.fieldError('cost', '10000.01'));
  assert.ok(Kit.fieldError('cost', '-1'));
});

// ---------------------------------------------------------------------------
// 3. Aggregation and CSV
// ---------------------------------------------------------------------------
check('summarize averages valid rows, sums counts, excludes invalid values', () => {
  const rows = Kit.defaultRows();
  rows[0] = { month: 'Gennaio', share: '60', kg: '500', missed: '3', reports: '2', note: '' };
  rows[1] = { month: 'Febbraio', share: '65,5', kg: '480', missed: '5', reports: '1', note: '' };
  rows[2] = { month: 'Marzo', share: '120', kg: '5000', missed: '-2', reports: '1.5', note: '' };
  const s = Kit.summarize(rows);
  assert.equal(s.avgShare, 62.75);
  assert.equal(s.avgKg, 490);
  assert.equal(s.missed, 8);
  assert.equal(s.reports, 3);
  assert.equal(s.last.month, 'Febbraio');
  assert.equal(s.last.share, 65.5);
  assert.equal(s.errors.length, 4);
  assert.deepEqual(s.errors.map((e) => e.field).sort(), ['kg', 'missed', 'reports', 'share']);
});

check('summarize treats zero as a real value and blank as missing', () => {
  const rows = Kit.defaultRows();
  rows[0] = { month: 'Gennaio', share: '0', kg: '0', missed: '0', reports: '0', note: '' };
  const s = Kit.summarize(rows);
  assert.equal(s.avgShare, 0);
  assert.equal(s.avgKg, 0);
  assert.equal(s.missed, 0);
  assert.equal(s.reports, 0);
  assert.equal(s.last.share, 0);
  assert.equal(s.errors.length, 0);

  const empty = Kit.summarize(Kit.defaultRows());
  assert.equal(empty.avgShare, null);
  assert.equal(empty.avgKg, null);
  assert.equal(empty.missed, null);
  assert.equal(empty.reports, null);
  assert.equal(empty.last, null);
});

check('csvForYear emits BOM, headers, escaped notes, cost row', () => {
  const rows = Kit.defaultRows();
  rows[0] = { month: 'Gennaio', share: '60', kg: '500', missed: '3', reports: '2', note: 'test "quote", comma' };
  const csv = Kit.csvForYear(2026, rows, '142.5');
  assert.ok(csv.startsWith('\ufeffAnno,Mese,Differenziata %,kg per abitante,Ritiri saltati,Segnalazioni,Note\r\n'));
  assert.ok(csv.includes('2026,Gennaio,60,500,3,2,"test ""quote"", comma"\r\n'));
  assert.ok(csv.includes('Anno,Costo del servizio (euro per abitante per anno)\r\n2026,142.5\r\n'));

  // Notes must not become spreadsheet formulas when the CSV is opened in Excel.
  rows[1].note = '=HYPERLINK("http://example.invalid")';
  const csv2 = Kit.csvForYear(2026, rows, '');
  assert.ok(csv2.includes(`2026,Febbraio,,,,,"'=HYPERLINK(""http://example.invalid"")"`), csv2);
});

// ---------------------------------------------------------------------------
// 4. Static HTML contract (what the browser test also relies on)
// ---------------------------------------------------------------------------
check('HTML has no stale arithmetic or stale targets', () => {
  for (const old of ['4.237.040', '4,237,040', '2.490.000', '2,490,000', '2.754.076', '2,754,076',
    '3.177.780', '3,177,780', '1.059.260', '1,059,260', '1.482.964', '1,482,964',
    'Obiettivo mese 12', 'Obiettivo mese 24 <span class="en">/ target</span></div>\n          <div class="v">75%']) {
    excludes(html, old, 'HTML');
  }
});

check('HTML static cards and source notes show the corrected numbers', () => {
  includes(html, '<div class="v" id="v-share">58,77%</div>', 'share card');
  includes(html, '<div class="v" id="v-mixed">1.747.040 kg</div>', 'mixed card');
  includes(html, '<div class="v" id="v-money">965.510 €</div>', 'money card');
  includes(html, 'Obiettivo mese 24 <span class="en">/ target</span>', '65% target card');
  includes(html, 'Obiettivo mese 48 <span class="en">/ target</span>', '75% target card');
  includes(html, 'al 75%: 1.059.412 kg', 'mixed at 75%');
  includes(html, '4.237.650', 'official total');
  includes(html, '2.490.610', 'baseline separate');
  includes(html, '2.754.473', '65% separate');
  includes(html, '1.483.177', '65% mixed');
  includes(html, '3.178.238', '75% separate');
  includes(html, '1.059.412', '75% mixed');
  includes(html, 'non legata al solo 75%', 'PAYT caveat');
  includes(html, 'sotto il 63% al mese 24', 'stop rule');
});

check('HTML exposes the fields needed for the four proof numbers plus yearly saving', () => {
  for (const id of ['year', 'cost', 'warn', 'status', 'last', 'foot-share', 'foot-kg', 'foot-missed',
    'foot-reports', 'v-cost', 'cost-note', 'btn-print', 'btn-csv', 'btn-clear', 'bar', 'bar-fill', 'bar-text']) {
    includes(html, `id="${id}"`, 'HTML element');
  }
  includes(html, '<th scope="col">Segnalazioni', 'reports column');
  includes(html, 'class="status no-print"', 'status hidden in print');
  includes(html, 'Non scrivere nomi, indirizzi o dati personali', 'privacy reminder');
});

check('HTML remains self-contained and tracking-free', () => {
  excludes(html, '<script src', 'HTML');
  excludes(html, '<link', 'HTML');
  excludes(html, 'http://', 'HTML');
  excludes(html, 'https://', 'HTML');
  excludes(html, 'fetch(', 'HTML');
  excludes(html, 'XMLHttpRequest', 'HTML');
  // localStorage is expected: data stays in this browser.
  assert.ok(html.includes('localStorage'));
});

check('kit docs contain no stale numbers or timelines', () => {
  const files = {
    'misurare.md': misurare,
    'piano-30-90-giorni.md': piano,
    'pagina-dati.html': html
  };
  for (const [name, text] of Object.entries(files)) {
    for (const old of ['4.237.040', '4,237,040', '2.490.000', '2,490,000', '3.177.780', '3,177,780',
      '2.754.076', '2,754,076', '1.059.260', '1,059,260', 'month 12', 'Month 12', 'by month 12']) {
      excludes(text, old, name);
    }
  }
});

// The loop above is case-sensitive; each file phrases the month-24 checkpoint differently.
check('every kit file uses the master-plan timeline', () => {
  includes(misurare, 'Target 65% (month 24)', 'misurare 65%');
  includes(misurare, 'Target 75% (month 48)', 'misurare 75%');
  includes(misurare, '| Month 24 | **65%** |', 'misurare checkpoint 65');
  includes(misurare, '| Month 48 | **75%** |', 'misurare checkpoint 75');
  includes(misurare, 'If after **24 months** the separate % is below 63%', 'misurare stop rule');
  includes(misurare, '4,237,650', 'misurare official total');
  includes(misurare, '2,490,610', 'misurare baseline separate');
  includes(misurare, '2,754,473', 'misurare 65% separate');
  includes(misurare, '3,178,238', 'misurare 75% separate');
  includes(misurare, '1,059,412', 'misurare 75% mixed');
  includes(piano, '65% by month 24, 75% by month 48', 'piano timeline');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) {
  process.exitCode = 1;
}
