// Checks for atlante.html, the presentation-grade civic data story.
// Run: node agente/verifica-atlante.mjs
//      node agente/verifica-atlante.mjs --self-test
// Zero dependencies. Read-only. Exits 1 on failure.
//
// What it protects:
//   - atlante.html is exactly what agente/costruisci-atlante.mjs builds today (no stale copy);
//   - it is one offline file: no network, no external resource, no storage, no forms;
//   - every number shown in prose, charts and cards comes from dati/serie.json or the
//     named study files; Italian claim copy may not introduce a digit that is not in
//     the English original record;
//   - 21 indicators and 13 public claims are present, classified honestly (10/3/8 and 4/7/2);
//     the three personal starting leads (rows 2-4) and the withdrawn local saying (row 6)
//     are excluded from the presentation;
//   - sources: every bracket code or source badge exists in dati/fonti.json and every
//     inline source link points to its source-list entry;
//   - print A4, 390 px mobile, reduced motion and accessibility affordances are present;
//   - the dashboard wiring (AGENTS.md, map, verifier allow-list) names these commands.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAtlante } from './costruisci-atlante.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const HTML_REL = 'atlante.html';

function walkFiles(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') { continue; }
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) { walkFiles(abs, out); }
    else { out.set(path.relative(ROOT, abs).split(path.sep).join('/'), fs.readFileSync(abs, 'utf8')); }
  }
  return out;
}
const read = (rel) => { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { return null; } };

