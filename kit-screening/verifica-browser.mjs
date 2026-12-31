// Real-browser end-to-end checks for pagina-screening.html, using headless Chrome/Edge via CDP.
// Run: node kit-screening/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'pagina-screening.html')).href;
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
const YEAR = new Date().getFullYear();
const NEXT_YEAR = YEAR + 1;
const STORAGE_KEY = 'casapesenna-screening-v1';

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-screening-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-screening-e2e-download-'));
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
  const value = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).value`);
  const attr = (id, name) => evaluate(`document.getElementById(${JSON.stringify(id)}).getAttribute(${JSON.stringify(name)})`);
  const ready = () => waitFor(() => evaluate(
    `document.readyState === 'complete' && document.querySelectorAll('#tbody-copertura tr').length === 8 && document.querySelectorAll('#tbody-attivita tr').length === 12 && document.getElementById('status').textContent.length > 0`));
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
  const covSel = (year, field) => `#tbody-copertura [data-year="${year}"][data-field="${field}"]`;
  const actSel = (row, field) => `#tbody-attivita [data-act="${row}"][data-field="${field}"]`;
  const inputValue = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
  const inputInvalid = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-invalid')`);
  const covVal = (year, field) => inputValue(covSel(year, field));
  const actVal = (row, field) => inputValue(actSel(row, field));
  const EXPECT_M24 = YEAR > 2028 ? 'Dato ufficiale non pubblicato' : 'Non ancora valutabile';
  const EXPECT_M60 = YEAR > 2031 ? 'Dato ufficiale non pubblicato' : 'Non ancora valutabile';
  const EXPECT_GATE_CARD = YEAR > 2028 ? 'dato ufficiale mancante' : 'non valutabile';

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial page renders baseline, target, empty monthly table and pending gates', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Screening / Cancer screening');
    assert.equal(await text('v-breast'), '30,21%');
    assert.ok((await text('s-breast')).includes('ASL Caserta · 2024 · [S49]'), await text('s-breast'));
    assert.ok((await text('d-breast')).includes('sotto il 45% (mancano 14,79 punti)'), await text('d-breast'));
    assert.equal(await text('v-bowel'), '27,93%');
    assert.ok((await text('s-bowel')).includes('ASL Caserta · 2024 · [S49]'), await text('s-bowel'));
    assert.ok((await text('d-bowel')).includes('sotto il 45% (mancano 17,07 punti)'), await text('d-bowel'));
    assert.equal(await text('v-gate'), EXPECT_GATE_CARD);
    assert.equal(await text('gate-m24-status'), EXPECT_M24);
    assert.equal(await text('gate-m60-status'), EXPECT_M60);
    assert.ok((await text('gate-m24-detail')).includes('2028'), await text('gate-m24-detail'));
    assert.ok((await text('gate-m60-detail')).includes('2031'), await text('gate-m60-detail'));
    assert.equal(await value('year'), String(YEAR));
    assert.ok((await text('table-caption')).includes(String(YEAR)));
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-copertura tr').length`), 8);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-copertura input').length`), 32);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-attivita tr').length`), 12);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-attivita input').length`), 96);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#tbody-copertura input, #tbody-attivita input')).every((el) => !!el.getAttribute('aria-label'))`), true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).every((b) => b.getAttribute('type') === 'button')`), true);
    assert.equal(await covVal(2024, 'breast'), '30.21');
    assert.equal(await covVal(2024, 'bowel'), '27.93');
    assert.equal(await covVal(2024, 'published'), '2026-01-31');
    assert.ok((await covVal(2024, 'source')).includes('ISPRA'));
    assert.ok((await covVal(2024, 'source')).includes('[S49]'));
    assert.equal(await covVal(2025, 'breast'), '');
    assert.equal(await covVal(2028, 'breast'), '');
    assert.equal(await covVal(2031, 'bowel'), '');
    for (const id of ['foot-calls', 'foot-booked', 'foot-rides', 'foot-accompanied', 'foot-outBooked', 'foot-outDone', 'foot-outPostponed', 'foot-outNoAnswer']) {
      assert.equal(await text(id), '—', 'empty total is missing, not zero: ' + id);
    }
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-copertura input[type="text"], #tabella-attivita input[type="text"]').length`), 8, 'only the 8 coverage source fields are free text');
    assert.equal(await evaluate(`document.querySelectorAll('#tabella-attivita textarea').length`), 0);
  });

  await check('mobile viewport has no page-level overflow; wide tables scroll inside their wrappers', async () => {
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
    assert.ok(m.wraps.length >= 2, 'two table wrappers');
    for (const w of m.wraps) {
      assert.ok(w.scroll > w.client, 'table should scroll inside its wrapper: ' + JSON.stringify(m.wraps));
    }
  });

  await check('valid coverage updates latest values and the 24-month gate at the 35% boundary', async () => {
    await setSel(covSel(2028, 'breast'), '34.5');
    await setSel(covSel(2028, 'bowel'), '36');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('v-breast'), '34,50%');
    assert.ok((await text('s-breast')).includes('2028'));
    assert.ok((await text('s-breast')).includes('dato ufficiale inserito'));
    assert.ok((await text('d-breast')).includes('sotto il 45% (mancano 10,50 punti)'), await text('d-breast'));
    assert.equal(await text('v-bowel'), '36,00%');
    assert.ok((await text('d-bowel')).includes('sotto il 45% (mancano 9,00 punti)'), await text('d-bowel'));
    assert.equal(await text('gate-m24-status'), 'Gate scattato');
    assert.equal(await text('gate-m60-status'), EXPECT_M60);
    const d24 = await text('gate-m24-detail');
    assert.ok(d24.includes('Sotto il 35%'), d24);
    assert.ok(d24.includes('Mammella 34,50% (2028)'), d24);
    assert.ok(d24.includes('Colon-retto 36,00% (2028)'), d24);
    assert.ok(d24.includes('Ferma o ridisegna il progetto.'), d24);
    assert.equal(await text('v-gate'), 'gate mese 24 scattato');
    assert.ok((await attr('gate-m24-status', 'class')).includes('bad'));
    assert.ok((await attr('c-gate', 'class')).includes('alert'));
    let s = await stored();
    assert.equal(s.coverage.find((r) => r.year === 2028).breast, '34.5');
    assert.equal(s.coverage.find((r) => r.year === 2028).bowel, '36');

    await setSel(covSel(2028, 'breast'), '35');
    await saved();
    assert.equal(await text('gate-m24-status'), 'Gate superato');
    const ok24 = await text('gate-m24-detail');
    assert.ok(ok24.includes('tutti ≥ 35%'), ok24);
    assert.ok(ok24.includes('Mammella 35,00% (2028)'), ok24);
    assert.equal(await text('v-gate'), 'gate mese 24 superato');
    assert.ok((await attr('gate-m24-status', 'class')).includes('ok'));
    assert.ok((await attr('c-gate', 'class')).includes('ok'));
  });

  await check('valid coverage updates the 60-month gate at the 50% boundary', async () => {
    await setSel(covSel(2031, 'breast'), '50');
    await setSel(covSel(2031, 'bowel'), '49.9');
    await saved();
    assert.equal(await text('gate-m60-status'), 'Gate scattato');
    const d60 = await text('gate-m60-detail');
    assert.ok(d60.includes('Sotto il 50%'), d60);
    assert.ok(d60.includes('Colon-retto 49,90% (2031)'), d60);
    assert.ok(d60.includes('Il progetto è fallito su questo punto: dillo pubblicamente.'), d60);
    assert.equal(await text('v-gate'), 'gate mese 60 fallito');
    assert.equal(await text('gate-m24-status'), 'Gate superato');
    assert.ok((await attr('c-gate', 'class')).includes('alert'));

    await setSel(covSel(2031, 'bowel'), '50');
    await saved();
    assert.equal(await text('gate-m60-status'), 'Gate superato');
    assert.ok((await text('gate-m60-detail')).includes('tutti ≥ 50%'), await text('gate-m60-detail'));
    assert.equal(await text('v-gate'), 'entrambi i gate superati');
    assert.ok((await attr('c-gate', 'class')).includes('ok'));
    assert.equal(await text('v-breast'), '50,00%');
    assert.ok((await text('d-breast')).includes('in obiettivo (45–50%)'), await text('d-breast'));
  });

  await check('invalid coverage is flagged and excluded; zero is accepted; fixing recovers', async () => {
    await setSel(covSel(2025, 'breast'), '120');
    await setSel(covSel(2025, 'bowel'), '-1');
    await saved();
    assert.equal(await inputInvalid(covSel(2025, 'breast')), 'true');
    assert.equal(await inputInvalid(covSel(2025, 'bowel')), 'true');
    const warn = await text('warn');
    assert.ok(warn.includes('Copertura 2025 — Mammella %: fuori intervallo (0–100)'), warn);
    assert.ok(warn.includes('Copertura 2025 — Colon-retto %: fuori intervallo (0–100)'), warn);
    assert.equal(await text('v-breast'), '50,00%', 'invalid 2025 values are excluded from latest');
    assert.equal(await text('v-bowel'), '50,00%');
    assert.equal(await text('gate-m24-status'), 'Gate superato');
    assert.equal(await text('gate-m60-status'), 'Gate superato');

    await setSel(covSel(2025, 'breast'), '0');
    await setSel(covSel(2025, 'bowel'), '0');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await inputInvalid(covSel(2025, 'breast')), null);
    assert.equal(await inputInvalid(covSel(2025, 'bowel')), null);
    assert.equal(await covVal(2025, 'breast'), '0');
    const s = await stored();
    assert.equal(s.coverage.find((r) => r.year === 2025).breast, '0');

    await setSel(covSel(2025, 'breast'), '');
    await setSel(covSel(2025, 'bowel'), '');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await covVal(2025, 'breast'), '');
  });

  await check('valid monthly activity updates totals; blank stays missing and zero is a valid count', async () => {
    await setSel(actSel(0, 'calls'), '10');
    await setSel(actSel(0, 'booked'), '3');
    await setSel(actSel(0, 'rides'), '2');
    await setSel(actSel(0, 'accompanied'), '2');
    await setSel(actSel(0, 'outBooked'), '3');
    await setSel(actSel(0, 'outDone'), '1');
    await setSel(actSel(0, 'outPostponed'), '1');
    await setSel(actSel(0, 'outNoAnswer'), '3');
    await setSel(actSel(1, 'calls'), '5');
    await setSel(actSel(1, 'rides'), '0');
    await setSel(actSel(1, 'outDone'), '2');
    await setSel(actSel(1, 'outNoAnswer'), '1');
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await text('foot-booked'), '3');
    assert.equal(await text('foot-rides'), '2');
    assert.equal(await text('foot-accompanied'), '2');
    assert.equal(await text('foot-outBooked'), '3');
    assert.equal(await text('foot-outDone'), '3');
    assert.equal(await text('foot-outPostponed'), '1');
    assert.equal(await text('foot-outNoAnswer'), '4');
    const s = await stored();
    assert.equal(s.activity[String(YEAR)][0].calls, '10');
    assert.equal(s.activity[String(YEAR)][1].rides, '0');
    assert.ok((await text('status')).includes('Salvato in questo browser'));
  });

  await check('invalid activity values are flagged and excluded; fix and zero recover', async () => {
    await setSel(actSel(2, 'calls'), '-1');
    await setSel(actSel(2, 'booked'), '1.5');
    await setSel(actSel(2, 'rides'), '100000');
    await setSel(actSel(2, 'accompanied'), '-5');
    await saved();
    for (const f of ['calls', 'booked', 'rides', 'accompanied']) {
      assert.equal(await inputInvalid(actSel(2, f)), 'true', 'aria-invalid on ' + f);
    }
    const warn = await text('warn');
    assert.ok(warn.includes('Marzo — Promemoria telefonici: fuori intervallo (0–99999)'), warn);
    assert.ok(warn.includes('Marzo — Appuntamenti prenotati: serve un numero intero'), warn);
    assert.ok(warn.includes('Marzo — Passaggi/accompagnamenti offerti: fuori intervallo (0–99999)'), warn);
    assert.ok(warn.includes('Marzo — Persone accompagnate: fuori intervallo (0–99999)'), warn);
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await text('foot-booked'), '3');
    assert.equal(await text('foot-rides'), '2');
    assert.equal(await text('foot-accompanied'), '2');

    await setSel(actSel(2, 'calls'), '0');
    await setSel(actSel(2, 'booked'), '');
    await setSel(actSel(2, 'rides'), '');
    await setSel(actSel(2, 'accompanied'), '');
    await saved();
    assert.equal(await text('warn'), '');
    for (const f of ['calls', 'booked', 'rides', 'accompanied']) {
      assert.equal(await inputInvalid(actSel(2, f)), null, 'aria-invalid cleared on ' + f);
    }
    assert.equal(await text('foot-calls'), '15', 'a valid zero adds no change');
    assert.equal(await text('foot-booked'), '3');
    assert.equal(await text('foot-rides'), '2');
    assert.equal(await text('foot-accompanied'), '2');
    assert.equal(await actVal(2, 'calls'), '0');
    const s = await stored();
    assert.equal(s.activity[String(YEAR)][2].calls, '0');
    assert.equal(s.activity[String(YEAR)][2].booked, '');
  });

  await check('data survives a page reload', async () => {
    await reload();
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await covVal(2028, 'breast'), '35');
    assert.equal(await covVal(2028, 'bowel'), '36');
    assert.equal(await covVal(2031, 'breast'), '50');
    assert.equal(await covVal(2031, 'bowel'), '50');
    assert.equal(await actVal(0, 'calls'), '10');
    assert.equal(await actVal(0, 'outNoAnswer'), '3');
    assert.equal(await actVal(1, 'rides'), '0');
    assert.equal(await actVal(2, 'calls'), '0');
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await text('foot-outNoAnswer'), '4');
    assert.equal(await text('foot-outDone'), '3');
    assert.equal(await text('v-breast'), '50,00%');
    assert.equal(await text('v-bowel'), '50,00%');
    assert.ok((await text('d-breast')).includes('in obiettivo (45–50%)'));
    assert.equal(await text('v-gate'), 'entrambi i gate superati');
    assert.equal(await text('gate-m24-status'), 'Gate superato');
    assert.equal(await text('gate-m60-status'), 'Gate superato');
    assert.equal(await text('warn'), '');
  });

  await check('year switch keeps separate monthly data and remembers the last year', async () => {
    await setSel('#year', String(NEXT_YEAR), 'change');
    await waitFor(async () => (await text('status')).includes('Anno ' + NEXT_YEAR + ' caricato'), 4000);
    assert.equal(await value('year'), String(NEXT_YEAR));
    assert.ok((await text('table-caption')).includes(String(NEXT_YEAR)));
    assert.equal(await actVal(0, 'calls'), '');
    assert.equal(await text('foot-calls'), '—');
    assert.equal(await covVal(2028, 'breast'), '35', 'coverage is shared across years');
    assert.equal(await text('gate-m24-status'), 'Gate superato');

    await setSel(actSel(0, 'calls'), '7');
    await saved();
    let s = await stored();
    assert.equal(s.activity[String(NEXT_YEAR)][0].calls, '7');
    assert.equal(s.activity[String(YEAR)][0].calls, '10', 'previous year untouched');
    assert.equal(await text('foot-calls'), '7');

    await reload();
    assert.equal(await value('year'), String(NEXT_YEAR), 'last used year is remembered');
    assert.equal(await actVal(0, 'calls'), '7');
    assert.equal(await text('foot-calls'), '7');
    assert.equal(await covVal(2028, 'breast'), '35');

    await setSel('#year', String(YEAR), 'change');
    await waitFor(async () => (await text('status')).includes('Anno ' + YEAR + ' caricato'), 4000);
    assert.equal(await actVal(0, 'calls'), '10');
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await actVal(1, 'rides'), '0');
  });

  await check('CSV download contains every section, totals and formula guard', async () => {
    await setSel(covSel(2024, 'source'), '=cmd "x", y');
    await saved();
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await click('#btn-csv');
    const csvPath = path.join(downloadDir, 'casapesenna-screening-' + TODAY + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('GATE (dati ufficiali ASL') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffCasapesenna — Screening (export)\r\nGenerato il,' + TODAY + '\r\n\r\n'), csv.slice(0, 100));
    assert.ok(csv.includes('COPERTURA ASL (dati ufficiali; vuoto = non pubblicato)'), 'coverage section');
    assert.ok(csv.includes('2024,30.21,27.93,2026-01-31,"\'=cmd ""x"", y"\r\n'), csv.slice(0, 1200));
    assert.ok(csv.includes('2028,35,36,,') || csv.includes('2028,35,36,,'), '2028 coverage row');
    assert.ok(csv.includes('2031,50,50,,'), '2031 coverage row');
    assert.ok(csv.includes('ATTIVITÀ DEL GRUPPO (conteggi aggregati)'), 'activity section');
    assert.ok(csv.includes('Anno,2026\r\n'), 'year 2026 block');
    assert.ok(csv.includes('Anno,2027\r\n'), 'year 2027 block');
    assert.ok(csv.includes('Gennaio,10,3,2,2,3,1,1,3\r\n'), 'January row');
    assert.ok(csv.includes('Febbraio,5,,0,,,2,,1\r\n'), 'February row');
    assert.ok(csv.includes('Marzo,0,,,,,,,\r\n'), 'March zero row');
    assert.ok(csv.includes('Totale,15,3,2,2,3,3,1,4\r\n'), 'year 2026 totals');
    assert.ok(csv.includes('Totale,7,,,,,,,\r\n'), 'year 2027 totals');
    assert.ok(csv.includes('Mese 24,2028,35,35,36,passed\r\n'), '24-month gate row');
    assert.ok(csv.includes('Mese 60,2031,50,50,50,passed\r\n'), '60-month gate row');
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('JSON backup downloads, clear removes only this kit key, valid import restores data, invalid import leaves data untouched', async () => {
    await click('#btn-backup');
    const backupPath = path.join(downloadDir, 'casapesenna-screening-backup-' + TODAY + '.json');
    const backupRaw = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupRaw);
    assert.equal(backup.version, 1);
    assert.equal(backup.lastYear, YEAR);
    assert.equal(backup.coverage.find((r) => r.year === 2028).breast, '35');
    assert.equal(backup.activity[String(YEAR)][0].calls, '10');
    assert.equal(backup.activity[String(NEXT_YEAR)][0].calls, '7');
    assert.ok((await text('status')).includes('Backup JSON scaricato'), await text('status'));

    await evaluate(`localStorage.setItem('other-app', 'keep')`);
    await evaluate(`window.confirm = () => false; document.getElementById('btn-clear').click();`);
    assert.notEqual(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await covVal(2028, 'breast'), '35', 'cancelled confirm leaves data');
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(STORAGE_KEY)})`), null);
    assert.equal(await evaluate(`localStorage.getItem('other-app')`), 'keep', 'other key is untouched');
    await evaluate(`localStorage.removeItem('other-app')`);
    assert.equal(await covVal(2024, 'breast'), '30.21');
    assert.equal(await covVal(2024, 'source'), 'ISPRA, Aspetti di salute pubblica, IX agg. 31 gen 2026 [S49]');
    assert.equal(await covVal(2028, 'breast'), '');
    assert.equal(await actVal(0, 'calls'), '');
    assert.equal(await text('foot-calls'), '—');
    assert.equal(await text('v-breast'), '30,21%');
    assert.equal(await text('v-gate'), EXPECT_GATE_CARD);
    assert.equal(await text('warn'), '');

    const doc = await cdp.send('DOM.getDocument', { depth: 1 });
    let node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await covVal(2028, 'breast'), '35');
    assert.equal(await covVal(2031, 'bowel'), '50');
    assert.equal(await covVal(2024, 'source'), '=cmd "x", y');
    assert.equal(await actVal(0, 'calls'), '10');
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await text('v-gate'), 'entrambi i gate superati');
    assert.equal(await value('year'), String(YEAR));
    assert.ok((await stored()).activity[String(NEXT_YEAR)][0].calls === '7');

    const invalidPath = path.join(downloadDir, 'invalid-backup.json');
    fs.writeFileSync(invalidPath, JSON.stringify({ version: 1, coverage: [] }), 'utf8');
    const doc2 = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc2.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [invalidPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.ok((await text('warn')).includes('File JSON non valido'), await text('warn'));
    assert.ok((await text('warn')).includes('non sono stati toccati'), await text('warn'));
    assert.equal(await covVal(2028, 'breast'), '35', 'invalid import leaves current data');
    assert.equal(await actVal(0, 'calls'), '10');
    assert.equal(await text('foot-calls'), '15');
    assert.equal(await text('v-gate'), 'entrambi i gate superati');
    assert.ok((await stored()).coverage.find((r) => r.year === 2028).breast === '35');
  });

  await check('print mode hides controls and produces a PDF', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const styles = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      status: getComputedStyle(document.getElementById('status')).display,
      warn: getComputedStyle(document.getElementById('warn')).display,
      nav: getComputedStyle(document.querySelector('nav.toc')).display,
      table: getComputedStyle(document.getElementById('tabella-attivita')).display,
      wrapOverflow: getComputedStyle(document.querySelector('.tablewrap')).overflowX
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(styles.toolbar, 'none');
    assert.equal(styles.status, 'none');
    assert.equal(styles.warn, 'none');
    assert.equal(styles.nav, 'none');
    assert.equal(styles.table, 'table');
    assert.equal(styles.wrapOverflow, 'visible');

    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'screening.pdf'), pdf);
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
