// Real-browser end-to-end checks for cruscotto.html, using headless Chrome/Edge via CDP.
// Run: node kit-comune-aperto/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'cruscotto.html')).href;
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
function fmtIt(iso) {
  const p = iso.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}
const MONTHS_IT = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function monthYearIt(iso) {
  const p = iso.split('-');
  return MONTHS_IT[Number(p[1]) - 1] + ' ' + p[0];
}
const REGISTER_SECRETS = ['Richiesta contratto rifiuti', 'Rifiuti urbani', 'Ditta X', 'Manutenzione', 'Ambiente', 'Segreteria', 'PEC del 10', 'Lettera TARI 2027', 'prot. 123'];

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-aperto-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-aperto-e2e-download-'));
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
  const htmlOf = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).innerHTML`);
  const cls = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).className`);
  const attr = (id, name) => evaluate(`document.getElementById(${JSON.stringify(id)}).getAttribute(${JSON.stringify(name)})`);
  const value = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).value`);
  const ready = () => waitFor(() => evaluate(
    `document.readyState === 'complete' && document.querySelectorAll('#tbody-bugs tr').length === 12 && document.querySelectorAll('#tbody-scoreboard tr').length === 21 && document.getElementById('status').textContent.length > 0`));
  async function reload() {
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(150);
    await ready();
  }
  async function setInput(id, val, eventName = 'input') {
    await evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)});
      if (!el) { throw new Error('input not found: ' + ${JSON.stringify(id)}); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
    })()`);
  }
  async function setBySelector(selector, val, eventName = 'input') {
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) { throw new Error('element not found: ' + ${JSON.stringify(selector)}); }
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
    await waitFor(async () => (await text('status')).includes('Salvato in questo browser'), 4000);
  }
  async function stored() {
    return evaluate(`JSON.parse(localStorage.getItem('casapesenna-comune-aperto-v1') || 'null')`);
  }
  const reqSel = (row, field) => `#tbody-requests tr[data-reqrow="${row}"] [data-field="${field}"]`;
  const conSel = (row, field) => `#tbody-contracts tr[data-conrow="${row}"] [data-field="${field}"]`;
  const scoreSel = (id, field) => `#tbody-scoreboard [data-ind="${id}"][data-field="${field}"]`;
  const bugSel = (id, field) => `#tbody-bugs [data-bug="${id}"][data-field="${field}"]`;
  const gateSel = (gate, cond) => `#gates input[data-gate="${gate}"][data-cond="${cond}"]`;

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial render: 21 metrics, 12 bugs, 3 gates, empty registers, no errors', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Comune aperto / Open books');
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-scoreboard tr').length`), 21);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-bugs tr').length`), 12);
    assert.equal(await evaluate(`document.querySelectorAll('#gates .gate').length`), 3);
    assert.equal(await evaluate(`document.querySelectorAll('#gates input[type=checkbox]').length`), 15);
    assert.equal(await evaluate(`document.querySelectorAll('#change-early input[type=checkbox]').length`), 4);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 0);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-contracts tr').length`), 0);
    assert.equal(await text('k-req-total'), '0');
    assert.equal(await text('k-req-sub'), 'nessuna inserita');
    assert.equal(await text('k-con-active'), '0');
    assert.equal(await text('k-letter-diff'), '—');
    assert.equal(await text('k-letter-verdict'), 'dati non inseriti');
    assert.equal(await text('k-score-pub'), '0 / 21');
    assert.equal(await text('k-bug-closed'), '0 / 12');
    assert.equal(await text('score-missing'), '21');
    assert.equal(await text('bug-closed'), '0 / 12');
    assert.ok((await text('diag-verdict')).includes('Dati mancanti'), await text('diag-verdict'));
    assert.ok((await text('diag-waste-text')).includes('non inserita'), await text('diag-waste-text'));
    assert.ok((await text('lt-verdict')).includes('Inserisci i due gruppi'), await text('lt-verdict'));
    assert.ok((await text('gate-summary')).includes('12 mesi'));
    assert.ok((await text('gate-summary')).includes('nessuna condizione segnata'));
    assert.ok((await text('gate-verdict-g12')).includes('Nessuna condizione segnata (0 di 5)'));
    assert.equal(await text('warn'), '');
    assert.equal(await evaluate(`document.getElementById('req-empty').classList.contains('hidden')`), false);
    assert.equal(await evaluate(`document.getElementById('con-empty').classList.contains('hidden')`), false);
    const score = await htmlOf('tbody-scoreboard');
    assert.ok(score.includes('58,77% (2025) [S12]'), 'baseline S01');
    assert.ok(score.includes('30,21% / 27,93% (ASL Caserta, 2024) [S49]'), 'baseline S05');
    assert.ok(score.includes('36,0% (2023); provincia stessa serie 40,9%'), 'baseline S15');
    const bugs = await htmlOf('tbody-bugs');
    assert.ok(bugs.includes('B01') && bugs.includes('90 giorni'), 'bug B01');
    assert.ok(bugs.includes('B12') && bugs.includes('30 giorni'), 'bug B12');
    assert.equal(await evaluate('typeof window.CasapesennaComuneAperto'), 'object');
    assert.equal(await evaluate('typeof window.CasapesennaComuneAperto.diagnosis'), 'function');
  });

  await check('public bulletin: empty state is truthful, dated and lists the fixed open questions', async () => {
    const btxt = await text('bulletin-sheet');
    assert.ok(btxt.includes('Versione dei cittadini'), btxt.slice(0, 240));
    assert.ok(btxt.includes('Bollettino — gruppo civico — ' + monthYearIt(TODAY)), btxt.slice(0, 240));
    assert.ok(btxt.includes('Generato il ' + fmtIt(TODAY)));
    assert.ok(btxt.includes('Solo conteggi: nessun nome, ufficio, nota o fornitore'));
    assert.ok(btxt.includes('Nessun dato inserito finora.'));
    assert.ok(btxt.includes('Cruscotto — 0 di 21 numeri pubblicati'));
    assert.ok(btxt.includes('Da pubblicare (senza valore e data): 21'));
    assert.ok(btxt.includes('Nessun numero pubblicato (valore e data) finora.'));
    assert.ok(btxt.includes('Nessuna richiesta inserita finora.'));
    assert.ok(btxt.includes('Nessun contratto inserito finora.'));
    assert.ok(btxt.includes('Non ancora eseguito'));
    assert.ok(btxt.includes('Chiusi: 0 di 12'));
    assert.ok(btxt.includes('Le domande aperte'));
    for (const token of ['TARI', 'IMU', '48%', 'contratto rifiuti', 'costo per abitante', '126 giorni', 'legge 30', '30,21% / 27,93%', 'ASL Caserta, 2024', '45–50%', 'Pozzi testati']) {
      assert.ok(btxt.includes(token), 'open questions missing: ' + token);
    }
    assert.ok(btxt.includes('Fonti e limiti'));
    assert.ok(btxt.includes('Solo conteggi'));
  });

  await check('mobile viewport has no page-level overflow; wide tables scroll inside their wrapper', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      wrapClient: document.querySelector('.tablewrap').clientWidth,
      wrapScroll: document.querySelector('.tablewrap').scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card')).map((c) => Math.ceil(c.getBoundingClientRect().right)))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.ok(m.wrapScroll > m.wrapClient, 'table should scroll horizontally inside wrapper: ' + JSON.stringify(m));
  });

  await check('diagnosis falsifier: flip, hold, grey, invalid, missing; waste contract date', async () => {
    await setInput('diag-collection', '90');
    await setInput('diag-delay', '50');
    assert.ok((await text('diag-verdict')).includes('Diagnosi da rivedere'), await text('diag-verdict'));
    assert.ok((await cls('diag-verdict')).includes('warn'));

    await setInput('diag-collection', '60');
    await setInput('diag-delay', '120');
    assert.ok((await text('diag-verdict')).includes('Diagnosi confermata'), await text('diag-verdict'));
    assert.ok((await cls('diag-verdict')).includes('bad'));

    await setInput('diag-collection', '75');
    await setInput('diag-delay', '70');
    assert.ok((await text('diag-verdict')).includes('Zona grigia'), await text('diag-verdict'));

    await setInput('diag-collection', '120');
    assert.ok((await text('diag-verdict')).includes('Valore non valido'), await text('diag-verdict'));
    assert.equal(await attr('diag-collection', 'aria-invalid'), 'true');
    assert.ok((await text('warn')).includes('Diagnosi:'), await text('warn'));

    await setInput('diag-collection', '');
    await setInput('diag-delay', '');
    assert.ok((await text('diag-verdict')).includes('Dati mancanti'));
    assert.equal(await attr('diag-collection', 'aria-invalid'), null);
    assert.equal(await text('warn'), '');

    await setInput('diag-waste-end', isoAdd(15), 'change');
    assert.ok((await text('diag-waste-text')).includes('15 giorni'), await text('diag-waste-text'));
    await setInput('diag-waste-end', isoAdd(-5), 'change');
    assert.ok((await text('diag-waste-text')).includes('scaduto da 5 giorni'), await text('diag-waste-text'));
    await setInput('diag-waste-end', '', 'change');
    assert.ok((await text('diag-waste-text')).includes('non inserita'));

    // Leave a known state for later persistence checks.
    await setInput('diag-collection', '72');
    await setInput('diag-delay', '126');
    await setInput('diag-waste-end', isoAdd(15), 'change');
    // 126 days is above the 90-day falsifier: the town-hall diagnosis holds.
    assert.ok((await text('diag-verdict')).includes('Diagnosi confermata'), await text('diag-verdict'));
    await saved();
  });

  await check('requests register: add, overdue, on-time reply, invalid dates, median, delete', async () => {
    await click('#btn-add-request');
    await click('#btn-add-request');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 2);
    assert.equal(await evaluate(`document.getElementById('req-empty').classList.contains('hidden')`), true);

    // Row 0: received 40 days ago, no reply -> overdue.
    await setBySelector(reqSel(0, 'received'), isoAdd(-40), 'change');
    await setBySelector(reqSel(0, 'subject'), 'Accesso atti rifiuti');
    await setBySelector(reqSel(0, 'office'), 'Segreteria');
    await setBySelector(reqSel(0, 'note'), 'PEC del 10');
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"]').className`), 'row-bad');
    assert.ok((await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"] [data-cell="due"]').textContent`)) === fmtIt(isoAdd(-10)));
    assert.ok((await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"] [data-cell="days"]').textContent`)).includes('40 gg'));
    assert.equal(await text('req-overdue'), '1');
    assert.equal(await text('k-req-overdue'), '1');
    assert.equal(await text('req-open'), '1'); // row 1 has no received date yet -> invalid, not open
    assert.equal(await text('req-total'), '2');

    // Row 1: received 10 days ago, replied 2 days ago -> 8 days, on time.
    await setBySelector(reqSel(1, 'received'), isoAdd(-10), 'change');
    await setBySelector(reqSel(1, 'subject'), 'Richiesta contratto rifiuti');
    await setBySelector(reqSel(1, 'channel'), 'Email', 'change');
    await setBySelector(reqSel(1, 'replyDate'), isoAdd(-2), 'change');
    assert.ok((await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="1"] [data-cell="days"]').textContent`)).includes('8 gg'));
    assert.equal(await text('req-within'), '100%');
    assert.equal(await text('req-within-sub'), '1 su 1 risposte');
    assert.equal(await text('req-median'), '8 gg');
    assert.equal(await text('req-overdue'), '1');
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="1"]').className`), '');

    // Reply before received -> invalid, excluded from counts, flagged.
    await setBySelector(reqSel(1, 'replyDate'), isoAdd(-15), 'change');
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="1"] [data-field="replyDate"]').getAttribute('aria-invalid')`), 'true');
    assert.ok((await text('warn')).includes('Richieste: 1 riga/e con date mancanti o non valide'), await text('warn'));
    assert.equal(await text('req-within'), '—');
    assert.equal(await text('req-median'), '—');
    assert.equal(await text('req-open'), '1'); // row 1 is invalid, row 0 is still open

    // Fix row 1, then mark row 0 closed without a reply date -> warning, still open.
    await setBySelector(reqSel(1, 'replyDate'), isoAdd(-2), 'change');
    assert.equal(await text('warn'), '');
    await setBySelector(reqSel(0, 'status'), 'Chiusa', 'change');
    assert.ok((await text('warn')).includes('senza data di risposta'), await text('warn'));
    assert.equal(await text('req-open'), '1'); // row 0 is open; row 1 is replied

    // Reply row 0 after 5 days -> on time; median of 5 and 8 = 6.5.
    await setBySelector(reqSel(0, 'replyDate'), isoAdd(-35), 'change');
    assert.equal(await text('req-overdue'), '0');
    assert.equal(await text('req-within'), '100%');
    assert.equal(await text('req-within-sub'), '2 su 2 risposte');
    assert.equal(await text('req-median'), '6,5 gg');
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"]').className`), '');
    assert.equal(await text('warn'), '');

    // Delete row 0; row 1 remains.
    await click('[data-del-request="0"]');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 1);
    assert.equal(await text('req-total'), '1');
    assert.equal(await text('req-median'), '8 gg');
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"] [data-field="subject"]').value`), 'Richiesta contratto rifiuti');
    await saved();
    const s = await stored();
    assert.equal(s.requests.length, 1);
    assert.equal(s.requests[0].subject, 'Richiesta contratto rifiuti');
    assert.equal(s.requests[0].channel, 'Email');
  });

  await check('contracts register: active, expiring within 90 days, expired, value, delete', async () => {
    await click('#btn-add-contract');
    await click('#btn-add-contract');
    await click('#btn-add-contract');

    // Row 0: active, ends in 45 days -> warning row.
    await setBySelector(conSel(0, 'object'), 'Rifiuti urbani');
    await setBySelector(conSel(0, 'supplier'), 'Ditta X');
    await setBySelector(conSel(0, 'start'), isoAdd(-100), 'change');
    await setBySelector(conSel(0, 'end'), isoAdd(45), 'change');
    await setBySelector(conSel(0, 'value'), '1.000');
    await setBySelector(conSel(0, 'penalties'), 'No', 'change');
    await setBySelector(conSel(0, 'office'), 'Ambiente');
    await setBySelector(conSel(0, 'published'), isoAdd(-90), 'change');
    assert.equal(await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="0"]').className`), 'row-warn');
    assert.ok((await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="0"] [data-cell="con-end"]').textContent`)).includes('tra 45 gg'));
    assert.equal(await text('con-active'), '1');
    assert.equal(await text('con-expiring'), '1');
    assert.equal(await text('con-value'), '1.000 €');

    // Row 1: expired 10 days ago -> red row.
    await setBySelector(conSel(1, 'object'), 'Tesoreria');
    await setBySelector(conSel(1, 'start'), isoAdd(-100), 'change');
    await setBySelector(conSel(1, 'end'), isoAdd(-10), 'change');
    await setBySelector(conSel(1, 'value'), '500');
    assert.equal(await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="1"]').className`), 'row-bad');
    assert.ok((await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="1"] [data-cell="con-end"]').textContent`)).includes('scaduto'));
    assert.equal(await text('con-expired'), '1');
    assert.equal(await text('con-active'), '1');

    // Row 2: active, far from expiry, decimal value.
    await setBySelector(conSel(2, 'object'), 'Manutenzione');
    await setBySelector(conSel(2, 'start'), isoAdd(-10), 'change');
    await setBySelector(conSel(2, 'end'), isoAdd(300), 'change');
    await setBySelector(conSel(2, 'value'), '2.000,50');
    assert.equal(await text('con-active'), '2');
    assert.equal(await text('con-expiring'), '1');
    assert.equal(await text('con-value'), '3.001 €');
    assert.equal(await text('k-con-active'), '2');
    assert.ok((await text('k-con-sub')).includes('in scadenza 90 gg: 1'));

    // Delete the expired row.
    await click('[data-del-contract="1"]');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-contracts tr').length`), 2);
    assert.equal(await text('con-total'), '2');
    assert.equal(await text('con-expired'), '0');
    assert.equal(await text('con-active'), '2');
    assert.equal(await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="1"] [data-field="object"]').value`), 'Manutenzione');
    await saved();
  });

  await check('letter test: signal, inconclusive, invalid, small sample, reset', async () => {
    await setInput('lt-name', 'Lettera TARI 2027');
    await setInput('lt-treated-n', '500');
    await setInput('lt-treated-paid', '210');
    await setInput('lt-control-n', '500');
    await setInput('lt-control-paid', '175');
    let v = await text('lt-verdict');
    assert.ok(v.includes('Segnale positivo'), v);
    assert.ok(v.includes('Trattati: 42,00%'), v);
    assert.ok(v.includes('Controllo: 35,00%'), v);
    assert.ok(v.includes('Differenza: +7 pt'), v);
    assert.ok(v.includes('IC 95%: +0,98 pt … +13,02 pt'), v);
    assert.ok((await cls('lt-verdict')).includes('ok'));
    assert.equal(await text('k-letter-diff'), '+7 pt');
    assert.equal(await text('k-letter-verdict'), 'segnale positivo');

    await setInput('lt-treated-paid', '180');
    v = await text('lt-verdict');
    assert.ok(v.includes('Non concluso'), v);
    assert.ok((await cls('lt-verdict')).includes('warn'));
    assert.equal(await text('k-letter-diff'), '+1 pt');
    assert.equal(await text('k-letter-verdict'), 'non concluso');

    await setInput('lt-treated-paid', '600');
    v = await text('lt-verdict');
    assert.ok(v.includes('Valori non validi'), v);
    assert.equal(await attr('lt-treated-paid', 'aria-invalid'), 'true');
    assert.ok((await text('warn')).includes('Test lettere:'), await text('warn'));
    assert.equal(await text('k-letter-diff'), '—');
    assert.equal(await text('k-letter-verdict'), 'valori non validi');

    await setInput('lt-treated-n', '20');
    await setInput('lt-treated-paid', '10');
    await setInput('lt-control-n', '20');
    await setInput('lt-control-paid', '5');
    v = await text('lt-verdict');
    assert.ok(v.includes('Campione troppo piccolo'), v);
    assert.ok((await cls('lt-verdict')).includes('warn'));
    assert.equal(await text('k-letter-verdict'), 'campione piccolo');
    assert.equal(await text('warn'), '');

    // Back to the signal values for persistence and CSV checks.
    await setInput('lt-treated-n', '500');
    await setInput('lt-treated-paid', '210');
    await setInput('lt-control-n', '500');
    await setInput('lt-control-paid', '175');
    assert.equal(await text('k-letter-verdict'), 'segnale positivo');
    await saved();
  });

  await check('scoreboard: published needs value + date; status counts', async () => {
    await setBySelector(scoreSel('S01', 'value'), '62,5');
    await setBySelector(scoreSel('S01', 'date'), TODAY, 'change');
    await setBySelector(scoreSel('S01', 'status'), 'In linea', 'change');
    assert.equal(await text('score-pub'), '1 / 21');
    assert.equal(await text('score-missing'), '20');
    assert.equal(await text('k-score-pub'), '1 / 21');
    assert.equal(await text('k-score-sub'), 'raggiunti: 0');

    await setBySelector(scoreSel('S05', 'value'), '32%');
    await setBySelector(scoreSel('S05', 'date'), TODAY, 'change');
    await setBySelector(scoreSel('S05', 'status'), 'Raggiunto', 'change');
    assert.equal(await text('score-pub'), '2 / 21');
    assert.equal(await text('score-reached'), '1');
    assert.equal(await text('k-score-sub'), 'raggiunti: 1');

    // Value without a date is not "published".
    await setBySelector(scoreSel('S18', 'value'), '120');
    await setBySelector(scoreSel('S18', 'status'), 'In ritardo', 'change');
    assert.equal(await text('score-pub'), '2 / 21');
    assert.equal(await text('score-late'), '1');
    assert.equal(await text('score-missing'), '18');

    await setBySelector(scoreSel('S18', 'date'), TODAY, 'change');
    assert.equal(await text('score-pub'), '3 / 21');
    assert.equal(await text('score-missing'), '18'); // status-based: 18 rows still "Dato mancante"
    await saved();
  });

  await check('bug register: closed, in progress, blocked, overdue highlight', async () => {
    await setBySelector(bugSel('B01', 'status'), 'Chiuso', 'change');
    await setBySelector(bugSel('B01', 'due'), isoAdd(-5), 'change');
    await setBySelector(bugSel('B01', 'closed'), TODAY, 'change');
    await setBySelector(bugSel('B01', 'proof'), 'prot. 123');
    assert.equal(await text('bug-closed'), '1 / 12');
    assert.equal(await text('bug-overdue'), '0');
    assert.equal(await evaluate(`document.querySelector('#tbody-bugs tr[data-bugrow="B01"]').className`), '');

    await setBySelector(bugSel('B07', 'status'), 'In corso', 'change');
    await setBySelector(bugSel('B07', 'due'), isoAdd(-3), 'change');
    assert.equal(await text('bug-progress'), '1');
    assert.equal(await text('bug-overdue'), '1');
    assert.equal(await evaluate(`document.querySelector('#tbody-bugs tr[data-bugrow="B07"]').className`), 'row-bad');
    assert.ok((await cls('c-bug-overdue')).includes('alert'));

    await setBySelector(bugSel('B08', 'status'), 'Bloccato', 'change');
    await setBySelector(bugSel('B08', 'due'), isoAdd(10), 'change');
    assert.equal(await text('bug-blocked'), '1');
    assert.equal(await text('bug-overdue'), '1');
    assert.equal(await text('k-bug-closed'), '1 / 12');
    assert.equal(await text('k-bug-sub'), 'in corso: 1 · bloccati: 1');

    await setBySelector(bugSel('B07', 'due'), isoAdd(5), 'change');
    assert.equal(await text('bug-overdue'), '0');
    assert.equal(await evaluate(`document.querySelector('#tbody-bugs tr[data-bugrow="B07"]').className`), '');
    await saved();
  });

  await check('failure gates: ticking any condition triggers the gate and the summary', async () => {
    await click(gateSel('g12', '0'));
    assert.ok((await text('gate-verdict-g12')).includes('Gate scattato: 1 di 5'), await text('gate-verdict-g12'));
    assert.ok((await cls('gate-verdict-g12')).includes('bad'));
    assert.ok((await text('gate-summary')).includes('1 di 5 condizioni vere: gate scattato'));
    assert.ok((await text('gate-summary')).includes('12 mesi'));

    await click(gateSel('g24', '2'));
    await click(gateSel('g24', '4'));
    assert.ok((await text('gate-verdict-g24')).includes('Gate scattato: 2 di 5'), await text('gate-verdict-g24'));
    assert.ok((await text('gate-verdict-g60')).includes('Nessuna condizione segnata (0 di 5)'));
    assert.ok((await cls('gate-verdict-g60')).includes('ok'));

    await click('#change-early input[data-early="1"]');
    await saved();

    // Untick g12: it goes back to not triggered.
    await click(gateSel('g12', '0'));
    assert.ok((await text('gate-verdict-g12')).includes('Nessuna condizione segnata (0 di 5)'));
    assert.ok((await cls('gate-verdict-g12')).includes('ok'));
    await saved();
  });

  await check('data survives a page reload and is stored under one versioned key', async () => {
    await reload();
    assert.equal(await text('status'), 'Dati caricati da questo browser');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 1);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-contracts tr').length`), 2);
    assert.equal(await evaluate(`document.querySelector('#tbody-requests tr[data-reqrow="0"] [data-field="subject"]').value`), 'Richiesta contratto rifiuti');
    assert.equal(await evaluate(`document.querySelector('#tbody-contracts tr[data-conrow="0"] [data-field="object"]').value`), 'Rifiuti urbani');
    assert.equal(await value('lt-name'), 'Lettera TARI 2027');
    assert.equal(await value('lt-treated-paid'), '210');
    assert.equal(await evaluate(`document.querySelector('${scoreSel('S01', 'value')}').value`), '62,5');
    assert.equal(await evaluate(`document.querySelector('${scoreSel('S01', 'status')}').value`), 'In linea');
    assert.equal(await evaluate(`document.querySelector('${bugSel('B01', 'status')}').value`), 'Chiuso');
    assert.equal(await evaluate(`document.querySelector('${bugSel('B01', 'proof')}').value`), 'prot. 123');
    assert.equal(await evaluate(`document.querySelector('${gateSel('g24', '2')}').checked`), true);
    assert.equal(await evaluate(`document.querySelector('${gateSel('g24', '4')}').checked`), true);
    assert.equal(await evaluate(`document.querySelector('${gateSel('g12', '0')}').checked`), false);
    assert.equal(await evaluate(`document.querySelector('#change-early input[data-early="1"]').checked`), true);
    assert.equal(await value('diag-collection'), '72');
    assert.equal(await value('diag-delay'), '126');
    assert.equal(await value('diag-waste-end'), isoAdd(15));
    assert.ok((await text('diag-verdict')).includes('Diagnosi confermata'));
    assert.ok((await text('gate-verdict-g24')).includes('Gate scattato: 2 di 5'));
    assert.equal(await text('k-bug-closed'), '1 / 12');
    assert.equal(await text('k-letter-diff'), '+7 pt');
    assert.equal(await text('score-pub'), '3 / 21');
    const keys = await evaluate('Object.keys(localStorage)');
    assert.deepEqual(keys, ['casapesenna-comune-aperto-v1']);
    const s = await stored();
    assert.equal(s.version, 1);
    assert.equal(s.requests.length, 1);
    assert.equal(s.contracts.length, 2);
    assert.equal(s.bugs.B01.status, 'Chiuso');
    assert.equal(s.gates.early[1], true);
  });

  await check('CSV download contains every section with computed values', async () => {
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await evaluate(`document.getElementById('btn-csv').click()`);
    const csvPath = path.join(downloadDir, 'casapesenna-comune-aperto-' + TODAY + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('DIAGNOSI') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffCasapesenna — Comune aperto (export)\r\n'), 'BOM + title');
    for (const section of ['RICHIESTE (registro a 30 giorni)', 'CONTRATTI', 'TEST LETTERE (trattati vs controllo, 8 settimane)', 'CRUSCOTTO (21 numeri)', 'BUG (B01–B12)', 'TRAGUARDI (gate di fallimento)', 'DIAGNOSI']) {
      assert.ok(csv.includes(section), 'missing section: ' + section);
    }
    assert.ok(csv.includes('1,' + isoAdd(-10) + ',Email,Richiesta contratto rifiuti'), 'request row');
    assert.ok(csv.includes('Rifiuti urbani,Ditta X,' + isoAdd(-100) + ',' + isoAdd(45) + ',1.000,No,Ambiente'), 'contract row');
    assert.ok(csv.includes('Trattati,500,210,42.00'), 'letter treated');
    assert.ok(csv.includes('Controllo,500,175,35.00'), 'letter control');
    assert.ok(csv.includes('Differenza (punti),7.00'), 'letter diff');
    assert.ok(csv.includes('1,Raccolta differenziata,Mensile,"58,77% (2025) [S12]",65% al mese 24; 75% al mese 48,"62,5",' + TODAY + ',In linea'), 'scoreboard row');
    assert.ok(csv.includes('B01,Acqua non testata (o risultati non pubblicati),Rischi vite'), 'bug row');
    assert.ok(csv.includes(',Chiuso,,') && csv.includes('prot. 123,' + TODAY), 'bug state');
    assert.ok(csv.includes('24 mesi — servizi,2,5,Sì'), 'gate row');
    assert.ok(csv.includes('Riscossione TARI+IMU 2025 (%),72'), 'diagnosis collection');
    assert.ok(csv.includes('Diagnosi confermata'), 'diagnosis verdict');
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('deadline calendar (.ics): download, valid bytes, generic labels, sent date persists', async () => {
    await setInput('lt-sent-date', TODAY);
    await saved();
    await evaluate(`document.getElementById('btn-ics').click()`);
    const icsPath = path.join(downloadDir, 'casapesenna-comune-aperto-scadenze-' + TODAY + '.ics');
    const ics = await waitFor(() => {
      if (!fs.existsSync(icsPath)) { return null; }
      const content = fs.readFileSync(icsPath, 'utf8');
      return content.includes('END:VCALENDAR') ? content : null;
    }, 8000);
    assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'), 'header');
    assert.ok(ics.endsWith('END:VCALENDAR\r\n'), 'footer');
    assert.ok(!/[^\r]\n/.test(ics), 'only CRLF');
    for (const line of ics.split('\r\n').slice(0, -1)) {
      assert.ok(Buffer.byteLength(line, 'utf8') <= 75, 'folded line <= 75 octets: ' + line);
    }
    const flat = ics.replace(/\r\n[ \t]/g, '');
    const compact = (iso) => iso.replace(/-/g, '');
    assert.ok(flat.includes('UID:contratto-1-' + compact(isoAdd(45)) + '@casapesenna-comune-aperto'), 'contract due in 45 days');
    assert.ok(!flat.includes('UID:contratto-2-'), 'contract due in 300 days excluded');
    assert.ok(flat.includes('UID:bug-B07-' + compact(isoAdd(5)) + '@casapesenna-comune-aperto'), 'bug B07 deadline');
    assert.ok(flat.includes('UID:bug-B08-' + compact(isoAdd(10)) + '@casapesenna-comune-aperto'), 'bug B08 deadline');
    assert.ok(!flat.includes('UID:bug-B01-'), 'closed bug excluded');
    assert.ok(flat.includes('UID:test-lettere-' + compact(isoAdd(56)) + '@casapesenna-comune-aperto'), 'letter-test readout +56 days');
    assert.ok(flat.includes('DTSTART;VALUE=DATE:' + compact(isoAdd(56))), 'letter-test all-day date');
    assert.ok(flat.includes('DTSTAMP:' + compact(TODAY) + 'T000000Z'), 'deterministic DTSTAMP');
    assert.ok(flat.includes('SUMMARY:Richiesta') === false, 'replied request is not exported');
    assert.ok((await text('status')).includes('Calendario .ics scaricato'), await text('status'));
    for (const secret of REGISTER_SECRETS) {
      assert.ok(!flat.includes(secret), 'ICS leaks register text: ' + secret);
    }
    assert.equal(await evaluate(`JSON.parse(localStorage.getItem('casapesenna-comune-aperto-v1')).letterTest.sentDate`), TODAY);

    // The new field survives a page reload and stays the only storage key.
    await reload();
    assert.equal(await value('lt-sent-date'), TODAY);
    assert.deepEqual(await evaluate('Object.keys(localStorage)'), ['casapesenna-comune-aperto-v1']);
  });

  await check('JSON backup, clear, and import restore the full state; bad JSON is rejected', async () => {
    await evaluate(`document.getElementById('btn-backup').click()`);
    const backupPath = path.join(downloadDir, 'casapesenna-comune-aperto-backup-' + TODAY + '.json');
    const backupText = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupText);
    assert.equal(backup.version, 1);
    assert.equal(backup.requests.length, 1);
    assert.equal(backup.bugs.B01.status, 'Chiuso');
    assert.equal(backup.letterTest.sentDate, TODAY);
    assert.ok((await text('status')).includes('Backup JSON scaricato'));

    // Clear everything.
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 0);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-contracts tr').length`), 0);
    assert.equal(await text('k-bug-closed'), '0 / 12');
    assert.equal(await text('k-score-pub'), '0 / 21');
    assert.equal(await text('k-letter-diff'), '—');
    assert.equal(await value('diag-collection'), '');
    assert.equal(await stored(), null);
    assert.equal(await evaluate(`document.querySelector('${gateSel('g24', '2')}').checked`), false);
    assert.equal(await evaluate(`document.querySelector('#change-early input[data-early="1"]').checked`), false);

    // Import the backup through the real file input.
    const doc = await cdp.send('DOM.getDocument', { depth: 1 });
    const node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 1);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-contracts tr').length`), 2);
    assert.equal(await text('k-bug-closed'), '1 / 12');
    assert.equal(await text('k-score-pub'), '3 / 21');
    assert.equal(await text('k-letter-diff'), '+7 pt');
    assert.equal(await value('diag-collection'), '72');
    assert.equal(await value('lt-sent-date'), TODAY);
    assert.equal(await evaluate(`document.querySelector('${gateSel('g24', '2')}').checked`), true);
    assert.equal(await evaluate(`document.querySelector('#change-early input[data-early="1"]').checked`), true);
    assert.equal(await text('warn'), '');

    // A JSON file that is not a backup must be rejected without touching the data.
    const badPath = path.join(downloadDir, 'not-a-backup.json');
    fs.writeFileSync(badPath, JSON.stringify({ hello: 'world' }), 'utf8');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [badPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.ok((await text('warn')).includes('File JSON non valido'), await text('warn'));
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 1);
    assert.equal(await text('k-bug-closed'), '1 / 12');

    // A malformed file must be rejected too.
    const brokenPath = path.join(downloadDir, 'broken.json');
    fs.writeFileSync(brokenPath, '{not json', 'utf8');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [brokenPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-requests tr').length`), 1);
  });

  await check('public bulletin: aggregates only, no register text, group name persists and falls back', async () => {
    // State after the import check: 1 request, 2 contracts, letter signal, 3/21 published, 1 closed bug.
    const before = await text('bulletin-sheet');
    assert.ok(before.includes('Cruscotto — 3 di 21 numeri pubblicati'), before.slice(0, 500));
    assert.ok(before.includes('Raggiunti: 1') && before.includes('In linea: 1') && before.includes('In ritardo: 1'));
    assert.ok(before.includes('Da pubblicare (senza valore e data): 18'));
    assert.ok(before.includes('S01 — Raccolta differenziata') && before.includes('62,5') && before.includes(fmtIt(TODAY)));
    assert.ok(before.includes('S05 — Screening mammella / colon-retto') && before.includes('32%'));
    assert.ok(before.includes('S18 — Tempo medio di pagamento ai fornitori') && before.includes('120'));
    assert.ok(before.includes('Da pubblicare (18):'));
    assert.ok(before.includes('Richieste: 1') && before.includes('Aperte: 0') && before.includes('In ritardo (oltre 30 giorni): 0'), before);
    assert.ok(before.includes('Entro 30 giorni: 100% (1 su 1 risposte)') && before.includes('Mediana: 8 giorni'), before);
    assert.ok(before.includes('Attivi: 2') && before.includes('In scadenza entro 90 giorni: 1') && before.includes('Scaduti: 0'), before);
    assert.ok(before.includes('Trattati: 42,00%') && before.includes('Controllo: 35,00%') && before.includes('Differenza: +7 pt'), before);
    assert.ok(before.includes('IC 95%: +0,98 pt … +13,02 pt'), before);
    assert.ok(before.includes('Segnale positivo'), before);
    assert.ok(before.includes('Chiusi: 1 di 12') && before.includes('In corso: 1') && before.includes('Bloccati: 1') && before.includes('Aperti: 9') && before.includes('Scaduti non chiusi: 0'), before);

    // Register free text must not reach the bulletin DOM at all.
    const bulletinHtml = await htmlOf('bulletin-sheet');
    for (const secret of REGISTER_SECRETS) {
      assert.ok(!bulletinHtml.includes(secret), 'bulletin HTML leaks register text: ' + secret);
      assert.ok(!before.includes(secret), 'bulletin text leaks register text: ' + secret);
    }

    // Group name: live preview, persisted across reload, blank falls back to "gruppo civico".
    await setInput('group-name', '  Gruppo   Civico di Prova  ');
    assert.ok((await text('bulletin-sheet')).includes('Bollettino — Gruppo Civico di Prova — ' + monthYearIt(TODAY)), (await text('bulletin-sheet')).slice(0, 240));
    await saved();
    assert.equal((await stored()).groupName, '  Gruppo   Civico di Prova  ');
    await reload();
    assert.equal(await value('group-name'), '  Gruppo   Civico di Prova  ');
    assert.ok((await text('bulletin-sheet')).includes('Bollettino — Gruppo Civico di Prova — ' + monthYearIt(TODAY)));
    assert.equal(await text('status'), 'Dati caricati da questo browser');

    await setInput('group-name', '   ');
    assert.ok((await text('bulletin-sheet')).includes('Bollettino — gruppo civico — ' + monthYearIt(TODAY)));
    await saved();
    assert.equal((await stored()).groupName, '   ');

    await setInput('group-name', 'Gruppo Civico di Prova');
    await saved();
    assert.ok((await text('bulletin-sheet')).includes('Bollettino — Gruppo Civico di Prova — ' + monthYearIt(TODAY)));
  });

  await check('print media hides toolbar and delete buttons, keeps the registers visible', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await sleep(150);
    const p = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      del: document.querySelector('.del') ? getComputedStyle(document.querySelector('.del')).display : 'none',
      toc: getComputedStyle(document.querySelector('nav.toc')).display,
      addRow: getComputedStyle(document.getElementById('btn-add-request').parentElement).display,
      table: getComputedStyle(document.querySelector('#tbl-requests')).display,
      body: getComputedStyle(document.body).backgroundColor
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await sleep(100);
    assert.equal(p.toolbar, 'none');
    assert.equal(p.del, 'none');
    assert.equal(p.toc, 'none');
    assert.equal(p.addRow, 'none');
    assert.notEqual(p.table, 'none');
    assert.equal(await evaluate('typeof window.print'), 'function');
  });

  await check('bulletin print isolation: only the bulletin prints, single A4 PDF page, no register text', async () => {
    // The button toggles the print-only class around window.print() and cleans up afterwards.
    const btn = await evaluate(`(() => {
      const real = window.print;
      let seen = null;
      window.print = function () { seen = { cls: document.body.classList.contains('print-bulletin'), filled: document.getElementById('bulletin-sheet').textContent.length > 0 }; };
      document.getElementById('btn-print-bulletin').click();
      window.print = real;
      return { seen: seen, after: document.body.classList.contains('print-bulletin') };
    })()`);
    assert.deepEqual(btn.seen, { cls: true, filled: true });
    assert.equal(btn.after, false, 'print class must be removed after the print dialog closes');

    // On screen the class changes nothing; in print media only the bulletin remains.
    await evaluate(`document.body.classList.add('print-bulletin')`);
    assert.notEqual(await evaluate(`getComputedStyle(document.getElementById('sintesi')).display`), 'none');
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await sleep(150);
    const p = await evaluate(`(() => {
      const sections = Array.from(document.querySelectorAll('.wrap > *')).map((el) => ({ id: el.id || el.tagName, display: getComputedStyle(el).display }));
      const sheet = document.getElementById('bulletin-sheet');
      return {
        visible: sections.filter((x) => x.display !== 'none'),
        sheetDisplay: getComputedStyle(sheet).display,
        controlsDisplay: getComputedStyle(document.querySelector('#bollettino .noprint')).display,
        text: document.body.innerText,
        sheetText: sheet.textContent,
        height: sheet.offsetHeight
      };
    })()`);
    assert.equal(p.visible.length, 1, 'only one top-level block visible in print: ' + JSON.stringify(p.visible));
    assert.equal(p.visible[0].id, 'bollettino');
    assert.equal(p.sheetDisplay, 'block');
    assert.equal(p.controlsDisplay, 'none');
    assert.ok(p.height > 200, 'bulletin sheet rendered: ' + p.height);
    assert.ok(p.sheetText.includes('Bollettino — Gruppo Civico di Prova — ' + monthYearIt(TODAY)), p.sheetText.slice(0, 240));
    assert.ok(p.sheetText.includes('Cruscotto — 3 di 21 numeri pubblicati'));
    assert.ok(p.sheetText.includes('Segnale positivo'));
    assert.ok(p.sheetText.includes('Fonti e limiti'));
    for (const secret of REGISTER_SECRETS) {
      assert.ok(!p.text.includes(secret), 'visible print text leaks register text: ' + secret);
    }
    for (const control of ['Stampa solo bollettino', 'Scarica CSV', 'Backup JSON', 'Azzera dati', 'Nome del gruppo', 'Anteprima aggiornata']) {
      assert.ok(!p.text.includes(control), 'print-only bulletin should hide controls: ' + control);
    }

    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'bollettino.pdf'), pdf);
    const raw = pdf.toString('latin1');
    const pageCount = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.equal(pageCount, 1, 'bulletin PDF must be exactly one A4 page');
    const mb = raw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(mb, 'PDF MediaBox present');
    const w = Number(mb[1]);
    const h = Number(mb[2]);
    assert.ok(w > 590 && w < 600 && h > 836 && h < 847, 'A4 MediaBox: ' + JSON.stringify(mb));
    assert.ok(raw.includes('/Producer') && raw.includes('Skia'), 'Chrome-generated PDF');

    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await evaluate(`document.body.classList.remove('print-bulletin')`);
    await sleep(100);

    // Normal print is unchanged: old sections and the bulletin are visible, bulletin controls hidden.
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await sleep(100);
    const normal = await evaluate(`({
      sintesi: getComputedStyle(document.getElementById('sintesi')).display,
      richieste: getComputedStyle(document.getElementById('richieste')).display,
      bollettino: getComputedStyle(document.getElementById('bollettino')).display,
      sheet: getComputedStyle(document.getElementById('bulletin-sheet')).display,
      controls: getComputedStyle(document.querySelector('#bollettino .noprint')).display
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await sleep(80);
    assert.equal(normal.sintesi, 'block');
    assert.equal(normal.richieste, 'block');
    assert.equal(normal.bollettino, 'block');
    assert.equal(normal.sheet, 'block');
    assert.equal(normal.controls, 'none');
  });

  await check('page made no network requests and threw no JavaScript errors', async () => {
    const external = requests.filter((u) => !/^(file:|blob:|data:)/.test(u));
    assert.deepEqual(external, [], 'unexpected external requests');
    assert.deepEqual(pageErrors, [], 'page errors');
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
