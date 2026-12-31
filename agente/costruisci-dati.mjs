// Build the machine-readable evidence pack (dati/) from the study files.
// Run: node agente/costruisci-dati.mjs
// Zero dependencies. The registry is a compiled MIRROR: study files are the
// source of truth; never edit dati/*.json by hand. Re-run this script and
// `node agente/verifica-dati.mjs` after any study change.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.dirname(HERE);

// Source files whose "Sources" lists define the source registry (codes stay stable).
export const SOURCE_FILES = [
  'casapesenna-study.md',
  'deeper-4.md',
  'casi-proven.md',
  'dati-nuovi.md',
  'tendenze.md',
  'esperti-e-metodo.md',
  'scuola-e-notizie.md',
  'cause-profonde.md'
];

const MONTHS = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4,
  may: 5, june: 6, jun: 6, july: 7, jul: 7, august: 8, aug: 8,
  september: 9, sep: 9, sept: 9, october: 10, oct: 10, november: 11, nov: 11,
  december: 12, dec: 12
};

function parseAccessedDate(text) {
  const re = /accessed\s+(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/gi;
  let m;
  while ((m = re.exec(text))) {
    const month = MONTHS[m[2].toLowerCase()];
    if (month) {
      return m[3] + '-' + String(month).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
    }
  }
  return null;
}

export function extractUrls(text) {
  const out = [];
  const re = /https?:\/\/[^\s;]+/g;
  let m;
  while ((m = re.exec(text))) {
    let u = m[0].replace(/[).,;]+$/g, '');
    // keep balanced closing parentheses if the URL itself contains them (none expected)
    if ((u.match(/\(/g) || []).length < (u.match(/\)/g) || []).length) {
      u = u.replace(/\)+$/g, '');
    }
    if (!out.includes(u)) { out.push(u); }
  }
  return out;
}

// Extract source codes from a text cell or bracket citations.
// Accepts [S8, S9], [K1]; [S8, S9], [H15–H20], [S27, S95], "S84" in parentheses.
export function extractCodes(text) {
  const out = [];
  const seen = new Set();
  const add = (fam, n) => {
    const id = fam + n;
    if (!seen.has(id)) { seen.add(id); out.push(id); }
  };
  const re = /(?<![A-Za-z])([SDEFGHK])(\d+)(?:\s*[–\-]\s*(?:[SDEFGHK])?\s*(\d+))?(?![0-9A-Za-z])/g;
  let m;
  while ((m = re.exec(text))) {
    const fam = m[1];
    const a = Number(m[2]);
    const b = m[3] !== undefined ? Number(m[3]) : a;
    if (!Number.isFinite(a) || !Number.isFinite(b) || b < a || b - a > 80) { continue; }
    for (let n = a; n <= b; n++) { add(fam, n); }
  }
  return out;
}

// Codes cited inside square brackets only (used to scan prose for dangling references).
export function extractBracketCitations(text) {
  const out = [];
  const seen = new Set();
  const add = (fam, n) => {
    const id = fam + n;
    if (!seen.has(id)) { seen.add(id); out.push(id); }
  };
  const re = /\[([^\]\n]{1,140})\]/g;
  let m;
  while ((m = re.exec(text))) {
    const inner = m[1];
    if (!/[SDEFGHK]\d/.test(inner)) { continue; }
    if (/^\s*[SDEFGHK]#\s*$/.test(inner)) { continue; }
    const cre = /(?<![A-Za-z])([SDEFGHK])(\d+)(?:\s*[–\-]\s*(?:[SDEFGHK])?\s*(\d+))?(?![0-9A-Za-z])/g;
    let cm;
    while ((cm = cre.exec(inner))) {
      const fam = cm[1];
      const a = Number(cm[2]);
      const b = cm[3] !== undefined ? Number(cm[3]) : a;
      if (!Number.isFinite(a) || !Number.isFinite(b) || b < a || b - a > 80) { continue; }
      for (let n = a; n <= b; n++) { add(fam, n); }
    }
  }
  return out;
}

function noUrlReason(text) {
  if (/Link not kept/i.test(text)) { return 'link non conservato nella fonte ("Link not kept")'; }
  const cited = /as cited in\s+([SDEFGHK]\d+)/i.exec(text);
  if (cited) { return 'citato in ' + cited[1] + ' (nessun URL proprio)'; }
  return 'nessun URL nel testo della fonte';
}

