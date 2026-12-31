// Real-browser end-to-end checks for atlante.html, using headless Chrome/Edge via CDP.
// Run: node agente/verifica-atlante-browser.mjs
// No npm dependencies. Set CHROME_PATH to override the browser executable.
// Exits 0 with SKIP if no Chromium-based browser is installed.
// Screenshots (desktop 1280 px and mobile 390 px) are written to the OS temp dir and their
// paths are printed; they are not part of the repository.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(path.join(HERE, '..', 'atlante.html')).href;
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
    } catch (err) { lastError = err; }
    await sleep(intervalMs);
  }
  throw new Error('Timed out after ' + timeoutMs + 'ms' + (lastError ? ': ' + lastError.message : ''));
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.nextId = 0; this.pending = new Map(); this.handlers = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(typeof event.data === 'string' ? event.data : String(event.data));
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (!p) { return; }
        this.pending.delete(msg.id);
        if (msg.error) { p.reject(new Error((msg.method || 'error') + ': ' + msg.error.message)); }
        else { p.resolve(msg.result); }
      } else if (msg.method) {
        for (const fn of this.handlers.get(msg.method) || []) { fn(msg.params); }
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
  close() { try { this.ws.close(); } catch { /* ignore */ } }
}

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-atlante-e2e-'));
const shotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'casapesenna-atlante-shots-'));
let proc = null; let cdp = null; let passed = 0;
const failures = [];
async function check(name, fn) {
  try { await fn(); passed++; console.log('ok   ' + name); }
  catch (err) {
    failures.push({ name, err });
    console.log('FAIL ' + name + '\n     ' + String(err && err.stack ? err.stack : err).split('\n').join('\n     '));
  }
}

