// Real-browser end-to-end checks for foglio-raccolta.html (draft resident survey tally), using headless Chrome/Edge via CDP.
// Run: node kit-sondaggio/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'foglio-raccolta.html')).href;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const browserPath = findBrowser();
if (!browserPath) {
  console.log('SKIP: no Chromium-based browser found (set CHROME_PATH to run the browser checks).');
  process.exit(0);
}

async function waitFor(fn, timeoutMs = 10000, intervalMs = 80) {
  const start = Date.now();
  let lastError = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const value = await fn();
      if (value) { return value; }
    } catch (err) {
      lastError = err;
    }
    await sleep(intervalMs);
  }
  throw new Error('Timed out after ' + timeoutMs + 'ms' + (lastError ? ': ' + lastError.message : ''));
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    this.handlers = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(typeof event.data === 'string' ? event.data : String(event.data));
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (!p) { return; }
        this.pending.delete(msg.id);
        if (msg.error) { p.reject(new Error(msg.method + ': ' + msg.error.message)); }
        else { p.resolve(msg.result); }
      } else if (msg.method) {
        const list = this.handlers.get(msg.method) || [];
        for (const fn of list) { fn(msg.params); }
      }
    });
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', () => reject(new Error('WebSocket connection failed')), { once: true });
    });
    return new CDP(ws);
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) { this.handlers.set(method, []); }
    this.handlers.get(method).push(fn);
  }
  close() {
    try { this.ws.close(); } catch { /* ignore */ }
  }
}

function isoAdd(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}
const TODAY = isoAdd(0);
const STORAGE_KEY = 'casapesenna-sondaggio-v1';

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-sondaggio-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-sondaggio-e2e-download-'));
let proc = null;
let cdp = null;
let passed = 0;
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log('ok   ' + name);
  } catch (err) {
    failures.push({ name, err });
    console.log('FAIL ' + name + '\n     ' + String(err && err.stack ? err.stack : err).split('\n').join('\n     '));
  }
}