// ---------------------------------------------------------------------------
// 1. fonti.json — every source bullet in the eight study files.
// ---------------------------------------------------------------------------
export function buildFonti(read) {
  const fonti = [];
  const famiglie = {};
  for (const file of SOURCE_FILES) {
    const lines = read(file).split(/\r?\n/);
    lines.forEach((line) => {
      const m = /^- \*\*([SDEFGHK]\d+)\*\* (.+)$/.exec(line);
      if (!m) { return; }
      const id = m[1];
      const testo = m[2].trim();
      const urls = extractUrls(testo);
      const fam = id.replace(/\d+$/, '');
      famiglie[fam] = (famiglie[fam] || 0) + 1;
      fonti.push({
        id,
        famiglia: fam,
        file,
        testo,
        url: urls,
        senza_url: urls.length === 0,
        motivo_senza_url: urls.length === 0 ? noUrlReason(testo) : null,
        letto_il: parseAccessedDate(testo)
      });
    });
  }
  return {
    schema: 'fonti-v1',
    generato_da: 'agente/costruisci-dati.mjs',
    nota: 'Mirror delle sezioni Sources dei file di studio. Non modificare a mano: rigenerare con node agente/costruisci-dati.mjs. I campi titolo/editore/data restano nel testo verbatim della fonte.',
    totale: fonti.length,
    famiglie,
    famiglie_non_ancora_popolate: ['W'],
    fonti
  };
}

