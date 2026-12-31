// Real-browser end-to-end checks for beni-31.html, using headless Chrome/Edge via CDP.
// Run: node kit-beni-confiscati/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'beni-31.html')).href;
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
const STORAGE_KEY = 'casapesenna-beni-confiscati-v1';

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-beni-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-beni-e2e-download-'));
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
    `document.readyState === 'complete' && document.querySelectorAll('#tbody-elencati tr').length === 11 && document.querySelectorAll('#tbody-non-elencati tr').length === 20 && document.getElementById('status').textContent.length > 0`));
  async function reload() {
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(150);
    await ready();
  }
  const groupOf = (n) => (n <= 11 ? 'elencati' : 'non-elencati');
  const rowSel = (n, field) => `#tbody-${groupOf(n)} [data-n="${n}"][data-field="${field}"]`;
  async function setSel(selector, val, eventName = 'input') {
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) { throw new Error('input not found: ' + ${JSON.stringify(selector)}); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
    })()`);
  }
  const setField = (n, field, val) => setSel(rowSel(n, field), val, field === 'state' || field === 'manager' ? 'change' : 'input');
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
  const fieldValue = (n, field) => evaluate(`document.querySelector(${JSON.stringify(rowSel(n, field))}).value`);
  const fieldInvalid = (n, field) => evaluate(`document.querySelector(${JSON.stringify(rowSel(n, field))}).getAttribute('aria-invalid')`);
  const listRow = (n) => evaluate(`(() => {
    const tr = document.querySelector('#tabella-lista tr[data-n="${n}"]');
    if (!tr) { return null; }
    return {
      invalid: tr.getAttribute('data-invalid'),
      group: tr.getAttribute('data-group'),
      className: tr.className,
      cells: Array.from(tr.children).map((c) => c.textContent),
      text: tr.textContent
    };
  })()`);

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial page renders 11 listed + 20 not-listed rows, KPIs, and the 31-row printable list', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Beni confiscati / Seized assets');
    assert.equal(await evaluate(`window.CasapesennaBeni && window.CasapesennaBeni.STORAGE_KEY`), STORAGE_KEY);
    assert.equal(await text('v-checked'), '11 / 31');
    assert.ok((await text('s-checked')).includes('righe non valide: 0'), await text('s-checked'));
    assert.equal(await text('v-active'), '6');
    assert.equal(await text('s-active'), 'Inattivo: 3 · Da verificare: 22');
    assert.equal(await text('v-workers'), '—');
    assert.equal(await text('s-workers'), 'nessun dato pubblicato');
    assert.equal(await text('d-workers'), 'dato mancante su 31 righe di 31');
    assert.equal(await text('v-missing'), '31 / 31');
    assert.equal(await text('v-listed'), '11');
    assert.equal(await text('v-notlisted'), '20');
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');

    // Structural distinction: two separate tables/bodies, 11 vs 20 rows.
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-elencati tr').length`), 11);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-non-elencati tr').length`), 20);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-elencati tr[data-group="agrorinasce"]').length`), 11);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-non-elencati tr[data-group="non-elencato"]').length`), 20);
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-elencati tbody tr').length`), 11);
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-non-elencati tbody tr').length`), 20);
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-elencati input, #tabella-elencati select').length`), 110);
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-non-elencati input, #tabella-non-elencati select').length`), 200);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#tabella-elencati input, #tabella-elencati select, #tabella-non-elencati input, #tabella-non-elencati select')).every((el) => !!el.getAttribute('aria-label'))`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).every((b) => b.getAttribute('type') === 'button')`), true);
    assert.equal(await evaluate(`document.querySelectorAll('textarea').length`), 0);

    // Prefilled row 1 and row 2 mapping.
    assert.equal(await fieldValue(1, 'name'), 'Euro-Mediterranean centre and youth hostel');
    assert.equal(await fieldValue(1, 'place'), 'Via Raffaello');
    assert.equal(await fieldValue(1, 'state'), 'In uso');
    assert.equal(await fieldValue(1, 'sourceState'), 'Active');
    assert.equal(await fieldValue(1, 'manager'), 'altro');
    assert.equal(await fieldValue(1, 'managerName'), 'Giosef Italy');
    assert.equal(await fieldValue(1, 'workers'), '');
    assert.equal(await fieldValue(1, 'source'), '[S87]');
    assert.equal(await fieldValue(1, 'checked'), '2026-12-26');
    assert.equal(await fieldValue(2, 'state'), 'Da verificare');
    assert.equal(await fieldValue(2, 'sourceState'), 'Listed');
    assert.equal(await fieldValue(7, 'state'), 'In uso');
    assert.equal(await fieldValue(7, 'sourceState'), 'Works completed; opened 10 July 2026');
    assert.equal(await fieldValue(9, 'state'), 'Da verificare');
    assert.equal(await fieldValue(9, 'sourceState'), 'Works in progress; opened 10 July 2026');
    assert.equal(await fieldValue(11, 'state'), 'Inattivo');
    assert.equal(await fieldValue(11, 'sourceState'), 'In design');

    // Unlisted row 12 starts blank and invented-free.
    for (const f of ['name', 'place', 'sourceState', 'managerName']) {
      assert.equal(await fieldValue(12, f), 'da verificare', 'row 12 ' + f);
    }
    assert.equal(await fieldValue(12, 'state'), 'Da verificare');
    assert.equal(await fieldValue(12, 'manager'), 'da verificare');
    assert.equal(await fieldValue(12, 'workers'), '');
    assert.equal(await fieldValue(12, 'source'), '');
    assert.equal(await fieldValue(12, 'checked'), '');
    assert.equal(await fieldValue(12, 'note'), '');

    // Printable list preview: 31 rows + two group headings, grouped 11 / 20.
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-lista tr[data-n]').length`), 31);
    assert.equal(await evaluate(`document.querySelectorAll('#lista-elencati tr[data-n]').length`), 11);
    assert.equal(await evaluate(`document.querySelectorAll('#lista-non-elencati tr[data-n]').length`), 20);
    assert.ok((await evaluate(`document.querySelector('#lista-elencati tr[data-grouphead]').textContent`)).includes('Elencati da Agrorinasce — 11 righe'));
    assert.ok((await evaluate(`document.querySelector('#lista-non-elencati tr[data-grouphead]').textContent`)).includes('Non elencati da Agrorinasce — 20 righe'));
    let r1 = await listRow(1);
    assert.deepEqual(r1.cells, ['1', 'Euro-Mediterranean centre and youth hostel', 'Via Raffaello', 'In uso', 'Giosef Italy', 'non pubblicato', '[S87]', '2026-12-26']);
    let r12 = await listRow(12);
    assert.deepEqual(r12.cells, ['12', 'da verificare', 'da verificare', 'Da verificare', 'da verificare', 'non pubblicato', '—', '—']);
    assert.equal(r12.invalid, null);
    assert.equal(r1.group, 'agrorinasce');
    assert.equal(r12.group, 'non-elencato');
  });

  await check('mobile viewport 390px has no page-level overflow; wide tables scroll inside wrappers', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card')).map((c) => Math.ceil(c.getBoundingClientRect().right))),
      wraps: Array.from(document.querySelectorAll('.tablewrap')).map((w) => ({ client: w.clientWidth, scroll: w.scrollWidth }))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.equal(m.wraps.length, 3, 'two register tables + one list table');
    for (const w of m.wraps.slice(0, 2)) {
      assert.ok(w.scroll > w.client, 'register table should scroll inside its wrapper: ' + JSON.stringify(m.wraps));
    }
  });

  await check('valid edits update KPIs, totals and the printable list; zero is data and blank stays missing', async () => {
    await setField(1, 'workers', '2');
    await setField(3, 'workers', '0');
    await setField(12, 'state', 'In uso');
    await setField(12, 'manager', 'Agrorinasce');
    await setField(12, 'managerName', 'Agrorinasce');
    await setField(12, 'workers', '4');
    await setField(12, 'source', '[S91]');
    await setField(12, 'checked', '2026-12-27');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('v-checked'), '12 / 31');
    assert.equal(await text('v-active'), '7');
    assert.equal(await text('s-active'), 'Inattivo: 3 · Da verificare: 21');
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('s-workers'), 'somma su 3 righe con dato pubblicato');
    assert.ok((await text('d-workers')).includes('campione ridotto: 3 di 31 righe'), await text('d-workers'));
    assert.ok((await text('d-workers')).includes('mancante su 28 · non è il totale dei 31 beni'), await text('d-workers'));
    assert.equal(await text('v-missing'), '28 / 31');
    assert.equal(await text('lista-sum'), 'Righe controllate: 12 / 31 · In uso: 7 · Inattivo: 3 · Da verificare: 21 · Lavoratori (solo dati pubblicati): 6 (su 3 righe; mancante su 28 di 31)');
    assert.equal(await text('lista-invalid-note'), '');
    let s = await stored();
    assert.equal(s.rows[0].workers, '2');
    assert.equal(s.rows[2].workers, '0');
    assert.equal(s.rows[11].workers, '4');
    assert.equal(s.rows[11].state, 'In uso');
    assert.equal(s.rows[11].manager, 'Agrorinasce');
    assert.equal(s.rows[11].managerName, 'Agrorinasce');
    assert.equal(s.rows[11].source, '[S91]');
    assert.equal(s.rows[11].checked, '2026-12-27');
    assert.equal(s.rows[11].name, 'da verificare');
    const l1 = await listRow(1);
    assert.equal(l1.cells[5], '2');
    const l3 = await listRow(3);
    assert.equal(l3.cells[5], '0');
    const l12 = await listRow(12);
    assert.deepEqual(l12.cells, ['12', 'da verificare', 'da verificare', 'In uso', 'Agrorinasce', '4', '[S91]', '2026-12-27']);
  });

  await check('invalid workers are flagged and excluded; fixing recovers; non-integer flagged', async () => {
    await setField(5, 'workers', '100000');
    await saved();
    assert.equal(await fieldInvalid(5, 'workers'), 'true');
    assert.ok((await text('warn')).includes('Riga 5 — Lavoratori: fuori intervallo (0–99999)'), await text('warn'));
    assert.equal(await text('v-checked'), '11 / 31', 'invalid row 5 excluded from checked');
    assert.equal(await text('v-active'), '7');
    assert.equal(await text('s-active'), 'Inattivo: 2 · Da verificare: 21');
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('v-missing'), '28 / 31');
    assert.ok((await text('lista-invalid-note')).includes('righe non valide: 1'), await text('lista-invalid-note'));
    const bad5 = await listRow(5);
    assert.equal(bad5.invalid, 'true');
    assert.ok(bad5.className.includes('row-invalid'));
    assert.deepEqual(bad5.cells, ['5', 'da correggere (vedi avvisi)', '—', '—', '—', '—', '—', '—']);

    await setField(5, 'workers', '');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await fieldInvalid(5, 'workers'), null);
    assert.equal(await text('v-checked'), '12 / 31');
    assert.equal(await text('s-active'), 'Inattivo: 3 · Da verificare: 21');
    assert.equal(await listRow(5).then((r) => r.invalid), null);
    assert.equal(await text('lista-invalid-note'), '');

    await setField(3, 'workers', '1.5');
    await saved();
    assert.equal(await fieldInvalid(3, 'workers'), 'true');
    assert.ok((await text('warn')).includes('Riga 3 — Lavoratori: serve un numero intero'), await text('warn'));
    assert.equal(await text('v-workers'), '6', 'rows 1 (2) + 12 (4) only');
    assert.equal(await text('s-workers'), 'somma su 2 righe con dato pubblicato');
    assert.equal(await text('v-missing'), '29 / 31');

    await setField(3, 'workers', '0');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await fieldInvalid(3, 'workers'), null);
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('s-workers'), 'somma su 3 righe con dato pubblicato');
    assert.equal(await text('v-missing'), '28 / 31');
  });

  await check('a fact without a source code is flagged and excluded; adding the source recovers', async () => {
    await setField(12, 'source', '');
    await saved();
    assert.equal(await fieldInvalid(12, 'source'), 'true');
    assert.ok((await text('warn')).includes('Riga 12 — Fonte: manca il codice fonte per un dato inserito'), await text('warn'));
    assert.equal(await text('v-checked'), '11 / 31');
    assert.equal(await text('v-active'), '6');
    assert.equal(await text('s-active'), 'Inattivo: 3 · Da verificare: 21');
    assert.equal(await text('v-workers'), '2', 'rows 1 (2) + 3 (0)');
    assert.equal(await text('s-workers'), 'somma su 2 righe con dato pubblicato');
    assert.equal(await text('v-missing'), '29 / 31');
    const bad12 = await listRow(12);
    assert.equal(bad12.invalid, 'true');
    assert.equal(bad12.cells[5], '—');

    await setField(12, 'source', '[S91]');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await fieldInvalid(12, 'source'), null);
    assert.equal(await text('v-checked'), '12 / 31');
    assert.equal(await text('v-active'), '7');
    assert.equal(await text('s-active'), 'Inattivo: 3 · Da verificare: 21');
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('s-workers'), 'somma su 3 righe con dato pubblicato');
    assert.equal(await text('v-missing'), '28 / 31');
    assert.equal((await listRow(12)).invalid, null);
  });

  await check('data survives a page reload', async () => {
    await reload();
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await fieldValue(1, 'workers'), '2');
    assert.equal(await fieldValue(3, 'workers'), '0');
    assert.equal(await fieldValue(5, 'workers'), '');
    assert.equal(await fieldValue(12, 'name'), 'da verificare');
    assert.equal(await fieldValue(12, 'state'), 'In uso');
    assert.equal(await fieldValue(12, 'manager'), 'Agrorinasce');
    assert.equal(await fieldValue(12, 'managerName'), 'Agrorinasce');
    assert.equal(await fieldValue(12, 'workers'), '4');
    assert.equal(await fieldValue(12, 'source'), '[S91]');
    assert.equal(await fieldValue(12, 'checked'), '2026-12-27');
    assert.equal(await text('v-checked'), '12 / 31');
    assert.equal(await text('v-active'), '7');
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('v-missing'), '28 / 31');
    assert.equal(await text('warn'), '');
    assert.equal((await listRow(12)).cells[4], 'Agrorinasce');
    assert.equal((await listRow(12)).cells[5], '4');
  });

  await check('CSV download has BOM, CRLF, all 31 rows, totals and formula guard', async () => {
    await setField(12, 'note', '=cmd "x", y');
    await saved();
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await click('#btn-csv');
    const csvPath = path.join(downloadDir, 'casapesenna-beni-confiscati-' + TODAY + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('RIFERIMENTI DELLO STUDIO') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffCasapesenna — Beni confiscati (export)\r\nGenerato il,' + TODAY + '\r\n\r\n'), csv.slice(0, 100));
    assert.ok(csv.includes('REGISTRO DEI 31 BENI (solo informazioni pubbliche da elenchi ufficiali; vuoto = non pubblicato)'), 'registry heading');
    assert.ok(csv.includes('N,Gruppo,Nome / riferimento pubblico,Luogo pubblico,Stato,Stato nella fonte,Gestore,Nome gestore,Lavoratori (vuoto = non pubblicato),Fonte,Controllato il,Note,Stato riga\r\n'), 'header with row-status column');
    assert.ok(csv.includes('1,Agrorinasce,Euro-Mediterranean centre and youth hostel,Via Raffaello,In uso,Active,altro,Giosef Italy,2,[S87],2026-12-26,,valida\r\n'), 'row 1');
    assert.ok(csv.includes('3,Agrorinasce,Sports centre,Via Perugia 7,In uso,Active,altro,Coop. sociale Autonomy Onlus,0,[S87],2026-12-26,,valida\r\n'), 'row 3 zero');
    assert.ok(csv.includes('12,non elencato,da verificare,da verificare,In uso,da verificare,Agrorinasce,Agrorinasce,4,[S91],2026-12-27,"\'=cmd ""x"", y",valida\r\n'), 'row 12 with formula guard');
    assert.ok(csv.includes('31,non elencato,da verificare,da verificare,Da verificare,da verificare,da verificare,da verificare,,,,,valida\r\n'), 'row 31');
    assert.ok(csv.includes('Righe controllate,12,di,31\r\n'), 'checked summary');
    assert.ok(csv.includes('In uso,7\r\n'), 'active summary');
    assert.ok(csv.includes('Lavoratori (somma sui soli dati pubblicati),6\r\n'), 'workers summary');
    assert.ok(csv.includes('Righe con lavoratori pubblicati,3\r\n'), 'published rows');
    assert.ok(csv.includes('Righe senza lavoratori pubblicati,28\r\n'), 'missing rows');
    assert.ok(csv.includes('Righe con valori non validi (escluse),0\r\n'), 'invalid rows');
    assert.ok(csv.includes('S08 — Beni confiscati in uso,Base: 31 totali (2023) [S91]; 11 elencati da Agrorinasce (2026) [S87],Traguardo: 31 righe con stato e lavoratori\r\n'), 'S08 line');
    assert.ok(csv.includes('S09 — Lavoratori sui beni di Casapesenna (e dove vivono),Base: 3 in un campione di 5 beni (2022) [S88]; oggi sconosciuto,Traguardo: Pubblicare ogni 6 mesi\r\n'), 'S09 line');
    const dataLines = csv.split('\r\n').filter((l) => /^(?:[1-9]|[12]\d|3[01]),(?:Agrorinasce|non elencato),/.test(l));
    assert.equal(dataLines.length, 31, '31 registry rows exported');
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('JSON backup downloads; clear is confirm-guarded and removes only this key; valid import restores; invalid import leaves data untouched', async () => {
    await click('#btn-backup');
    const backupPath = path.join(downloadDir, 'casapesenna-beni-confiscati-backup-' + TODAY + '.json');
    const backupRaw = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupRaw);
    assert.equal(backup.version, 1);
    assert.equal(backup.rows.length, 31);
    assert.equal(backup.rows[0].workers, '2');
    assert.equal(backup.rows[2].workers, '0');
    assert.equal(backup.rows[11].state, 'In uso');
    assert.equal(backup.rows[11].workers, '4');
    assert.equal(backup.rows[11].source, '[S91]');
    assert.equal(backup.rows[11].note, '=cmd "x", y');
    assert.ok((await text('status')).includes('Backup JSON scaricato'), await text('status'));

    await evaluate(`localStorage.setItem('other-app', 'keep')`);
    await evaluate(`window.confirm = () => false; document.getElementById('btn-clear').click();`);
    assert.notEqual(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await fieldValue(1, 'workers'), '2', 'cancelled confirm leaves data');
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(STORAGE_KEY)})`), null);
    assert.equal(await evaluate(`localStorage.getItem('other-app')`), 'keep', 'other key is untouched');
    await evaluate(`localStorage.removeItem('other-app')`);
    assert.equal(await fieldValue(1, 'workers'), '');
    assert.equal(await fieldValue(1, 'source'), '[S87]');
    assert.equal(await fieldValue(12, 'name'), 'da verificare');
    assert.equal(await fieldValue(12, 'state'), 'Da verificare');
    assert.equal(await fieldValue(12, 'workers'), '');
    assert.equal(await fieldValue(12, 'source'), '');
    assert.equal(await fieldValue(12, 'checked'), '');
    assert.equal(await text('v-checked'), '11 / 31');
    assert.equal(await text('v-active'), '6');
    assert.equal(await text('v-workers'), '—');
    assert.equal(await text('v-missing'), '31 / 31');
    assert.equal(await text('warn'), '');
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-lista tr[data-n]').length`), 31);

    const doc = await cdp.send('DOM.getDocument', { depth: 1 });
    let node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await fieldValue(1, 'workers'), '2');
    assert.equal(await fieldValue(3, 'workers'), '0');
    assert.equal(await fieldValue(12, 'state'), 'In uso');
    assert.equal(await fieldValue(12, 'managerName'), 'Agrorinasce');
    assert.equal(await fieldValue(12, 'source'), '[S91]');
    assert.equal(await fieldValue(12, 'workers'), '4');
    assert.equal(await fieldValue(12, 'note'), '=cmd "x", y');
    assert.equal(await fieldValue(12, 'checked'), '2026-12-27');
    assert.equal(await text('v-checked'), '12 / 31');
    assert.equal(await text('v-active'), '7');
    assert.equal(await text('v-workers'), '6');
    assert.equal(await text('warn'), '');
    assert.equal((await stored()).rows[11].source, '[S91]');

    const invalidPath = path.join(downloadDir, 'invalid-backup.json');
    fs.writeFileSync(invalidPath, JSON.stringify({ version: 1, rows: [] }), 'utf8');
    const doc2 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc2.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [invalidPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.ok((await text('warn')).includes('File JSON non valido'), await text('warn'));
    assert.ok((await text('warn')).includes('non sono stati toccati'), await text('warn'));
    assert.equal(await fieldValue(1, 'workers'), '2', 'invalid import leaves current data');
    assert.equal(await fieldValue(12, 'source'), '[S91]');
    assert.equal(await text('v-workers'), '6');
    assert.equal((await stored()).rows[11].workers, '4');
  });

  await check('print mode hides controls; the "lista dei 31 beni" print fits one A4 page', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const styles = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      status: getComputedStyle(document.getElementById('status')).display,
      warn: getComputedStyle(document.getElementById('warn')).display,
      nav: getComputedStyle(document.querySelector('nav.toc')).display,
      edit: getComputedStyle(document.getElementById('registro')).display,
      listSection: getComputedStyle(document.getElementById('lista')).display,
      sources: getComputedStyle(document.getElementById('fonti')).display,
      table: getComputedStyle(document.getElementById('tabella-lista')).display,
      wrapOverflow: getComputedStyle(document.querySelector('#lista .tablewrap')).overflowX
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(styles.toolbar, 'none');
    assert.equal(styles.status, 'none');
    assert.equal(styles.warn, 'none');
    assert.equal(styles.nav, 'none');
    assert.equal(styles.edit, 'none');
    assert.equal(styles.listSection, 'block');
    assert.equal(styles.sources, 'block');
    assert.equal(styles.table, 'table');
    assert.equal(styles.wrapOverflow, 'visible');

    // The print-list button toggles body.print-lista only around window.print().
    const toggled = await evaluate(`(() => {
      const oldPrint = window.print;
      let during = null;
      window.print = () => { during = document.body.classList.contains('print-lista'); };
      document.getElementById('btn-print-lista').click();
      window.print = oldPrint;
      return { during, after: document.body.classList.contains('print-lista') };
    })()`);
    assert.equal(toggled.during, true);
    assert.equal(toggled.after, false);

    // Regression: with an invalid row, the printed list must show the warning and mark the row.
    await evaluate(`(() => {
      const inp = document.querySelector('#tbody-elencati [data-n="1"][data-field="workers"]');
      inp.value = '100000';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const invRow = await listRow(1);
    assert.equal(invRow.invalid, 'true');
    assert.ok(invRow.text.includes('da correggere (vedi avvisi)'), 'invalid row marked on printed list');
    assert.ok((await text('lista-invalid-note')).includes('righe non valide: 1'), 'invalid-row note on screen');

    // With the print-list class, only the list section is printed (the invalid-row warning stays visible).
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await evaluate(`document.body.classList.add('print-lista')`);
    const listStyles = await evaluate(`({
      header: getComputedStyle(document.querySelector('header.top')).display,
      sintesi: getComputedStyle(document.getElementById('sintesi')).display,
      registro: getComputedStyle(document.getElementById('registro')).display,
      lista: getComputedStyle(document.getElementById('lista')).display,
      fonti: getComputedStyle(document.getElementById('fonti')).display,
      footer: getComputedStyle(document.querySelector('footer.bot')).display,
      invalidNote: getComputedStyle(document.getElementById('lista-invalid-note')).display,
      invalidNoteText: document.getElementById('lista-invalid-note').textContent,
      listFoot: getComputedStyle(document.getElementById('lista-foot')).display
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(listStyles, {
      header: 'none', sintesi: 'none', registro: 'none', lista: 'block', fonti: 'none', footer: 'none',
      invalidNote: 'block', invalidNoteText: 'Attenzione: righe non valide: 1. Compaiono come «da correggere (vedi avvisi)» e sono escluse da conteggi e totali.', listFoot: 'block'
    });

    const listRes = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    await evaluate(`document.body.classList.remove('print-lista')`);
    await evaluate(`(() => {
      const inp = document.querySelector('#tbody-elencati [data-n="1"][data-field="workers"]');
      inp.value = '2';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await text('lista-invalid-note'), '', 'warning cleared after fixing the invalid row');
    const listPdf = Buffer.from(listRes.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'lista-31-beni.pdf'), listPdf);
    const listRaw = listPdf.toString('latin1');
    const listPages = (listRaw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.equal(listPages, 1, 'one-page "lista dei 31 beni" print, got ' + listPages + ' pages');
    const lmb = listRaw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(lmb, 'list PDF MediaBox present');
    assert.ok(Math.abs(Number(lmb[1]) - 595.3) < 2 && Math.abs(Number(lmb[2]) - 841.9) < 2, 'A4 portrait list: ' + lmb[0]);
    assert.ok(listPdf.length > 2000, 'list PDF has content');

    // Full report print (without print-lista) is still a clean A4 PDF.
    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'beni-31.pdf'), pdf);
    const raw = pdf.toString('latin1');
    const pageCount = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.ok(pageCount >= 1 && pageCount <= 5, 'full PDF page count: ' + pageCount);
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
