// Real-browser end-to-end checks for zone.html, using headless Chrome/Edge via CDP.
// Run: node kit-differenziata/verifica-zone-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, 'zone.html')).href;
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
const START1 = YEAR + '-01-15';
const START2 = YEAR + '-02-01';
const STORAGE_KEY = 'casapesenna-zone-rifiuti-v1';

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-zone-e2e-profile-'));
const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-zone-e2e-download-'));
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
  const inputValue = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
  const inputInvalid = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-invalid')`);
  const zoneSel = (zid, row, field) => `#tbody-${zid} input[data-zone="${zid}"][data-row="${row}"][data-field="${field}"]`;
  const zVal = (zid, row, field) => inputValue(zoneSel(zid, row, field));
  const zInvalid = (zid, row, field) => inputInvalid(zoneSel(zid, row, field));
  const ready = () => waitFor(() => evaluate(
    `document.readyState === 'complete' && ` +
    `document.querySelectorAll('#tbody-z1 input').length === 60 && ` +
    `document.querySelectorAll('#tbody-z2 input').length === 60 && ` +
    `document.querySelectorAll('#tbody-segnalazioni tr').length === 12 && ` +
    `document.getElementById('status').textContent.length > 0`));
  async function reload() {
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(150);
    await ready();
  }
  async function setControl(id, val, eventName = 'input') {
    await evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)});
      if (!el) { throw new Error('control not found: ' + ${JSON.stringify(id)}); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event(${JSON.stringify(eventName)}, { bubbles: true }));
    })()`);
  }
  async function setZone(zid, row, field, val) {
    const selector = zoneSel(zid, row, field);
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) { throw new Error('input not found: ' + ${JSON.stringify(selector)}); }
      el.value = ${JSON.stringify(String(val))};
      el.dispatchEvent(new Event('input', { bubbles: true }));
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

  // Network check: load once more after Network.enable so the initial page request is observed.
  await reload();

  await check('initial page renders empty zones, missing KPIs, blank rows and no invented zeros', async () => {
    assert.equal(await evaluate('document.title'), 'Casapesenna — Zone rifiuti / Waste zones');
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await text('v-active'), '0 di 2');
    assert.equal(await text('s-active'), 'imposta la data di inizio di una zona');
    assert.equal(await text('k-z1'), 'Zona 1 — ultimo dato');
    assert.equal(await text('v-z1'), 'dato mancante');
    assert.equal(await text('s-z1'), 'nessun mese con percentuale inserita');
    assert.equal(await text('k-z2'), 'Zona 2 — ultimo dato');
    assert.equal(await text('v-z2'), 'dato mancante');
    assert.equal(await text('s-z2'), 'nessun mese con percentuale inserita');
    assert.equal(await text('v-reports'), 'dato mancante');
    assert.equal(await text('s-reports'), 'ritiri saltati: dato mancante');
    assert.equal(await text('z1-title'), 'Zona 1');
    assert.equal(await text('z2-title'), 'Zona 2');
    assert.equal(await text('z1-badge'), 'Zona non attiva (data di inizio mancante o non valida)');
    assert.equal(await text('z2-badge'), 'Zona non attiva (data di inizio mancante o non valida)');
    for (const zid of ['z1', 'z2']) {
      assert.equal(await evaluate(`document.querySelectorAll('#tbody-${zid} tr').length`), 12);
      assert.equal(await evaluate(`document.querySelectorAll('#tbody-${zid} input').length`), 60);
      for (const id of [`foot-${zid}-users`, `foot-${zid}-share`, `foot-${zid}-missed`, `foot-${zid}-reports`]) {
        assert.equal(await text(id), '—', 'empty footer is missing, not zero: ' + id);
      }
      for (const field of ['users', 'share', 'missed', 'reports', 'note']) {
        assert.equal(await zVal(zid, 0, field), '', 'empty cell: ' + zid + ' ' + field);
      }
      assert.equal(await inputInvalid(`#${zid}-start`), null);
      assert.equal(await inputValue(`#${zid}-start`), '');
    }
    assert.equal(await evaluate(`document.querySelectorAll('#tbody-segnalazioni tr').length`), 12);
    const jan = await evaluate(`Array.from(document.querySelectorAll('#tbody-segnalazioni tr')[0].children).map((c) => c.textContent)`);
    assert.deepEqual(jan, ['Gennaio', '—', '—', '—', '—']);
    for (const id of ['seg-foot-z1-missed', 'seg-foot-z1-reports', 'seg-foot-z2-missed', 'seg-foot-z2-reports']) {
      assert.equal(await text(id), '—', 'empty reports total is missing: ' + id);
    }
    assert.ok((await text('seg-z1')).includes('nessun dato su segnalazioni o ritiri saltati per il ' + YEAR), await text('seg-z1'));
    assert.ok((await text('seg-z2')).includes('nessun dato su segnalazioni o ritiri saltati per il ' + YEAR), await text('seg-z2'));
    assert.equal(await text('warn'), '');
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('button')).every((b) => b.getAttribute('type') === 'button')`), true);
    assert.equal(await evaluate(`document.querySelectorAll('textarea').length`), 0);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('#tbody-z1 input, #tbody-z2 input')).every((el) => !!el.getAttribute('aria-label'))`), true);
    assert.equal(await stored(), null, 'no localStorage key before the first edit');
  });

  await check('mobile viewport has no page-level overflow; zones stack and tables scroll inside their wrappers', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(200);
    const m = await evaluate(`({
      innerWidth: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      cardsRight: Math.max.apply(null, Array.from(document.querySelectorAll('.card')).map((c) => Math.ceil(c.getBoundingClientRect().right))),
      zones: Array.from(document.querySelectorAll('.zone')).map((z) => ({ left: Math.round(z.getBoundingClientRect().left), right: Math.ceil(z.getBoundingClientRect().right), top: Math.round(z.getBoundingClientRect().top) })),
      wraps: Array.from(document.querySelectorAll('.tablewrap')).map((w) => ({ client: w.clientWidth, scroll: w.scrollWidth }))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.equal(m.innerWidth, 390);
    assert.ok(m.docScroll <= m.innerWidth, 'document scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.bodyScroll <= m.innerWidth, 'body scrollWidth: ' + JSON.stringify(m));
    assert.ok(m.cardsRight <= m.innerWidth, 'cards overflow: ' + JSON.stringify(m));
    assert.equal(m.zones.length, 2);
    for (const z of m.zones) {
      assert.ok(z.right <= m.innerWidth, 'zone overflows viewport: ' + JSON.stringify(m.zones));
    }
    assert.ok(m.zones[1].top > m.zones[0].top, 'zones should stack at 390 px: ' + JSON.stringify(m.zones));
    assert.ok(m.wraps.length >= 2, 'two zone table wrappers');
    for (const w of m.wraps.slice(0, 2)) {
      assert.ok(w.scroll > w.client, 'zone table should scroll inside its wrapper: ' + JSON.stringify(m.wraps));
    }

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
    await sleep(150);
    const desktop = await evaluate(`({
      wraps: Array.from(document.querySelectorAll('.zone .tablewrap')).map((w) => ({ client: w.clientWidth, scroll: w.scrollWidth })),
      zones: Array.from(document.querySelectorAll('.zone')).map((z) => ({ left: Math.round(z.getBoundingClientRect().left), right: Math.ceil(z.getBoundingClientRect().right) }))
    })`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(120);
    assert.ok(desktop.zones[1].left >= desktop.zones[0].right, 'zones should sit side by side at 1280 px: ' + JSON.stringify(desktop.zones));
    for (const w of desktop.wraps) {
      assert.ok(w.scroll <= w.client, 'desktop zone table should fit its wrapper without hidden columns: ' + JSON.stringify(desktop.wraps));
    }
  });

  await check('zone name and valid start date activate a zone; labels follow and an over-long name is flagged', async () => {
    await setControl('z1-name', 'Centro');
    assert.equal(await text('z1-title'), 'Centro');
    assert.equal(await text('k-z1'), 'Centro — ultimo dato');
    assert.ok((await text('cap-z1')).includes('Centro — ' + YEAR), await text('cap-z1'));
    assert.equal(await text('th-z1-missed'), 'Centro — Ritiri saltati');
    assert.equal(await text('th-z1-reports'), 'Centro — Segnalazioni');
    assert.ok((await inputValue(zoneSel('z1', 0, 'share'))) === '');
    assert.ok((await evaluate(`document.querySelector(${JSON.stringify(zoneSel('z1', 0, 'share'))}).getAttribute('aria-label')`)).includes('Centro'));

    await setControl('z1-name', 'x'.repeat(61));
    assert.equal(await inputInvalid('#z1-name'), 'true');
    assert.ok((await text('warn')).includes('Nome zona: massimo 60 caratteri'), await text('warn'));
    assert.equal(await text('v-active'), '0 di 2');

    await setControl('z1-name', 'Centro');
    await setControl('z1-start', START1);
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await inputInvalid('#z1-name'), null);
    assert.equal(await inputInvalid('#z1-start'), null);
    assert.equal(await text('z1-badge'), 'Zona attiva');
    assert.ok((await attr('z1-badge', 'class')).includes('on'));
    assert.equal(await text('v-active'), '1 di 2');
    assert.ok((await text('s-active')).includes('attive: Centro'), await text('s-active'));

    await setControl('z2-name', 'Periferia');
    await setControl('z2-start', START2);
    await saved();
    assert.equal(await text('z2-title'), 'Periferia');
    assert.equal(await text('z2-badge'), 'Zona attiva');
    assert.equal(await text('v-active'), '2 di 2');
    assert.ok((await text('s-active')).includes('attive: Centro, Periferia'), await text('s-active'));
    const s = await stored();
    assert.equal(s.zones.z1.name, 'Centro');
    assert.equal(s.zones.z1.start, START1);
    assert.equal(s.zones.z2.name, 'Periferia');
    assert.equal(s.zones.z2.start, START2);
    assert.equal(s.lastYear, YEAR);
  });

  await check('valid entries update zone averages, yearly totals, latest share and the reports view', async () => {
    await setZone('z1', 0, 'users', '120');
    await setZone('z1', 0, 'share', '60');
    await setZone('z1', 0, 'missed', '3');
    await setZone('z1', 0, 'reports', '2');
    await setZone('z1', 0, 'note', 'test "quote", comma');
    await setZone('z1', 1, 'users', '180');
    await setZone('z1', 1, 'share', '70');
    await setZone('z1', 1, 'missed', '0');
    await setZone('z1', 1, 'reports', '0');
    await setZone('z2', 0, 'users', '0');
    await setZone('z2', 0, 'share', '62.5');
    await setZone('z2', 0, 'missed', '1');
    await setZone('z2', 0, 'reports', '4');
    await saved();

    assert.equal(await text('warn'), '');
    assert.equal(await text('foot-z1-users'), '150');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('foot-z1-missed'), '3');
    assert.equal(await text('foot-z1-reports'), '2');
    assert.equal(await text('foot-z2-users'), '0', 'a measured zero users value is shown as 0');
    assert.equal(await text('foot-z2-share'), '62,50%');
    assert.equal(await text('foot-z2-missed'), '1');
    assert.equal(await text('foot-z2-reports'), '4');

    assert.equal(await text('v-z1'), '70,00%');
    const s1 = await text('s-z1');
    assert.ok(s1.includes('Febbraio ' + YEAR), s1);
    assert.ok(s1.includes('65% (mese 24) raggiunto'), s1);
    assert.ok(s1.includes('mancano 5,00 punti al 75% (mese 48)'), s1);
    assert.equal(await text('v-z2'), '62,50%');
    const s2 = await text('s-z2');
    assert.ok(s2.includes('Gennaio ' + YEAR), s2);
    assert.ok(s2.includes('sotto il 65% (mese 24): mancano 2,50 punti'), s2);

    assert.equal(await text('v-reports'), '6');
    assert.equal(await text('s-reports'), 'ritiri saltati: 4');
    const rows = await evaluate(`Array.from(document.querySelectorAll('#tbody-segnalazioni tr')).slice(0, 3).map((tr) => Array.from(tr.children).map((c) => c.textContent))`);
    assert.deepEqual(rows[0], ['Gennaio', '3', '2', '1', '4']);
    assert.deepEqual(rows[1], ['Febbraio', '0', '0', '—', '—']);
    assert.deepEqual(rows[2], ['Marzo', '—', '—', '—', '—']);
    assert.equal(await text('seg-foot-z1-missed'), '3');
    assert.equal(await text('seg-foot-z1-reports'), '2');
    assert.equal(await text('seg-foot-z2-missed'), '1');
    assert.equal(await text('seg-foot-z2-reports'), '4');
    const g1 = await text('seg-z1');
    assert.ok(g1.includes('segnalazioni: 2'), g1);
    assert.ok(g1.includes('ritiri saltati: 3'), g1);
    assert.ok(g1.includes('2 mesi con dati'), g1);
    assert.ok(g1.includes('ultimo mese con segnalazioni: Gennaio (2)'), g1);
    const g2 = await text('seg-z2');
    assert.ok(g2.includes('segnalazioni: 4'), g2);
    assert.ok(g2.includes('ritiri saltati: 1'), g2);
    assert.ok(g2.includes('1 mese con dati'), g2);

    const s = await stored();
    assert.equal(s.years[String(YEAR)].z1[0].users, '120');
    assert.equal(s.years[String(YEAR)].z1[0].share, '60');
    assert.equal(s.years[String(YEAR)].z1[0].note, 'test "quote", comma');
    assert.equal(s.years[String(YEAR)].z1[1].missed, '0');
    assert.equal(s.years[String(YEAR)].z2[0].users, '0');
    assert.equal(s.years[String(YEAR)].z2[0].share, '62.5');
  });

  await check('invalid zone entries are flagged and excluded from calculations', async () => {
    await setZone('z1', 2, 'users', '1.5');
    await setZone('z1', 2, 'share', '120');
    await setZone('z1', 2, 'missed', '-2');
    await setZone('z1', 2, 'reports', '1.5');
    await setZone('z1', 2, 'note', 'x'.repeat(241));
    await saved();
    for (const field of ['users', 'share', 'missed', 'reports', 'note']) {
      assert.equal(await zInvalid('z1', 2, field), 'true', 'aria-invalid on ' + field);
    }
    const warn = await text('warn');
    assert.ok(warn.startsWith('Valori non validi, esclusi dai calcoli:'), warn);
    assert.ok(warn.includes('Centro — Marzo — Utenze/famiglie: serve un numero intero'), warn);
    assert.ok(warn.includes('Centro — Marzo — Differenziata %: fuori intervallo (0–100)'), warn);
    assert.ok(warn.includes('Centro — Marzo — Ritiri saltati: fuori intervallo (0–9999)'), warn);
    assert.ok(warn.includes('Centro — Marzo — Segnalazioni: serve un numero intero'), warn);
    assert.ok(warn.includes('Centro — Marzo — Note: massimo 240 caratteri'), warn);
    // Invalid entries must not move averages, totals, latest share or reports.
    assert.equal(await text('foot-z1-users'), '150');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('foot-z1-missed'), '3');
    assert.equal(await text('foot-z1-reports'), '2');
    assert.equal(await text('v-z1'), '70,00%');
    assert.ok((await text('s-z1')).includes('Febbraio ' + YEAR), await text('s-z1'));
    assert.equal(await text('v-reports'), '6');
    assert.equal(await text('s-reports'), 'ritiri saltati: 4');
    const mar = await evaluate(`Array.from(document.querySelectorAll('#tbody-segnalazioni tr')[2].children).map((c) => c.textContent)`);
    assert.deepEqual(mar, ['Marzo', '—', '—', '—', '—']);
  });

  await check('fixing invalid entries clears the warning and reaches the 75% target; blanks restore missing', async () => {
    await setZone('z1', 2, 'users', '240');
    await setZone('z1', 2, 'share', '75');
    await setZone('z1', 2, 'missed', '');
    await setZone('z1', 2, 'reports', '');
    await setZone('z1', 2, 'note', 'ok');
    await saved();
    assert.equal(await text('warn'), '');
    for (const field of ['users', 'share', 'missed', 'reports', 'note']) {
      assert.equal(await zInvalid('z1', 2, field), null, 'aria-invalid cleared on ' + field);
    }
    assert.equal(await text('foot-z1-users'), '180');
    assert.equal(await text('foot-z1-share'), '68,33%');
    assert.equal(await text('foot-z1-missed'), '3');
    assert.equal(await text('foot-z1-reports'), '2');
    assert.equal(await text('v-z1'), '75,00%');
    const s = await text('s-z1');
    assert.ok(s.includes('Marzo ' + YEAR), s);
    assert.ok(s.includes('obiettivi del 65% (mese 24) e del 75% (mese 48) raggiunti'), s);

    for (const field of ['users', 'share', 'missed', 'reports', 'note']) {
      await setZone('z1', 2, field, '');
    }
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await text('foot-z1-users'), '150');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('foot-z1-missed'), '3');
    assert.equal(await text('foot-z1-reports'), '2');
    assert.equal(await text('v-z1'), '70,00%');
    const st = await stored();
    assert.deepEqual(
      [st.years[String(YEAR)].z1[2].users, st.years[String(YEAR)].z1[2].share,
        st.years[String(YEAR)].z1[2].missed, st.years[String(YEAR)].z1[2].reports, st.years[String(YEAR)].z1[2].note],
      ['', '', '', '', '']
    );
  });

  await check('data and settings survive a reload; an invalid stored start date is flagged and recovers', async () => {
    await reload();
    assert.equal(await text('status'), 'Pronto / Ready');
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await text('v-active'), '2 di 2');
    assert.equal(await value('z1-name'), 'Centro');
    assert.equal(await value('z1-start'), START1);
    assert.equal(await value('z2-name'), 'Periferia');
    assert.equal(await value('z2-start'), START2);
    assert.equal(await zVal('z1', 0, 'users'), '120');
    assert.equal(await zVal('z1', 0, 'share'), '60');
    assert.equal(await zVal('z1', 0, 'missed'), '3');
    assert.equal(await zVal('z1', 0, 'reports'), '2');
    assert.equal(await zVal('z1', 0, 'note'), 'test "quote", comma');
    assert.equal(await zVal('z2', 0, 'share'), '62.5');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('v-z1'), '70,00%');
    assert.equal(await text('v-reports'), '6');

    // Seed an impossible start date in storage (the browser date input blanks it on display).
    await evaluate(`(() => {
      const s = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}));
      s.zones.z2.start = '2026-02-31';
      localStorage.setItem(${JSON.stringify(STORAGE_KEY)}, JSON.stringify(s));
    })()`);
    await reload();
    assert.equal(await inputInvalid('#z2-start'), 'true');
    const warn = await text('warn');
    assert.ok(warn.includes('Periferia — Data inizio: data non valida'), warn);
    assert.equal(await text('v-active'), '1 di 2');
    assert.ok((await text('z2-badge')).startsWith('Zona non attiva'), await text('z2-badge'));

    await setControl('z2-start', START2);
    await saved();
    assert.equal(await text('warn'), '');
    assert.equal(await inputInvalid('#z2-start'), null);
    assert.equal(await text('z2-badge'), 'Zona attiva');
    assert.equal(await text('v-active'), '2 di 2');
    assert.equal((await stored()).zones.z2.start, START2);
  });

  await check('year switch keeps separate monthly rows, shares zone settings and remembers the last year', async () => {
    await setControl('year', String(NEXT_YEAR), 'change');
    await waitFor(async () => (await text('status')).includes('Anno ' + NEXT_YEAR + ' caricato'), 4000);
    assert.equal(await value('year'), String(NEXT_YEAR));
    assert.ok((await text('cap-z1')).includes(String(NEXT_YEAR)), await text('cap-z1'));
    assert.ok((await text('cap-segnalazioni')).includes(String(NEXT_YEAR)), await text('cap-segnalazioni'));
    assert.equal(await zVal('z1', 0, 'users'), '');
    assert.equal(await zVal('z1', 0, 'share'), '');
    assert.equal(await zVal('z2', 0, 'share'), '');
    assert.equal(await text('foot-z1-share'), '—');
    assert.equal(await text('foot-z1-missed'), '—');
    assert.equal(await text('v-z1'), 'dato mancante');
    assert.equal(await text('v-z2'), 'dato mancante');
    assert.equal(await text('v-reports'), 'dato mancante');
    assert.equal(await text('s-reports'), 'ritiri saltati: dato mancante');
    assert.equal(await value('z1-name'), 'Centro');
    assert.equal(await value('z1-start'), START1);
    assert.equal(await value('z2-name'), 'Periferia');
    assert.equal(await value('z2-start'), START2);
    assert.equal(await text('v-active'), '2 di 2');

    await setZone('z1', 0, 'share', '61');
    await setZone('z1', 0, 'missed', '1');
    await setZone('z1', 0, 'reports', '4');
    await saved();
    assert.equal(await text('v-z1'), '61,00%');
    const ns = await text('s-z1');
    assert.ok(ns.includes('Gennaio ' + NEXT_YEAR), ns);
    assert.ok(ns.includes('sotto il 65% (mese 24): mancano 4,00 punti'), ns);
    assert.equal(await text('foot-z1-share'), '61,00%');
    assert.equal(await text('foot-z1-missed'), '1');
    assert.equal(await text('foot-z1-reports'), '4');
    assert.equal(await text('v-reports'), '4');
    assert.equal(await text('s-reports'), 'ritiri saltati: 1');

    let st = await stored();
    assert.equal(st.years[String(NEXT_YEAR)].z1[0].share, '61');
    assert.equal(st.years[String(YEAR)].z1[0].share, '60', 'previous year untouched');
    assert.equal(st.years[String(YEAR)].z1[1].share, '70');

    await reload();
    assert.equal(await value('year'), String(NEXT_YEAR), 'last used year is remembered');
    assert.equal(await zVal('z1', 0, 'share'), '61');
    assert.equal(await zVal('z1', 0, 'missed'), '1');
    assert.equal(await zVal('z1', 0, 'reports'), '4');
    assert.equal(await text('foot-z1-missed'), '1');
    assert.equal(await text('foot-z1-reports'), '4');
    assert.equal(await text('v-reports'), '4');

    await setControl('year', String(YEAR), 'change');
    await waitFor(async () => (await text('status')).includes('Anno ' + YEAR + ' caricato'), 4000);
    assert.equal(await zVal('z1', 0, 'share'), '60');
    assert.equal(await zVal('z1', 0, 'users'), '120');
    assert.equal(await zVal('z1', 1, 'share'), '70');
    assert.equal(await zVal('z1', 0, 'note'), 'test "quote", comma');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('v-z1'), '70,00%');
    st = await stored();
    assert.equal(st.lastYear, YEAR);
    assert.equal(st.years[String(NEXT_YEAR)].z1[0].share, '61');
  });

  await check('CSV download contains both zones, settings, escaped names and notes, zeros, blanks and totals', async () => {
    await setControl('z2-name', 'Periferia, "Ovest"');
    await saved();
    assert.equal(await text('z2-title'), 'Periferia, "Ovest"');
    try {
      await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    } catch (err) {
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    }
    await click('#btn-csv');
    const csvPath = path.join(downloadDir, 'casapesenna-zone-rifiuti-' + YEAR + '.csv');
    const csv = await waitFor(() => {
      if (!fs.existsSync(csvPath)) { return null; }
      const content = fs.readFileSync(csvPath, 'utf8');
      return content.includes('Media / totale') ? content : null;
    }, 8000);
    assert.ok(csv.startsWith('\ufeffAnno,' + YEAR + '\r\n'), csv.slice(0, 60));
    assert.ok(!/[^\r]\n/.test(csv), 'CRLF only (no bare LF)');
    assert.ok(csv.endsWith('\r\n'), 'ends with CRLF');
    assert.ok(csv.includes('Zona,Nome zona,Data inizio,Zona attiva\r\n'));
    assert.ok(csv.includes('Zona 1,Centro,' + START1 + ',sì\r\n'), csv);
    assert.ok(csv.includes('Zona 2,"Periferia, ""Ovest""",' + START2 + ',sì\r\n'), csv);
    assert.ok(csv.includes('Zona,Z1,Centro,Anno,' + YEAR + '\r\n'), csv);
    assert.ok(csv.includes('Anno,Mese,Zona,Utenze/famiglie,Differenziata %,Ritiri saltati,Segnalazioni,Note\r\n'), csv);
    assert.ok(csv.includes(YEAR + ',Gennaio,Centro,120,60,3,2,"test ""quote"", comma"\r\n'), csv);
    assert.ok(csv.includes(YEAR + ',Febbraio,Centro,180,70,0,0,\r\n'), csv);
    assert.ok(csv.includes(YEAR + ',Marzo,Centro,,,,,\r\n'), csv);
    assert.ok(csv.includes(',Media / totale,Centro,150,65,3,2,\r\n'), csv);
    assert.ok(csv.includes('Zona,Z2,"Periferia, ""Ovest""",Anno,' + YEAR + '\r\n'), csv);
    assert.ok(csv.includes(YEAR + ',Gennaio,"Periferia, ""Ovest""",0,62.5,1,4,\r\n'), csv);
    assert.ok(csv.includes(',Media / totale,"Periferia, ""Ovest""",0,62.5,1,4,\r\n'), csv);
    assert.ok((await text('status')).includes('CSV scaricato'), await text('status'));
  });

  await check('JSON backup downloads; confirmed clear removes only this kit key and cancelled clear keeps data', async () => {
    await click('#btn-backup');
    const backupPath = path.join(downloadDir, 'casapesenna-zone-rifiuti-backup-' + TODAY + '.json');
    const backupRaw = await waitFor(() => (fs.existsSync(backupPath) ? fs.readFileSync(backupPath, 'utf8') : null), 8000);
    const backup = JSON.parse(backupRaw);
    assert.equal(backup.version, 1);
    assert.equal(backup.lastYear, YEAR);
    assert.equal(backup.zones.z1.name, 'Centro');
    assert.equal(backup.zones.z1.start, START1);
    assert.equal(backup.zones.z2.name, 'Periferia, "Ovest"');
    assert.equal(backup.zones.z2.start, START2);
    assert.equal(backup.years[String(YEAR)].z1[0].users, '120');
    assert.equal(backup.years[String(YEAR)].z1[0].share, '60');
    assert.equal(backup.years[String(YEAR)].z2[0].share, '62.5');
    assert.equal(backup.years[String(NEXT_YEAR)].z1[0].share, '61');
    assert.ok(typeof backup.updatedAt === 'string' && backup.updatedAt.length > 0);
    assert.ok((await text('status')).includes('Backup JSON scaricato'), await text('status'));

    await evaluate(`localStorage.setItem('other-app', 'keep')`);
    await evaluate(`window.confirm = () => false; document.getElementById('btn-clear').click();`);
    assert.notEqual(await text('status'), 'Dati azzerati in questo browser.');
    assert.ok((await stored()) !== null, 'cancelled clear keeps stored data');
    assert.equal(await zVal('z1', 0, 'share'), '60');

    await evaluate(`window.confirm = () => true; document.getElementById('btn-clear').click();`);
    assert.equal(await text('status'), 'Dati azzerati in questo browser.');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(STORAGE_KEY)})`), null);
    assert.equal(await evaluate(`localStorage.getItem('other-app')`), 'keep', 'other key is untouched');
    await evaluate(`localStorage.removeItem('other-app')`);
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await value('z1-name'), '');
    assert.equal(await value('z1-start'), '');
    assert.equal(await value('z2-name'), '');
    assert.equal(await value('z2-start'), '');
    assert.equal(await text('z1-title'), 'Zona 1');
    assert.equal(await text('z2-title'), 'Zona 2');
    assert.equal(await text('v-active'), '0 di 2');
    assert.equal(await text('v-z1'), 'dato mancante');
    assert.equal(await text('v-reports'), 'dato mancante');
    assert.equal(await text('foot-z1-users'), '—');
    assert.equal(await text('foot-z2-share'), '—');
    assert.equal(await text('warn'), '');
  });

  await check('valid import restores data; invalid import is rejected without touching current data', async () => {
    const backupPath = path.join(downloadDir, 'casapesenna-zone-rifiuti-backup-' + TODAY + '.json');
    let doc = await cdp.send('DOM.getDocument', { depth: 1 });
    let node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    assert.ok(node.nodeId > 0, 'file input node');
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [backupPath] });
    await waitFor(async () => (await text('status')).includes('Backup caricato'), 6000);
    assert.equal(await value('year'), String(YEAR));
    assert.equal(await value('z1-name'), 'Centro');
    assert.equal(await value('z1-start'), START1);
    assert.equal(await value('z2-name'), 'Periferia, "Ovest"');
    assert.equal(await value('z2-start'), START2);
    assert.equal(await zVal('z1', 0, 'users'), '120');
    assert.equal(await zVal('z1', 0, 'share'), '60');
    assert.equal(await zVal('z1', 0, 'missed'), '3');
    assert.equal(await zVal('z1', 0, 'reports'), '2');
    assert.equal(await zVal('z1', 0, 'note'), 'test "quote", comma');
    assert.equal(await text('foot-z1-users'), '150');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('v-active'), '2 di 2');
    assert.equal(await text('v-z1'), '70,00%');
    assert.equal(await text('v-reports'), '6');
    assert.equal(await text('warn'), '');
    let st = await stored();
    assert.equal(st.years[String(NEXT_YEAR)].z1[0].share, '61', 'other year restored from backup');

    const invalidPath = path.join(downloadDir, 'invalid-backup.json');
    fs.writeFileSync(invalidPath, JSON.stringify({ version: 1, zones: {}, years: [] }), 'utf8');
    doc = await cdp.send('DOM.getDocument', { depth: 1 });
    node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [invalidPath] });
    await waitFor(async () => (await text('status')).includes('Backup non caricato'), 6000);
    const warn = await text('warn');
    assert.ok(warn.includes('File JSON non valido'), warn);
    assert.ok(warn.includes('I dati attuali non sono stati toccati.'), warn);
    assert.equal(await value('z1-name'), 'Centro', 'invalid import leaves current data');
    assert.equal(await value('z2-name'), 'Periferia, "Ovest"');
    assert.equal(await zVal('z1', 0, 'share'), '60');
    assert.equal(await zVal('z1', 0, 'note'), 'test "quote", comma');
    assert.equal(await text('foot-z1-share'), '65,00%');
    assert.equal(await text('v-active'), '2 di 2');
    assert.equal(await text('v-z1'), '70,00%');
    st = await stored();
    assert.equal(st.years[String(YEAR)].z1[0].share, '60');
    assert.equal(st.years[String(NEXT_YEAR)].z1[0].share, '61');
  });

  await check('print mode hides controls, stacks zones, removes input borders and produces an A4 PDF', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const styles = await evaluate(`({
      toolbar: getComputedStyle(document.querySelector('.toolbar')).display,
      status: getComputedStyle(document.getElementById('status')).display,
      warn: getComputedStyle(document.getElementById('warn')).display,
      nav: getComputedStyle(document.querySelector('nav.toc')).display,
      controls: getComputedStyle(document.querySelector('.controls')).display,
      zones: getComputedStyle(document.querySelector('.zones')).display,
      table: getComputedStyle(document.getElementById('tab-z1')).display,
      wrapOverflow: getComputedStyle(document.querySelector('.tablewrap')).overflowX,
      cellBorder: getComputedStyle(document.querySelector('#tbody-z1 input[data-field="share"]')).borderTopWidth,
      cfgBorder: getComputedStyle(document.getElementById('z1-start')).borderTopWidth,
      noteInput: getComputedStyle(document.querySelector('#tbody-z1 input[data-field="note"]')).display,
      notePrint: getComputedStyle(document.querySelector('#tbody-z1 .note-print')).display
    })`);
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(styles.toolbar, 'none');
    assert.equal(styles.status, 'none');
    assert.equal(styles.warn, 'none');
    assert.equal(styles.nav, 'none');
    assert.equal(styles.controls, 'none');
    assert.equal(styles.zones, 'block');
    assert.equal(styles.table, 'table');
    assert.equal(styles.wrapOverflow, 'visible');
    assert.equal(styles.cellBorder, '0px');
    assert.equal(styles.cfgBorder, '0px');
    assert.equal(styles.noteInput, 'none');
    assert.equal(styles.notePrint, 'inline');

    const res = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(res.data, 'base64');
    fs.writeFileSync(path.join(downloadDir, 'zone.pdf'), pdf);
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
