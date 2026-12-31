// Static + pure-logic checks for the "Comune aperto" kit.
// Run: node kit-comune-aperto/verifica.mjs
// No dependencies. Browser behaviour is tested separately in verifica-browser.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');
const html = read(path.join(HERE, 'cruscotto.html'));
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
// Load the pure Kit object from the HTML (it exports itself when module exists).
// ---------------------------------------------------------------------------
const scripts = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
assert.equal(scripts.length, 1, 'cruscotto.html must contain exactly one inline <script>');
const script = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const Kit = mod.exports;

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
});

check('document shell: Italian language, viewport, title, print stylesheet', () => {
  includes(html, '<html lang="it">');
  includes(html, 'name="viewport"');
  includes(html, '<title>Casapesenna — Comune aperto / Open books</title>');
  includes(html, '@media print');
  includes(html, 'id="btn-print"');
  includes(html, 'id="btn-csv"');
  includes(html, 'id="btn-ics"');
  includes(html, 'Scarica scadenze (.ics)');
  includes(html, 'id="lt-sent-date"');
  includes(html, 'Data invio lettere');
  includes(html, 'id="btn-backup"');
  includes(html, 'id="file-import"');
  includes(html, 'id="btn-clear"');
  includes(html, 'id="btn-print-bulletin"');
  includes(html, 'id="group-name"');
  includes(html, 'id="bulletin-sheet"');
  includes(html, 'body.print-bulletin .wrap > *{display:none');
});

check('all eight sections and their anchors exist', () => {
  for (const id of ['sintesi', 'richieste', 'contratti', 'lettere', 'cruscotto', 'bug', 'traguardi', 'bollettino']) {
    includes(html, `id="${id}"`, 'section');
    includes(html, `href="#${id}"`, 'nav link');
  }
});

