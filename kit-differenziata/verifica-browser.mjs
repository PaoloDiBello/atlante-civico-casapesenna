// Real-browser end-to-end checks for pagina-dati.html, using headless Chrome/Edge via CDP.
// Run: node kit-differenziata/verifica-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'pagina-dati.html')).href;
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

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-e2e-download-'));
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
  const value = (id) => evaluate(`document.getElementById(${JSON.stringify(id)}).value`);
  const inputValue = (row, field) => evaluate(
    `document.querySelector('#tbody input[data-row="${row}"][data-field="${field}"]').value`);
  const inputInvalid = (row, field) => evaluate(
    `document.querySelector('#tbody input[data-row="${row}"][data-field="${field}"]').getAttribute('aria-invalid')`);
  const ready = () => waitFor(() => evaluate(
    `document.readyState === 'complete' && document.querySelectorAll('#tbody input').length === 60 && document.getElementById('status').textContent.length > 0`));
  async function reload() {
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(150);
    await ready();
  }
  async function setInput(row, field, val) {
    await evaluate(`(() => {
      const el = document.querySelector('#tbody input[data-row="${row}"][data-field="${field}"]');
      if (!el) { throw new Error('input not found'); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
  }
  async function setControl(id, val, eventName) {
    await evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)});
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
    })()`);
  }
  async function saved() {
    await waitFor(async () => (await text('status')).includes('Salvato in questo browser'), 4000);
  }
  async function stored(year) {
    return evaluate(`JSON.parse(localStorage.getItem('casapesenna-dati-rifiuti-v2-${year}') || 'null')`);
  }

  const YEAR = new Date().getFullYear();
  const NEXT_YEAR = YEAR + 1;

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('legacy v1 data migrates into the 2026 record with canonical numbers', async () => {
    await evaluate(`(() => {
      localStorage.clear();
      const legacy = [];
      for (let i = 0; i < 12; i++) { legacy.push({ month: 'M', share: '', kg: '', missed: '', note: '' }); }
      legacy[0] = { month: 'Gennaio', share: '59,5', kg: '560', missed: '1', note: 'legacy note' };
      legacy[1] = { month: 'Febbraio', share: 'abc', kg: '', missed: '', note: '' };
      localStorage.setItem('casapesenna-dati-rifiuti-v1', JSON.stringify(legacy));
      localStorage.setItem('casapesenna-dati-rifiuti-v2-last-year', '2026');
    })()`);
    await reload();
    assert.equal(await value('year'), '2026');
    assert.equal(await inputValue(0, 'share'), '59.5');
    assert.equal(await inputValue(0, 'kg'), '560');
    assert.equal(await inputValue(0, 'missed'), '1');
    assert.equal(await inputValue(0, 'note'), 'legacy note');
    assert.equal(await inputValue(0, 'reports'), '');
    assert.equal(await text('foot-share'), '59,50%');
    assert.equal(await text('warn'), '');
    await evaluate('localStorage.clear()');
    await reload();
    assert.equal(await value('year'), String(YEAR));
  });

  await check('initial page renders without errors and with corrected static cards', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Dati rifiuti / Waste data');
    assert.equal(await text('v-share'), '58,77%');
    assert.equal(await text('v-mixed'), '1.747.040 kg');
    assert.equal(await text('v-money'), '965.510 €');
    assert.equal(await text('v-cost'), 'non pubblicato');
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await evaluate(`document.querySelectorAll('#tbody tr').length`), 12);
    assert.equal(await evaluate(`document.querySelectorAll('#tbody input').length`), 60);
    assert.equal(await value('cost'), '');
    assert.equal(await text('foot-share'), '—');
    assert.equal(await text('foot-kg'), '—');
    assert.equal(await text('foot-missed'), '—');
    assert.equal(await text('foot-reports'), '—');
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.ok((await text('last')).includes('Nessun mese inserito per il ' + YEAR));
    assert.equal(await attr('bar', 'aria-valuenow'), '58.77');
    assert.ok((await text('bar-text')).includes('65% (mese 24): 6,23 punti'));
    assert.ok((await text('bar-text')).includes('75% (mese 48): 16,23 punti'));
    assert.ok((await text('bar-text')).includes('Dati: 2025 [S12]'));
    const cards = await evaluate(`Array.from(document.querySelectorAll('.card')).map((c) => c.textContent).join(' | ')`);
    assert.ok(cards.includes('Obiettivo mese 24'));
    assert.ok(cards.includes('Obiettivo mese 48'));
    assert.ok(!cards.includes('Obiettivo mese 12'));
    assert.ok(cards.includes('non legata al solo 75%'));
  });

  await check('mobile viewport has no page-level overflow; the wide table scrolls inside its wrapper', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      tableWrapClient: document.querySelector('.tablewrap').clientWidth,
      tableWrapScroll: document.querySelector('.tablewrap').scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card')).map((c) => Math.ceil(c.getBoundingClientRect().right)))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.ok(m.tableWrapScroll > m.tableWrapClient, 'table should scroll horizontally inside wrapper: ' + JSON.stringify(m));
  });

  await check('valid monthly entries update averages, totals, last-point text and bar', async () => {
    await setInput(0, 'share', '60');
    await setInput(0, 'kg', '500');
    await setInput(0, 'missed', '3');
    await setInput(0, 'reports', '2');
    await setInput(0, 'note', 'test "quote", comma');
    await setInput(1, 'share', '65.5');
    await setInput(1, 'kg', '480');
    await setInput(1, 'missed', '5');
    await setInput(1, 'reports', '1');
    await saved();
    assert.equal(await text('foot-share'), '62,75%');
    assert.equal(await text('foot-kg'), '490 kg');
    assert.equal(await text('foot-missed'), '8');
    assert.equal(await text('foot-reports'), '3');
    assert.equal(await text('warn'), '');
    const last = await text('last');
    assert.ok(last.includes('Febbraio — 65,50%'), last);
    assert.ok(last.includes('Obiettivo del 65% (mese 24) raggiunto'), last);
    assert.ok(last.includes('mancano 9,50 punti al 75% (mese 48)'), last);
    assert.equal(await attr('bar', 'aria-valuenow'), '65.5');
    assert.equal(await evaluate(`document.getElementById('bar-fill').style.width`), '65.5%');
    assert.ok((await attr('bar', 'aria-valuetext')).includes('Febbraio ' + YEAR));
    assert.ok((await text('bar-text')).includes('65,50% (Febbraio ' + YEAR + ')'));
    const s = await stored(YEAR);
    assert.ok(s && Array.isArray(s.rows) && s.rows.length === 12, 'stored state');
    assert.equal(s.rows[0].share, '60');
    assert.equal(s.rows[0].note, 'test "quote", comma');
    assert.equal(s.rows[1].share, '65.5');
    assert.ok((await text('status')).includes('Salvato in questo browser'));
  });

  await check('data survives a page reload', async () => {
    await reload();
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await inputValue(0, 'share'), '60');
    assert.equal(await inputValue(0, 'note'), 'test "quote", comma');
    assert.equal(await inputValue(1, 'share'), '65.5');
    assert.equal(await text('foot-share'), '62,75%');
    assert.equal(await text('foot-missed'), '8');
    assert.equal(await text('foot-reports'), '3');
    assert.equal(await text('status'), 'Pronto / Ready');
  });

  await check('invalid values are flagged, excluded from calculations, then recover when fixed', async () => {
    await setInput(2, 'share', '120');
    await setInput(2, 'kg', '5000');
    await setInput(2, 'missed', '-2');
    await setInput(2, 'reports', '1.5');
    await setControl('cost', '20000', 'input');
    const warn = await text('warn');
    assert.ok(warn.includes('Marzo — Differenziata %: fuori intervallo (0–100)'), warn);
    assert.ok(warn.includes('Marzo — kg per abitante: fuori intervallo (0–2000)'), warn);
    assert.ok(warn.includes('Marzo — Ritiri saltati: fuori intervallo (0–9999)'), warn);
    assert.ok(warn.includes('Marzo — Segnalazioni: serve un numero intero'), warn);
    assert.ok(warn.includes('Costo del servizio: fuori intervallo (0–10000)'), warn);
    assert.equal(await inputInvalid(2, 'share'), 'true');
    assert.equal(await inputInvalid(2, 'kg'), 'true');
    assert.equal(await attr('cost', 'aria-invalid'), 'true');
    // Invalid values must not move the aggregates or the "last" point.
    assert.equal(await text('foot-share'), '62,75%');
    assert.equal(await text('foot-kg'), '490 kg');
    assert.equal(await text('foot-missed'), '8');
    assert.equal(await text('foot-reports'), '3');
    assert.equal(await text('v-cost'), 'non pubblicato');
    assert.equal(await attr('bar', 'aria-valuenow'), '65.5');
    assert.ok((await text('last')).includes('Febbraio — 65,50%'));

    await setInput(2, 'share', '70');
    await setInput(2, 'kg', '400');
    await setInput(2, 'missed', '0');
    await setInput(2, 'reports', '0');
    await setControl('cost', '', 'input');
    assert.equal(await text('warn'), '');
    assert.equal(await inputInvalid(2, 'share'), null);
    assert.equal(await attr('cost', 'aria-invalid'), null);
    assert.equal(await text('foot-share'), '65,17%');
    assert.equal(await text('foot-kg'), '460 kg');
    assert.equal(await text('foot-missed'), '8');
    assert.equal(await text('foot-reports'), '3');
    const last = await text('last');
    assert.ok(last.includes('Marzo — 70,00%'), last);
    assert.ok(last.includes('Obiettivo del 65% (mese 24) raggiunto'), last);
    assert.ok(last.includes('mancano 5,00 punti al 75% (mese 48)'), last);
    assert.equal(await attr('bar', 'aria-valuenow'), '70');
    assert.equal(await evaluate(`document.getElementById('bar-fill').style.width`), '70%');

    await setControl('cost', '142.5', 'input');
    assert.equal(await text('v-cost'), '142,50 €');
    assert.ok((await text('cost-note')).includes('dato inserito dall\'utente'));
    assert.ok((await text('cost-note')).includes(String(YEAR)));
    await saved();
    const s = await stored(YEAR);
    assert.equal(s.cost, '142.5');
    assert.equal(s.rows[2].share, '70');
  });

  await check('CSV download contains the typed year, escaped notes and cost', async () => {
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await evaluate(`document.getElementById('btn-csv').click()`);
    const csvPath = path.join(downloadDir, 'casapesenna-rifiuti-' + YEAR + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('Costo del servizio') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffAnno,Mese,Differenziata %,kg per abitante,Ritiri saltati,Segnalazioni,Note\r\n'));
    assert.ok(csv.includes(YEAR + ',Gennaio,60,500,3,2,"test ""quote"", comma"\r\n'), csv);
    assert.ok(csv.includes(YEAR + ',Marzo,70,400,0,0,\r\n'), csv);
    assert.ok(csv.includes('Anno,Costo del servizio (euro per abitante per anno)\r\n' + YEAR + ',142.5\r\n'), csv);
    assert.ok((await text('status')).includes('CSV scaricato'));
  });

  await check('year switch keeps separate data per year and falls back to baseline when empty', async () => {
    await setControl('year', String(NEXT_YEAR), 'change');
    assert.equal(await value('year'), String(NEXT_YEAR));
    assert.equal(await inputValue(0, 'share'), '');
    assert.equal(await text('foot-share'), '—');
    assert.equal(await text('foot-missed'), '—');
    assert.equal(await text('foot-reports'), '—');
    assert.equal(await value('cost'), '');
    assert.equal(await text('v-cost'), 'non pubblicato');
    assert.ok((await text('last')).includes('Nessun mese inserito per il ' + NEXT_YEAR));
    assert.equal(await attr('bar', 'aria-valuenow'), '58.77');
    assert.ok((await text('bar-text')).includes('Dati: 2025 [S12]'));
    assert.ok((await text('table-caption')).includes(String(NEXT_YEAR)));
    assert.equal(await text('warn'), '');

    await setInput(0, 'share', '61');
    await setInput(0, 'missed', '1');
    await setInput(0, 'reports', '4');
    await saved();
    assert.ok((await text('last')).includes('Gennaio — 61,00%'));
    assert.ok((await text('last')).includes('Mancano 4,00 punti al 65% (mese 24) e 14,00 punti al 75% (mese 48).'));
    const next = await stored(NEXT_YEAR);
    assert.ok(next && next.rows[0].share === '61');
    const previous = await stored(YEAR);
    assert.ok(previous && previous.rows[0].share === '60' && previous.cost === '142.5', 'previous year untouched');

    await setControl('year', String(YEAR), 'change');
    assert.equal(await inputValue(0, 'share'), '60');
    assert.equal(await inputValue(2, 'share'), '70');
    assert.equal(await value('cost'), '142.5');
    assert.equal(await text('foot-share'), '65,17%');
    assert.equal(await text('v-cost'), '142,50 €');
    assert.ok((await text('last')).includes('Marzo — 70,00%'));

    await setControl('year', String(NEXT_YEAR), 'change');
    await reload();
    assert.equal(await value('year'), String(NEXT_YEAR), 'last used year is remembered');
    assert.equal(await inputValue(0, 'share'), '61');
    assert.equal(await text('foot-missed'), '1');
    assert.equal(await text('foot-reports'), '4');
    assert.equal(await text('v-cost'), 'non pubblicato');
  });

  await check('clear removes only the selected year', async () => {
    await setControl('year', String(YEAR), 'change');
    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await inputValue(0, 'share'), '');
    assert.equal(await text('foot-share'), '—');
    assert.equal(await text('foot-missed'), '—');
    assert.equal(await text('foot-reports'), '—');
    assert.equal(await text('v-cost'), 'non pubblicato');
    assert.ok((await text('status')).includes('cancellati'));
    assert.equal(await stored(YEAR), null);
    const next = await stored(NEXT_YEAR);
    assert.ok(next && next.rows[0].share === '61', 'other year survives');

    await setControl('year', String(NEXT_YEAR), 'change');
    assert.equal(await inputValue(0, 'share'), '61');
    assert.equal(await text('foot-missed'), '1');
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