// ---------------------------------------------------------------------------
// 2. serie.json — claims table, 21 indicators, 10 key numbers.
// ---------------------------------------------------------------------------
function splitRow(line) {
  return line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

export function parseClaims(causeText) {
  const start = causeText.indexOf('## Part 1.');
  if (start < 0) { throw new Error('cause-profonde.md: Part 1 heading not found'); }
  const next = causeText.indexOf('\n## Part 2.', start);
  const section = causeText.slice(start, next > start ? next : undefined);
  const rows = [];
  for (const line of section.split(/\r?\n/)) {
    if (!/^\|\s*\d+\s*\|/.test(line)) { continue; }
    const c = splitRow(line);
    if (c.length < 5) { throw new Error('cause-profonde.md Part 1: malformed row: ' + line.slice(0, 80)); }
    const verdictRaw = c[3];
    const verdictToken = verdictRaw.replace(/\*\*/g, '').split('(')[0].trim();
    const fonti = extractCodes(c[4]);
    const partA = [...new Set(Array.from(c[4].matchAll(/Part\s+A\d+(?:\.\d+)?(?:\s*,\s*A?\d+(?:\.\d+)?)*/gi)).map((m) => m[0].replace(/\s+/g, ' ').trim()))];
    const nonCodificate = [];
    if (partA.length) {
      nonCodificate.push('Parte A di debug-dati.md (nessun codice fonte): ' + partA.join(', '));
    }
    if (fonti.length === 0 && nonCodificate.length === 0) {
      nonCodificate.push(c[4] || 'nessuna fonte indicata nella tabella');
    }
    rows.push({
      numero: Number(c[0]),
      affermazione: c[1],
      cosa_dice_il_record: c[2],
      verdetto: verdictToken,
      verdetto_testo: verdictRaw,
      fonti_testo: c[4],
      fonti,
      fonti_non_codificate: nonCodificate
    });
  }
  return rows;
}

export function parseIndicators(solutionText) {
  const start = solutionText.indexOf('## 6.');
  const end = solutionText.indexOf('## 7.', start);
  if (start < 0 || end < 0) { throw new Error('the-solution.md: §6 metrics section not found'); }
  const section = solutionText.slice(start, end);
  const rows = [];
  let i = 0;
  for (const line of section.split(/\r?\n/)) {
    if (!line.startsWith('|')) { continue; }
    i++;
    if (i <= 2) { continue; } // header + separator
    const c = splitRow(line);
    if (c.length < 4 || !c[0]) { continue; }
    const id = 'S' + String(rows.length + 1).padStart(2, '0');
    const oggi = c[1];
    const fonti = extractCodes(oggi);
    rows.push({
      id,
      nome: c[0],
      oggi,
      fonte_descrittiva: c[2],
      frequenza: c[3],
      fonti,
      ha_codice_fonte: fonti.length > 0
    });
  }
  return rows;
}

// Curated key numbers: every text uses only facts present in the study files;
// every number token and every source code is checked against the study.
export const NUMERI_CHIAVE = [
  {
    posizione: 1,
    titolo: 'Popolazione residente',
    testo: '7,314 residenti al 1º gennaio 2026 (ISTAT).',
    anno: 2026,
    etichetta: 'FOUND',
    fonti: ['S2']
  },
  {
    posizione: 2,
    titolo: 'Bambini e ragazzi (3–18 anni)',
    testo: '1,086 nel 2026, in calo del 28% rispetto a 1,513 nel 2011.',
    anno: 2026,
    etichetta: 'FOUND',
    fonti: ['S2', 'E21']
  },
  {
    posizione: 3,
    titolo: 'Reddito medio dichiarato',
    testo: '€16,182 (2024) contro €20,525 in provincia di Caserta.',
    anno: 2024,
    etichetta: 'FOUND',
    fonti: ['S7']
  },
  {
    posizione: 4,
    titolo: 'Occupazione (15+)',
    testo: '36.0% nel 2023; stessa serie ISTAT: provincia 40.9%, Campania 40.0% (divario 4.9 punti).',
    anno: 2023,
    etichetta: 'FOUND',
    fonti: ['S8', 'K1']
  },
  {
    posizione: 5,
    titolo: 'Raccolta differenziata',
    testo: '58.77% nel 2025.',
    anno: 2025,
    etichetta: 'FOUND',
    fonti: ['S12']
  },
  {
    posizione: 6,
    titolo: 'Rifiuti per abitante',
    testo: '571 kg nel 2025.',
    anno: 2025,
    etichetta: 'FOUND',
    fonti: ['S12']
  },
  {
    posizione: 7,
    titolo: 'Screening oncologici (ASL Caserta, 2024)',
    testo: 'Mammella 30.21%, colon-retto 27.93%.',
    anno: 2024,
    etichetta: 'FOUND',
    fonti: ['S49']
  },
  {
    posizione: 8,
    titolo: 'Beni confiscati',
    testo: '31 in totale (2023), di cui 11 elencati da Agrorinasce (2026).',
    anno: 2023,
    etichetta: 'FOUND',
    fonti: ['S91', 'S87']
  },
  {
    posizione: 9,
    titolo: 'Lavoratori sui beni confiscati',
    testo: '3 in un campione di 5 beni (2022); oggi sconosciuto.',
    anno: 2022,
    etichetta: 'FOUND',
    fonti: ['S88']
  },
  {
    posizione: 10,
    titolo: 'Progetti PNRR',
    testo: '10 progetti per €1,110,256.77; 5 segnati come completati.',
    anno: 2026,
    etichetta: 'FOUND',
    fonti: ['S83']
  }
];

export function buildSerie(read) {
  const cause = read('cause-profonde.md');
  const solution = read('the-solution.md');
  return {
    schema: 'serie-v1',
    generato_da: 'agente/costruisci-dati.mjs',
    nota: 'Mirror di cause-profonde.md Part 1 (affermazioni) e the-solution.md §6 (21 indicatori S01-S21), più 10 numeri chiave curati. Non modificare a mano: rigenerare con node agente/costruisci-dati.mjs.',
    affermazioni: parseClaims(cause),
    indicatori: parseIndicators(solution),
    numeri_chiave: NUMERI_CHIAVE
  };
}

// ---------------------------------------------------------------------------
// 3. domande.json — gaps from where-the-gaps-are.md + linked request templates.
// ---------------------------------------------------------------------------
export function parseGaps(gapsText, read) {
  const gaps = [];
  for (const line of gapsText.split(/\r?\n/)) {
    if (!/^\|\s*\d+\s*\|/.test(line)) { continue; }
    const c = splitRow(line);
    if (c.length < 5) { throw new Error('where-the-gaps-are.md: malformed gap row'); }
    const allText = c.join(' ');
    gaps.push({
      numero: Number(c[0]),
      gap: c[1],
      perche: c[2],
      chi: c[3],
      come_chiudere: c[4],
      fonti: extractCodes(allText),
      schede_richiesta: []
    });
  }
  // Link request templates from the index column "Riferimenti dello studio"
  // when it names "where-the-gaps-are.md n. X" (or X–Y).
  const readme = read('kit-comune-aperto/richieste/README.md');
  for (const line of readme.split(/\r?\n/)) {
    if (!/^\|\s*\d+\s*\|/.test(line)) { continue; }
    const c = splitRow(line);
    const schedaMatch = /\]\(([^)]+\.md)\)/.exec(c[1]);
    if (!schedaMatch) { continue; }
    const scheda = schedaMatch[1];
    const refs = c[c.length - 1];
    const m = /where-the-gaps-are\.md[^|]*?n\.\s*(\d+)(?:\s*[–\-]\s*(\d+))?/.exec(refs);
    if (!m) { continue; }
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (const g of gaps) {
      if (g.numero >= a && g.numero <= b && !g.schede_richiesta.includes(scheda)) {
        g.schede_richiesta.push(scheda);
      }
    }
  }
  return gaps;
}

export function buildDomande(read) {
  return {
    schema: 'domande-v1',
    generato_da: 'agente/costruisci-dati.mjs',
    nota: 'Domande aperte da where-the-gaps-are.md (tabella) con i codici fonte citati e le schede di richiesta collegate da kit-comune-aperto/richieste/README.md.',
    totale: undefined,
    domande: parseGaps(read('where-the-gaps-are.md'), read)
  };
}