try {
  proc = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-component-update',
    '--remote-debugging-port=0',
    '--user-data-dir=' + userDir,
    PAGE
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  let browserStderr = '';
  proc.stderr.on('data', (chunk) => { browserStderr += String(chunk); });

  const portFile = path.join(userDir, 'DevToolsActivePort');
  const portText = await waitFor(() => (fs.existsSync(portFile) ? fs.readFileSync(portFile, 'utf8') : null), 15000);
  const port = Number(portText.split(/\r?\n/)[0]);
  assert.ok(port > 0, 'Chrome DevTools port');

  const target = await waitFor(async () => {
    const res = await fetch('http://127.0.0.1:' + port + '/json/list');
    const list = await res.json();
    return list.find((t) => t.type === 'page' && t.url.startsWith('file:')) || null;
  }, 10000);

  cdp = await CDP.connect(target.webSocketDebuggerUrl);
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');
  await cdp.send('Network.enable');
  await cdp.send('DOM.enable');

  const pageErrors = [];
  const requests = [];
  cdp.on('Runtime.exceptionThrown', (p) => {
    pageErrors.push(p.exceptionDetails.exception && p.exceptionDetails.exception.description
      ? p.exceptionDetails.exception.description : p.exceptionDetails.text);
  });
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') { pageErrors.push(p.args.map((a) => a.value || a.description).join(' ')); }
  });
  cdp.on('Network.requestWillBeSent', (p) => { requests.push(p.request.url); });

  async function evaluate(expression) {
    const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const desc = r.exceptionDetails.exception && r.exceptionDetails.exception.description
        ? r.exceptionDetails.exception.description : r.exceptionDetails.text;
      throw new Error('Page exception: ' + desc);
    }
    return r.result.value;
  }
  const text = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const attr = (id, name) => evaluate(`document.getElementById(${JSON.stringify(id)}).getAttribute(${JSON.stringify(name)})`);
  const ready = () => waitFor(() => evaluate(
    `document.readyState === 'complete' && document.querySelectorAll('#qgrid .qcard').length === 15 && document.getElementById('status').textContent.length > 0`));
  async function reload() {
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(150);
    await ready();
  }
  async function setSel(selector, val, eventName = 'input') {
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) { throw new Error('input not found: ' + ${JSON.stringify(selector)}); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
    })()`);
  }
  async function click(selector) {
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) { throw new Error('element not found: ' + ${JSON.stringify(selector)}); }
      el.click();
    })()`);
  }
  async function saved() {
    // Debounced save is 250 ms: give it time before waiting on the status line.
    await sleep(400);
    await waitFor(async () => (await text('status')).includes('Salvato in questo browser'), 4000);
  }
  async function stored() {
    return evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) || 'null')`);
  }
  const optSel = (q, idx) => `#tbody-${q} input[data-opt="${idx}"]`;
  const inputValue = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
  const inputInvalid = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-invalid')`);

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial page renders 15 blank questions (74 option counts), draft notice and study references', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Sondaggio residenti (BOZZA) / Resident survey tally');
    assert.ok((await text('draft-banner')).includes("BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso."), await text('draft-banner'));
    assert.equal(await text('v-resp'), '—');
    assert.equal(await text('s-resp'), 'nessun questionario raccolto');
    assert.equal(await text('v-done'), '0 / 15');
    assert.equal(await text('s-done'), 'compilate: 0 · da controllare: 0');
    assert.equal(await text('v-range'), '300–400');
    assert.ok((await text('s-range')).includes('piano dello studio §7'), await text('s-range'));
    assert.equal(await text('v-draft'), 'BOZZA');
    assert.ok((await text('s-draft')).includes("da rivedere con uno psicologo o sociologo prima dell'uso"), await text('s-draft'));
    assert.equal(await evaluate(`document.querySelectorAll('#qgrid .qcard').length`), 15);
    assert.equal(await evaluate(`document.querySelectorAll('#qgrid input[type="number"]').length`), 74);
    assert.equal(await evaluate(`document.querySelectorAll('#fq-questions .fq-q').length`), 15);
    assert.equal(await evaluate(`document.querySelectorAll('#fq-questions .fq-opt').length`), 74);
    for (const q of ['q01', 'q07', 'q08', 'q15']) {
      assert.ok((await text('meta-' + q)).includes('non compilata'), q + ' empty meta');
      assert.equal(await text('pct-' + q + '-1'), '—');
    }
    assert.equal(await inputValue('#resp-input'), '');
    assert.equal(await inputInvalid('#resp-input'), null);
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');

    // Every field is numeric except the file input; no field can hold a name or free text.
    const fieldKinds = await evaluate(`Array.from(document.querySelectorAll('input')).map((el) => ({ id: el.id || '', type: el.type, q: el.getAttribute('data-q') || '', opt: el.getAttribute('data-opt') || '' }))`);
    assert.equal(fieldKinds.length, 1 + 1 + 74, 'exactly file input + respondents + 74 option counts');
    assert.ok(fieldKinds[0].id === 'file-import' && fieldKinds[0].type === 'file');
    assert.ok(fieldKinds[1].id === 'resp-input' && fieldKinds[1].type === 'number');
    const numFields = fieldKinds.filter((f) => f.type === 'number');
    assert.equal(numFields.length, 75);
    assert.equal(fieldKinds.filter((f) => f.type === 'text' || f.type === 'search' || f.type === 'email' || f.type === 'tel').length, 0);
    assert.equal(await evaluate(`document.querySelectorAll('textarea,select').length`), 0);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).every((b) => b.getAttribute('type') === 'button')`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#qgrid input')).every((el) => (el.getAttribute('aria-label') || '').includes(': conteggio') && !!el.getAttribute('data-q') && !!el.getAttribute('data-opt'))`), true);
    assert.ok(await evaluate(`Array.from(document.querySelectorAll('#qgrid input')).every((el) => el.value === '')`), 'all counts blank by default');
    assert.ok(await evaluate(`Array.from(document.querySelectorAll('#qgrid input')).every((el) => el.getAttribute('aria-invalid') === null)`));
    // Visible study mirror strings.
    const bodyText = await evaluate(`document.body.innerText`);
    for (const s of ['Fiducia nel Comune', 'Ogni 2 anni', 'nessuna indagine', 'Indagine ogni 2 anni',
      '15 anonymous questions, 5 minutes', 'Nothing but 300–400 answers',
      'School, parish and associations to distribute it', 'A survey of 300–400 anonymous answers is the first tool',
      'It must be designed with a psychologist or a sociologist, not by us.',
      'non dichiara raggiunto nessun obiettivo']) {
      assert.ok(bodyText.includes(s), 'page text includes: ' + s);
    }
    assert.ok((await evaluate(`document.body.innerText`)).includes("BOZZA — da rivedere con uno psicologo o sociologo prima dell'uso"));
  });

  await check('mobile viewport (390 px) has no page-level overflow; cards and wrappers stay inside the viewport', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card, .qcard, .resp-box')).map((c) => Math.ceil(c.getBoundingClientRect().right))),
      wraps: Array.from(document.querySelectorAll('.tablewrap')).map((w) => ({ id: w.parentNode && w.parentNode.id, client: w.clientWidth, scroll: w.scrollWidth }))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.ok(m.wraps.length >= 15, 'question table wrappers present');
  });

  await check('valid counts: percentages on respondents base, non-responses visible, zero valid, missing respondents keeps counts', async () => {
    // Counts first, respondents still missing: percentages withheld, counts kept.
    await setSel(optSel('q01', 0), '12');
    assert.equal(await text('pct-q01-1'), '—');
    assert.ok((await text('meta-q01')).includes('manca il numero di questionari raccolti'), await text('meta-q01'));
    assert.equal(await text('v-resp'), '—');
    // Respondents 120: percentages appear.
    await setSel('#resp-input', '120');
    await setSel(optSel('q01', 1), '30');
    await setSel(optSel('q01', 2), '40');
    await setSel(optSel('q01', 3), '18');
    await setSel(optSel('q01', 4), '20');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('v-resp'), '120');
    assert.equal(await text('s-resp'), 'in corso: 120 sotto le 300–400 risposte previste');
    assert.equal(await text('v-done'), '1 / 15');
    assert.equal(await text('s-done'), 'compilate: 1 · da controllare: 0');
    assert.equal(await text('pct-q01-1'), '10,0%');
    assert.equal(await text('pct-q01-2'), '25,0%');
    assert.equal(await text('pct-q01-3'), '33,3%');
    assert.equal(await text('pct-q01-4'), '15,0%');
    assert.equal(await text('pct-q01-5'), '16,7%');
    assert.equal(await text('meta-q01'), 'Totale conteggi: 120 · Non risposte: 0 (0,0%) · valida');
    assert.equal(await inputInvalid(optSel('q01', 0)), null);

    // Partial answers: base stays 120, non-responses 90 (75,0%), blank options stay '—' not zero.
    await setSel(optSel('q02', 0), '10');
    await setSel(optSel('q02', 1), '20');
    assert.equal(await text('pct-q02-1'), '8,3%');
    assert.equal(await text('pct-q02-2'), '16,7%');
    assert.equal(await text('pct-q02-3'), '—');
    assert.equal(await text('pct-q02-4'), '—');
    assert.equal(await text('meta-q02'), 'Totale conteggi: 30 · Non risposte: 90 (75,0%) · valida');

    // Measured zeros are valid data, not missing.
    for (let i = 0; i < 5; i++) { await setSel(optSel('q05', i), '0'); }
    await saved();
    assert.equal(await text('meta-q05'), 'Totale conteggi: 0 · Non risposte: 120 (100,0%) · valida');
    assert.equal(await text('pct-q05-1'), '0,0%');
    assert.equal(await text('pct-q05-5'), '0,0%');
    const s = await stored();
    assert.equal(s.version, 1);
    assert.equal(s.respondents, '120');
    assert.deepEqual(s.counts.q01, ['12', '30', '40', '18', '20']);
    assert.deepEqual(s.counts.q02, ['10', '20', '', '']);
    assert.equal(await text('v-done'), '3 / 15');
  });

  await check('invalid values are flagged and excluded; sum <= respondents; invalid respondents; fixing recovers', async () => {
    // Field-level errors: out of range, decimal, over max.
    await setSel(optSel('q03', 0), '100000');
    await setSel(optSel('q04', 1), '1.5');
    await setSel(optSel('q06', 0), '-1');
    await saved();
    assert.equal(await inputInvalid(optSel('q03', 0)), 'true');
    assert.equal(await inputInvalid(optSel('q04', 1)), 'true');
    assert.equal(await inputInvalid(optSel('q06', 0)), 'true');
    assert.equal(await text('pct-q03-1'), '—');
    assert.equal(await text('pct-q01-1'), '10,0%', 'valid question still computed');
    assert.equal(await text('s-done'), 'compilate: 6 · da controllare: 3');
    let warn = await text('warn');
    assert.ok(warn.includes('D3 — Molto: fuori intervallo (0–99999)'), warn);
    assert.ok(warn.includes('D4 — Più o meno: serve un numero intero'), warn);
    assert.ok(warn.includes('D6 — Molto: fuori intervallo (0–99999)'), warn);
    assert.ok((await text('meta-q03')).includes('da controllare: conteggi non validi, esclusa dalle percentuali'), await text('meta-q03'));
    assert.ok((await attr('meta-q03', 'class') || '').includes('bad'));

    // Fix them; q04 stays partial but valid.
    await setSel(optSel('q03', 0), '24');
    await setSel(optSel('q03', 1), '24');
    await setSel(optSel('q03', 2), '24');
    await setSel(optSel('q03', 3), '24');
    await setSel(optSel('q03', 4), '24');
    await setSel(optSel('q04', 1), '20');
    await setSel(optSel('q06', 0), '30');
    await saved();
    assert.equal(await inputInvalid(optSel('q03', 0)), null, 'fixing clears aria-invalid');
    assert.equal(await inputInvalid(optSel('q04', 1)), null);
    assert.equal(await inputInvalid(optSel('q06', 0)), null);
    assert.equal(await text('warn'), '');
    assert.equal(await text('pct-q03-1'), '20,0%');
    assert.equal(await text('pct-q06-1'), '25,0%');
    assert.equal(await text('meta-q04'), 'Totale conteggi: 20 · Non risposte: 100 (83,3%) · valida');

    // Sum above respondents: question flagged, every filled option carries the error, percentages withheld.
    await setSel('#resp-input', '10');
    await saved();
    assert.equal(await inputInvalid(optSel('q01', 0)), 'true');
    assert.equal(await inputInvalid(optSel('q01', 1)), 'true');
    assert.equal(await inputInvalid(optSel('q01', 4)), 'true');
    assert.equal(await text('pct-q01-1'), '—');
    warn = await text('warn');
    assert.ok(warn.includes('D1: i conteggi (120) superano i questionari raccolti (10)'), warn);
    assert.ok((await text('meta-q01')).includes('da controllare'), await text('meta-q01'));
    // q04 sum 20 > 10 too; q03 sum 120 > 10 too. Nothing crashes; counts stay visible.
    assert.equal(await inputValue(optSel('q01', 0)), '12');

    // Boundary: sum equal to respondents is valid.
    await setSel('#resp-input', '120');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await inputInvalid(optSel('q01', 0)), null);
    assert.equal(await text('pct-q01-1'), '10,0%');

    // Invalid respondents: flagged, no percentages, counts kept.
    for (const bad of ['-1', '12.5', '100000']) {
      await setSel('#resp-input', bad);
      assert.equal(await inputInvalid('#resp-input'), 'true', 'respondents flagged for ' + bad);
      assert.ok((await text('warn')).includes('Questionari raccolti: '), await text('warn'));
      assert.equal(await text('s-resp'), 'numero di questionari non valido');
      assert.equal(await text('pct-q01-1'), '—');
      assert.equal(await inputValue(optSel('q01', 0)), '12', 'counts kept while respondents invalid');
    }
    await setSel('#resp-input', '120');
    await saved();
    assert.equal(await inputInvalid('#resp-input'), null);
    assert.equal(await text('warn'), '');
    assert.equal(await text('pct-q01-1'), '10,0%');
  });

  await check('sample states: <30 small, 30–299 ongoing, 300–400 study range, >400 beyond; zero shows no percentages', async () => {
    await setSel('#resp-input', '29');
    assert.ok((await text('s-resp')).includes('campione piccolo (<30)'), await text('s-resp'));
    await setSel('#resp-input', '30');
    assert.ok((await text('s-resp')).includes('in corso: 30 sotto le 300–400'), await text('s-resp'));
    await setSel('#resp-input', '299');
    assert.ok((await text('s-resp')).includes('in corso: 299 sotto le 300–400'), await text('s-resp'));
    await setSel('#resp-input', '300');
    assert.equal(await text('s-resp'), 'nella fascia 300–400 risposte previste dallo studio');
    await setSel('#resp-input', '400');
    assert.equal(await text('s-resp'), 'nella fascia 300–400 risposte previste dallo studio');
    await setSel('#resp-input', '401');
    assert.equal(await text('s-resp'), 'oltre la fascia 300–400 risposte previste dallo studio');
    await setSel('#resp-input', '0');
    assert.equal(await text('s-resp'), 'nessun questionario raccolto');
    assert.equal(await text('v-resp'), '0');
    assert.equal(await text('pct-q01-1'), '—');
    // With counts above 0 the cross-rule sum <= respondents flags the question; measured zeros are the zero-base case.
    assert.ok((await text('meta-q01')).includes('da controllare'), await text('meta-q01'));
    assert.ok((await text('meta-q05')).includes('0 questionari raccolti: percentuali non calcolabili'), await text('meta-q05'));
    await setSel('#resp-input', '120');
    await saved();
    assert.equal(await text('pct-q01-1'), '10,0%');
  });

  await check('data survives a page reload (respondents, counts, percentages)', async () => {
    await reload();
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await inputValue('#resp-input'), '120');
    assert.equal(await inputValue(optSel('q01', 0)), '12');
    assert.equal(await inputValue(optSel('q01', 2)), '40');
    assert.equal(await inputValue(optSel('q02', 2)), '');
    assert.equal(await text('pct-q01-3'), '33,3%');
    assert.equal(await text('pct-q02-1'), '8,3%');
    assert.equal(await text('meta-q05'), 'Totale conteggi: 0 · Non risposte: 120 (100,0%) · valida');
    assert.equal(await text('v-resp'), '120');
    assert.equal(await text('warn'), '');
  });

  await check('CSV download: BOM, title/date, counts with percentages, non-responses, invalid section, S19, CRLF', async () => {
    // Add one invalid question so the error section is exercised.
    await setSel(optSel('q07', 0), '100000');
    await saved();
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await click('#btn-csv');
    const csvPath = path.join(downloadDir, 'casapesenna-sondaggio-' + TODAY + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('RIFERIMENTI DELLO STUDIO') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffCasapesenna — Sondaggio residenti (BOZZA) (export)\r\nGenerato il,' + TODAY + '\r\nBOZZA — da rivedere con uno psicologo o sociologo prima dell\'uso'), csv.slice(0, 140));
    assert.ok(csv.includes('QUESTIONARI RACCOLTI\r\nQuestionari raccolti,120\r\nCampione,in corso: 120 sotto le 300–400 risposte previste\r\n'), 'respondents section');
    assert.ok(csv.includes('Codice domanda,Area,Domanda,Codice risposta,Risposta,Conteggio,Percentuale sui questionari %,Stato della domanda'), 'header');
    assert.ok(csv.includes('q01,Fiducia nel Comune,"In generale, quanto ti fidi del Comune di Casapesenna?",1,Molto,12,10.0,valida'), 'q01 option 1');
    assert.ok(csv.includes('q01,Fiducia nel Comune,"In generale, quanto ti fidi del Comune di Casapesenna?",3,Poco,40,33.3,valida'), 'q01 option 3');
    assert.ok(csv.includes('q01,Fiducia nel Comune,"In generale, quanto ti fidi del Comune di Casapesenna?",,Non risposte,0,0.0,valida'), 'q01 non-response');
    assert.ok(csv.includes('q02,Fiducia nel Comune,"Secondo te, il Comune risponde alle richieste dei cittadini in tempi ragionevoli?",1,"Sì, quasi sempre",10,8.3,valida'), 'q02 quoted option');
    assert.ok(csv.includes('q02,Fiducia nel Comune,"Secondo te, il Comune risponde alle richieste dei cittadini in tempi ragionevoli?",,Non risposte,90,75.0,valida'), 'q02 non-response');
    assert.ok(csv.includes(',,non compilata'), 'empty questions exported as non compilata');
    assert.ok(csv.includes('VALORI NON VALIDI (esclusi dai calcoli)\r\nCodice domanda,Messaggio\r\nq07,D7 — Paura di ritorsioni: fuori intervallo (0–99999)\r\n'), 'invalid section');
    assert.ok(csv.includes('S19,Fiducia nel Comune,Ogni 2 anni,nessuna indagine,Indagine ogni 2 anni'), 'S19 reference');
    assert.ok(csv.includes('Fascia risposte prevista dallo studio,300–400'), 'range reference');
    assert.ok(csv.includes("da rivedere con uno psicologo o sociologo prima dell'uso"), 'draft warning');
    assert.ok(!/[^\r]\n/.test(csv), 'CRLF line endings only');
    assert.ok(csv.endsWith('\r\n'), 'ends with CRLF');
    assert.ok(!/undefined|null/.test(csv), 'no undefined/null leaked');
    const dataRows = csv.split('VALORI NON VALIDI')[0].split('\r\n').filter((l) => /^q\d\d,/.test(l));
    assert.equal(dataRows.length, 74 + 15, 'one row per option plus one non-response row per question');
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('JSON backup, confirm-guarded clear (own key only), valid import restores, invalid import untouched, person-shaped keys dropped', async () => {
    // Visible keyboard focus: the hidden file input is inside its label, so focusing it outlines the label.
    await evaluate(`document.getElementById('file-import').focus()`);
    const focusOutline = await evaluate(`getComputedStyle(document.querySelector('label.btn[for="file-import"]')).outlineStyle`);
    assert.equal(focusOutline, 'solid', 'label shows a visible focus outline for the file input');
    await evaluate(`document.getElementById('file-import').blur()`);
    await click('#btn-backup');
    const backupPath = path.join(downloadDir, 'casapesenna-sondaggio-backup-' + TODAY + '.json');
    const backupRaw = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupRaw);
    assert.equal(backup.version, 1);
    assert.equal(backup.respondents, '120');
    assert.deepEqual(backup.counts.q01, ['12', '30', '40', '18', '20']);
    assert.equal(backup.counts.q02[2], '');
    assert.ok((await text('status')).includes('Backup JSON scaricato'), await text('status'));

    await evaluate(`localStorage.setItem('other-app', 'keep')`);
    await evaluate(`window.confirm = () => false; document.getElementById('btn-clear').click();`);
    assert.notEqual(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await inputValue('#resp-input'), '120', 'cancelled confirm leaves data');
    assert.equal(await inputValue(optSel('q01', 0)), '12');
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(STORAGE_KEY)})`), null);
    assert.equal(await evaluate(`localStorage.getItem('other-app')`), 'keep', 'other key untouched');
    await evaluate(`localStorage.removeItem('other-app')`);
    assert.equal(await inputValue('#resp-input'), '');
    assert.equal(await inputValue(optSel('q01', 0)), '');
    assert.equal(await text('v-resp'), '—');
    assert.equal(await text('pct-q01-1'), '—');
    assert.equal(await text('warn'), '');

    const doc = await cdp.send('DOM.getDocument', { depth: 1 });
    let node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await inputValue('#resp-input'), '120');
    assert.equal(await inputValue(optSel('q01', 0)), '12');
    assert.equal(await inputValue(optSel('q01', 2)), '40');
    assert.equal(await inputValue(optSel('q07', 0)), '100000');
    assert.equal(await text('pct-q01-3'), '33,3%');
    assert.ok((await text('warn')).includes('D7 — Paura di ritorsioni: fuori intervallo (0–99999)'), await text('warn'));

    const invalidPath = path.join(downloadDir, 'invalid-backup.json');
    fs.writeFileSync(invalidPath, JSON.stringify({ version: 1, respondents: '999', notes: [] }), 'utf8');
    const doc2 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc2.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [invalidPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.ok((await text('warn')).includes('File JSON non valido'), await text('warn'));
    assert.ok((await text('warn')).includes('non sono stati toccati'), await text('warn'));
    assert.equal(await inputValue('#resp-input'), '120', 'invalid import leaves current data');
    assert.equal(await inputValue(optSel('q01', 0)), '12');

    // A version-1 file with an empty counts object must be rejected: it would wipe current data.
    const blankPath = path.join(downloadDir, 'blank-backup.json');
    fs.writeFileSync(blankPath, JSON.stringify({ version: 1, respondents: '', counts: {} }), 'utf8');
    const doc2b = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc2b.root.nodeId, selector: '#file-import' });
    await evaluate(`document.getElementById('status').textContent = ''`);
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [blankPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.equal(await inputValue('#resp-input'), '120', 'blank counts import leaves current data');
    assert.equal(await inputValue(optSel('q01', 0)), '12');

    // A valid-shaped backup with a name, a free note and an unknown question is normalised: only fixed keys remain.
    const weirdCounts = {};
    for (const q of ['q01', 'q02', 'q03', 'q04', 'q05', 'q06', 'q07', 'q08', 'q09', 'q10', 'q11', 'q12', 'q13', 'q14', 'q15']) weirdCounts[q] = [];
    weirdCounts.q01 = ['1', '2', '3', '4', '5', '6', '7'];
    weirdCounts.nome = 'Mario Rossi';
    weirdCounts.note = 'testo libero';
    weirdCounts.q99 = [1, 2, 3];
    const weirdPath = path.join(downloadDir, 'weird-backup.json');
    fs.writeFileSync(weirdPath, JSON.stringify({
      version: 1,
      respondents: '50',
      counts: weirdCounts,
      persona: { nome: 'Mario Rossi', telefono: '000' }
    }), 'utf8');
    const doc3 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc3.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [weirdPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await inputValue('#resp-input'), '50');
    assert.equal(await inputValue(optSel('q01', 0)), '1');
    assert.equal(await inputValue(optSel('q01', 4)), '5');
    assert.equal(await text('pct-q01-1'), '2,0%');
    const restored = await stored();
    assert.equal(Object.prototype.hasOwnProperty.call(restored.counts, 'nome'), false, 'person-shaped counts key dropped');
    assert.equal(Object.prototype.hasOwnProperty.call(restored.counts, 'note'), false, 'free-text counts key dropped');
    assert.equal(Object.prototype.hasOwnProperty.call(restored.counts, 'q99'), false, 'unknown question dropped');
    assert.equal(Object.prototype.hasOwnProperty.call(restored, 'persona'), false, 'top-level person object dropped');
    assert.deepEqual(restored.counts.q01, ['1', '2', '3', '4', '5']);
  });

  await check('print results hides controls and produces an A4 PDF; print questionnaire is hidden on screen and 1–2 A4 pages', async () => {
    // Results print media.
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const styles = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      status: getComputedStyle(document.getElementById('status')).display,
      warn: getComputedStyle(document.getElementById('warn')).display,
      nav: getComputedStyle(document.querySelector('nav.toc')).display,
      qgrid: getComputedStyle(document.getElementById('qgrid')).display,
      qcard: getComputedStyle(document.querySelector('.qcard')).display,
      wrap: getComputedStyle(document.querySelector('.wrap')).display,
      questionnaire: getComputedStyle(document.getElementById('foglio-questionario')).display
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(styles.toolbar, 'none');
    assert.equal(styles.status, 'none');
    assert.equal(styles.warn, 'none');
    assert.equal(styles.nav, 'none');
    assert.equal(styles.qgrid, 'block');
    assert.equal(styles.qcard, 'block');
    assert.equal(styles.wrap, 'block');
    assert.equal(styles.questionnaire, 'none', 'questionnaire sheet hidden when printing results');

    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'sondaggio-risultati.pdf'), pdf);
    let raw = pdf.toString('latin1');
    const resultsPages = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.ok(resultsPages >= 1 && resultsPages <= 8, 'results PDF page count: ' + resultsPages);
    let mb = raw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(mb, 'results PDF MediaBox present');
    assert.ok(Math.abs(Number(mb[1]) - 595.3) < 2 && Math.abs(Number(mb[2]) - 841.9) < 2, 'results A4 portrait: ' + mb[0]);
    assert.ok(pdf.length > 2000, 'results PDF has content');

    // Questionnaire print: body.print-q hides the whole app and shows only the printable questionnaire.
    await evaluate(`document.body.classList.add('print-q')`);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const qStyles = await evaluate(`({
      wrap: getComputedStyle(document.querySelector('.wrap')).display,
      questionnaire: getComputedStyle(document.getElementById('foglio-questionario')).display,
      draft: getComputedStyle(document.querySelector('#foglio-questionario .fq-draft')).display,
      qCount: document.querySelectorAll('#foglio-questionario .fq-q').length
    })`);
    assert.equal(qStyles.wrap, 'none');
    assert.equal(qStyles.questionnaire, 'block');
    assert.equal(qStyles.draft, 'block');
    assert.equal(qStyles.qCount, 15);
    const resQ = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await evaluate(`document.body.classList.remove('print-q')`);
    const pq = Buffer.from(resQ.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'sondaggio-questionario.pdf'), pq);
    raw = pq.toString('latin1');
    const qPages = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    console.log('     PDF pages: results=' + resultsPages + ', questionnaire=' + qPages);
    assert.ok(qPages >= 1 && qPages <= 2, 'questionnaire PDF must be 1–2 A4 pages, got: ' + qPages);
    mb = raw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(mb, 'questionnaire PDF MediaBox present');
    assert.ok(Math.abs(Number(mb[1]) - 595.3) < 2 && Math.abs(Number(mb[2]) - 841.9) < 2, 'questionnaire A4 portrait: ' + mb[0]);
    assert.ok(pq.length > 1500, 'questionnaire PDF has content');
    // On screen the printable questionnaire stays hidden again.
    assert.equal(await evaluate(`getComputedStyle(document.getElementById('foglio-questionario')).display`), 'none');
  });

  await check('page made no network requests and threw no JavaScript errors', async () => {
    const external = requests.filter((u) => !/^(file:|blob:|data:)/.test(u));
    assert.deepEqual(external, [], 'unexpected external requests');
    assert.deepEqual(pageErrors, [], 'page errors');
    assert.equal(browserStderr.includes('Uncaught'), false);
  });

  console.log('\nBrowser: ' + passed + ' checks passed, ' + failures.length + ' failed.');
  if (failures.length) { process.exitCode = 1; }
} catch (err) {
  console.error('Browser test setup failed: ' + (err && err.stack ? err.stack : err));
  process.exitCode = 1;
} finally {
  if (cdp) { cdp.close(); }
  if (proc && !proc.killed) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      try { proc.kill('SIGKILL'); } catch { /* ignore */ }
    }
  }
  await sleep(400);
  for (const dir of [userDir, downloadDir]) {
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* ignore */ }
  }
}