const decode = (s) => String(s)
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const stripTags = (s) => decode(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const tokens = (s) => (String(s).replace(/\*\*/g, '').match(/\d+/g) || []);

function loadState() {
  const files = walkFiles(ROOT, new Map());
  const serie = JSON.parse(read('dati/serie.json'));
  const fonti = JSON.parse(read('dati/fonti.json'));
  const domande = JSON.parse(read('dati/domande.json'));
  return {
    html: files.get(HTML_REL) || '',
    files,
    serie, fonti, domande,
    solution: read('the-solution.md') || '',
    cause: read('cause-profonde.md') || '',
    generator: read('agente/costruisci-atlante.mjs') || ''
  };
}

const CLAIM_ANCHOR = /<article class="claim ([a-z]+)" data-verdict="([a-z]+)" data-claim="(\d+)">([\s\S]*?)<\/article>/g;
const paragraph = (body, cls, tag = 'p') => {
  const m = body.match(new RegExp('<' + tag + ' class="' + cls + '">([\\s\\S]*?)<\\/' + tag + '>'));
  return m ? m[1] : '';
};

function parseClaimCards(html) {
  return [...html.matchAll(CLAIM_ANCHOR)].map((m) => ({
    cls: m[1], verdict: m[2], n: Number(m[3]), body: m[4],
    stmt: stripTags(paragraph(m[4], 'cstmt', 'h3')),
    verdictText: stripTags(paragraph(m[4], 'cverd')),
    record: stripTags(paragraph(m[4], 'crec')),
    sources: stripTags(paragraph(m[4], 'csrc')).replace(/^Fonti:\s*/, '')
  }));
}
const IND_ANCHOR = /<article class="ind ([a-z]+)" data-ind="(S\d\d)">([\s\S]*?)<\/article>/g;
function parseIndCards(html) {
  return [...html.matchAll(IND_ANCHOR)].map((m) => ({
    status: m[1], id: m[2], body: m[3],
    value: paragraph(m[3], 'ival')
  }));
}
const expectedCat = (verdetto) => (/^WRONG/.test(verdetto) ? 'wrong' : (/^NOT CONFIRMED/.test(verdetto) ? 'unconfirmed' : (/^PARTLY/.test(verdetto) ? 'partly' : 'unknown')));
const expectedStatus = (i) => (i.ha_codice_fonte ? 'code' : (/^(not published|not tested|none found|no town survey)/.test(i.oggi) ? 'gap' : 'nocode'));

function runChecks(ctx) {
  const { html, serie, fonti, domande, solution, cause } = ctx;
  const text = stripTags(html);
  const results = [];
  const add = (name, fn) => {
    const errors = [];
    try { fn((msg) => errors.push(msg)); } catch (err) { errors.push('check crashed: ' + (err && err.message ? err.message : err)); }
    results.push({ name, errors });
  };

  // 1. Fresh build, byte for byte.
  add('atlante.html is identical to fresh buildAtlante() output (no drift)', (fail) => {
    if (!html) { fail('atlante.html is missing'); return; }
    const fresh = buildAtlante();
    if (fresh !== html) {
      fail('atlante.html is stale: rebuild with node agente/costruisci-atlante.mjs');
      const a = html.split('\n'); const b = fresh.split('\n');
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (a[i] !== b[i]) { fail('first difference at line ' + (i + 1) + ': file=' + JSON.stringify(String(a[i] || '').slice(0, 90)) + ' fresh=' + JSON.stringify(String(b[i] || '').slice(0, 90))); break; }
      }
    }
  });

  // 2. Offline single file.
  add('single offline file: no network, external resource, storage, forms or internal working files', (fail) => {
    if (/https?:\/\//i.test(html)) { fail('HTML contains an http(s):// URL'); }
    if (/(?:href|src|action|poster|data)\s*=\s*["']\s*(?:https?:)?\/\//i.test(html)) { fail('an attribute points to an external or protocol-relative URL'); }
    if (/@import/i.test(html)) { fail('CSS @import found'); }
    if (/url\s*\(/i.test(html)) { fail('CSS url() found'); }
    if (/<link\b/i.test(html)) { fail('<link> element found'); }
    if (/<(?:img|iframe|object|embed|video|audio|source|picture|canvas)\b/i.test(html)) { fail('embedded media/object element found'); }
    if (/<script\b[^>]*\bsrc\s*=/i.test(html)) { fail('external script found'); }
    if ((html.match(/<style\b/gi) || []).length !== 1) { fail('expected exactly one <style> block'); }
    if ((html.match(/<script\b/gi) || []).length !== 1) { fail('expected exactly one <script> block'); }
    for (const bad of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie']) {
      if (html.includes(bad)) { fail('forbidden API in page: ' + bad); }
    }
    if (/<(?:form|input|textarea|select)\b/i.test(html) || /contenteditable/i.test(html)) { fail('form control found: this is a data story, not a data-entry kit'); }
    for (const term of ['agente/', 'dati/', 'docs/', 'kit-comune', 'kit-differenziata', 'kit-screening', 'kit-beni', 'kit-scuola', 'kit-sondaggio', '.md', '.json', 'node agente', 'verifica-atlante', 'costruisci-atlante', 'richieste/', 'bozza PEC']) {
      if (html.includes(term)) { fail('public page contains internal working reference: ' + JSON.stringify(term)); }
    }
    if (!/^<!DOCTYPE html>/i.test(html)) { fail('missing HTML5 doctype'); }
  });

  // 3. Accessible shell.
  add('accessible shell: lang=it, title, viewport, skip link, landmarks, labelled charts, live region', (fail) => {
    if (!/<html lang="it">/.test(html)) { fail('missing <html lang="it">'); }
    const title = html.match(/<title>([^<]+)<\/title>/);
    if (!title || title[1].trim().length < 10) { fail('missing or empty <title>'); }
    if (!/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(html)) { fail('missing responsive viewport meta'); }
    if (!/<meta name="description" content="[^"]{40,}">/.test(html)) { fail('missing meta description'); }
    if (!/class="skip" href="#contenuto"/.test(html)) { fail('missing skip link'); }
    if (!/<main id="contenuto">/.test(html)) { fail('missing <main id="contenuto">'); }
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const m of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
      for (const id of m[1].split(/\s+/)) if (!ids.has(id)) { fail('aria-labelledby points to missing id ' + id); }
    }
    for (const m of html.matchAll(/<([a-z0-9]+)[^>]*\brole="img"[^>]*>/gi)) {
      if (!/aria-label="[^"]{10,}"/.test(m[0])) { fail('role="img" without a descriptive aria-label: ' + m[0].slice(0, 80)); }
    }
    if ((html.match(/role="img"/g) || []).length < 8) { fail('expected the charts to be exposed as labelled images (found ' + (html.match(/role="img"/g) || []).length + ')'); }
    for (const m of html.matchAll(/<button\b([^>]*)>/gi)) {
      if (!/type="button"/.test(m[1])) { fail('button without type="button": ' + m[0]); }
    }
    if (!/aria-live="polite"/.test(html)) { fail('missing aria-live region for the filter count'); }
    if (!/aria-pressed="true"/.test(html)) { fail('missing aria-pressed state on filter buttons'); }
    if (!/<nav class="nav" aria-label="Sezioni">/.test(html)) { fail('missing labelled navigation'); }
    if (!/:focus-visible\{[^}]*outline:/.test(html)) { fail('missing visible focus style'); }
    if (!/<h1>/.test(html)) { fail('missing single h1'); }
    if ((html.match(/<h1\b/g) || []).length !== 1) { fail('expected exactly one h1'); }
    if (!/<footer\b/.test(html) || !/<header\b/.test(html)) { fail('missing header/footer landmarks'); }
  });

  // 4. Source codes are real.
  add('every source badge and bracket code is a real source in dati/fonti.json or a named Part reference', (fail) => {
    const ids = new Set(fonti.fonti.map((f) => f.id));
    const nonCode = new Set(['Parte A1.1', 'Parte A1.2', 'Parte A3']);
    let badges = 0;
    for (const m of html.matchAll(/class="src"(?: href="#fonte-[A-Z]\d+"[^>]*)?>([^<]+)</g)) {
      badges++;
      const t = decode(m[1]);
      if (nonCode.has(t)) { continue; }
      const codes = t.match(/[A-Z]\d+/g) || [];
      if (!codes.length) { fail('source badge without a code or known Part reference: ' + t); }
      for (const c of codes) if (!ids.has(c)) { fail('source badge cites unknown code ' + c + ' in "' + t + '"'); }
    }
    if (badges < 25) { fail('expected many inline source badges, found ' + badges); }
    const targetIds = new Set([...html.matchAll(/\sid="(fonte-[A-Z]\d+)"/g)].map((m) => m[1]));
    let srcLinks = 0;
    for (const m of html.matchAll(/<a class="src" href="#(fonte-[A-Z]\d+)"[^>]*>([^<]+)<\/a>/g)) {
      srcLinks++;
      const target = m[1];
      const id = target.slice('fonte-'.length);
      if (!ids.has(id)) { fail('inline source link points to unknown source ' + id); }
      if (!targetIds.has(target)) { fail('inline source link target missing in the source list: #' + target); }
      const shown = (decode(m[2]).match(/[A-Z]\d+/) || [])[0];
      if (!shown || shown !== id) { fail('inline source link text ' + JSON.stringify(decode(m[2])) + ' does not match target ' + id); }
    }
    if (srcLinks < 25) { fail('expected inline source links for the cited numbers, found ' + srcLinks); }
    const nonCodeRefs = /(?:Part A1\.\d|Part A3|Parte A1\.\d|Parte A3)/g;
    for (const m of html.matchAll(/\[([^\]]+)\]/g)) {
      for (const c of m[1].match(/[A-Z]\d+/g) || []) {
        if (!ids.has(c)) { fail('bracket citation [' + m[1] + '] cites unknown source code ' + c); }
      }
    }
    // Bracket codes in the visible text (outside badges) must also exist.
    const bodyNoScript = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    const bodyNoBadges = bodyNoScript.replace(/<span class="src">[^<]*<\/span>/g, '').replace(/<a class="src" href="#fonte-[A-Z]\d+"[^>]*>[^<]*<\/a>/g, '');
    for (const m of bodyNoBadges.matchAll(/\[([^\]]+)\]/g)) {
      for (const c of m[1].match(/[A-Z]\d+/g) || []) if (!ids.has(c)) { fail('visible bracket citation [' + m[1] + '] cites unknown source ' + c); }
    }
    void nonCodeRefs;
  });

  // 5. Key numbers in Italian display form, each traced to serie.json.
  add('key numbers derived from dati/serie.json appear in Italian display form', (fail) => {
    const pack = JSON.stringify(serie);
    const pairs = [
      ['7,314', '7.314'], ['1,086', '1.086'], ['1,513 (2011)', '1.513'], ['6,869 (2021)', '6.869'],
      ['€16,182', '16.182'], ['€20,525', '20.525'], ['36.0%', '36,0%'], ['40.9%', '40,9%'], ['40.0%', '40,0%'],
      ['14.6%', '14,6%'], ['11.3%', '11,3%'], ['57.8%', '57,8%'], ['53.9%', '53,9%'], ['4.9 points', '4,9 punti'],
      ['58.77%', '58,77%'], ['571 kg', '571'], ['30.21%', '30,21%'], ['27.93%', '27,93%'],
      ['€1,110,256.77', '1.110.256,77'], ['about 606', '606'], ['946', '946'], ['1,480', '1.480'],
      ['31 total (2023)', '31 immobili (2023)'], ['11 listed by Agrorinasce (2026)', '11 nell’elenco Agrorinasce (2026)'],
      ['3 in a 5-asset sample (2022)', '3 lavoratori in un campione di 5 beni (2022)'],
      ['126 days (2025; law 30 days)', '126'], ['€5.8m', '€5,8m'], ['€4.7m', '€4,7m'], ['€3.3m', '€3,3m'], ['€6.4m', '€6,4m'],
      ['not published', 'non pubblicato'], ['none found', 'nessuno trovato'], ['no town survey', 'no town survey'],
      ['not tested', 'not tested']
    ];
    for (const [srcStr, itStr] of pairs) {
      if (!pack.includes(srcStr)) { fail('source string not in dati/serie.json: ' + JSON.stringify(srcStr)); }
      if (!text.includes(itStr)) { fail('atlante.html does not show ' + JSON.stringify(itStr) + ' (from serie.json ' + JSON.stringify(srcStr) + ')'); }
    }
    const keyCount = serie.numeri_chiave.length;
    if (keyCount !== 10) { fail('expected 10 key numbers in serie.json, found ' + keyCount); }
  });

  // 6. People and money charts show both series and computed deltas.
  add('charts show both series and computed deltas (children −28,2%, population +6,5%)', (fail) => {
    if (!/class="tfill warm" style="width:100%"/.test(html)) { fail('missing 2011 children bar'); }
    const kidsPct = (1086 / 1513 * 100).toFixed(2) + '%';
    if (!html.includes('class="tfill warm" style="width:' + kidsPct + '"')) { fail('2026 children bar width should be ' + kidsPct); }
    if (!text.includes('−28,2%')) { fail('missing computed children change −28,2%'); }
    if (!text.includes('+6,5%')) { fail('missing computed population change +6,5%'); }
    if (!text.includes('2011') || !text.includes('2026') || !text.includes('2021')) { fail('missing series years'); }
    const kids = ((1086 - 1513) / 1513 * 100);
    if (Math.round(kids * 10) / 10 !== -28.2) { fail('children delta arithmetic is wrong'); }
    if (((7314 - 6869) / 6869 * 100).toFixed(1) !== '6.5') { fail('population delta arithmetic is wrong'); }
  });

  // 7. Indicator matrix.
  add('21-indicator matrix: S01–S21 once each, statuses 10 code / 3 nocode / 8 gap, values match serie.json', (fail) => {
    if (serie.indicatori.length !== 21) { fail('serie.json has ' + serie.indicatori.length + ' indicators'); }
    const cards = parseIndCards(html);
    if (cards.length !== 21) { fail('expected 21 indicator cards, found ' + cards.length); }
    const byId = new Map(cards.map((c) => [c.id, c]));
    if (byId.size !== cards.length) { fail('duplicate data-ind card'); }
    const counts = { code: 0, nocode: 0, gap: 0 };
    for (const ind of serie.indicatori) {
      const card = byId.get(ind.id);
      if (!card) { fail('missing indicator card ' + ind.id); continue; }
      const want = expectedStatus(ind);
      counts[want]++;
      if (card.status !== want) { fail(ind.id + ': status class "' + card.status + '", expected "' + want + '"'); }
      if (decode(card.value) !== ind.oggi) { fail(ind.id + ': shown value differs from serie.json oggi'); }
    }
    if (counts.code !== 10 || counts.nocode !== 3 || counts.gap !== 8) {
      fail('unexpected status totals: ' + JSON.stringify(counts));
    }
    if (!html.includes('<b>10</b> con codice fonte') || !html.includes('<b>3</b> numero senza codice') || !html.includes('<b>8</b> dato non pubblicato')) {
      fail('matrix key does not show 10 / 3 / 8');
    }
    if (!text.includes('Dieci indicatori hanno una fonte con codice') || !text.includes('tre hanno un numero senza codice')) {
      fail('matrix introduction does not state the counts in words');
    }
    if (!/class="indfilter noprint reveal" role="group" aria-label="Filtra gli indicatori/.test(html)) { fail('missing indicator status filter group'); }
    const ibtns = [...html.matchAll(/<button type="button" class="ibtn" data-ind="([a-z]+)" aria-pressed="(true|false)">([\s\S]*?)<\/button>/g)];
    const ifilters = ibtns.map((m) => m[1]);
    if (JSON.stringify(ifilters) !== JSON.stringify(['all', 'code', 'nocode', 'gap'])) { fail('unexpected indicator filter buttons: ' + JSON.stringify(ifilters)); }
    if (ibtns.filter((m) => m[2] === 'true').length !== 1 || !ibtns[0] || ibtns[0][2] !== 'true') { fail('exactly the "all" indicator filter must start pressed'); }
    const ilabels = ibtns.map((m) => stripTags(m[3]));
    if (!ilabels[0].includes('21') || !ilabels[1].includes('10') || !ilabels[2].includes('3') || !ilabels[3].includes('8')) { fail('indicator filter counts are wrong: ' + JSON.stringify(ilabels)); }
    const iscript = (html.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
    if (!/querySelectorAll\('\.ibtn'\)/.test(iscript) || !/classList\.contains\(f\)/.test(iscript) || !/indicatore mostrato/.test(iscript) || !/indicatori mostrati/.test(iscript)) { fail('inline script does not filter the indicator matrix by status'); }
    if (!/id="ind-count" aria-live="polite">21 indicatori mostrati</.test(html)) { fail('missing initial indicator live count text'); }
    const screenInd = html.indexOf('.ind[hidden]{display:none}');
    const printInd = html.indexOf('@media print{');
    if (screenInd < 0 || printInd < 0 || screenInd > printInd) { fail('screen CSS must hide filtered indicator cards before the print block (.ind uses display:flex, so [hidden] needs display:none)'); }
    if (!/@media print\{[\s\S]*?\.ind\[hidden\]\{display:flex !important\}/.test(html)) { fail('print CSS must show all filtered indicators'); }
  });

  // 8. Claim cards and verdict counts.
  add('13 public claim cards: one per shown public claim, verdicts match serie.json (4 wrong / 7 partly / 2 unconfirmed), personal leads and row 6 excluded', (fail) => {
    if (serie.affermazioni.length !== 17) { fail('serie.json has ' + serie.affermazioni.length + ' claims'); }
    const EXCLUDED = [2, 3, 4, 6];
    const cards = parseClaimCards(html);
    if (cards.length !== 13) { fail('expected 13 claim cards, found ' + cards.length); }
    const byN = new Map(cards.map((c) => [c.n, c]));
    if (byN.size !== cards.length) { fail('duplicate data-claim card'); }
    for (const n of [2, 3, 4]) {
      if (byN.has(n)) { fail('personal starting lead ' + n + ' must not be shown as a claim card'); }
    }
    if (byN.has(6)) { fail('withdrawn local saying (row 6) must not be shown as a claim card'); }
    if (/Costa brutta/i.test(text)) { fail('withdrawn local saying must not appear in atlante.html'); }
    const counts = { wrong: 0, partly: 0, unconfirmed: 0, unknown: 0 };
    for (const a of serie.affermazioni) {
      if (EXCLUDED.includes(a.numero)) { continue; }
      const card = byN.get(a.numero);
      if (!card) { fail('missing claim card ' + a.numero); continue; }
      const cat = expectedCat(a.verdetto);
      counts[cat]++;
      if (card.verdict !== cat || card.cls !== cat) { fail('claim ' + a.numero + ': card class/verdict "' + card.cls + '/' + card.verdict + '", expected "' + cat + '"'); }
      if (card.stmt.length < 12) { fail('claim ' + a.numero + ': statement copy is missing'); }
      if (card.record.length < 30) { fail('claim ' + a.numero + ': record copy is missing'); }
      if (card.sources !== a.fonti_testo) { fail('claim ' + a.numero + ': sources line "' + card.sources + '" differs from serie.json fonti_testo "' + a.fonti_testo + '"'); }
    }
    if (counts.wrong !== 4 || counts.partly !== 7 || counts.unconfirmed !== 2 || counts.unknown !== 0) {
      fail('unexpected verdict counts: ' + JSON.stringify(counts));
    }
    for (const label of ['4 sbagliate', '7 in parte', '2 non confermate']) {
      if (!text.includes(label)) { fail('verdict summary missing "' + label + '"'); }
    }
    if (!text.includes('4 sbagliate, 7 in parte vere, 2 non confermate')) { fail('section dek does not state 4 / 7 / 2'); }
    if (!text.includes('Tredici cose che si dicono')) { fail('claims section heading does not say 13'); }
    if (/\bPaolo\b|\bDi Bello\b/i.test(text)) { fail('atlante.html must not name the author: a personal name is shown'); }
    if (/Testimonianza/i.test(text)) { fail('personal starting leads must not be presented as testimony'); }
    if (!text.includes('spunti personali iniziali')) { fail('claims note must explain that the three personal starting leads are excluded'); }
    if (!text.includes('un detto locale non confermato')) { fail('claims note must explain that a withdrawn local saying is excluded'); }
  });

  // 9. No invented digits in Italian claim copy.
  add('claim copy: no digit in Italian copy is absent from the English original record', (fail) => {
    const cards = parseClaimCards(html);
    if (cards.length !== 13) { fail('cannot check claim copy: expected 13 cards, found ' + cards.length); return; }
    for (const card of cards) {
      const a = serie.affermazioni.find((x) => x.numero === card.n);
      if (!a) { fail('claim ' + card.n + ' is not in serie.json'); continue; }
      const allowed = new Set([...tokens(a.affermazione), ...tokens(a.cosa_dice_il_record), ...tokens(a.verdetto_testo)]);
      const used = tokens(card.stmt + ' ' + card.verdictText + ' ' + card.record);
      for (const k of new Set(used)) {
        if (!allowed.has(k)) { fail('claim ' + card.n + ': Italian copy uses digit token "' + k + '" that is absent from the English original'); }
      }
      // The verdict label word must match the category of the record.
      const cat = expectedCat(a.verdetto);
      const word = { wrong: 'Sbagliato', partly: 'In parte', unconfirmed: 'Non confermato' }[cat];
      if (!card.verdictText.startsWith(word)) { fail('claim ' + card.n + ': verdict label does not start with "' + word + '"'); }
    }
  });

  // 10. Filter controls.
  add('verdict filter: four type=button controls with counts, aria-pressed and live count', (fail) => {
    const btns = [...html.matchAll(/<button type="button" class="fbtn" data-filter="([a-z]+)" aria-pressed="(true|false)">([\s\S]*?)<\/button>/g)];
    const filters = btns.map((m) => m[1]);
    if (JSON.stringify(filters) !== JSON.stringify(['all', 'wrong', 'partly', 'unconfirmed'])) { fail('unexpected filter buttons: ' + JSON.stringify(filters)); }
    const pressed = btns.filter((m) => m[2] === 'true').length;
    if (pressed !== 1 || btns[0][2] !== 'true') { fail('exactly the "all" filter must start pressed'); }
    const labels = btns.map((m) => stripTags(m[3]));
    if (!labels[0].includes('13') || !labels[1].includes('4') || !labels[2].includes('7') || !labels[3].includes('2')) { fail('filter button counts are wrong: ' + JSON.stringify(labels)); }
    const script = (html.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
    if (!/data-verdict/.test(script) || !/c\.hidden = !ok/.test(script)) { fail('inline script does not filter cards by data-verdict'); }
    if (!/aria-pressed/.test(script) || !/affermazioni mostrate/.test(script)) { fail('inline script does not update aria-pressed and the live count'); }
    if (!/id="claim-count" aria-live="polite">13 affermazioni mostrate</.test(html)) { fail('missing initial live count text'); }
    if (!/affermazione mostrata/.test(script)) { fail('singular live count wording missing'); }
    if (!/@media print\{[\s\S]*?\.claim\[hidden\]\{display:block !important\}/.test(html)) { fail('print CSS must show all filtered claims'); }
  });

  // 11. Open gaps.
  add('16 open gaps: one item per row in dati/domande.json, numbered 01–16', (fail) => {
    if (domande.domande.length !== 16 || domande.totale !== 16) { fail('dati/domande.json no longer has 16 open gaps'); }
    const items = [...html.matchAll(/<li class="gapitem"><span class="gnum">(\d\d)<\/span><p>([\s\S]*?)<\/p><\/li>/g)];
    if (items.length !== 16) { fail('expected 16 gap items, found ' + items.length); }
    const nums = items.map((m) => m[1]);
    for (let i = 0; i < 16; i++) if (nums[i] !== String(i + 1).padStart(2, '0')) { fail('gap numbering broken at item ' + i); break; }
    const srcTokens = new Set(tokens(domande.domande.map((d) => d.gap).join(' ')));
    for (const m of items) {
      const t = stripTags(m[2]);
      if (t.length < 20) { fail('gap item ' + m[1] + ' text is too short'); }
      for (const k of tokens(t)) if (!srcTokens.has(k)) { fail('gap item ' + m[1] + ' introduces digit token "' + k + '" not in dati/domande.json'); }
    }
    if (!text.includes('(16 lacune)') || !text.includes('Sedici domande senza risposta pubblica')) { fail('missing 16-gap heading/source note'); }
  });

  // 12. Source footer numbers.
  add('source footer: 336 total, family counts sum to 336, 10 without URL, 33 read dates', (fail) => {
    const fam = fonti.famiglie;
    const entries = Object.entries(fam).sort((a, b) => b[1] - a[1]);
    const sum = entries.reduce((a, [, v]) => a + v, 0);
    if (fonti.totale !== 336 || fonti.fonti.length !== 336 || sum !== 336) { fail('dati/fonti.json totals are not 336'); }
    const senzaUrl = fonti.fonti.filter((f) => f.senza_url).length;
    const lettoIl = fonti.fonti.filter((f) => f.letto_il).length;
    if (senzaUrl !== 10 || lettoIl !== 33) { fail('fonti.json metadata counts changed: senza_url=' + senzaUrl + ' letto_il=' + lettoIl); }
    for (const [k, v] of entries) {
      const re = new RegExp('<span class="fval">' + v + '</span><span class="ftrack">[\\s\\S]*?</span><span class="fname">' + k + '</span>');
      if (!re.test(html)) { fail('source family column missing or wrong: ' + k + ' ' + v); }
    }
    if (!text.includes('336 fonti registrate')) { fail('footer does not say 336 fonti registrate'); }
    if (!text.includes('10 sono senza URL') || !text.includes('33 hanno una data di lettura')) { fail('footer metadata counts missing'); }
    // Full collapsible source list: one item per source, code inside equals the id, non-empty text.
    const items = [...html.matchAll(/<li id="fonte-([A-Z]\d+)"><span class="src">\[([A-Z]\d+)\]<\/span> ([\s\S]*?)<\/li>/g)];
    if (items.length !== 336) { fail('full source list: expected 336 items, found ' + items.length); }
    const seen = new Set();
    for (const m of items) {
      if (m[1] !== m[2]) { fail('source list item code mismatch: ' + m[1] + ' / ' + m[2]); }
      if (seen.has(m[1])) { fail('duplicate source list item ' + m[1]); }
      seen.add(m[1]);
      if (stripTags(m[3]).length < 15) { fail('source list item ' + m[1] + ' has no description'); }
    }
    for (const f of fonti.fonti) if (!seen.has(f.id)) { fail('full source list is missing ' + f.id); }
    if (!/<details class="srclist reveal" id="elenco-fonti">\s*<summary>Tutte le 336 fonti, famiglia per famiglia<\/summary>/.test(html)) { fail('missing collapsible full source list'); }
  });

  // 13. Calculations explained and correct.
  add('calculated figures are labelled and arithmetically correct (534 / 36,1%, −€4.343 / −21,2%)', (fail) => {
    if (1480 - 946 !== 534) { fail('inside workers arithmetic is wrong'); }
    const inside = (534 / 1480 * 100).toFixed(1);
    const commute = (946 / 1480 * 100).toFixed(1);
    if (inside !== '36.1' || commute !== '63.9') { fail('share arithmetic changed'); }
    if (!text.includes('36,1%') || !text.includes('63,9%')) { fail('missing share percentages'); }
    if (!/class="sseg in" style="width:36\.08%"/.test(html) || !/class="sseg out" style="width:63\.92%"/.test(html)) { fail('stacked bar widths should be 36.08% and 63.92%'); }
    if (!text.includes('calcolato')) { fail('calculated figures are not labelled "calcolato"'); }
    const gap = 20525 - 16182;
    if (gap !== 4343) { fail('income gap arithmetic is wrong'); }
    if ((gap / 20525 * 100).toFixed(1) !== '21.2') { fail('income gap share arithmetic is wrong'); }
    if (!text.includes('−€4.343') || !text.includes('−21,2%, calcolato')) { fail('missing computed income gap'); }
    // Gauge geometry: waste value 58.77 on a 0–80 scale = 73.46%.
    if (!/class="gfill " style="width:73\.46%"/.test(html)) { fail('waste gauge fill should be 73.46% of the 0–80 axis'); }
    // Screening values on a 0–60 axis: 30.21 -> 50.35%, 27.93 -> 46.55%.
    if (!text.includes('30,21%') || !text.includes('27,93%')) { fail('missing screening values'); }
    if (!/width:50\.35%/.test(html) || !/width:46\.55%/.test(html)) { fail('screening gauge fills should be 50.35% and 46.55%'); }
    // Cash proxy: €2.8m of €5.8m current revenue = 48% (inferred), drawn as a ghost bar.
    if (Math.round(2.8 / 5.8 * 100) !== 48) { fail('cash proxy arithmetic changed'); }
    if (!/class="ghostfill" style="width:48%"/.test(html) || !text.includes('proxy di cassa 48%')) { fail('cash proxy bar should be 48% (2.8 / 5.8) and labelled 48%'); }
  });

  // 14. Print CSS.
  add('print stylesheet: A4 page, hides toolbar and filters, shows all claims, keeps colours', (fail) => {
    if (!/@page\{size:A4;margin:12mm\}/.test(html)) { fail('missing @page size:A4'); }
    if (html.indexOf('@media print{') < 0) { fail('print media block not found'); return; }
    const print = html.slice(html.indexOf('@media print{'));
    if (!/\.topbar,\.skip,\.noprint,\.filterbar\{display:none !important\}/.test(print)) { fail('print block does not hide toolbar and filter bar'); }
    if (!/\.claim\[hidden\]\{display:block !important\}/.test(print)) { fail('print block does not reveal hidden claims'); }
    if (!/print-color-adjust:exact/.test(print)) { fail('print block does not keep chart colours'); }
    if (!/\.js \.reveal\{opacity:1 !important;transform:none !important/.test(print)) { fail('print block does not disable reveal animation'); }
    if (!/\.srcchart\{border-color:#000;height:110pt\}/.test(print)) { fail('print block missing source chart sizing'); }
  });

  // 15. Mobile CSS.
  add('mobile stylesheet: 390 px layout, stacked grids, internal horizontal nav scroll', (fail) => {
    if (!/@media \(max-width:700px\)\{/.test(html)) { fail('missing 700px breakpoint'); }
    const m = html.match(/@media \(max-width:700px\)\{([\s\S]*?)\n\}\n@media print/);
    if (!m) { fail('mobile media block not found'); return; }
    const mob = m[1];
    for (const pair of ['.grid2{grid-template-columns:1fr}', '.matrix{grid-template-columns:1fr}', '.claims{grid-template-columns:1fr}', '.gaps{grid-template-columns:1fr}', '.wrap{padding:0 18px}']) {
      if (!mob.includes(pair)) { fail('mobile block missing ' + pair); }
    }
    if (!/\.sseg\{[^}]*width:100% !important\}/.test(mob)) { fail('stacked bar segments must be full width on mobile'); }
    if (!/\.vb\{[^}]*width:100% !important;/.test(mob)) { fail('verdict bar segments must be full width on mobile'); }
    if (!/\.nav\{[^}]*overflow-x:auto/.test(html) || !/\.nav\{[^}]*min-width:0/.test(html)) { fail('nav must scroll inside the top bar (overflow-x:auto and min-width:0)'); }
    if (!/\.waffle\{grid-template-columns:repeat\(7,1fr\)\}/.test(mob)) { fail('waffle should reflow to 7 columns on mobile'); }
  });

  // 16. Reduced motion and progressive enhancement.
  add('motion preference respected; content readable without JS and in reduced motion', (fail) => {
    if (!/@media \(prefers-reduced-motion: reduce\)\{/.test(html)) { fail('missing prefers-reduced-motion block'); }
    const rm = html.slice(html.indexOf('@media (prefers-reduced-motion: reduce)'));
    if (!/\.js \.reveal\{opacity:1;transform:none;transition:none\}/.test(rm)) { fail('reduced motion must disable reveal animation'); }
    if (!/\.js \.reveal\{opacity:0;/.test(html)) { fail('reveal hiding must be scoped to .js (content visible without JS)'); }
    {
      const scr = html.match(/<script>([\s\S]*?)<\/script>/);
      if (!scr || !/prefers-reduced-motion: reduce/.test(scr[1])) { fail('script does not check prefers-reduced-motion'); }
      if (!/classList\.add\('js'\)/.test(scr[1])) { fail('script does not add the js class'); }
      if (!/IntersectionObserver/.test(scr[1])) { fail('script does not use IntersectionObserver for reveal'); }
    }
  });

  // 17. Dark mode.
  add('dark mode: system preference and manual toggle, readable contrast, print stays light', (fail) => {
    if (!/@media screen and \(prefers-color-scheme: dark\)\{/.test(html)) { fail('missing screen-only prefers-color-scheme: dark media block'); }
    const rootRule = html.match(/html\[data-theme="dark"\]\{([^}]*)\}/);
    if (!rootRule) { fail('missing dark palette rule'); return; }
    if (!/color-scheme:dark/.test(rootRule[1])) { fail('dark palette must set color-scheme:dark'); }
    const toks = {};
    for (const m of rootRule[1].matchAll(/--([a-z0-9-]+):(#[0-9a-fA-F]{6})/g)) { toks[m[1]] = m[2]; }
    for (const k of ['paper', 'paper2', 'card', 'ink', 'muted', 'line', 'line2', 'blue', 'blue-soft', 'warm', 'gold']) {
      if (!toks[k]) { fail('dark palette missing --' + k); }
    }
    const lum = (h) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    if (toks.paper && toks.ink && contrast(toks.paper, toks.ink) < 7) { fail('dark body text contrast below 7:1'); }
    for (const bg of ['paper', 'card']) {
      if (toks[bg] && toks.muted && contrast(toks[bg], toks.muted) < 4.5) { fail('dark muted text contrast below 4.5:1 on --' + bg); }
    }
    if (toks.paper && toks['blue-soft'] && contrast(toks.paper, toks['blue-soft']) < 4.5) { fail('dark link contrast below 4.5:1'); }
    if (toks.paper && lum(toks.paper) > 0.2) { fail('dark --paper is not dark'); }
    if (!/html:not\(\[data-theme="light"\]\)\{[^}]*--paper:/.test(html)) { fail('system dark block must exclude an explicit light choice'); }
    if (!/@media screen\{\s*html\[data-theme="dark"\]\{/.test(html)) { fail('manual dark mode must be screen-only'); }
    if (!/<button type="button" class="pbtn" id="btn-theme">Tema scuro<\/button>/.test(html)) { fail('missing dark-mode toggle button'); }
    if (!/\.hero\{background:#0c1211;color:#f4eee1\}/.test(html)) { fail('dark hero override missing'); }
    const scr = html.match(/<script>([\s\S]*?)<\/script>/);
    if (!scr || !/prefers-color-scheme: dark/.test(scr[1])) { fail('script does not read prefers-color-scheme: dark'); }
    if (!scr || !/btn-theme/.test(scr[1]) || !/setAttribute\('data-theme'/.test(scr[1])) { fail('script does not wire the theme toggle'); }
    const printAt = html.indexOf('@media print{');
    if (printAt < 0) { fail('print block missing'); return; }
    const styleEnd = html.indexOf('</style>', printAt);
    const print = html.slice(printAt, styleEnd);
    if (/data-theme|prefers-color-scheme/.test(print)) { fail('dark mode rules must not leak into print'); }
    if (!/@media screen and \(prefers-color-scheme: dark\)\{/.test(html.slice(0, printAt))) { fail('dark rules must be screen-only'); }
  });

  // 18. Dashboard wiring.
  add('dashboard wiring: test commands, map and verifier allow-list name the atlante files', (fail) => {
    const files = ctx.files;
    const need = (rel, term) => { const t = files.get(rel) || ''; if (!t.includes(term)) { fail(rel + ' does not mention ' + JSON.stringify(term)); } };
    need('AGENTS.md', 'node agente/verifica-atlante.mjs');
    need('AGENTS.md', 'node agente/verifica-atlante-browser.mjs');
    need('.opencode/agents/verificatore.md', 'agente/verifica-atlante.mjs');
    need('.opencode/agents/verificatore.md', 'agente/verifica-atlante-browser.mjs');
    need('indice.md', 'atlante.html');
    need('indice.md', 'agente/costruisci-atlante.mjs');
    need('agente/verifica-agente.mjs', 'agente/verifica-atlante.mjs');
    need('agente/verifica-agente.mjs', 'agente/verifica-atlante-browser.mjs');
    need('agente/costruisci-atlante.mjs', 'dati/serie.json');
    need('agente/costruisci-atlante.mjs', 'dati/fonti.json');
    need('agente/costruisci-atlante.mjs', 'dati/domande.json');
  });

  // 19. Targets and gates in words match the study text.
  add('targets and gates in prose match cause-profonde.md / the-solution.md', (fail) => {
    const probes = [
      [solution, '24 months: 65% or more', 'waste target 65% at 24 months'],
      [solution, '48 months: 72–75%', 'waste target 72–75% at 48 months'],
      [solution, 'uptake of 45–50%', 'screening target 45–50%'],
      [solution, 'Separate collection below 63%', 'waste stop gate 63% at 24 months'],
      [solution, 'screening below 35%', 'screening stop gate 35% at 24 months'],
      [solution, 'Separate collection below 65%', 'waste failure gate 65% at 60 months'],
      [solution, 'screening below 50%', 'screening failure gate 50% at 60 months'],
      [cause, '126 days', 'payment days'], [cause, '30 days by law', 'payment legal term'], [cause, 'under 60 days', 'payment target 60 days'],
      [cause, '75.03%', 'San Cipriano comparison'], [cause, '€4.3m', 'environment mission'], [cause, '40% of all spending', 'waste share of spending'],
      [cause, '**85% or more**', 'money test collection 85%']
    ];
    for (const [hay, needle, label] of probes) {
      if (!hay.includes(needle)) { fail('study text changed, atlas copy must be re-checked: ' + label + ' (' + JSON.stringify(needle) + ')'); }
    }
    const shown = ['63%: sotto questa soglia', '65%: obiettivo a 24 mesi', '72–75%: obiettivo a 48 mesi', '45–50%: obiettivo in 12–24 mesi', '35%: sotto questa soglia', '50%: soglia di fallimento a 60 mesi', '30 giorni: termine di legge', '60 giorni: obiettivo dello studio', 'almeno 85%', '75,03% nel 2025', '€4,3m nel 2025, 40% della spesa'];
    for (const s of shown) if (!text.includes(s)) { fail('atlante.html is missing target/gate text: ' + JSON.stringify(s)); }
    if (!/class="gband" style="left:90\.00%;width:3\.75%"/.test(html)) { fail('waste 72–75% band on 0–80 axis should be left 90.00% width 3.75%'); }
    if (!/class="gband" style="left:75\.00%;width:8\.33%"/.test(html)) { fail('screening 45–50% band on 0–60 axis should be left 75.00% width 8.33%'); }
  });

  // 20. Synthesis and reading aids.
  add('sintesi and reading aids: five takeaways, 9-chapter nav, progress bar, back-to-top', (fail) => {
    const sec = html.match(/<section class="sec" id="sintesi" aria-labelledby="h-sintesi">([\s\S]*?)<\/section>/);
    if (!sec) { fail('missing sintesi section'); return; }
    if (!/<h2 id="h-sintesi">Cinque cose che i dati dicono<\/h2>/.test(sec[1])) { fail('sintesi heading changed'); }
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const items = [...sec[1].matchAll(/<li class="takeaway reveal">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    if (items.length !== 5) { fail('expected 5 synthesis takeaways, found ' + items.length); }
    let sourced = 0;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!/<h3>[^<]+<\/h3>/.test(item) || !/<p>[\s\S]+<\/p>/.test(item)) { fail('synthesis takeaway ' + (i + 1) + ' needs a title and a text'); }
      const link = item.match(/<a class="tk-link" href="#([a-z-]+)">/);
      if (!link || !ids.has(link[1])) { fail('synthesis takeaway ' + (i + 1) + ' link is missing or points to a missing id'); }
      if (/<a class="src"/.test(item)) { sourced++; }
    }
    if (sourced < 4) { fail('expected source links in the four data takeaways, found ' + sourced); }
    if (!/href="#indicatori"/.test(items[4]) || !/href="#domande"/.test(items[4])) { fail('transparency takeaway must link to indicators and questions'); }
    for (const s of ['La popolazione cresce, i bambini calano.', 'Il reddito resta sotto la provincia.', 'Due obiettivi ancora lontani.', '8 indicatori su 21 non hanno un dato pubblicato.']) {
      if (!text.includes(s)) { fail('sintesi copy missing: ' + JSON.stringify(s)); }
    }
    const nums = [...html.matchAll(/<span class="snum">(\d\d)<\/span><div><h2 id="h-([a-z]+)">/g)].map((m) => m[1] + ':' + m[2]);
    const wantNums = ['01:sintesi', '02:persone', '03:lavoro', '04:servizi', '05:beni', '06:indicatori', '07:verita', '08:domande', '09:fonti'];
    if (JSON.stringify(nums) !== JSON.stringify(wantNums)) { fail('chapter numbering changed: ' + JSON.stringify(nums)); }
    const nav = (html.match(/<nav class="nav" aria-label="Sezioni">([\s\S]*?)<\/nav>/) || ['', ''])[1];
    const navIds = [...nav.matchAll(/<a href="#([a-z-]+)">(\d\d) /g)].map((m) => m[1] + ':' + m[2]);
    const wantNav = ['sintesi:01', 'persone:02', 'lavoro:03', 'servizi:04', 'beni:05', 'indicatori:06', 'verita:07', 'domande:08', 'fonti:09'];
    if (JSON.stringify(navIds) !== JSON.stringify(wantNav)) { fail('top-bar chapter links changed: ' + JSON.stringify(navIds)); }
    if (!/<div class="progress" aria-hidden="true"><span id="progress-fill"><\/span><\/div>/.test(html)) { fail('missing reading progress bar'); }
    if (!/<a class="totop" href="#top">/.test(html) || !/id="top"/.test(html)) { fail('missing back-to-top link or its target'); }
    const script = (html.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
    if (!/getElementById\('progress-fill'\)/.test(script) || !/addEventListener\('scroll', setProgress/.test(script)) { fail('inline script does not drive the progress bar'); }
    if (!/@media print\{[\s\S]*?\.progress,\.totop\{display:none !important\}/.test(html)) { fail('print CSS must hide the progress bar and back-to-top link'); }
  });

  return results;
}

const cloneCtx = (ctx) => ({ ...ctx, files: new Map(ctx.files) });

const SELF_TESTS = [
  { expect: 'identical to fresh', desc: 'tamper one key number in atlante.html', mutate: (c) => { c.html = c.html.replace('7.314', '7.315'); } },
  { expect: 'single offline file', desc: 'add an external stylesheet link', mutate: (c) => { c.html = c.html.replace('</head>', '<link rel="stylesheet" href="https://example.com/x.css"></head>'); } },
  { expect: 'single offline file', desc: 'add a fetch() call in the inline script', mutate: (c) => { c.html = c.html.replace("classList.add('js')", "classList.add('js'); fetch('https://example.com/x')"); } },
  { expect: 'accessible shell', desc: 'drop type="button" from the theme button', mutate: (c) => { c.html = c.html.replace('<button type="button" class="pbtn" id="btn-theme"', '<button class="pbtn" id="btn-theme"'); } },
  { expect: 'source badge', desc: 'cite a non-existent source code in an inline source link', mutate: (c) => { c.html = c.html.replace('<a class="src" href="#fonte-S2" aria-label="Vai alla fonte S2">[S2]</a>', '<a class="src" href="#fonte-S2" aria-label="Vai alla fonte S2">[Z99]</a>'); } },
  { expect: 'key numbers', desc: 'change the 30.21% breast screening value', mutate: (c) => { c.html = c.html.split('30,21%').join('30,00%'); } },
  { expect: '21-indicator matrix', desc: 'misclassify indicator S16 as having a code', mutate: (c) => { c.html = c.html.replace('<article class="ind nocode" data-ind="S16">', '<article class="ind code" data-ind="S16">'); } },
  { expect: '21-indicator matrix', desc: 'drop the gap indicator filter button', mutate: (c) => { c.html = c.html.replace(/<button type="button" class="ibtn" data-ind="gap"[^>]*>[\s\S]*?<\/button>/, ''); } },
  { expect: 'public claim cards', desc: 'drop claim card 17', mutate: (c) => { c.html = c.html.replace(/<article class="claim [a-z]+" data-verdict="[a-z]+" data-claim="17">[\s\S]*?<\/article>/, ''); } },
  { expect: 'public claim cards', desc: 'reinsert the withdrawn local-saying card 6', mutate: (c) => { c.html = c.html.replace('<div class="claims" id="claims">', '<div class="claims" id="claims"><article class="claim unconfirmed" data-verdict="unconfirmed" data-claim="6"><header class="claim-head"><span class="cnum">06</span><span class="chip unconfirmed">Non confermato</span></header><h3 class="cstmt">\u00abCosta brutta.\u00bb (modo di dire locale sul paese)</h3><p class="cverd"><strong>Non confermato</strong> \u2014 Un detto o un ricordo, non una prova.</p><p class="crec"><span class="clabel">Cosa dicono i documenti</span>Non trovato in nessuna fonte pubblicata. \u00c8 un detto o un ricordo, non una prova.</p><p class="csrc">Fonti: [H4, H5]</p></article>'); } },
  { expect: 'claim copy', desc: 'invent a digit in claim 1 copy', mutate: (c) => { c.html = c.html.replace('Il divario è reale ma è di 4,9 punti, non di 15.', 'Il divario è reale ma è di 4,9 punti, non di 25.'); } },
  { expect: 'verdict filter', desc: 'remove the wrong-verdict filter button', mutate: (c) => { c.html = c.html.replace(/<button type="button" class="fbtn" data-filter="wrong"[^>]*>[\s\S]*?<\/button>/, ''); } },
  { expect: '16 open gaps', desc: 'drop the last open-gap item', mutate: (c) => { c.html = c.html.replace(/<li class="gapitem"><span class="gnum">16<\/span>[\s\S]*?<\/li>/, ''); } },
  { expect: 'source footer', desc: 'change a source family count in the footer chart', mutate: (c) => { c.html = c.html.replace('<span class="fval">111</span>', '<span class="fval">112</span>'); } },
  { expect: 'source footer', desc: 'drop one source from the full source list', mutate: (c) => { c.html = c.html.replace(/<li id="fonte-S1"><span class="src">\[S1\]<\/span> [\s\S]*?<\/li>/, ''); } },
  { expect: 'calculated figures', desc: 'change computed income gap label', mutate: (c) => { c.html = c.html.split('−21,2%, calcolato').join('−22,5%, calcolato'); } },
  { expect: 'calculated figures', desc: 'change inferred cash-proxy bar width', mutate: (c) => { c.html = c.html.replace('class="ghostfill" style="width:48%"', 'class="ghostfill" style="width:47%"'); } },
  { expect: 'print stylesheet', desc: 'break the A4 page rule', mutate: (c) => { c.html = c.html.replace('@page{size:A4;margin:12mm}', '@page{margin:12mm}'); } },
  { expect: 'mobile stylesheet', desc: 'remove the mobile full-width segment rule', mutate: (c) => { c.html = c.html.replace('.sseg{min-height:44px;white-space:normal;width:100% !important}', '.sseg{min-height:44px;white-space:normal}'); } },
  { expect: 'motion preference', desc: 'remove the reduced-motion media query', mutate: (c) => { c.html = c.html.replace('@media (prefers-reduced-motion: reduce){', '@media (prefers-reduced-motion: no-preference){'); } },
  { expect: 'dark mode', desc: 'remove the screen-only system dark block', mutate: (c) => { c.html = c.html.replace(/@media screen and \(prefers-color-scheme: dark\)\{[\s\S]*?\n\}\n@media screen\{/, '@media screen{'); } },
  { expect: 'sintesi and reading aids', desc: 'break the link of the first synthesis takeaway', mutate: (c) => { c.html = c.html.replace('<a class="tk-link" href="#persone">Apri Persone</a>', '<a class="tk-link" href="#persone-assente">Apri Persone</a>'); } },
  { expect: 'dashboard wiring', desc: 'remove the atlante test command from AGENTS.md', mutate: (c) => { c.files.set('AGENTS.md', c.files.get('AGENTS.md').split('node agente/verifica-atlante.mjs').join('node agente/verifica-nulla.mjs')); } },
  { expect: 'targets and gates', desc: 'change the 45–50% screening target text', mutate: (c) => { c.html = c.html.split('45–50%: obiettivo in 12–24 mesi').join('40–45%: obiettivo in 12–24 mesi'); } }
];

function printResults(results) {
  for (const r of results) {
    if (r.errors.length === 0) { console.log('ok   ' + r.name); }
    else { console.log('FAIL ' + r.name); for (const e of r.errors) { console.log('     ' + e); } }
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
  let detected = 0; let missed = 0;
  for (const t of SELF_TESTS) {
    const copy = cloneCtx(ctx);
    t.mutate(copy);
    const res = runChecks(copy);
    const target = res.find((r) => r.errors.length > 0);
    const intended = res.find((r) => r.errors.length > 0 && r.name.toLowerCase().includes(t.expect));
    if (intended) {
      detected++;
      console.log('ok   self-test: ' + t.desc + ' → detected by "' + intended.name + '"');
    } else if (target) {
      console.log('FAIL self-test: ' + t.desc + ' → intended check "' + t.expect + '" missed it (failing: "' + target.name + '")');
      missed++;
    } else {
      missed++;
      console.log('FAIL self-test: ' + t.desc + ' → NOT detected');
    }
  }
  const selfFailed = missed + (failedBase > 0 ? 1 : 0);
  console.log('\n' + (base.length - failedBase) + ' checks passed, ' + failedBase + ' failed.');
  console.log('self-test: ' + detected + ' of ' + SELF_TESTS.length + ' mutations detected, ' + missed + ' missed; ' + selfFailed + ' failed.');
  if (failedBase || missed) { process.exitCode = 1; }
}
