// Real-browser end-to-end checks for pagina-scuola.html, using headless Chrome/Edge via CDP.
// Run: node kit-scuola/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'pagina-scuola.html')).href;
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
const STORAGE_KEY = 'casapesenna-scuola-v1';

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-scuola-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-scuola-e2e-download-'));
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
    `document.readyState === 'complete' && document.querySelectorAll('#tbody-scuola tr').length === 7 && document.querySelectorAll('#tbody-note tr').length === 7 && document.getElementById('status').textContent.length > 0`));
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
  const countSel = (year, field) => `#tbody-scuola [data-year="${year}"][data-field="${field}"]`;
  const noteSel = (year) => `#tbody-note [data-note="${year}"]`;
  const inputValue = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
  const inputInvalid = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-invalid')`);
  const countVal = (year, field) => inputValue(countSel(year, field));
  const noteVal = (year) => inputValue(noteSel(year));

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial page renders blank school-year rows, missing values (not zero) and study baselines/gates', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Scuola / School leaver follow-up');
    assert.equal(await text('v-leavers'), '—');
    assert.equal(await text('s-leavers'), 'nessun dato inserito');
    assert.equal(await text('v-kpi'), '—');
    assert.equal(await text('s-kpi'), 'nessun dato inserito');
    assert.equal(await text('v-rate'), '—');
    assert.equal(await text('s-rate'), 'dato mancante');
    assert.equal(await text('v-ind'), 'non pubblicato');
    assert.ok((await text('s-ind')).includes('Pubblicare ogni anno'), await text('s-ind'));
    assert.equal(await text('gate-m24-status'), 'Nota dello studio');
    assert.equal(await text('gate-m60-status'), 'Nota dello studio');
    assert.ok((await text('gate-m24-detail')).includes('dicembre 2028'), await text('gate-m24-detail'));
    assert.ok((await text('gate-m60-detail')).includes('dicembre 2031'), await text('gate-m60-detail'));

    const rows = await evaluate(`Array.from(document.querySelectorAll('#tbody-scuola th.year')).map((th) => th.textContent)`);
    assert.deepEqual(rows, ['2025/26', '2026/27', '2027/28', '2028/29', '2029/30', '2030/31', '2031/32']);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-scuola input[type="number"]').length`), 42);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-scuola [data-field]').length`), 42);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-note input[type="text"]').length`), 7);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-note textarea').length`), 0);
    for (const y of [2025, 2026, 2027, 2028, 2029, 2030, 2031]) {
      for (const f of ['leavers', 'contactedOct', 'contactedJan', 'enrolled', 'stillY2', 'earlyLeavers']) {
        assert.equal(await countVal(y, f), '', `blank default ${y} ${f}`);
        assert.equal(await inputInvalid(countSel(y, f)), null);
      }
      assert.equal(await noteVal(y), '');
      assert.equal(await text('rate-' + y), '—');
      assert.equal(await text('kpi-' + y), '—');
    }
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).every((b) => b.getAttribute('type') === 'button')`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('input')).every((el) => !!el.getAttribute('aria-label') || !!el.id)`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#tbody-scuola input')).every((el) => (el.getAttribute('aria-label') || '').length > 0)`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#tbody-note input')).every((el) => (el.getAttribute('aria-label') || '').includes('nessun nome'))`), true);
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');

    // Proof that no field can hold a person: only the file input, six numeric count columns and one aggregate note per year.
    const fieldKinds = await evaluate(`Array.from(document.querySelectorAll('input')).map((el) => ({ id: el.id || '', type: el.type, field: el.getAttribute('data-field') || '', note: el.getAttribute('data-note') || '' }))`);
    assert.equal(fieldKinds.length, 1 + 42 + 7, 'exactly file input + 42 numeric counts + 7 aggregate notes');
    assert.ok(fieldKinds[0].id === 'file-import' && fieldKinds[0].type === 'file');
    const numberFields = fieldKinds.filter((f) => f.type === 'number');
    assert.equal(numberFields.length, 42);
    assert.ok(numberFields.every((f) => ['leavers', 'contactedOct', 'contactedJan', 'enrolled', 'stillY2', 'earlyLeavers'].includes(f.field) && !f.note));
    const textFields = fieldKinds.filter((f) => f.type === 'text');
    assert.equal(textFields.length, 7);
    assert.ok(textFields.every((f) => f.note !== '' && f.field === ''), 'text inputs exist only in the aggregate-notes table');
    const htmlLower = (await evaluate(`document.documentElement.outerHTML`)).toLowerCase();
    for (const bad of ['cognome', 'nome studente', 'data di nascita', 'codice fiscale', 'numero di telefono']) {
      // The words may appear only inside the privacy warning text, never as field names or placeholders.
      assert.equal(await evaluate(`Array.from(document.querySelectorAll('input,textarea,select,label')).some((el) => (el.getAttribute('name') || el.getAttribute('id') || el.getAttribute('placeholder') || '').toLowerCase().includes(${JSON.stringify(bad)}))`), false, 'no field named/placeholder ' + bad);
    }
    assert.ok(htmlLower.includes('nessun nome') || htmlLower.includes('nessun dato personale'));
  });

  await check('mobile viewport (390 px) has no page-level overflow; the wide table scrolls inside its wrapper', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card')).map((c) => Math.ceil(c.getBoundingClientRect().right))),
      wraps: Array.from(document.querySelectorAll('.tablewrap')).map((w) => ({ id: w.id, client: w.clientWidth, scroll: w.scrollWidth }))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.ok(m.wraps.length >= 2, 'two table wrappers');
    const scuola = m.wraps.find((w) => w.id === 'wrap-scuola');
    assert.ok(scuola && scuola.scroll > scuola.client, 'school table should scroll inside its wrapper: ' + JSON.stringify(m.wraps));
  });

  await check('valid counts compute rate, KPI and summary; a full round of calls turns the KPI to sì', async () => {
    await setSel(countSel(2026, 'leavers'), '10');
    await setSel(countSel(2026, 'contactedOct'), '10');
    await setSel(countSel(2026, 'contactedJan'), '9');
    await setSel(countSel(2026, 'enrolled'), '8');
    await setSel(countSel(2026, 'stillY2'), '7');
    await setSel(countSel(2026, 'earlyLeavers'), '2');
    await setSel(noteSel(2026), '2 famiglie trasferite; 1 non risponde');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await countVal(2026, 'leavers'), '10');
    assert.equal(await noteVal(2026), '2 famiglie trasferite; 1 non risponde');
    assert.equal(await text('rate-2026'), '20,00%');
    assert.equal(await text('kpi-2026'), 'no');
    assert.equal(await text('v-leavers'), '10');
    assert.ok((await text('s-leavers')).includes('2026/27'), await text('s-leavers'));
    assert.equal(await text('v-rate'), '20,00%');
    assert.ok((await text('s-rate')).includes('2 abbandoni su 10 usciti'), await text('s-rate'));
    assert.equal(await text('v-kpi'), 'no');
    assert.ok((await text('s-kpi')).includes('ottobre 10/10 · gennaio 9/10'), await text('s-kpi'));
    let s = await stored();
    const row = s.years.find((r) => r.year === 2026);
    assert.equal(row.leavers, '10');
    assert.equal(row.stillY2, '7');
    assert.equal(row.earlyLeavers, '2');
    assert.equal(row.note, '2 famiglie trasferite; 1 non risponde');

    await setSel(countSel(2026, 'contactedJan'), '10');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('kpi-2026'), 'sì');
    assert.equal(await text('v-kpi'), 'sì');
    assert.ok((await text('s-kpi')).includes('tutte le 10 famiglie raggiunte a ottobre e a gennaio'), await text('s-kpi'));
    assert.ok((await attr('c-kpi', 'class')).includes('ok'));
    assert.ok((await attr('kpi-2026', 'class')).includes('kpi-yes'));
    s = await stored();
    assert.equal(s.years.find((r) => r.year === 2026).contactedJan, '10');
  });

  await check('cross-field errors are flagged, listed and excluded from KPI/rate; invalid own values flagged; fixing recovers', async () => {
    // October contacts > leavers: flagged and excluded from the KPI, while rate from valid counts remains.
    await setSel(countSel(2026, 'contactedOct'), '11');
    await saved();
    assert.equal(await inputInvalid(countSel(2026, 'contactedOct')), 'true');
    const warn = await text('warn');
    assert.ok(warn.includes('2026/27'), warn);
    assert.ok(warn.includes('Contattati a ottobre: non può superare gli usciti dalla 3ª media (10)'), warn);
    assert.equal(await text('rate-2026'), '20,00%', 'rate uses the other valid counts');
    assert.equal(await text('kpi-2026'), 'in corso');
    assert.ok((await text('s-kpi')).includes('ottobre non valido'), await text('s-kpi'));

    // still present in year 2 > enrolled: flagged.
    await setSel(countSel(2026, 'contactedOct'), '10');
    await setSel(countSel(2026, 'stillY2'), '9');
    await saved();
    assert.equal(await inputInvalid(countSel(2026, 'contactedOct')), null, 'fixed field clears aria-invalid');
    assert.equal(await inputInvalid(countSel(2026, 'stillY2')), 'true');
    assert.ok((await text('warn')).includes('Ancora presenti in 2ª: non può superare gli iscritti alle superiori (8)'), await text('warn'));

    // still present + early leavers > leavers: flagged on earlyLeavers.
    await setSel(countSel(2026, 'stillY2'), '7');
    await setSel(countSel(2026, 'earlyLeavers'), '4');
    await saved();
    assert.equal(await inputInvalid(countSel(2026, 'stillY2')), null);
    assert.equal(await inputInvalid(countSel(2026, 'earlyLeavers')), 'true');
    assert.ok((await text('warn')).includes('Abbandoni: insieme agli ancora presenti in 2ª supera gli usciti dalla 3ª media (10)'), await text('warn'));

    // Own invalid values: out-of-range, non-integer, out-of-range max.
    await setSel(countSel(2026, 'earlyLeavers'), '2');
    await setSel(countSel(2027, 'leavers'), '-1');
    await setSel(countSel(2027, 'contactedOct'), '1.5');
    await setSel(countSel(2027, 'enrolled'), '100000');
    await saved();
    assert.equal(await inputInvalid(countSel(2027, 'leavers')), 'true');
    assert.equal(await inputInvalid(countSel(2027, 'contactedOct')), 'true');
    assert.equal(await inputInvalid(countSel(2027, 'enrolled')), 'true');
    const w2 = await text('warn');
    assert.ok(w2.includes('Usciti dalla 3ª media: fuori intervallo (0–99999)'), w2);
    assert.ok(w2.includes('Contattati a ottobre: serve un numero intero'), w2);
    assert.ok(w2.includes('Iscritti alle superiori: fuori intervallo (0–99999)'), w2);
    assert.equal(await text('v-leavers'), '10', 'invalid higher year does not replace the valid latest figure');
    assert.equal(await text('rate-2027'), '—');

    // Fixing recovers: 2027 becomes valid with a 0 value and zero is accepted.
    await setSel(countSel(2027, 'leavers'), '0');
    await setSel(countSel(2027, 'contactedOct'), '0');
    await setSel(countSel(2027, 'enrolled'), '0');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await countVal(2027, 'leavers'), '0');
    assert.equal(await text('kpi-2027'), 'nessuna famiglia');
    assert.equal(await text('rate-2027'), '—', 'zero leavers: rate not computable');
    assert.equal(await text('v-leavers'), '0', '0 is valid data and becomes the latest leavers figure');
    assert.equal(await text('rate-2026'), '20,00%');
    // The higher 2027 row has only valid zeros, so the KPI card shows its active 2027 state.
    assert.equal(await text('v-kpi'), 'nessuna famiglia');

    // Clear 2027 and check 2026 comes back as latest.
    for (const f of ['leavers', 'contactedOct', 'enrolled']) {
      await setSel(countSel(2027, f), '');
    }
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('v-leavers'), '10');
    assert.equal(await text('v-kpi'), 'sì');
  });

  await check('data survives a page reload (counts, notes, computed values)', async () => {
    await reload();
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await countVal(2026, 'leavers'), '10');
    assert.equal(await countVal(2026, 'contactedOct'), '10');
    assert.equal(await countVal(2026, 'contactedJan'), '10');
    assert.equal(await countVal(2026, 'enrolled'), '8');
    assert.equal(await countVal(2026, 'stillY2'), '7');
    assert.equal(await countVal(2026, 'earlyLeavers'), '2');
    assert.equal(await noteVal(2026), '2 famiglie trasferite; 1 non risponde');
    assert.equal(await countVal(2027, 'leavers'), '');
    assert.equal(await text('rate-2026'), '20,00%');
    assert.equal(await text('kpi-2026'), 'sì');
    assert.equal(await text('v-leavers'), '10');
    assert.equal(await text('v-kpi'), 'sì');
    assert.equal(await text('warn'), '');
  });

  await check('CSV download contains school-year rows, computed rates, KPI, invalid rows, study references and formula guard', async () => {
    await setSel(noteSel(2026), '=cmd "x", y');
    await setSel(countSel(2028, 'leavers'), '10');
    await setSel(countSel(2028, 'contactedOct'), '11');
    await saved();
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await click('#btn-csv');
    const csvPath = path.join(downloadDir, 'casapesenna-scuola-' + TODAY + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('RIFERIMENTI DELLO STUDIO') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffCasapesenna — Scuola (export)\r\nGenerato il,' + TODAY + '\r\n\r\n'), csv.slice(0, 100));
    assert.ok(csv.includes('SCUOLA — USCITI DALLA TERZA MEDIA (conteggi aggregati; vuoto = dato mancante)'), 'school section');
    assert.ok(csv.includes('Anno scolastico,Usciti 3ª media,Contattati ottobre,Contattati gennaio,Iscritti superiori,Ancora presenti 2ª,Abbandoni,Tasso abbandono %,Chiamate due volte,Nota aggregata'), 'header');
    assert.ok(csv.includes('2026/27,10,10,10,8,7,2,20.00,sì,"\'=cmd ""x"", y"\r\n'), '2026 row with formula-guarded note');
    assert.ok(csv.includes('2028/29,10,11,'), '2028 invalid-contact row');
    assert.ok(csv.includes('VALORI NON VALIDI (esclusi dai calcoli)'), 'invalid section');
    assert.ok(csv.includes('2028/29,Contattati a ottobre,Contattati a ottobre: non può superare gli usciti dalla 3ª media (10)'), 'invalid error detail');
    assert.ok(csv.includes('S12,Alunni iscritti alle superiori e ancora presenti in 2ª,non pubblicato,Pubblicare ogni anno'), 'S12 reference');
    assert.ok(csv.includes('S13,Abbandono scolastico comunale,non pubblicato,Pubblicare ogni anno'), 'S13 reference');
    assert.ok(!/[^\r]\n/.test(csv.slice(1)), 'CRLF line endings');
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('JSON backup downloads, clear removes only this kit key, valid import restores data, invalid import leaves data untouched', async () => {
    // Complete the 2028 row and remove the intentional error before the backup so the restored state is clean and both years are green.
    await setSel(countSel(2028, 'contactedOct'), '10');
    await setSel(countSel(2028, 'contactedJan'), '10');
    await setSel(countSel(2028, 'enrolled'), '9');
    await setSel(countSel(2028, 'stillY2'), '9');
    await setSel(countSel(2028, 'earlyLeavers'), '0');
    await setSel(noteSel(2026), '=cmd "x", y');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('v-kpi'), 'sì');
    assert.equal(await text('rate-2028'), '0,00%');

    await click('#btn-backup');
    const backupPath = path.join(downloadDir, 'casapesenna-scuola-backup-' + TODAY + '.json');
    const backupRaw = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupRaw);
    assert.equal(backup.version, 1);
    assert.equal(backup.years.length, 7);
    const b2026 = backup.years.find((r) => r.year === 2026);
    assert.equal(b2026.leavers, '10');
    assert.equal(b2026.contactedJan, '10');
    assert.equal(b2026.note, '=cmd "x", y');
    assert.equal(backup.years.find((r) => r.year === 2028).leavers, '10');
    assert.ok((await text('status')).includes('Backup JSON scaricato'), await text('status'));

    await evaluate(`localStorage.setItem('other-app', 'keep')`);
    await evaluate(`window.confirm = () => false; document.getElementById('btn-clear').click();`);
    assert.notEqual(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await countVal(2026, 'leavers'), '10', 'cancelled confirm leaves data');
    assert.equal(await noteVal(2026), '=cmd "x", y');
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(STORAGE_KEY)})`), null);
    assert.equal(await evaluate(`localStorage.getItem('other-app')`), 'keep', 'other key is untouched');
    await evaluate(`localStorage.removeItem('other-app')`);
    assert.equal(await countVal(2026, 'leavers'), '');
    assert.equal(await noteVal(2026), '');
    assert.equal(await countVal(2028, 'leavers'), '');
    assert.equal(await text('v-leavers'), '—');
    assert.equal(await text('v-kpi'), '—');
    assert.equal(await text('v-rate'), '—');
    assert.equal(await text('warn'), '');

    const doc = await cdp.send('DOM.getDocument', { depth: 1 });
    let node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await countVal(2026, 'leavers'), '10');
    assert.equal(await countVal(2026, 'contactedJan'), '10');
    assert.equal(await noteVal(2026), '=cmd "x", y');
    assert.equal(await countVal(2028, 'leavers'), '10');
    assert.equal(await countVal(2028, 'contactedJan'), '10');
    assert.equal(await text('rate-2026'), '20,00%');
    assert.equal(await text('rate-2028'), '0,00%');
    assert.equal(await text('v-kpi'), 'sì');
    assert.equal(await text('warn'), '');
    assert.equal((await stored()).years.find((r) => r.year === 2026).leavers, '10');

    const invalidPath = path.join(downloadDir, 'invalid-backup.json');
    fs.writeFileSync(invalidPath, JSON.stringify({ version: 1, notes: [] }), 'utf8');
    const doc2 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc2.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [invalidPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.ok((await text('warn')).includes('File JSON non valido'), await text('warn'));
    assert.ok((await text('warn')).includes('non sono stati toccati'), await text('warn'));
    assert.equal(await countVal(2026, 'leavers'), '10', 'invalid import leaves current data');
    assert.equal(await noteVal(2026), '=cmd "x", y');
    assert.equal(await text('v-kpi'), 'sì');
    assert.equal((await stored()).years.find((r) => r.year === 2026).leavers, '10');

    // A valid backup containing a person-shaped extra field is normalised away on import: no field can store a name.
    const weirdPath = path.join(downloadDir, 'weird-backup.json');
    fs.writeFileSync(weirdPath, JSON.stringify({
      version: 1,
      years: [{ year: 2027, leavers: '5', contactedOct: '5', contactedJan: '5', nome: 'Mario Rossi', note: 'aggregata' }]
    }), 'utf8');
    const doc3 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc3.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [weirdPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await countVal(2027, 'leavers'), '5');
    assert.equal(await noteVal(2027), 'aggregata');
    const restored = await stored();
    assert.equal(Object.prototype.hasOwnProperty.call(restored.years.find((r) => r.year === 2027), 'nome'), false, 'person-shaped field dropped');
    assert.equal(await text('v-leavers'), '5');
  });

  await check('print mode hides controls and produces an A4 PDF', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const styles = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      status: getComputedStyle(document.getElementById('status')).display,
      warn: getComputedStyle(document.getElementById('warn')).display,
      nav: getComputedStyle(document.querySelector('nav.toc')).display,
      noteWarning: getComputedStyle(document.getElementById('note-warning')).display,
      table: getComputedStyle(document.getElementById('tabella-scuola')).display,
      noteTable: getComputedStyle(document.getElementById('tabella-note')).display,
      wrapOverflow: getComputedStyle(document.querySelector('.tablewrap')).overflowX
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(styles.toolbar, 'none');
    assert.equal(styles.status, 'none');
    assert.equal(styles.warn, 'none');
    assert.equal(styles.nav, 'none');
    assert.equal(styles.noteWarning, 'none');
    assert.equal(styles.table, 'table');
    assert.equal(styles.noteTable, 'table');
    assert.equal(styles.wrapOverflow, 'visible');

    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'scuola.pdf'), pdf);
    const raw = pdf.toString('latin1');
    const pageCount = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.ok(pageCount >= 1 && pageCount <= 4, 'PDF page count: ' + pageCount);
    const mb = raw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(mb, 'PDF MediaBox present');
    assert.ok(Math.abs(Number(mb[1]) - 595.3) < 2 && Math.abs(Number(mb[2]) - 841.9) < 2, 'A4 portrait: ' + mb[0]);
    assert.ok(pdf.length > 2000, 'PDF has content');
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