check('every static button is type=button and every static input has a label', () => {
  const buttons = html.match(/<button\b[^>]*>/g) || [];
  assert.ok(buttons.length >= 5, 'buttons present');
  for (const b of buttons) {
    assert.ok(/type="button"/.test(b), 'button without type=button: ' + b);
  }
  // Static inputs (outside the script) are wrapped in <label> or have aria-label.
  const body = html.slice(0, html.indexOf('<script>'));
  const inputs = body.match(/<(?:input|select)\b[^>]*>/g) || [];
  for (const el of inputs) {
    if (/type="file"/.test(el)) { continue; }
    assert.ok(/aria-label=/.test(el) || /id="(?:diag|lt)-/.test(el), 'unlabelled static input: ' + el);
  }
});

// ---------------------------------------------------------------------------
// 2. Mirror invariants: the page must match the study, not invent numbers
// ---------------------------------------------------------------------------
check('scoreboard mirrors the 21 metrics of the-solution.md section 6', () => {
  assert.equal(Kit.SCOREBOARD.length, 21);
  const ids = Kit.SCOREBOARD.map((x) => x.id);
  assert.deepEqual(ids, Array.from({ length: 21 }, (_, i) => 'S' + String(i + 1).padStart(2, '0')));
  const section6 = solution.slice(solution.indexOf('## 6. The metrics'), solution.indexOf('## 7. What an outsider'));
  const rows = section6.split(/\r?\n/).filter((l) => /^\|\s*[^|]+\|\s*[^|]+\|\s*[^|]+\|\s*[^|]+\|\s*$/.test(l) && !/^\|\s*-+/.test(l) && !/Number\s*\|/.test(l));
  assert.equal(rows.length, 21, 'the-solution.md section 6 must list 21 metric rows');
  for (const item of Kit.SCOREBOARD) {
    assert.ok(item.name && item.freq && item.base && item.target, 'complete scoreboard row: ' + item.id);
  }
});

check('scoreboard baselines match the study numbers (Italian formatting)', () => {
  const byId = Object.fromEntries(Kit.SCOREBOARD.map((x) => [x.id, x]));
  includes(byId.S01.base, '58,77%');
  includes(byId.S02.base, '571 kg');
  includes(byId.S05.base, '30,21% / 27,93%');
  includes(byId.S08.base, '31');
  includes(byId.S10.base, '1.110.256,77');
  includes(byId.S14.base, '16.182');
  includes(byId.S15.base, '36,0%');
  includes(byId.S15.base, '40,9%');
  includes(byId.S15.base, '40,0%');
  includes(byId.S16.base, '5,8m');
  includes(byId.S16.base, '4,7m');
  includes(byId.S16.base, '3,3m');
  includes(byId.S16.base, '6,4m');
  includes(byId.S17.base, '48%');
  includes(byId.S18.base, '126 giorni');
  // And the study carries the same facts.
  includes(solution, '58.77%');
  includes(solution, '30.21% / 27.93%');
  includes(solution, '€16,182');
  includes(solution, '36.0%');
  includes(solution, '40.9%');
  includes(solution, '126 days');
});

check('no stale employment comparison (50.7 / 14.7 / 15–64) in the page', () => {
  excludes(html, '50,7', 'old province rate');
  excludes(html, '50.7', 'old province rate');
  excludes(html, '14,7', 'old gap');
  excludes(html, '14.7', 'old gap');
  excludes(html, '15–64', 'old age band');
  excludes(html, '15-64', 'old age band');
  includes(html, '15+', 'correct age band');
});

check('bug register mirrors the 12 bugs of sistema-e-bug.md', () => {
  assert.equal(Kit.BUGS.length, 12);
  const allowed = ['Rischi vite', 'Uccide lentamente', 'Costa soldi', 'Uccide la fiducia'];
  for (let i = 0; i < 12; i++) {
    const id = 'B' + String(i + 1).padStart(2, '0');
    const b = Kit.BUGS[i];
    assert.equal(b.id, id);
    assert.ok(b.title && b.owner && b.fixedWhen, 'complete bug row: ' + id);
    assert.ok(allowed.includes(b.severity), 'severity of ' + id + ': ' + b.severity);
    includes(bugsDoc, '**' + id + '**', 'sistema-e-bug.md');
  }
  const byId = Object.fromEntries(Kit.BUGS.map((x) => [x.id, x]));
  includes(byId.B01.fixedWhen, '90 giorni');
  includes(byId.B07.fixedWhen, '60 giorni');
  includes(byId.B10.fixedWhen, '65%');
  includes(byId.B12.fixedWhen, '30 giorni');
});

check('failure gates mirror the-solution.md section 9', () => {
  assert.equal(Kit.GATES.length, 3);
  assert.deepEqual(Kit.GATES.map((g) => g.months), [12, 24, 60]);
  for (const g of Kit.GATES) {
    assert.equal(g.items.length, 5, 'five conditions at ' + g.months + ' months');
    assert.ok(g.then.length > 20, 'then-text at ' + g.months + ' months');
  }
  const g24 = Kit.GATES[1].items.join(' | ');
  includes(g24, '63%');
  includes(g24, '35%');
  const g60 = Kit.GATES[2].items.join(' | ');
  includes(g60, '65%');
  includes(g60, '50%');
  includes(g60, '16.182');
  includes(g60, '36,0%');
  includes(solution, 'below 63%');
  includes(solution, 'below 35%');
  includes(solution, 'below 65%');
  includes(solution, 'below 50%');
  assert.equal(Kit.CHANGE_EARLY.length, 4);
});

// ---------------------------------------------------------------------------
// 3. Pure logic: parsing, dates, statistics
// ---------------------------------------------------------------------------
check('parseNum accepts Italian and plain decimals, rejects junk', () => {
  assert.equal(Kit.parseNum('72,5'), 72.5);
  assert.equal(Kit.parseNum('1.234,5'), 1234.5);
  assert.equal(Kit.parseNum('1,234.5'), 1234.5);
  assert.equal(Kit.parseNum('1.000'), 1000);
  assert.equal(Kit.parseNum('12.345'), 12345);
  assert.equal(Kit.parseNum('1.234.567'), 1234567);
  assert.equal(Kit.parseNum('1.5'), 1.5);
  assert.equal(Kit.parseNum('0.125'), 0.125);
  assert.equal(Kit.parseNum(' 60 '), 60);
  assert.equal(Kit.parseNum('-3'), -3);
  assert.equal(Kit.parseNum('0'), 0);
  assert.equal(Kit.parseNum(''), null);
  assert.equal(Kit.parseNum('abc'), null);
  assert.equal(Kit.parseNum('1e3'), null);
  assert.equal(Kit.parseNum('12.5.6'), null);
  assert.equal(Kit.parseNum(null), null);
  assert.equal(Kit.parseNum(NaN), null);
});

check('date helpers: strict ISO dates, addDays, daysBetween', () => {
  assert.equal(Kit.isValidDate('2026-02-29'), false);
  assert.equal(Kit.isValidDate('2024-02-29'), true);
  assert.equal(Kit.isValidDate('2026-13-01'), false);
  assert.equal(Kit.isValidDate('2026-1-1'), false);
  assert.equal(Kit.isValidDate(''), false);
  assert.equal(Kit.addDays('2026-01-01', 30), '2026-01-31');
  assert.equal(Kit.addDays('2026-12-20', 30), '2027-01-19');
  assert.equal(Kit.addDays('bad', 30), '');
  assert.equal(Kit.daysBetween('2026-01-01', '2026-01-31'), 30);
  assert.equal(Kit.daysBetween('2026-01-31', '2026-01-01'), -30);
  assert.equal(Kit.daysBetween('2026-01-01', 'bad'), null);
});

check('replyStats: on-time, late, open overdue, due soon, invalid rows, median', () => {
  const rows = [
    { received: '2026-01-05', replyDate: '2026-01-20', status: 'Risposta data' }, // 15 gg, on time
    { received: '2026-01-05', replyDate: '2026-02-20', status: 'Risposta data' }, // 46 gg, late
    { received: '2026-02-01', replyDate: '', status: 'Aperta' },                  // 58 gg open -> overdue
    { received: '2026-03-05', replyDate: '', status: 'Aperta' },                  // 26 gg open -> due soon
    { received: '', replyDate: '', status: 'Aperta' },                            // invalid
    { received: '2026-02-10', replyDate: '2026-02-01', status: 'Risposta data' }, // reply before received -> invalid
    { received: '2026-03-01', replyDate: '', status: 'Chiusa' }                   // open, missing reply date, 30 gg -> not overdue
  ];
  const s = Kit.replyStats(rows, '2026-03-31');
  assert.equal(s.total, 7);
  assert.equal(s.valid, 5);
  assert.equal(s.invalid, 2);
  assert.equal(s.open, 3);
  assert.equal(s.overdue, 1);
  assert.equal(s.dueSoon, 2); // 26 days and 30 days open: due within 7 days, not yet late
  assert.equal(s.replied, 2);
  assert.equal(s.within30, 1);
  assert.equal(s.withinPct, 50);
  assert.equal(s.medianDays, 30.5);
  assert.equal(s.missingReplyDate, 1);
  // Empty input must not produce NaN.
  const e = Kit.replyStats([], '2026-03-31');
  assert.equal(e.total, 0);
  assert.equal(e.medianDays, null);
  assert.equal(e.withinPct, null);
});

check('contractStats: active, expiring within 90 days, expired, upcoming, invalid', () => {
  const rows = [
    { start: '2026-01-01', end: '2027-02-09', value: '1.000' },   // 45 gg left -> expiring
    { start: '2026-01-01', end: '2027-12-31', value: '2000' },    // active, far
    { start: '2025-01-01', end: '2026-12-01', value: '500' },     // expired
    { start: '2027-01-01', end: '2028-01-01', value: '700' },     // upcoming
    { start: '2026-01-01', end: '2026-02-30', value: '100' },     // invalid date
    { start: '2026-01-01', end: '', value: '1.500,50' },          // open-ended, active
    { start: '', end: '', value: '' }                             // empty row: not a contract
  ];
  const s = Kit.contractStats(rows, '2026-12-26');
  assert.equal(s.total, 7);
  assert.equal(s.active, 3);
  assert.equal(s.expiring90, 1);
  assert.equal(s.expired, 1);
  assert.equal(s.upcoming, 1);
  assert.equal(s.invalid, 2);
  assert.equal(s.activeValue, 4500.5);
  assert.equal(s.soon.length, 1);
  assert.equal(s.soon[0].days, 45);
  // Boundary: exactly 90 days left counts as expiring; 91 does not.
  assert.equal(Kit.contractStats([{ start: '2026-01-01', end: '2027-03-26' }], '2026-12-26').expiring90, 1);
  assert.equal(Kit.contractStats([{ start: '2026-01-01', end: '2027-03-27' }], '2026-12-26').expiring90, 0);
});

check('letterTestStats: missing, incomplete, invalid, small, signal, inconclusive, negative', () => {
  assert.equal(Kit.letterTestStats({}).code, 'missing');
  assert.equal(Kit.letterTestStats({ treatedN: '500' }).code, 'incomplete');
  assert.equal(Kit.letterTestStats({ treatedN: '500', treatedPaid: '600', controlN: '500', controlPaid: '100' }).code, 'invalid');
  assert.equal(Kit.letterTestStats({ treatedN: '500.5', treatedPaid: '100', controlN: '500', controlPaid: '100' }).code, 'invalid');
  assert.equal(Kit.letterTestStats({ treatedN: '20', treatedPaid: '10', controlN: '20', controlPaid: '5' }).code, 'small');

  const sig = Kit.letterTestStats({ treatedN: '500', treatedPaid: '210', controlN: '500', controlPaid: '175' });
  assert.equal(sig.code, 'signal');
  assert.ok(Math.abs(sig.diffPp - 7) < 1e-9);
  assert.ok(sig.ciLow > 0 && sig.ciHigh > sig.ciLow);
  assert.ok(sig.z > 1.96);

  const inc = Kit.letterTestStats({ treatedN: '500', treatedPaid: '180', controlN: '500', controlPaid: '175' });
  assert.equal(inc.code, 'inconclusive');
  assert.ok(inc.ciLow < 0 && inc.ciHigh > 0);

  const neg = Kit.letterTestStats({ treatedN: '500', treatedPaid: '150', controlN: '500', controlPaid: '200' });
  assert.equal(neg.code, 'negative');
  assert.ok(neg.ciHigh < 0);

  const zero = Kit.letterTestStats({ treatedN: '100', treatedPaid: '0', controlN: '100', controlPaid: '0' });
  assert.equal(zero.code, 'inconclusive');
  assert.equal(zero.diffPp, 0);
  assert.ok(Number.isFinite(zero.z));
});

check('diagnosis: the falsifier thresholds flip, hold or stay grey', () => {
  assert.equal(Kit.diagnosis('', '').code, 'missing');
  assert.equal(Kit.diagnosis('85', '59').code, 'flip');
  assert.equal(Kit.diagnosis('90', '60').code, 'grey');   // delay not < 60
  assert.equal(Kit.diagnosis('84.9', '59').code, 'grey'); // collection not >= 85
  assert.equal(Kit.diagnosis('69.9', '50').code, 'hold');
  assert.equal(Kit.diagnosis('95', '91').code, 'hold');   // delay > 90
  assert.equal(Kit.diagnosis('70', '90').code, 'grey');   // boundaries are not "hold"
  assert.equal(Kit.diagnosis('85', '').code, 'grey');
  assert.equal(Kit.diagnosis('', '59').code, 'grey');
  assert.equal(Kit.diagnosis('120', '50').code, 'invalid');
  assert.equal(Kit.diagnosis('80', '-1').code, 'invalid');
  includes(Kit.diagnosis('85', '59').text, 'non è il vincolo');
  includes(Kit.diagnosis('60', '120').text, 'primo vincolo');
});

check('wasteContractStatus: missing, expired, soon, ok, boundaries', () => {
  assert.equal(Kit.wasteContractStatus('', '2026-12-26').code, 'missing');
  const exp = Kit.wasteContractStatus('2026-12-01', '2026-12-26');
  assert.equal(exp.code, 'expired');
  assert.equal(exp.days, -25);
  includes(exp.text, '25');
  const soon = Kit.wasteContractStatus('2027-01-10', '2026-12-26');
  assert.equal(soon.code, 'soon');
  assert.equal(soon.days, 15);
  assert.equal(Kit.wasteContractStatus('2026-12-26', '2026-12-26').code, 'soon');
  assert.equal(Kit.wasteContractStatus('2027-06-24', '2026-12-26').code, 'soon'); // 180 days
  assert.equal(Kit.wasteContractStatus('2027-06-25', '2026-12-26').code, 'ok');   // 181 days
  assert.equal(Kit.wasteContractStatus('bad', '2026-12-26').code, 'invalid');
});

check('scoreboardStats: published needs value + valid date; status counts', () => {
  const empty = Kit.scoreboardStats({});
  assert.equal(empty.total, 21);
  assert.equal(empty.published, 0);
  assert.equal(empty.missing, 21);
  const s = Kit.scoreboardStats({
    S01: { value: '62,5', date: '2026-12-01', status: 'In linea' },
    S02: { value: '560', date: '', status: 'Pubblicato' },       // no date -> not published
    S05: { value: '32%', date: '2026-11-30', status: 'Raggiunto' },
    S18: { value: '120', date: '2026-11-30', status: 'In ritardo' }
  });
  assert.equal(s.published, 3);
  assert.equal(s.reached, 1);
  assert.equal(s.onTrack, 1);
  assert.equal(s.late, 1);
  assert.equal(s.missing, 17); // 21 - (In linea + Raggiunto + In ritardo + Pubblicato)
});

check('bugStats: closed, in progress, blocked, open, overdue (closed never overdue)', () => {
  const empty = Kit.bugStats({}, '2026-12-26');
  assert.equal(empty.total, 12);
  assert.equal(empty.open, 12);
  assert.equal(empty.closed, 0);
  const s = Kit.bugStats({
    B01: { status: 'Chiuso', due: '2026-01-01' },
    B07: { status: 'In corso', due: '2026-01-01' },
    B08: { status: 'Bloccato', due: '2027-01-01' },
    B12: { status: 'Chiuso', due: '2026-01-01' }
  }, '2026-12-26');
  assert.equal(s.closed, 2);
  assert.equal(s.inProgress, 1);
  assert.equal(s.blocked, 1);
  assert.equal(s.open, 8);
  assert.equal(s.overdue, 1);
});

check('gateStats: any ticked condition triggers the gate', () => {
  const empty = Kit.gateStats({});
  assert.equal(empty.length, 3);
  assert.ok(empty.every((g) => !g.triggered && g.checked === 0 && g.total === 5));
  const s = Kit.gateStats({ g12: { 0: true }, g24: { 2: true, 4: true }, g60: {} });
  assert.equal(s[0].triggered, true);
  assert.equal(s[0].checked, 1);
  assert.equal(s[1].triggered, true);
  assert.equal(s[1].checked, 2);
  assert.equal(s[2].triggered, false);
});

// ---------------------------------------------------------------------------
// 3b. Public bulletin (pure data)
// ---------------------------------------------------------------------------
check('bulletinData: empty state is truthful, dated, with fixed study gaps', () => {
  const b = Kit.bulletinData(Kit.defaultState(), '2026-12-26');
  assert.equal(b.isEmpty, true);
  assert.equal(b.group, 'gruppo civico');
  assert.equal(b.monthYear, 'dicembre 2026');
  assert.equal(b.generatedAt, '26/12/2026');
  includes(b.title, 'dicembre 2026');
  includes(b.title, 'gruppo civico');
  includes(b.disclaimer, 'Versione dei cittadini');
  assert.equal(b.scoreboard.total, 21);
  assert.equal(b.scoreboard.published, 0);
  assert.equal(b.scoreboard.unpublished, 21);
  assert.equal(b.scoreboard.publishedItems.length, 0);
  assert.equal(b.scoreboard.missingItems.length, 21);
  assert.equal(b.scoreboard.reached, 0);
  assert.equal(b.scoreboard.late, 0);
  assert.equal(b.requests.total, 0);
  assert.equal(b.requests.open, 0);
  assert.equal(b.requests.overdue, 0);
  assert.equal(b.requests.withinPct, null);
  assert.equal(b.requests.medianDays, null);
  assert.equal(b.contracts.active, 0);
  assert.equal(b.contracts.expiring90, 0);
  assert.equal(b.contracts.expired, 0);
  assert.equal(b.letterTest.done, false);
  assert.equal(b.letterTest.code, 'missing');
  assert.equal(b.bugs.total, 12);
  assert.equal(b.bugs.closed, 0);
  assert.equal(b.bugs.inProgress, 0);
  assert.equal(b.bugs.blocked, 0);
  assert.equal(b.openQuestions.length, 5);
  const gaps = b.openQuestions.join(' | ');
  for (const token of ['TARI', 'IMU', '48%', 'contratto rifiuti', 'costo per abitante', '126 giorni', 'legge 30', '30,21% / 27,93%', 'ASL Caserta, 2024', '45–50%', 'Pozzi testati']) {
    includes(gaps, token, 'open questions');
  }
  // Bracketed S-codes are study sources only: [S49] is the real screening source.
  // Scoreboard rows must be named "cruscotto, numero N", never [S#] (S17/S18/S04/S06 collide with study sources).
  assert.deepEqual(gaps.match(/\[S\d+\]/g) || [], ['[S49]'], 'only real study source codes in open questions');
  for (const token of ['cruscotto, numero 17', 'cruscotto, numero 4', 'cruscotto, numero 18', 'cruscotto, numero 6', 'bug B09', 'bug B07']) {
    includes(gaps, token, 'open questions pointer');
  }
  includes(b.limits, 'Fonti');
  includes(b.limits, 'Solo conteggi');
  // The open questions mirror study numbers that already exist in the kit/study.
  const s17 = Kit.SCOREBOARD.find((x) => x.id === 'S17');
  includes(s17.base, '48%');
  includes(bugsDoc, '**B09**');
  includes(solution, '30.21% / 27.93%');
  includes(solution, '126 days');
  // Group name: blank falls back; inner whitespace collapses; caller cannot mutate the fixed list.
  assert.equal(Kit.bulletinData({ groupName: '   ' }, '2026-12-26').group, 'gruppo civico');
  assert.equal(Kit.bulletinData({ groupName: '  Gruppo   Civico  ' }, '2026-12-26').group, 'Gruppo Civico');
  b.openQuestions.push('mutated');
  assert.equal(Kit.PUBLIC_GAPS.length, 5);
});

check('bulletinData: filled aggregates, published indicators, no register free text', () => {
  const S = 'SEGRETO-';
  const st = Kit.defaultState();
  st.groupName = 'Gruppo di prova';
  st.requests = [
    { received: '2026-11-16', channel: S + 'CANALE1', subject: S + 'OGGETTO1', office: S + 'UFFICIO1', status: 'Aperta', replyDate: '', note: S + 'NOTA1' },
    { received: '2026-12-01', channel: 'Email', subject: S + 'OGGETTO2', office: S + 'UFFICIO2', status: 'Risposta data', replyDate: '2026-12-21', note: S + 'NOTA2' },
    { received: '2026-12-14', channel: 'PEC', subject: S + 'OGGETTO3', office: S + 'UFFICIO3', status: 'Aperta', replyDate: '', note: S + 'NOTA3' }
  ];
  st.contracts = [
    { object: S + 'CONTRATTO1', supplier: S + 'FORNITORE1', start: '2026-01-25', end: '2027-02-09', value: '850000', penalties: 'No', office: S + 'CUFFICIO1', published: '2026-01-25', note: S + 'CNOTA1' },
    { object: S + 'CONTRATTO2', supplier: S + 'FORNITORE2', start: '2026-03-01', end: '2028-02-29', value: '12000', penalties: 'Sì', office: S + 'CUFFICIO2', published: '2026-03-01', note: '' },
    { object: S + 'CONTRATTO3', supplier: S + 'FORNITORE3', start: '2025-11-21', end: '2026-12-16', value: '18000', penalties: 'Non so', office: S + 'CUFFICIO3', published: '2025-11-21', note: S + 'CNOTA3' }
  ];
  st.letterTest = { name: S + 'NOMETEST', treatedN: '500', treatedPaid: '210', controlN: '500', controlPaid: '175' };
  st.scoreboard = {
    S01: { value: '58,77%', date: '2026-12-23', status: 'Raggiunto' },
    S05: { value: '30,21% / 27,93%', date: '2026-12-23', status: 'In ritardo' },
    S18: { value: '126', date: '2026-12-23', status: 'In ritardo' }
  };
  st.bugs = {
    B01: { status: 'In corso', next: S + 'AZIONE1', due: '2026-12-20', proof: S + 'PROVA1', closed: '' },
    B07: { status: 'Bloccato', next: S + 'AZIONE2', due: '2027-01-20', proof: '', closed: '' },
    B12: { status: 'Chiuso', next: '', due: '2026-12-20', proof: S + 'PROVA3', closed: '2026-12-19' }
  };

  const b = Kit.bulletinData(st, '2026-12-26');
  assert.equal(b.isEmpty, false);
  assert.equal(b.group, 'Gruppo di prova');
  assert.equal(b.title, 'Bollettino — Gruppo di prova — dicembre 2026');
  assert.equal(b.generatedAt, '26/12/2026');

  assert.equal(b.scoreboard.total, 21);
  assert.equal(b.scoreboard.published, 3);
  assert.equal(b.scoreboard.unpublished, 18);
  assert.equal(b.scoreboard.reached, 1);
  assert.equal(b.scoreboard.late, 2);
  assert.equal(b.scoreboard.onTrack, 0);
  assert.deepEqual(b.scoreboard.publishedItems.map((x) => x.id), ['S01', 'S05', 'S18']);
  assert.equal(b.scoreboard.publishedItems[0].value, '58,77%');
  assert.equal(b.scoreboard.publishedItems[0].dateIt, '23/12/2026');
  assert.ok(!b.scoreboard.missingItems.some((x) => x.id === 'S01'));
  assert.ok(b.scoreboard.missingItems.some((x) => x.name === 'Rifiuti per abitante'));
  assert.equal(b.scoreboard.missingItems.length, 18);

  assert.equal(b.requests.total, 3);
  assert.equal(b.requests.valid, 3);
  assert.equal(b.requests.invalid, 0);
  assert.equal(b.requests.open, 2);
  assert.equal(b.requests.overdue, 1);
  assert.equal(b.requests.replied, 1);
  assert.equal(b.requests.within30, 1);
  assert.equal(b.requests.withinPct, 100);
  assert.equal(b.requests.medianDays, 20);

  assert.equal(b.contracts.total, 3);
  assert.equal(b.contracts.active, 2);
  assert.equal(b.contracts.expiring90, 1);
  assert.equal(b.contracts.expired, 1);
  assert.equal(b.contracts.activeValue, 862000);

  assert.equal(b.letterTest.done, true);
  assert.equal(b.letterTest.code, 'signal');
  assert.ok(Math.abs(b.letterTest.rateT - 42) < 1e-9);
  assert.ok(Math.abs(b.letterTest.rateC - 35) < 1e-9);
  assert.ok(Math.abs(b.letterTest.diffPp - 7) < 1e-9);
  assert.ok(b.letterTest.ciLow > 0 && b.letterTest.ciHigh > b.letterTest.ciLow);
  includes(b.letterTest.message, 'Segnale positivo');

  assert.equal(b.bugs.total, 12);
  assert.equal(b.bugs.closed, 1);
  assert.equal(b.bugs.inProgress, 1);
  assert.equal(b.bugs.blocked, 1);
  assert.equal(b.bugs.open, 9);
  assert.equal(b.bugs.overdue, 1);

  // Privacy: none of the free text from registers may appear anywhere in the bulletin data.
  const dump = JSON.stringify(b);
  for (const token of [S, 'CANALE1', 'OGGETTO', 'UFFICIO', 'NOTA', 'CONTRATTO', 'FORNITORE', 'CUFFICIO', 'CNOTA', 'NOMETEST', 'AZIONE', 'PROVA', '850000', '18000']) {
    excludes(dump, token, 'bulletinData (privacy)');
  }
  // The published scoreboard values/dates and fixed study gaps are the only extra content.
  includes(dump, '58,77%');
  includes(dump, '23/12/2026');
  includes(dump, 'Screening mammella e colon-retto');

  // Incomplete letter test: not done, but not "empty" (the user started entering data).
  const partial = Kit.bulletinData({ letterTest: { treatedN: '500' } }, '2026-12-26');
  assert.equal(partial.isEmpty, false);
  assert.equal(partial.letterTest.done, false);
  assert.equal(partial.letterTest.code, 'incomplete');
  // Value without a valid date is not published and is listed as missing.
  const noDate = Kit.bulletinData({ scoreboard: { S01: { value: '62', date: '', status: 'In linea' } } }, '2026-12-26');
  assert.equal(noDate.isEmpty, false);
  assert.equal(noDate.scoreboard.published, 0);
  assert.equal(noDate.scoreboard.unpublished, 21);
  assert.equal(noDate.scoreboard.onTrack, 1);
});

check('csvCell escapes quotes, commas, newlines and formula injection', () => {
  assert.equal(Kit.csvCell('plain'), 'plain');
  assert.equal(Kit.csvCell('a,b'), '"a,b"');
  assert.equal(Kit.csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(Kit.csvCell('line1\nline2'), '"line1\nline2"');
  assert.equal(Kit.csvCell('=1+1'), "'=1+1");
  assert.equal(Kit.csvCell('+39 123'), "'+39 123");
  assert.equal(Kit.csvCell('@cmd'), "'@cmd");
  assert.equal(Kit.csvCell('-5'), "'-5");
  assert.equal(Kit.csvCell(null), '');
});

check('csvAll: all sections, 21 scoreboard rows, 12 bug rows, computed values, CRLF', () => {
  const st = Kit.defaultState();
  st.requests.push({ received: '2026-01-05', channel: 'PEC', subject: 'Accesso atti', office: 'Segreteria', status: 'Risposta data', replyDate: '2026-01-20', note: 'ok' });
  st.requests.push({ received: '2026-02-01', channel: 'Email', subject: '=HYPERLINK("x")', office: '', status: 'Aperta', replyDate: '', note: '' });
  st.contracts.push({ object: 'Rifiuti', supplier: 'X', start: '2026-01-01', end: '2027-02-09', value: '1000', penalties: 'No', office: 'Ambiente', published: '2026-01-02', note: '' });
  st.letterTest = { name: 'Test TARI', treatedN: '500', treatedPaid: '210', controlN: '500', controlPaid: '175', sentDate: '2027-01-04' };
  st.scoreboard.S01 = { value: '62,5', date: '2026-12-01', status: 'In linea' };
  st.bugs.B01 = { status: 'Chiuso', next: '', due: '2026-03-01', proof: 'prot. 123', closed: '2026-02-20' };
  st.gates.g12 = { 0: true };
  st.diagnosis = { collection: '72', delay: '126', wasteEnd: '2027-01-10' };
  const csv = Kit.csvAll(st, '2026-12-26');
  assert.ok(csv.endsWith('\r\n'));
  assert.ok(!/[^\r]\n/.test(csv), 'only CRLF line endings');
  for (const section of ['RICHIESTE', 'CONTRATTI', 'TEST LETTERE', 'CRUSCOTTO', 'BUG (B01–B12)', 'TRAGUARDI', 'DIAGNOSI']) {
    includes(csv, section, 'CSV section');
  }
  includes(csv, '1,2026-01-05,PEC,Accesso atti,Segreteria,2026-02-04,Risposta data,2026-01-20,15,ok');
  includes(csv, "'=HYPERLINK(\"\"x\"\")", 'formula injection guard in CSV');
  includes(csv, 'Rifiuti,X,2026-01-01,2027-02-09,1000,No,Ambiente,2026-01-02,');
  includes(csv, 'Data invio lettere,2027-01-04,Lettura dopo 8 settimane,2027-03-01');
  includes(csv, 'Trattati,500,210,42.00');
  includes(csv, 'Controllo,500,175,35.00');
  includes(csv, 'Differenza (punti),7.00');
  includes(csv, '1,Raccolta differenziata,Mensile,"58,77% (2025) [S12]",65% al mese 24; 75% al mese 48,"62,5",2026-12-01,In linea');
  includes(csv, '2,Rifiuti per abitante,Mensile,571 kg (2025) [S12],Ridurre; pubblicare ogni mese,,,Dato mancante');
  includes(csv, '"62,5",2026-12-01,In linea');
  includes(csv, 'B01,Acqua non testata (o risultati non pubblicati),Rischi vite');
  includes(csv, ',Chiuso,,2026-03-01,prot. 123,2026-02-20');
  includes(csv, '12 mesi — trasparenza,1,5,Sì');
  includes(csv, 'Riscossione TARI+IMU 2025 (%),72');
  includes(csv, 'Diagnosi confermata');
  // 21 scoreboard rows and 12 bug rows: count lines that start with the row number / bug id.
  const lines = csv.split('\r\n');
  const scoreRows = lines.filter((l) => /^\d+,"?[^,]+/.test(l) && /,Mensile,|,Annuale,|,Ogni |,Quando fatto,|,Una volta/.test(l));
  assert.equal(scoreRows.length, 21, 'scoreboard rows in CSV');
  const bugRows = lines.filter((l) => /^B\d\d,/.test(l));
  assert.equal(bugRows.length, 12, 'bug rows in CSV');
});

// ---------------------------------------------------------------------------
// 5. State: defaults, normalisation, round-trip
// ---------------------------------------------------------------------------
check('defaultState and normalizeState: safe defaults, junk dropped, early flags kept', () => {
  const d = Kit.defaultState();
  assert.equal(d.version, 1);
  assert.equal(d.groupName, '');
  assert.deepEqual(d.requests, []);
  assert.equal(d.letterTest.treatedN, '');
  assert.equal(d.letterTest.sentDate, '');
  assert.equal(Kit.normalizeState(null).version, 1);
  assert.equal(Kit.normalizeState('x').requests.length, 0);
  const n = Kit.normalizeState({
    groupName: '  Gruppo X  ',
    requests: [{ received: '2026-01-01', subject: 5 }, null, 'junk'],
    contracts: [{ object: 'X', value: 12 }],
    letterTest: { treatedN: 500, sentDate: '2027-01-10' },
    scoreboard: { S01: { value: 62.5, date: '2026-12-01', status: 'In linea' }, ZZ: { value: 'x' } },
    bugs: { B01: { status: 'Chiuso' }, ZZ: {} },
    gates: { g12: { 0: true, 1: 0, 2: 'yes' }, early: { 1: true } },
    diagnosis: { collection: 72, delay: 126 },
    updatedAt: '2026-12-26T10:00:00.000Z'
  });
  assert.equal(n.groupName, '  Gruppo X  ');
  assert.equal(n.requests.length, 1);
  assert.equal(n.requests[0].subject, '5');
  assert.equal(n.contracts[0].value, '12');
  assert.equal(n.letterTest.treatedN, '500');
  assert.equal(n.letterTest.sentDate, '2027-01-10');
  assert.equal(n.scoreboard.S01.value, '62.5');
  assert.equal(n.scoreboard.ZZ, undefined);
  assert.equal(n.bugs.B01.status, 'Chiuso');
  assert.equal(n.bugs.ZZ, undefined);
  assert.equal(n.gates.g12[0], true);
  assert.equal(n.gates.g12[1], false);
  assert.equal(n.gates.g12[2], true);
  assert.equal(n.gates.early[1], true);
  assert.equal(n.diagnosis.collection, '72');
  assert.equal(n.updatedAt, '2026-12-26T10:00:00.000Z');
  // Round-trip through JSON keeps everything.
  const again = Kit.normalizeState(JSON.parse(JSON.stringify(n)));
  assert.deepEqual(again, n);
});

// ---------------------------------------------------------------------------
// 4b. Deadline calendar (.ics, C09)
// ---------------------------------------------------------------------------
check('buildICS: valid RFC 5545 basics, CRLF, 75-octet folding, date arithmetic, deterministic UIDs, no register text', () => {
  const today = '2026-12-29';
  const unfold = (s) => s.replace(/\r\n[ \t]/g, '');
  const physical = (s) => s.split('\r\n').filter((l, i, a) => i < a.length - 1);
  const assertWire = (ics, label) => {
    assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Casapesenna//Comune aperto//IT\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n'), label + ': header');
    assert.ok(ics.endsWith('END:VCALENDAR\r\n'), label + ': footer');
    assert.ok(!/[^\r]\n/.test(ics), label + ': only CRLF');
    assert.ok(!/\r(?!\n)/.test(ics), label + ': no bare CR');
    for (const l of physical(ics)) {
      assert.ok(Buffer.byteLength(l, 'utf8') <= 75, label + ': physical line over 75 octets: ' + Buffer.byteLength(l, 'utf8') + ' ' + l);
    }
    const ul = unfold(ics).split('\r\n').filter(Boolean);
    assert.equal(ul[0], 'BEGIN:VCALENDAR', label + ': first logical line');
    assert.equal(ul[ul.length - 1], 'END:VCALENDAR', label + ': last logical line');
    return ul;
  };
  const eventBlocks = (ul) => {
    const blocks = [];
    let cur = null;
    for (const l of ul) {
      if (l === 'BEGIN:VEVENT') { cur = []; continue; }
      if (l === 'END:VEVENT') { assert.ok(cur, 'END:VEVENT without BEGIN'); blocks.push(cur); cur = null; continue; }
      if (cur) { cur.push(l); }
    }
    assert.equal(cur, null, 'unterminated VEVENT');
    return blocks;
  };

  // Empty state: valid calendar, only the 12 monthly scoreboard reminders.
  const empty = Kit.buildICS(Kit.defaultState(), today);
  assert.equal(empty, Kit.buildICS(Kit.defaultState(), today), 'deterministic for the same state and today');
  const el = assertWire(empty, 'empty');
  const eb = eventBlocks(el);
  assert.equal(eb.length, 12, 'empty state: 12 monthly events');
  for (const block of eb) {
    assert.equal(block.filter((l) => l.startsWith('UID:cruscotto-2027-')).length, 1, 'monthly UID: ' + block[0]);
  }
  assert.equal(el.filter((l) => l.startsWith('UID:cruscotto-2027-')).length, 12);
  assert.ok(el.includes('DTSTART;VALUE=DATE:20270101'), 'first monthly event is 1 Jan 2027');
  assert.ok(el.includes('DTEND;VALUE=DATE:20270102'), 'all-day event ends next day');
  assert.ok(el.includes('DTSTART;VALUE=DATE:20271201'), 'last monthly event is 1 Dec 2027');
  assert.ok(!el.includes('UID:richiesta-') && !el.includes('UID:contratto-') && !el.includes('UID:bug-') && !el.includes('UID:test-lettere-'));
  // On the 1st of a month the reminder is that same day.
  const firstDay = Kit.buildICS(Kit.defaultState(), '2027-01-01');
  assert.ok(firstDay.includes('DTSTART;VALUE=DATE:20270101'));
  assert.ok(firstDay.includes('UID:cruscotto-2027-01@casapesenna-comune-aperto'));
  assert.ok(firstDay.includes('UID:cruscotto-2027-12@casapesenna-comune-aperto'));
  assert.ok(!firstDay.includes('UID:cruscotto-2028-'));

  // Filled state with every event kind, plus secrets that must never be exported.
  const st = Kit.defaultState();
  st.groupName = 'GRUPPO SEGRETO';
  st.requests.push({ received: '2026-12-01', channel: 'PEC', subject: 'OGGETTO RISERVATO', office: 'UFFICIO X', status: 'Aperta', replyDate: '', note: 'NOTA PRIVATA' });
  st.requests.push({ received: '2026-12-05', channel: 'Email', subject: 'RISPOSTA', office: '', status: 'Risposta data', replyDate: '2026-12-10', note: '' });
  st.requests.push({ received: '2026-12-06', channel: 'PEC', subject: 'CHIUSA', office: '', status: 'Chiusa', replyDate: '', note: '' });
  st.requests.push({ received: 'not-a-date', status: 'Aperta', subject: 'ROTTA' });
  st.requests.push({ received: '2026-12-02', status: 'Risposta data', replyDate: '', subject: 'STATO SENZA DATA' });
  st.contracts.push({ object: 'OGGETTO CONTRATTO', supplier: 'FORNITORE X', start: '2026-01-01', end: '2026-12-29', value: '999', penalties: 'No', office: 'UFFICIO Y', published: '', note: 'NOTA CONTRATTO' });
  st.contracts.push({ object: 'NON SCADE', start: '2026-01-01', end: '2027-03-29' });
  st.contracts.push({ object: 'FUORI 91', start: '2026-01-01', end: '2027-03-30' });
  st.contracts.push({ object: 'SCADUTO', start: '2025-01-01', end: '2026-12-28' });
  st.contracts.push({ object: 'FUTURO', start: '2027-01-01', end: '2027-02-01' });
  st.contracts.push({ object: 'SENZA FINE', start: '2026-01-01', end: '' });
  st.contracts.push({ object: 'INIZIO ROTTO', start: 'xx', end: '2027-01-15' });
  st.bugs.B01 = { status: 'Chiuso', next: 'AZIONE SEGRETA', due: '2026-12-20', proof: 'PROVA SEGRETA', closed: '2026-12-19' };
  st.bugs.B02 = { status: '', next: '', due: '2027-02-01', proof: '', closed: '' };
  st.bugs.B07 = { status: 'In corso', next: 'AZIONE B07', due: '2027-01-15', proof: '', closed: '' };
  st.bugs.B08 = { status: 'Bloccato', next: '', due: '2027-01-20', proof: '', closed: '' };
  st.bugs.B09 = { status: 'Aperto', next: '', due: '', proof: '', closed: '' };
  st.bugs.B10 = { status: 'Aperto', next: '', due: 'not-a-date', proof: '', closed: '' };
  st.letterTest = { name: 'NOME TEST SEGRETO', treatedN: '500', treatedPaid: '210', controlN: '500', controlPaid: '175', sentDate: '2026-12-15' };
  st.scoreboard.S01 = { value: 'VALORE SEGRETO 62,5', date: '2026-12-01', status: 'In linea' };

  const ics = Kit.buildICS(st, today);
  assert.equal(ics, Kit.buildICS(st, today), 'deterministic for the same state');
  const ul = assertWire(ics, 'filled');
  const blocks = eventBlocks(ul);
  assert.equal(blocks.length, 19, '1 request + 2 contracts + 3 bugs + 1 letter + 12 monthly');
  const uids = [];
  let prevStart = '';
  for (const block of blocks) {
    const uidLines = block.filter((l) => l.startsWith('UID:'));
    assert.equal(uidLines.length, 1, 'one UID per event');
    uids.push(uidLines[0].slice(4));
    assert.equal(block.filter((l) => l === 'DTSTAMP:20261229T000000Z').length, 1, 'DTSTAMP UTC');
    const starts = block.filter((l) => l.startsWith('DTSTART;VALUE=DATE:'));
    const ends = block.filter((l) => l.startsWith('DTEND;VALUE=DATE:'));
    assert.equal(starts.length, 1, 'one DTSTART');
    assert.equal(ends.length, 1, 'one DTEND');
    assert.ok(/^DTSTART;VALUE=DATE:\d{8}$/.test(starts[0]), 'DTSTART shape');
    assert.ok(/^DTEND;VALUE=DATE:\d{8}$/.test(ends[0]), 'DTEND shape');
    assert.ok(starts[0].slice(-8) < ends[0].slice(-8), 'DTEND after DTSTART');
    assert.ok(block.some((l) => l.startsWith('SUMMARY:') && l.length > 8), 'SUMMARY');
    assert.ok(block.some((l) => l.startsWith('DESCRIPTION:') && l.length > 12), 'DESCRIPTION');
    assert.ok(block.includes('TRANSP:TRANSPARENT'), 'TRANSP');
    const start = starts[0].slice(-8);
    assert.ok(start >= prevStart, 'events sorted by start date');
    prevStart = start;
  }
  assert.equal(new Set(uids).size, uids.length, 'UIDs unique');
  assert.ok(!/BEGIN:VALARM/.test(ics), 'no alarms');
  assert.ok(!/ATTENDEE|ORGANIZER|URL:/i.test(ics), 'no attendee/organizer/url');
  // Event dates and labels.
  assert.ok(ul.includes('UID:richiesta-1-20261231@casapesenna-comune-aperto'));
  assert.ok(ul.includes('DTSTART;VALUE=DATE:20261231'));
  assert.ok(ul.includes('DTEND;VALUE=DATE:20270101'));
  assert.ok(ul.includes('SUMMARY:Richiesta n. 1 — scadenza 30 giorni'));
  assert.ok(ul.includes('UID:contratto-1-20261229@casapesenna-comune-aperto'));
  assert.ok(ul.includes('UID:contratto-2-20270329@casapesenna-comune-aperto'));
  assert.ok(ul.includes('UID:bug-B02-20270201@casapesenna-comune-aperto'));
  assert.ok(ul.includes('UID:bug-B07-20270115@casapesenna-comune-aperto'));
  assert.ok(ul.includes('UID:bug-B08-20270120@casapesenna-comune-aperto'));
  assert.ok(ul.includes('SUMMARY:Bug B08 — scadenza'));
  assert.ok(ul.includes('UID:test-lettere-20270209@casapesenna-comune-aperto'));
  assert.ok(ul.includes('SUMMARY:Test lettere — lettura dopo 8 settimane'));
  assert.equal(ul.filter((l) => l.startsWith('UID:cruscotto-2027-')).length, 12);
  assert.equal(uids.filter((u) => u.startsWith('richiesta-')).length, 1, 'only the open request');
  assert.equal(uids.filter((u) => u.startsWith('contratto-')).length, 2, 'only contracts within 90 days');
  assert.equal(uids.filter((u) => u.startsWith('bug-')).length, 3, 'only open/non-closed bugs with a valid due date');
  assert.ok(!ul.some((l) => l.startsWith('UID:bug-B01') || l.startsWith('UID:bug-B09') || l.startsWith('UID:bug-B10')));
  assert.ok(!ul.some((l) => l.startsWith('UID:contratto-3') || l.startsWith('UID:contratto-4') || l.startsWith('UID:contratto-5') || l.startsWith('UID:contratto-6') || l.startsWith('UID:contratto-7')));
  // Privacy: nothing typed into the register reaches the calendar.
  const flat = ul.join('\n');
  for (const secret of ['GRUPPO SEGRETO', 'OGGETTO RISERVATO', 'UFFICIO X', 'NOTA PRIVATA', 'RISPOSTA', 'CHIUSA', 'ROTTA', 'STATO SENZA DATA', 'OGGETTO CONTRATTO', 'FORNITORE X', 'UFFICIO Y', 'NOTA CONTRATTO', 'NON SCADE', 'FUORI 91', 'SCADUTO', 'FUTURO', 'SENZA FINE', 'INIZIO ROTTO', 'NOME TEST SEGRETO', 'AZIONE SEGRETA', 'PROVA SEGRETA', 'AZIONE B07', 'VALORE SEGRETO']) {
    assert.ok(!flat.includes(secret), 'ICS leaks register text: ' + secret);
  }
  // Escaping and folding helpers.
  assert.equal(Kit.icsEscape('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
  const longLine = 'SUMMARY:' + 'à'.repeat(120) + ', fine';
  const folded = Kit.foldICSLine(longLine);
  const fl = folded.split('\r\n');
  assert.ok(fl.length > 1, 'long line is folded');
  for (const l of fl) { assert.ok(Buffer.byteLength(l, 'utf8') <= 75, 'folded line <= 75 octets'); }
  for (let i = 1; i < fl.length; i++) { assert.equal(fl[i][0], ' ', 'continuation starts with space'); }
  assert.equal(folded.replace(/\r\n /g, ''), longLine, 'unfolding restores the line');
});

// ---------------------------------------------------------------------------
// 3c. Request pack for the missing numbers (C03)
// ---------------------------------------------------------------------------
const REQ_DIR = path.join(HERE, 'richieste');
const REQ_FILES = [
  '01-tributi-e-pagamenti.md',
  '02-rifiuti-contratto-e-gara.md',
  '03-acqua-e-pozzi.md',
  '04-screening.md',
  '05-beni-confiscati.md',
  '06-scuola.md',
  '07-personale.md',
  '08-strade-e-fibra.md'
];
const reqRead = (f) => read(path.join(REQ_DIR, f));
const reqReadme = fs.existsSync(path.join(REQ_DIR, 'README.md')) ? reqRead('README.md') : '';
const reqTexts = Object.fromEntries(REQ_FILES.map((f) => [f, fs.existsSync(path.join(REQ_DIR, f)) ? reqRead(f) : '']));
const reqAll = [reqReadme, ...Object.values(reqTexts)].join('\n');
const studyCorpus = fs.readdirSync(ROOT).filter((f) => f.endsWith('.md')).map((f) => read(path.join(ROOT, f))).join('\n');

check('request pack: README index + 8 templates exist; each row maps to S#/B# and study files', () => {
  assert.ok(fs.existsSync(path.join(REQ_DIR, 'README.md')), 'README.md must exist');
  for (const f of REQ_FILES) assert.ok(fs.existsSync(path.join(REQ_DIR, f)), f + ' must exist');
  const rows = reqReadme.split(/\r?\n/).filter((l) => l.startsWith('|') && !/^\|\s*-+/.test(l) && !/\|\s*#\s*\|/.test(l));
  assert.equal(rows.length, 8, 'README index must have one row per template');
  const sIds = new Set(Kit.SCOREBOARD.map((x) => x.id));
  const bIds = new Set(Kit.BUGS.map((x) => x.id));
  for (const f of REQ_FILES) {
    const row = rows.find((r) => r.includes(`(${f})`));
    assert.ok(row, 'README index must link ' + f);
    const cells = row.split('|');
    assert.ok(cells.length >= 8, 'README row must keep its 6 columns: ' + f);
    const feeds = cells[5]; // "Indicatori e bug alimentati" column
    const refs = cells[6];  // "Riferimenti dello studio" column
    const rowS = new Set((feeds.match(/\bS\d\d\b/g) || []));
    const rowB = new Set((feeds.match(/\bB\d\d\b/g) || []));
    assert.ok(rowS.size >= 1, 'README row names at least one S indicator: ' + f);
    assert.ok(rowB.size >= 1, 'README row names at least one B bug: ' + f);
    for (const s of rowS) assert.ok(sIds.has(s), 'unknown scoreboard id ' + s + ' in README row for ' + f);
    for (const b of rowB) assert.ok(bIds.has(b), 'unknown bug id ' + b + ' in README row for ' + f);
    // The template's "Alimenta" line agrees with the README row.
    const alimenta = (reqTexts[f].match(/\*\*Alimenta:\*\* ([^\n]+)/) || [])[1] || '';
    const tCodes = alimenta.match(/\b[SB]\d\d\b/g) || [];
    const tS = new Set(tCodes.filter((c) => c[0] === 'S'));
    const tB = new Set(tCodes.filter((c) => c[0] === 'B'));
    assert.deepEqual([...tS].sort(), [...rowS].sort(), 'S ids must match README for ' + f);
    assert.deepEqual([...tB].sort(), [...rowB].sort(), 'B ids must match README for ' + f);
    assert.ok(/`[^`]+\.md`/.test(refs), 'README row cites study files: ' + f);
    assert.ok(/`[^`]+\.md`/.test(reqTexts[f]), 'template cites study files: ' + f);
  }
});

check('request pack: every template has placeholders, aggregate wording, 30-day ask, register link', () => {
  for (const f of REQ_FILES) {
    const t = reqTexts[f];
    for (const token of ['[nome]', '[data]', '[protocollo]', '## Testo pronto da copiare', '## Dove registrarlo nel cruscotto', '30 giorni', 'non pubblicato', 'in forma aggregata', 'Sezione 2. Richieste', '5. Cruscotto', '6. Bug', 'Protocollo da annotare dopo l\'invio', 'pagina pubblica e gratuita']) {
      includes(t, token, f);
    }
    assert.ok(/\*\*Destinatari[oa]?:\*\*/.test(t), 'addressee line missing in ' + f);
    includes(t, 'Sono [nome], cittadino di Casapesenna', f);
    // The text to send must be clean of study codes (they stay in the header and the register notes).
    const copy = t.slice(t.indexOf('## Testo pronto da copiare'), t.indexOf('## Dove registrarlo nel cruscotto'));
    assert.ok(copy.length > 800, 'copy text present in ' + f);
    assert.ok(!/\[(?:S|D|H|K|E|F)\d+\]/.test(copy), 'study code in the text to send: ' + f);
    assert.ok(!copy.includes('[Part A]'), 'Part A code in the text to send: ' + f);
    assert.ok(copy.includes('[nome]') && copy.includes('[data]'), 'name and date placeholders inside the copy text: ' + f);
    assert.ok(/Aggiorna \*\*6\. Bug\*\* solo quando il test di chiusura è vero e pubblicato\./.test(t), 'bug closure rule missing in ' + f);
  }
  // 08 is the roads/fiber ask: it must cover the concrete evidence route, not generic wording.
  const roads = reqTexts['08-strade-e-fibra.md'];
  for (const token of ['fibra ottica', 'ripristino', 'garanzie o cauzioni', 'via Sant\'Aniello', 'J27H21005390001', 'acque meteoriche', 'Segnala disservizio', 'Promemoria per chi segnala una strada']) {
    includes(roads, token, '08-strade-e-fibra.md');
  }
});

const NUM_FACTS = {
  '01-tributi-e-pagamenti.md': [
    ['5,8 milioni', ['€5.8m']],
    ['4,7 milioni', ['€4.7m']],
    ['3,3 milioni', ['€3.3m']],
    ['28%', ['28%']],
    ['4,112', ['4.112']],
    ['48%', ['48%']],
    ['2,8 milioni', ['€2.8m']],
    ['126 giorni', ['126 days', '126 giorni']],
    ['1.293.000', ['1,293,000']],
    ['1.357.000', ['1,357,000']],
    ['30 giorni', ['30 days', '30 giorni']]
  ],
  '02-rifiuti-contratto-e-gara.md': [
    ['58,77%', ['58.77%']],
    ['571 kg', ['571 kg']],
    ['75,03%', ['75.03%']],
    ['7 agosto 2026', ['7 August 2026']],
    ['15 anni', ['15 years', '15-year']],
    ['2,5 miliardi', ['€2.5bn', '2.5bn', '2.5 billion']],
    ['103', ['103']],
    ['29 settembre 2026', ['29 September 2026', '29 Sept 2026']],
    ['9 dicembre 2026', ['9 December 2026']],
    ['28 aprile 2025', ['28 April 2025']]
  ],
  '03-acqua-e-pozzi.md': [
    ['14 µg/l', ['14 µg/l']],
    ['10 µg/l', ['limit 10']],
    ['3,6 µg/l', ['3.6 vs 1.6']],
    ['1,6 µg/l', ['3.6 vs 1.6']],
    ['maggio 2026', ['May 2026']],
    ['febbraio 2026', ['February 2026']],
    ['Villa Literno Salute', ['Villa Literno Salute']],
    ['Albanova', ['Albanova']],
    ['progetto definitivo', ['Progetto definitivo', 'progetto definitivo']]
  ],
  '04-screening.md': [
    ['30,21%', ['30.21%']],
    ['27,93%', ['27.93%']],
    ['2024', ['2024']]
  ],
  '05-beni-confiscati.md': [
    ['31', ['31 confiscated', '31 assets']],
    ['16 destinati', ['16 destined']],
    ['15 in gestione', ['15 in management']],
    ['11', ['11 are in the Agrorinasce list', '11 assets listed']],
    ['5 beni', ['5 assets']],
    ['3 valorizzati', ['3 valued']],
    ['3 unità lavorative', ['3 labour units']],
    ['1,0', ['1.0 per valued asset', '1.0 per asset']],
    ['10,7', ['10.7 per asset', '10.7 per valued asset']],
    ['11 dicembre 2026', ['11 December 2026']],
    ['ottobre 2023', ['October 2023']],
    ['giugno 2022', ['June 2022']]
  ],
  '06-scuola.md': [
    ['1.513', ['1,513']],
    ['2011', ['2011']],
    ['1.086', ['1,086']],
    ['2026', ['2026']],
    ['28%', ['28%']],
    ['606', ['606']],
    ['30 giorni', ['30 days', '30 giorni']]
  ],
  '07-personale.md': [
    ['1,1 milioni', ['€1.1m']],
    ['34,9%', ['34.9%']],
    ['25 contatti', ['25 staff contacts']],
    ['2025', ['2025']]
  ],
  '08-strade-e-fibra.md': [
    ['612k', ['€612k']],
    ['2,4m', ['€2.4m']],
    ['J27H21005390001', ['J27H21005390001']],
    ['2025', ['2025']],
    ['2026', ['2026']]
  ]
};

check('request pack: every quoted number matches the study (Italian wording in template, English in study)', () => {
  assert.deepEqual(Object.keys(NUM_FACTS), REQ_FILES);
  for (const [f, facts] of Object.entries(NUM_FACTS)) {
    const t = reqTexts[f];
    for (const [templateToken, studyVariants] of facts) {
      includes(t, templateToken, f);
      assert.ok(studyVariants.some((v) => studyCorpus.includes(v)), `${f}: token "${templateToken}" has no matching study text (${studyVariants.join(' | ')})`);
    }
  }
  // The core falsifier numbers quoted in the pack are the ones the cruscotto uses.
  includes(Kit.SCOREBOARD.find((x) => x.id === 'S17').base, '48%');
  includes(Kit.SCOREBOARD.find((x) => x.id === 'S18').base, '126 giorni');
  includes(Kit.SCOREBOARD.find((x) => x.id === 'S05').base, '30,21% / 27,93%');
});

check('request pack: no legal citations, no stale numbers, no accusations or personal names', () => {
  for (const [name, t] of [['README.md', reqReadme], ...Object.entries(reqTexts)]) {
    assert.ok(!/\bart\.\s*\d/i.test(t), 'article citation in ' + name);
    assert.ok(!/\barticol[oi]\s+\d/i.test(t), 'article citation in ' + name);
    assert.ok(!/D\.\s*Lgs/i.test(t), 'legislative decree in ' + name);
    assert.ok(!/legge\s+\d+\s*\/\s*\d{4}/i.test(t), 'law number in ' + name);
    assert.ok(!/\bL\.\s*\d+\/\d{4}/.test(t), 'law number in ' + name);
    assert.ok(!/241\s*\/\s*1990/.test(t), 'unverified law ref 241/1990 in ' + name);
    assert.ok(!/33\s*\/\s*2013/.test(t), 'unverified law ref 33/2013 in ' + name);
    for (const bad of ['50,7', '50.7', '14,7', '14.7', '15–64', '15-64']) {
      assert.ok(!t.includes(bad), `stale employment token "${bad}" in ${name}`);
    }
    for (const bad of ['denuncia', 'avvocato', 'diffida', 'ricorso', 'Paolo Di Bello', 'Di Bello', 'Seattle']) {
      assert.ok(!t.toLowerCase().includes(bad.toLowerCase()), `banned wording "${bad}" in ${name}`);
    }
  }
});

check('request pack: relative links resolve; waste template points at the differenziata letters', () => {
  const linkRe = /`((?:\.\.\/)+[^`]+\.md)`/g;
  let linkCount = 0;
  for (const [name, t] of [['README.md', reqReadme], ...Object.entries(reqTexts)]) {
    let m;
    while ((m = linkRe.exec(t))) {
      linkCount++;
      const target = path.resolve(REQ_DIR, m[1]);
      assert.ok(fs.existsSync(target), `${name}: link does not exist: ${m[1]}`);
    }
  }
  assert.ok(linkCount >= 4, 'relative links to the waste kit present');
  for (const target of ['../../kit-differenziata/lettera-ato.md', '../../kit-differenziata/lettera-sindaco.md']) {
    includes(reqTexts['02-rifiuti-contratto-e-gara.md'], target, '02 template');
  }
  includes(reqReadme, '../../kit-differenziata/lettera-solo-scritto.md', 'README');
});

check('request pack: only verified contacts; unverified addressees keep the send-time placeholder', () => {
  const allowedEmails = new Set([
    'comune.casapesenna@pec.it',
    'comune-casapesenna@libero.it',
    'edacaserta@pec.it',
    'segreteria@entedambitocaserta.it'
  ]);
  const emails = reqAll.match(/[\w.+-]+@[\w.-]+\.\w+/g) || [];
  assert.ok(emails.length > 0, 'verified emails present in the pack');
  for (const e of emails) assert.ok(allowedEmails.has(e), 'unverified email address in the pack: ' + e);
  includes(reqTexts['01-tributi-e-pagamenti.md'], 'comune.casapesenna@pec.it', '01 template');
  includes(reqTexts['02-rifiuti-contratto-e-gara.md'], 'edacaserta@pec.it', '02 template');
  includes(reqTexts['05-beni-confiscati.md'], 'comune.casapesenna@pec.it', '05 template');
  includes(reqTexts['07-personale.md'], 'comune.casapesenna@pec.it', '07 template');
  includes(reqTexts['08-strade-e-fibra.md'], 'comune.casapesenna@pec.it', '08 template');
  for (const f of ['03-acqua-e-pozzi.md', '04-screening.md', '05-beni-confiscati.md', '06-scuola.md']) {
    includes(reqTexts[f], '[PEC / indirizzo — da verificare prima dell\'invio]', f);
  }
  // The two verified addressees come from the existing waste-kit letters.
  const letterSindaco = read(path.join(HERE, '..', 'kit-differenziata', 'lettera-sindaco.md'));
  const letterAto = read(path.join(HERE, '..', 'kit-differenziata', 'lettera-ato.md'));
  includes(letterSindaco, 'comune.casapesenna@pec.it');
  includes(letterSindaco, 'comune-casapesenna@libero.it');
  includes(letterAto, 'edacaserta@pec.it');
  includes(letterAto, 'segreteria@entedambitocaserta.it');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