try {
  proc = spawn(browserPath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-component-update', '--window-size=1280,900',
    '--remote-debugging-port=0', '--user-data-dir=' + userDir, PAGE
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  proc.stderr.on('data', () => { /* drain */ });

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

  const pageErrors = []; const requests = [];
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
  async function reload() {
    pageErrors.length = 0;
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(120);
    await waitFor(() => evaluate('document.readyState === "complete" && document.querySelectorAll("#claims .claim").length === 13'));
  }
  async function scrollThrough() {
    // IntersectionObserver callbacks arrive per frame; scroll in steps, then catch any block the observer missed
    // (e.g. under CPU load) by bringing it into the middle of the viewport before waiting for .in.
    await evaluate(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const pending = () => [...document.querySelectorAll('.reveal:not(.in)')];
      const step = Math.max(240, Math.floor(window.innerHeight * 0.5));
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y); await wait(120);
      }
      window.scrollTo(0, document.documentElement.scrollHeight); await wait(300);
      for (let pass = 0; pass < 3 && pending().length; pass++) {
        for (const el of pending()) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(180); }
      }
    })()`);
    await waitFor(() => evaluate('document.querySelectorAll(".reveal:not(.in)").length === 0'), 12000);
    await evaluate('window.scrollTo(0, 0); new Promise((r) => setTimeout(r, 150))');
  }
  async function screenshot(name) {
    const metrics = await cdp.send('Page.getLayoutMetrics');
    const size = metrics.cssContentSize || metrics.contentSize;
    const width = Math.min(1280, Math.ceil(size.width));
    const height = Math.min(12000, Math.ceil(size.height));
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 }
    });
    const file = path.join(shotDir, name + '.png');
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    return file;
  }

  await reload();

  await check('initial render: title, hero, 9 sections, 21 indicators, 13 public claims, no errors', async () => {
    await scrollThrough();
    assert.equal(await evaluate('document.title'), 'Casapesenna — Atlante civico dei numeri');
    assert.equal(await evaluate('document.documentElement.lang'), 'it');
    assert.equal(await evaluate('document.querySelector("h1").innerText.replace(/\\s+/g, " ").trim()'), 'Casapesenna in numeri');
    assert.equal(await evaluate('document.querySelectorAll("main section").length'), 9);
    assert.equal(await evaluate('document.querySelectorAll(".nav a").length'), 9);
    assert.equal(await evaluate('document.querySelectorAll("#claims .claim").length'), 13);
    assert.equal(await evaluate('document.querySelectorAll(".matrix .ind").length'), 21);
    assert.equal(await evaluate('document.querySelectorAll(".gaps .gapitem").length'), 16);
    assert.equal(await evaluate('document.querySelectorAll(".claim").length === 13 && [...document.querySelectorAll(".claim")].every((c) => !c.hidden)'), true);
    assert.equal(await evaluate('document.querySelectorAll(".reveal:not(.in)").length'), 0);
    // Inline source citation: opens the full source list and lands on that source.
    assert.equal(await evaluate('document.getElementById("elenco-fonti").open'), false);
    assert.equal(await evaluate('!!document.querySelector(\'a.src[href="#fonte-S2"]\')'), true);
    await evaluate('document.querySelector(\'a.src[href="#fonte-S2"]\').click()');
    await waitFor(() => evaluate('(() => { const r = document.getElementById("fonte-S2").getBoundingClientRect(); return document.getElementById("elenco-fonti").open && r.top < window.innerHeight && r.bottom > 0; })()'), 4000);
    const srcJump = await evaluate('(() => ({ open: document.getElementById("elenco-fonti").open, hash: location.hash, label: document.querySelector(\'a.src[href="#fonte-S2"]\').getAttribute("aria-label") }))()');
    assert.equal(srcJump.open, true);
    assert.equal(srcJump.hash, '#fonte-S2');
    assert.ok(/fonte S2/i.test(srcJump.label), 'source link needs an accessible label');
    await evaluate('document.getElementById("elenco-fonti").open = false; location.hash = ""; window.scrollTo(0, 0);');
    assert.deepEqual(pageErrors, []);
  });

  await check('no network: only the local file was requested', async () => {
    const external = requests.filter((u) => !u.startsWith('file:') && !u.startsWith('data:'));
    assert.deepEqual(external, []);
    assert.ok(requests.some((u) => u.startsWith('file:')), 'expected the file page request');
  });

  await check('verdict filter: 4 wrong / 7 partly / 2 unconfirmed / 13 all, aria-pressed and live count update', async () => {
    const state = () => evaluate(`(() => {
      const vis = [...document.querySelectorAll('#claims .claim')].filter((c) => !c.hidden && c.getClientRects().length > 0);
      return {
        visible: vis.length,
        verdicts: [...new Set(vis.map((c) => c.getAttribute('data-verdict')))],
        count: document.getElementById('claim-count').textContent,
        pressed: [...document.querySelectorAll('.fbtn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-filter')),
        layoutHeight: document.getElementById('claims').getBoundingClientRect().height
      };
    })()`);
    await evaluate('document.querySelector(".fbtn[data-filter=wrong]").click()');
    let s = await state();
    assert.equal(s.visible, 4); assert.deepEqual(s.verdicts, ['wrong']); assert.equal(s.count, '4 affermazioni mostrate'); assert.deepEqual(s.pressed, ['wrong']);
    await evaluate('document.querySelector(".fbtn[data-filter=partly]").click()');
    s = await state();
    assert.equal(s.visible, 7); assert.deepEqual(s.verdicts, ['partly']); assert.equal(s.count, '7 affermazioni mostrate'); assert.deepEqual(s.pressed, ['partly']);
    await evaluate('document.querySelector(".fbtn[data-filter=unconfirmed]").click()');
    s = await state();
    assert.equal(s.visible, 2); assert.deepEqual(s.verdicts, ['unconfirmed']); assert.equal(s.count, '2 affermazioni mostrate'); assert.deepEqual(s.pressed, ['unconfirmed']);
    await evaluate('document.querySelector(".fbtn[data-filter=all]").click()');
    s = await state();
    assert.equal(s.visible, 13); assert.equal(s.count, '13 affermazioni mostrate'); assert.deepEqual(s.pressed, ['all']);
    assert.ok(s.layoutHeight > 800, 'claims grid layout height');
    assert.deepEqual(pageErrors, []);
  });

  await check('indicator filter: 10 code / 3 nocode / 8 gap / 21 all, aria-pressed and live count; progress bar follows scroll', async () => {
    const state = () => evaluate(`(() => {
      const all = [...document.querySelectorAll('.matrix .ind')];
      const vis = all.filter((c) => c.getClientRects().length > 0);
      return {
        visible: vis.length,
        hidden: all.filter((c) => c.hidden).length,
        hiddenWithBox: all.filter((c) => c.hidden && c.getClientRects().length > 0).length,
        statuses: [...new Set(vis.flatMap((c) => [...c.classList].filter((x) => x !== 'ind')))],
        count: document.getElementById('ind-count').textContent,
        pressed: [...document.querySelectorAll('.ibtn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-ind'))
      };
    })()`);
    let s = await state();
    assert.equal(s.visible, 21); assert.equal(s.hidden, 0); assert.equal(s.hiddenWithBox, 0); assert.equal(s.count, '21 indicatori mostrati'); assert.deepEqual(s.pressed, ['all']);
    await evaluate('document.querySelector(".ibtn[data-ind=code]").click()');
    s = await state();
    assert.equal(s.visible, 10); assert.equal(s.hidden, 11); assert.equal(s.hiddenWithBox, 0); assert.deepEqual(s.statuses, ['code']); assert.equal(s.count, '10 indicatori mostrati'); assert.deepEqual(s.pressed, ['code']);
    await evaluate('document.querySelector(".ibtn[data-ind=nocode]").click()');
    s = await state();
    assert.equal(s.visible, 3); assert.equal(s.hidden, 18); assert.equal(s.hiddenWithBox, 0); assert.deepEqual(s.statuses, ['nocode']); assert.equal(s.count, '3 indicatori mostrati'); assert.deepEqual(s.pressed, ['nocode']);
    await evaluate('document.querySelector(".ibtn[data-ind=gap]").click()');
    s = await state();
    assert.equal(s.visible, 8); assert.equal(s.hidden, 13); assert.equal(s.hiddenWithBox, 0); assert.deepEqual(s.statuses, ['gap']); assert.equal(s.count, '8 indicatori mostrati'); assert.deepEqual(s.pressed, ['gap']);
    await evaluate('document.querySelector(".ibtn[data-ind=all]").click()');
    s = await state();
    assert.equal(s.visible, 21); assert.equal(s.hidden, 0); assert.equal(s.hiddenWithBox, 0); assert.equal(s.count, '21 indicatori mostrati'); assert.deepEqual(s.pressed, ['all']);
    await evaluate('(() => { const r = document.documentElement; r.style.scrollBehavior = "auto"; window.scrollTo(0, r.scrollHeight); r.style.scrollBehavior = ""; })()');
    await waitFor(() => evaluate('(() => { const m = /scaleX\\(([\\d.]+)\\)/.exec(document.getElementById("progress-fill").style.transform); return !!m && Number(m[1]) > 0.9; })()'), 2500);
    await evaluate('(() => { const r = document.documentElement; r.style.scrollBehavior = "auto"; window.scrollTo(0, 0); r.style.scrollBehavior = ""; })()');
    assert.deepEqual(pageErrors, []);
  });

  await check('desktop 1280 px: all 9 top-bar navigation links are fully visible, no hidden horizontal scroll', async () => {
    const m = await evaluate(`(() => {
      const nav = document.querySelector('.nav');
      const r = nav.getBoundingClientRect();
      const links = [...nav.querySelectorAll('a')].map((a) => {
        const b = a.getBoundingClientRect();
        return { text: a.innerText.trim(), left: b.left, right: b.right, visible: b.width > 0 && b.height > 0 };
      });
      return { overflow: nav.scrollWidth - nav.clientWidth, navLeft: r.left, navRight: r.right, links, vw: window.innerWidth };
    })()`);
    assert.equal(m.links.length, 9);
    for (const l of m.links) {
      assert.ok(l.visible, 'nav link has no box: ' + l.text);
      assert.ok(l.left >= m.navLeft - 1 && l.right <= m.navRight + 1, 'nav link clipped: ' + l.text + ' (' + Math.round(l.left) + '..' + Math.round(l.right) + ' vs ' + Math.round(m.navLeft) + '..' + Math.round(m.navRight) + ')');
    }
    assert.ok(m.overflow <= 1, 'desktop nav overflows horizontally by ' + m.overflow + 'px');
    assert.ok(m.navRight <= m.vw, 'nav extends beyond the viewport');
  });

  await check('desktop screenshot written (1280 px)', async () => {
    const file = await screenshot('desktop-1280');
    assert.ok(fs.statSync(file).size > 80000, 'desktop screenshot size');
    console.log('     screenshot: ' + file);
  });

  await check('mobile 390 px: no page-level horizontal overflow, content stacks, stacked bar is full width', async () => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(250);
    const m = await evaluate(`(() => {
      const de = document.documentElement;
      const vw = window.innerWidth;
      const overflowers = [...document.querySelectorAll('.wrap, .card, .claim, .ind, .takeaway, .sechead, .foot, .topbar-in, .hero, .gaps, .matrix, .claims')]
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); })
        .map((el) => el.className + ' right=' + Math.round(el.getBoundingClientRect().right));
      const sb = document.querySelector('.stackbar');
      const seg = document.querySelector('.sseg');
      const nav = document.querySelector('.nav');
      const cols = getComputedStyle(document.querySelector('.claims')).gridTemplateColumns.split(' ').length;
      return {
        vw, docW: de.scrollWidth, bodyW: document.body.scrollWidth, overflowers,
        sbW: Math.round(sb.getBoundingClientRect().width), segW: Math.round(seg.getBoundingClientRect().width),
        navScrolls: nav.scrollWidth > nav.clientWidth, navOverflowX: getComputedStyle(nav).overflowX,
        claimCols: cols, pbtnDisplay: getComputedStyle(document.getElementById('btn-print')).display,
        h1Right: Math.round(document.querySelector('h1').getBoundingClientRect().right),
        verdictbarDir: getComputedStyle(document.querySelector('.verdictbar')).flexDirection
      };
    })()`);
    assert.equal(m.vw, 390);
    assert.ok(m.docW <= 390, 'document scrollWidth ' + m.docW + ' > 390');
    assert.ok(m.bodyW <= 390, 'body scrollWidth ' + m.bodyW + ' > 390');
    assert.deepEqual(m.overflowers, []);
    assert.ok(m.claimCols === 1, 'claims should be single column, got ' + m.claimCols);
    assert.ok(Math.abs(m.sbW - m.segW) <= 2, 'segments should fill the stacked bar: bar=' + m.sbW + ' seg=' + m.segW);
    assert.equal(m.navOverflowX, 'auto');
    assert.equal(m.pbtnDisplay, 'none');
    assert.ok(m.h1Right <= 390, 'h1 overflows: ' + m.h1Right);
    assert.equal(m.verdictbarDir, 'column');
    assert.deepEqual(pageErrors, []);
  });

  await check('mobile screenshot written (390 px full page)', async () => {
    await scrollThrough();
    const file = await screenshot('mobile-390');
    assert.ok(fs.statSync(file).size > 60000, 'mobile screenshot size');
    console.log('     screenshot: ' + file);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(150);
  });

  await check('dark mode: system preference applies dark palette, toggle returns to light, print stays light', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await reload();
    await scrollThrough();
    const dark = await evaluate(`(() => {
      const cs = (sel, prop) => getComputedStyle(document.querySelector(sel))[prop];
      return {
        bodyBg: cs('body', 'backgroundColor'), bodyColor: cs('body', 'color'),
        cardBg: cs('.card', 'backgroundColor'), heroBg: cs('.hero', 'backgroundColor'),
        heroColor: cs('.hero', 'color'), heroSrc: cs('.hero-note .src', 'color'),
        scheme: cs('html', 'colorScheme'),
        btn: document.getElementById('btn-theme').textContent.trim()
      };
    })()`);
    assert.equal(dark.bodyBg, 'rgb(18, 24, 22)');
    assert.equal(dark.bodyColor, 'rgb(233, 227, 214)');
    assert.equal(dark.cardBg, 'rgb(28, 37, 34)');
    assert.equal(dark.heroBg, 'rgb(12, 18, 17)');
    assert.equal(dark.heroColor, 'rgb(244, 238, 225)');
    assert.equal(dark.heroSrc, 'rgb(244, 238, 225)');
    assert.equal(dark.scheme, 'dark');
    assert.equal(dark.btn, 'Tema chiaro');
    const darkFile = await screenshot('desktop-dark-1280');
    assert.ok(fs.statSync(darkFile).size > 80000, 'dark screenshot size');
    console.log('     dark screenshot: ' + darkFile);
    await evaluate('document.getElementById("btn-theme").click()');
    const light = await evaluate('(() => ({ bg: getComputedStyle(document.body).backgroundColor, btn: document.getElementById("btn-theme").textContent.trim(), attr: document.documentElement.getAttribute("data-theme") }))()');
    assert.equal(light.bg, 'rgb(244, 238, 225)');
    assert.equal(light.btn, 'Tema scuro');
    assert.equal(light.attr, 'light');
    await reload();
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print', features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await sleep(150);
    const printBg = await evaluate('getComputedStyle(document.body).backgroundColor');
    const printHero = await evaluate('getComputedStyle(document.querySelector(".hero")).backgroundColor');
    assert.equal(printBg, 'rgb(255, 255, 255)');
    assert.equal(printHero, 'rgb(255, 255, 255)');
    await cdp.send('Emulation.setEmulatedMedia', { media: '', features: [] });
    await reload();
    await scrollThrough();
    assert.deepEqual(pageErrors, []);
  });

  await check('reduced motion: all blocks visible immediately, no reveal animation', async () => {
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await reload();
    const r = await evaluate(`(() => {
      const reveals = [...document.querySelectorAll('.reveal')];
      return {
        total: reveals.length,
        notIn: reveals.filter((el) => !el.classList.contains('in')).length,
        hiddenOpacity: reveals.filter((el) => getComputedStyle(el).opacity !== '1').length,
        scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior
      };
    })()`);
    assert.ok(r.total > 15, 'expected reveal blocks, got ' + r.total);
    assert.equal(r.notIn, 0);
    assert.equal(r.hiddenOpacity, 0);
    assert.equal(r.scrollBehavior, 'auto');
    await cdp.send('Emulation.setEmulatedMedia', { features: [] });
    await reload();
    await scrollThrough();
  });

  await check('print A4: toolbar and filters hidden, all 13 claims and 21 indicators printed, PDF is A4', async () => {
    await evaluate('document.querySelector(".fbtn[data-filter=wrong]").click()');
    await evaluate('document.querySelector(".ibtn[data-ind=gap]").click()');
    assert.equal(await evaluate('[...document.querySelectorAll(".claim")].filter((c) => !c.hidden).length'), 4);
    assert.equal(await evaluate('[...document.querySelectorAll(".matrix .ind")].filter((c) => !c.hidden).length'), 8);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await sleep(150);
    const p = await evaluate(`(() => {
      const cs = (sel) => getComputedStyle(document.querySelector(sel)).display;
      const claims = [...document.querySelectorAll('.claim')];
      return {
        topbar: cs('.topbar'), filter: cs('.filterbar'), skip: cs('.skip'),
        claimsDisplayed: claims.filter((c) => getComputedStyle(c).display !== 'none').length,
        indicatorsDisplayed: [...document.querySelectorAll('.matrix .ind')].filter((c) => getComputedStyle(c).display !== 'none').length,
        revealOpacity: [...document.querySelectorAll('.reveal')].filter((el) => getComputedStyle(el).opacity !== '1').length,
        bg: getComputedStyle(document.body).backgroundColor
      };
    })()`);
    assert.equal(p.topbar, 'none');
    assert.equal(p.filter, 'none');
    assert.equal(p.skip, 'none');
    assert.equal(p.claimsDisplayed, 13);
    assert.equal(p.indicatorsDisplayed, 21);
    assert.equal(p.revealOpacity, 0);
    const pdf = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const buf = Buffer.from(pdf.data, 'base64');
    const raw = buf.toString('latin1');
    assert.equal(raw.slice(0, 5), '%PDF-');
    assert.ok(buf.length > 150000, 'PDF too small: ' + buf.length + ' bytes');
    const box = raw.match(/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(box, 'PDF MediaBox not found');
    const w = Number(box[1]); const h = Number(box[2]);
    assert.ok(w > 590 && w < 600 && h > 836 && h < 847, 'PDF page is not A4: ' + w + ' x ' + h + ' pt');
    const pages = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
    assert.ok(pages >= 4, 'expected a multi-page report, got ' + pages + ' pages');
    console.log('     PDF: ' + buf.length + ' bytes, ' + w + ' x ' + h + ' pt, ~' + pages + ' pages');
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await sleep(100);
  });

  await check('no page errors during the whole run', async () => {
    assert.deepEqual(pageErrors, []);
  });
} catch (err) {
  failures.push({ name: 'harness', err });
  console.log('FAIL harness\n     ' + String(err && err.stack ? err.stack : err).split('\n').join('\n     '));
} finally {
  if (cdp) { cdp.close(); }
  if (proc) { try { proc.kill(); } catch { /* ignore */ } }
  if (!process.argv.includes('--keep')) {
    for (const dir of [userDir, shotDir]) {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  }
}

console.log('\nBrowser: ' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