// ---------------------------------------------------------------------------
// 4. 10-numeri.md — short sourced sheet generated from serie.json + fonti.json.
// ---------------------------------------------------------------------------
export const GENERATED_ON = '28 dicembre 2026';

// Display the study's numeric tokens in Italian style (7.314, 36,0%, 1.110.256,77)
// without changing the underlying serie.json values used by the token mirror.
export function toItalianNumbers(text) {
  return String(text).replace(/\d+(?:[.,]\d+)*/g, (token) => {
    if (/^\d+$/.test(token)) { return token; }
    // English grouped number (thousands comma, optional dot decimal): 7,314 → 7.314; 1,110,256.77 → 1.110.256,77
    if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(token)) {
      const parts = token.split('.');
      const grouped = parts[0].replace(/,/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return parts.length > 1 ? grouped + ',' + parts[1] : grouped;
    }
    // Already Italian grouped (dot thousands, optional comma decimal): keep.
    if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(token)) { return token; }
    // Already Italian decimal: keep.
    if (/^\d+,\d+$/.test(token)) { return token; }
    // English decimal: 36.0 → 36,0
    if (/^\d+\.\d+$/.test(token)) { return token.replace('.', ','); }
    return token;
  });
}

export function buildDieciNumeri(serie, fontiJson, gapTotale) {
  const byId = new Map(fontiJson.fonti.map((f) => [f.id, f]));
  const cited = [];
  const lines = [];
  lines.push('# Casapesenna in 10 numeri (con fonti)');
  lines.push('');
  lines.push('*Versione dei cittadini — scheda sintetica. Compilato dai file dello studio (26 dicembre 2026); generato il ' + GENERATED_ON + ' da `agente/costruisci-dati.mjs`; non modificare a mano. Ogni numero porta il codice fonte; numeri in formato italiano; i link completi sono in fondo.*');
  lines.push('');
  lines.push('| # | Numero | Etichetta | Fonti |');
  lines.push('|---|---|---|---|');
  for (const n of serie.numeri_chiave) {
    lines.push('| ' + n.posizione + ' | **' + n.titolo + ':** ' + toItalianNumbers(n.testo) + ' | ' + n.etichetta + ' | ' + n.fonti.map((c) => '[' + c + ']').join(' ') + ' |');
    for (const c of n.fonti) { if (!cited.includes(c)) { cited.push(c); } }
  }
  lines.push('');
  lines.push('## Fonti citate');
  lines.push('');
  for (const c of cited) {
    const f = byId.get(c);
    if (!f) { lines.push('- **[' + c + ']** (fonte mancante nel registro)'); continue; }
    const hasUrlInText = /https?:\/\//.test(f.testo);
    const urls = (!hasUrlInText && f.url.length) ? ' ' + f.url.join(' ; ') : '';
    lines.push('- **[' + c + ']** ' + f.testo + urls);
  }
  lines.push('');
  lines.push('## Cosa manca');
  lines.push('');
  lines.push('I ' + gapTotale + ' gap aperti sono in `dati/domande.json` (da `where-the-gaps-are.md`). I numeri del Comune (bilancio 2025, tempi di pagamento 126 giorni, proxy TARI/IMU) e i pendolari (946 su 1,480) hanno oggi una provenienza descrittiva in `debug-dati.md` A1–A3 (OpenBDAP via Delibo; verbale del Consiglio del 10 giugno 2026) ma nessun codice fonte nelle liste: sono segnalati in `dati/README.md` e non entrano in questi 10 numeri finché non hanno un codice.');
  lines.push('');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
export function buildAll(read) {
  const fonti = buildFonti(read);
  const serie = buildSerie(read);
  const domande = buildDomande(read);
  domande.totale = domande.domande.length;
  const dieci = buildDieciNumeri(serie, fonti, domande.totale);
  return { fonti, serie, domande, dieci };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const built = buildAll(read);
  const dir = path.join(ROOT, 'dati');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'fonti.json'), JSON.stringify(built.fonti, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'serie.json'), JSON.stringify(built.serie, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'domande.json'), JSON.stringify(built.domande, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dir, '10-numeri.md'), built.dieci, 'utf8');
  const noUrl = built.fonti.fonti.filter((f) => f.senza_url).length;
  console.log('dati/ built: ' + built.fonti.totale + ' sources (' + noUrl + ' without URL with reason), ' +
    built.serie.affermazioni.length + ' claims, ' + built.serie.indicatori.length + ' indicators, ' +
    built.serie.numeri_chiave.length + ' key numbers, ' + built.domande.domande.length + ' gaps');
}
