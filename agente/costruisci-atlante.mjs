// Builds atlante.html, a presentation-grade visual report of the Casapesenna study.
// Run: node agente/costruisci-atlante.mjs
// Inputs (read-only): dati/serie.json, dati/fonti.json, dati/domande.json,
// the-solution.md, cause-profonde.md. Output: atlante.html (single offline file).
// No number is typed by hand here without a build-time assertion that it is in dati/serie.json
// (or, for the targets and thresholds, in the-solution.md / cause-profonde.md).
// Every assertion failure stops the build with a non-zero exit code.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const OUT = path.join(ROOT, 'atlante.html');

const fail = (msg) => { console.error('costruisci-atlante: ' + msg); process.exit(1); };
const need = (text, sub, label) => { if (!String(text).includes(sub)) { fail(label + ' should contain ' + JSON.stringify(sub)); } };

function itNum(x, d = 0) {
  const s = Number(x).toFixed(d);
  const neg = s.startsWith('-');
  const parts = (neg ? s.slice(1) : s).split('.');
  const int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '\u2212' : '') + int + (parts[1] ? ',' + parts[1] : '');
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const srcLink = (id) => '<a class="src" href="#fonte-' + id + '" aria-label="Vai alla fonte ' + id + '">[' + id + ']</a>';
const src = (codes) => {
  const out = esc(codes).replace(/\[([A-Z]\d+)\]/g, (m, id) => srcLink(id));
  return /<a class="src"/.test(out) ? out : '<span class="src">' + esc(codes) + '</span>';
};
const digits = (s) => (String(s).replace(/\*\*/g, '').match(/\d+/g) || []);
const pctN = (v, max) => Math.max(0, Math.min(100, (v / max) * 100)).toFixed(2);
const pct = (v, max) => pctN(v, max) + '%';

// ---------------------------------------------------------------------------
// 1. Load data and assert every figure used below is in the evidence pack.
// ---------------------------------------------------------------------------
export function buildAtlante() {
  const serie = JSON.parse(fs.readFileSync(path.join(ROOT, 'dati', 'serie.json'), 'utf8'));
  const fonti = JSON.parse(fs.readFileSync(path.join(ROOT, 'dati', 'fonti.json'), 'utf8'));
  const domande = JSON.parse(fs.readFileSync(path.join(ROOT, 'dati', 'domande.json'), 'utf8'));
  const solution = fs.readFileSync(path.join(ROOT, 'the-solution.md'), 'utf8');
  const cause = fs.readFileSync(path.join(ROOT, 'cause-profonde.md'), 'utf8');

  const claim = (n) => serie.affermazioni.find((a) => a.numero === n);
  const rec = (n) => String(claim(n).cosa_dice_il_record).replace(/\*\*/g, '');
  const aff = (n) => String(claim(n).affermazione).replace(/\*\*/g, '');
  const key = (p) => String(serie.numeri_chiave.find((k) => k.posizione === p).testo);
  const keyFonti = (p) => (serie.numeri_chiave.find((k) => k.posizione === p).fonti || []).join(' ');
  const ind = Object.fromEntries(serie.indicatori.map((i) => [i.id, i]));

  // Key numbers (Italian sourced sheet) and the claims/indicators they mirror.
  need(key(1), '7,314 residenti', 'key 1'); need(key(1), '1º gennaio 2026', 'key 1'); need(keyFonti(1), 'S2', 'key 1 fonti');
  need(key(2), '1,086 nel 2026', 'key 2'); need(key(2), '28%', 'key 2'); need(key(2), '1,513 nel 2011', 'key 2'); need(keyFonti(2), 'S2', 'key 2 fonti'); need(keyFonti(2), 'E21', 'key 2 fonti');
  need(key(3), '€16,182 (2024)', 'key 3'); need(key(3), '€20,525', 'key 3'); need(keyFonti(3), 'S7', 'key 3 fonti');
  need(key(4), '36.0% nel 2023', 'key 4'); need(key(4), '40.9%', 'key 4'); need(key(4), '40.0%', 'key 4'); need(key(4), '4.9 punti', 'key 4');
  need(key(5), '58.77% nel 2025', 'key 5'); need(keyFonti(5), 'S12', 'key 5 fonti');
  need(key(6), '571 kg nel 2025', 'key 6'); need(keyFonti(6), 'S12', 'key 6 fonti');
  need(key(7), '30.21%', 'key 7'); need(key(7), '27.93%', 'key 7'); need(keyFonti(7), 'S49', 'key 7 fonti');
  need(key(8), '31 in totale (2023)', 'key 8'); need(key(8), '11 elencati da Agrorinasce (2026)', 'key 8'); need(keyFonti(8), 'S91', 'key 8 fonti'); need(keyFonti(8), 'S87', 'key 8 fonti');
  need(key(9), '3 in un campione di 5 beni (2022)', 'key 9'); need(keyFonti(9), 'S88', 'key 9 fonti');
  need(key(10), '10 progetti per €1,110,256.77', 'key 10'); need(key(10), '5 segnati come completati', 'key 10'); need(keyFonti(10), 'S83', 'key 10 fonti');

  need(rec(7), '6,869 (2021)', 'claim 7'); need(rec(7), '7,314', 'claim 7'); need(rec(7), 'fell 28%', 'claim 7');
  need(rec(7), '1,513 (2011)', 'claim 7'); need(rec(7), '1,086 (2026)', 'claim 7');
  need(rec(1), '36.0%', 'claim 1'); need(rec(1), 'aged 15+', 'claim 1'); need(rec(1), '40.9%', 'claim 1'); need(rec(1), '40.0%', 'claim 1');
  need(rec(1), '14.6%', 'claim 1'); need(rec(1), '11.3%', 'claim 1'); need(rec(1), '57.8%', 'claim 1'); need(rec(1), '53.9%', 'claim 1'); need(rec(1), '4.9 points, not 15', 'claim 1');
  need(rec(8), '1 km', 'claim 8'); need(rec(8), '6\u20137 km', 'claim 8'); need(rec(8), '19-town', 'claim 8'); need(rec(8), '225,000', 'claim 8');
  need(rec(8), '946', 'claim 8'); need(rec(8), '46 of 1,480', 'claim 8');
  need(rec(10), '5 assets, 3 valued, 3 jobs', 'claim 10'); need(rec(10), '31', 'claim 10'); need(rec(10), '11', 'claim 10');
  need(ind.S11.oggi, '606', 'S11'); need(ind.S11.oggi, '[S111]', 'S11');
  need(ind.S12.oggi, 'not published', 'S12'); need(ind.S13.oggi, 'not published', 'S13');
  need(ind.S16.oggi, '€5.8m', 'S16'); need(ind.S16.oggi, '€4.7m', 'S16'); need(ind.S16.oggi, '€3.3m', 'S16'); need(ind.S16.oggi, '28%', 'S16'); need(ind.S16.oggi, '€6.4m', 'S16');
  need(ind.S17.oggi, 'not published', 'S17'); need(ind.S17.oggi, '€2.8m of €5.8m', 'S17'); need(ind.S17.oggi, 'inferred', 'S17');
  need(ind.S18.oggi, '126 days (2025; law 30 days)', 'S18');
  need(ind.S06.oggi, 'none found', 'S06'); need(ind.S07.oggi, 'documents requested', 'S07'); need(ind.S07.oggi, '[S95]', 'S07'); need(ind.S07.oggi, 'Feb 2026', 'S07');
  need(ind.S08.oggi, '31 total (2023)', 'S08'); need(ind.S08.oggi, '11 listed', 'S08');
  need(ind.S09.oggi, '3 in a 5-asset sample (2022)', 'S09');
  need(ind.S10.oggi, '10 projects for €1,110,256.77', 'S10'); need(ind.S10.oggi, '5 marked completed', 'S10');

  // Targets, thresholds and gates: must exist in the study files.
  need(solution, '24 months: 65% or more', 'the-solution.md target'); need(solution, '48 months: 72\u201375%', 'the-solution.md target');
  need(solution, 'uptake of 45\u201350%', 'the-solution.md target');
  need(solution, 'Separate collection below 63%', 'the-solution.md gate'); need(solution, 'screening below 35%', 'the-solution.md gate');
  need(solution, 'Separate collection below 65%', 'the-solution.md gate'); need(solution, 'screening below 50%', 'the-solution.md gate');
  need(cause, '126 days', 'cause-profonde.md'); need(cause, '30 days by law', 'cause-profonde.md');
  need(cause, 'under 60 days', 'cause-profonde.md guardrail');
  need(cause, 'Own taxes **€3.3m** (28% of all revenue', 'cause-profonde.md budget');
  need(cause, 'capital revenue was €5.9m', 'cause-profonde.md capital revenue');
  need(cause, '75.03%', 'cause-profonde.md San Cipriano'); need(solution, 'San Cipriano and Capodrise reach 75%', 'the-solution.md San Cipriano');
  need(cause, '€4.3m', 'cause-profonde.md waste cost'); need(cause, '40% of all spending', 'cause-profonde.md waste cost');
  need(solution, '10 June 2026', 'the-solution.md council minutes');
  need(cause, '**85% or more**', 'cause-profonde.md money test'); need(cause, 'average payment delay', 'cause-profonde.md money test');
  need(cause, '3 km away', 'cause-profonde.md temporary school site');

  // -------------------------------------------------------------------------
  // 2. Values, all cross-checked above.
  // -------------------------------------------------------------------------
  const N = {
    pop2026: 7314, pop2021: 6869, kids2011: 1513, kids2026: 1086, pupils: 606,
    incomeTown: 16182, incomeProv: 20525,
    empTown: 36.0, empProv: 40.9, empCam: 40.0, empGap: 4.9,
    unempTown: 14.6, unempProv: 11.3, inactTown: 57.8, inactProv: 53.9,
    workers: 1480, commute: 946, inside: 1480 - 946, outsideCampania: 46,
    wastePct: 58.77, wasteKg: 571,
    breast: 30.21, bowel: 27.93,
    assetsTotal: 31, assetsListed: 11,
    pnrrProjects: 10, pnrrDone: 5, pnrrTotal: 1110256.77,
    payDays: 126, payLaw: 30, payTarget: 60,
    revenue: 5.8, spending: 4.7, own: 3.3, debt: 6.4, capital: 5.9, proxyCash: 2.8,
    wasteTarget24: 65, wasteStop24: 63, wasteMin48: 72, wasteMax48: 75,
    wasteFail60: 65, screenTargetMin: 45, screenTargetMax: 50, screenStop24: 35, screenFail60: 50
  };
  // Shares derived from their inputs and checked against the study wording (28% of all revenue, 48% cash proxy).
  N.ownShare = Math.round(N.own / (N.revenue + N.capital) * 100);
  N.proxy = Math.round(N.proxyCash / N.revenue * 100);
  if (N.ownShare !== 28 || N.proxy !== 48) {
    throw new Error('atlante: derived budget/proxy share no longer matches the 28% / 48% wording checked against the study');
  }
  const kidsDelta = ((N.kids2026 - N.kids2011) / N.kids2011) * 100;
  const popDelta = ((N.pop2026 - N.pop2021) / N.pop2021) * 100;
  const incomeGap = N.incomeTown - N.incomeProv;
  const incomeGapPct = (incomeGap / N.incomeProv) * 100;
  const commuteShare = (N.commute / N.workers) * 100;
  const insideShare = (N.inside / N.workers) * 100;
  if (Math.round(kidsDelta * 10) / 10 !== -28.2) { fail('children change does not compute as -28.2%'); }
  if (Math.round(popDelta * 10) / 10 !== 6.5) { fail('population change does not compute as +6.5%'); }
  if (N.assetsTotal - N.assetsListed !== 20) { fail('assets not listed should be 20'); }
  if (N.inside !== 534) { fail('inside workers should be 534'); }

  // -------------------------------------------------------------------------
  // 3. Italian translations of the 13 public claims shown (personal starting leads #2-#4 and the withdrawn local-saying row #6 are not shown; numbers checked token by token).
  // -------------------------------------------------------------------------
  const CAT = {
    wrong: { label: 'Sbagliato', plural: 'Sbagliate', cls: 'wrong' },
    partly: { label: 'In parte', plural: 'In parte', cls: 'partly' },
    unconfirmed: { label: 'Non confermato', plural: 'Non confermate', cls: 'unconfirmed' }
  };
  const catOf = (v) => {
    if (/^WRONG/.test(v)) { return 'wrong'; }
    if (/^NOT CONFIRMED/.test(v)) { return 'unconfirmed'; }
    if (/^PARTLY/.test(v)) { return 'partly'; }
    fail('unknown verdict: ' + v);
  };
  const CLAIMS_IT = {
    1: {
      stmt: '\u00abLa nostra gente \u00e8 pigra / 3 adulti su 5 non lavorano.\u00bb (modo di dire comune, alimentato anche da una nostra vecchia formulazione)',
      verdict: 'Il numero \u00e8 giusto; et\u00e0 e divario sbagliati.',
      record: 'Il tasso di occupazione \u00e8 36,0% (2023), ma copre le persone di 15 anni e pi\u00f9, studenti e pensionati compresi. Sulla stessa serie: provincia 40,9%, Campania 40,0%. Disoccupazione: 14,6% contro 11,3% in provincia. Inattivit\u00e0: 57,8% contro 53,9%. Il divario \u00e8 reale ma \u00e8 di 4,9 punti, non di 15.'
    },
    5: {
      stmt: '\u00abLa scuola media si chiama \u201cGiovanni XXIII\u201d.\u00bb (nome usato in paese)',
      verdict: 'Nessun atto pubblico con quel nome.',
      record: 'La scuola si chiama \u201cPascoli\u201d (CEMM89601E): \u00e8 il nome nel registro nazionale delle scuole (Scuola in Chiaro) e sul sito della scuola, e il Comune lo conferma in Consiglio. \u201cGiovanni XXIII\u201d non \u00e8 stato trovato nei documenti pubblici.'
    },
    7: {
      stmt: '\u00abIl paese si sta spopolando.\u00bb',
      verdict: 'Sbagliato per il totale; vero per i giovani.',
      record: 'La popolazione totale \u00e8 cresciuta: 6.869 (2021) \u2192 7.314 (1\u00ba gennaio 2026). Ma bambini e ragazzi di 3\u201318 anni sono calati del 28%: 1.513 (2011) \u2192 1.086 (2026).'
    },
    8: {
      stmt: '\u00abIl paese \u00e8 remoto e isolato.\u00bb',
      verdict: 'Sbagliato come isolamento; restano limiti di mobilit\u00e0 per chi non guida.',
      record: '\u00c8 a 1 km dalla stazione di Albanova, a 6-7 km da Aversa, dentro un\u2019area di 19 comuni con circa 225.000 persone. 946 residenti si spostano ogni giorno per lavoro; solo 46 su 1.480 lavorano fuori dalla Campania.'
    },
    9: {
      stmt: '\u00abIl paese \u00e8 in dissesto finanziario.\u00bb',
      verdict: 'Sbagliato per il dissesto; la tensione finanziaria \u00e8 reale.',
      record: 'Il dissesto del 2012 si \u00e8 chiuso il 23 gennaio 2017; non esiste una procedura attiva. Il \u201cdeficit\u201d citato da un sito terzo veniva da cifre di previsione e non \u00e8 una prova di debito. Ma i ritardi di pagamento e l\u2019anticipazione di tesoreria sono reali.'
    },
    10: {
      stmt: '\u00abIl paese ha 3 posti di lavoro sui beni confiscati.\u00bb',
      verdict: 'Un campione, non un totale.',
      record: 'Viene da un campione del 2022: 5 beni, 3 con attivit\u00e0, 3 lavoratori. Il paese ha 31 immobili confiscati; Agrorinasce ne elenca 11; il numero totale di lavoratori oggi non \u00e8 stato trovato.'
    },
    11: {
      stmt: '\u00abI 2,5 milioni di euro del Ministero per la scuola sono confermati.\u00bb',
      verdict: 'Il decreto di finanziamento non \u00e8 stato trovato.',
      record: 'Nel 2021 una testata locale citava il sindaco dell\u2019epoca. Il decreto di finanziamento non \u00e8 stato trovato. Una voce separata dei lavori comunali riporta \u20ac1.376.340 in fase di progettazione; non \u00e8 confermato che sia lo stesso progetto. Costo finale: non trovato.'
    },
    12: {
      stmt: '\u00abNon ci sono gruppi locali e la gente non partecipa.\u00bb',
      verdict: 'Sbagliato come affermazione; quanto sia profonda la partecipazione non si sa.',
      record: 'Il paese ha 21 associazioni; alle elezioni di giugno 2024 l\u2019affluenza \u00e8 stata dell\u201984,25%. Non sono stati trovati un\u2019indagine comunale, un bilancio partecipativo n\u00e9 un patto di collaborazione. L\u2019affluenza non \u00e8 fiducia.'
    },
    13: {
      stmt: '\u00abLo Stato ha abbandonato il paese.\u00bb',
      verdict: 'Lento e distante, non assente.',
      record: 'Tribunali, DDA, Commissario per la bonifica, ASL, ARPAC, ministeri e Agrorinasce sono tutti presenti negli atti. Spesso sono lenti e silenziosi. I comuni vicini della stessa provincia fanno meglio su alcuni servizi.'
    },
    14: {
      stmt: '\u00abIl paese ha 7.427 abitanti\u00bb contro \u00ab7.314 abitanti\u00bb.',
      verdict: 'Possono essere giusti entrambi.',
      record: '7.427 \u00e8 la cifra usata nei dati rifiuti del 2025; 7.314 \u00e8 il dato ISTAT al 1\u00ba gennaio 2026. Date e fonti diverse. Non vanno sommati insieme.'
    },
    15: {
      stmt: '\u00abLa scuola \u00e8 stata costruita negli anni 1960\u00bb contro \u00abnegli anni 1970\u00bb.',
      verdict: 'Nessun documento primario.',
      record: 'Nella stessa risposta del Consiglio, il sindaco ha detto 1960 e l\u2019assessore alla scuola 1970. Non \u00e8 stato trovato un documento primario.'
    },
    16: {
      stmt: '\u00abIl dissesto del 2012 \u00e8 stato solo colpa del clan.\u00bb',
      verdict: 'Clan e finanze locali insieme.',
      record: 'Il Consiglio \u00e8 stato sciolto per infiltrazioni mafiose nel 2012. Lo stesso atto mostra un disavanzo 2011 di 4,190 milioni di euro, debiti fuori bilancio per 3,792 milioni di euro e l\u2019incapacit\u00e0 di riscuotere entrate.'
    },
    17: {
      stmt: '\u00abLa scuola ha 278 alunni in 17 classi\u00bb contro \u00ab12 classi e 182 alunni\u00bb.',
      verdict: 'Non usare nessuno dei due come serie storica.',
      record: 'Le cifre vengono da pagine e anni diversi. Il Ministero contava 218 alunni nel 2024/25. La pagina attuale della scuola parla di 12 classi e 182 alunni. Non si pu\u00f2 costruire una serie unica.'
    }
  };

  // Personal starting leads (rows 2-4: the author's own memories, given as investigation
  // prompts) are not public claims and are not shown in this presentation page.
  // Row 6 (the local saying "Costa brutta") was removed from this page at the author's
  // request; it stays in the study record and in the evidence pack.
  const EXCLUDED_CLAIMS = new Set([2, 3, 4, 6]);
  for (const n of EXCLUDED_CLAIMS) {
    if (!serie.affermazioni.some((a) => a.numero === n)) { fail('expected excluded row ' + n + ' in serie.json'); }
  }
  const claims = serie.affermazioni.filter((c) => !EXCLUDED_CLAIMS.has(c.numero)).map((c) => {
    const it = CLAIMS_IT[c.numero];
    if (!it) { fail('missing Italian copy for claim ' + c.numero); }
    const allowed = new Set([
      ...digits(aff(c.numero)), ...digits(rec(c.numero)), ...digits(c.verdetto_testo)
    ]);
    const used = digits(it.stmt + ' ' + it.verdict + ' ' + it.record);
    for (const k of used) {
      if (!allowed.has(k)) { fail('claim ' + c.numero + ': number token ' + k + ' is not in the study record'); }
    }
    const cat = catOf(c.verdetto);
    return { n: c.numero, cat, ...it, fonti: c.fonti_testo };
  }).sort((a, b) => a.n - b.n);
  if (claims.length !== 13) { fail('expected 13 public claims, got ' + claims.length); }
  const catCount = { wrong: 0, partly: 0, unconfirmed: 0 };
  claims.forEach((c) => { catCount[c.cat]++; });
  if (catCount.wrong !== 4 || catCount.partly !== 7 || catCount.unconfirmed !== 2) { fail('unexpected verdict counts'); }

  // -------------------------------------------------------------------------
  // 4. Indicator matrix: every one of the 21 indicators, classified honestly.
  // -------------------------------------------------------------------------
  const IND_NAMES_IT = {
    S01: 'Raccolta differenziata', S02: 'Rifiuti per abitante', S03: 'Ritiri saltati',
    S04: 'Costo rifiuti per abitante', S05: 'Screening mammella / colon-retto',
    S06: 'Pozzi testati, risultati pubblicati', S07: 'Stato ex-FS Albanova',
    S08: 'Beni confiscati in uso', S09: 'Lavoratori sui beni confiscati',
    S10: 'Progetti PNRR finiti', S11: 'Alunni', S12: 'Alunni alle superiori e in 2\u00aa',
    S13: 'Abbandono scolastico comunale', S14: 'Reddito medio', S15: 'Occupazione 15+',
    S16: 'Bilancio comunale', S17: 'Riscossione TARI e IMU', S18: 'Tempo di pagamento ai fornitori',
    S19: 'Fiducia nel Comune', S20: 'Test lettere di sollecito', S21: 'Registro bug: chiusi nei tempi'
  };
  const indicatori = serie.indicatori.map((i) => {
    let status;
    if (i.ha_codice_fonte) { status = 'code'; }
    else if (/^(not published|not tested|none found|no town survey)/.test(i.oggi)) { status = 'gap'; }
    else { status = 'nocode'; }
    return { ...i, nameIt: IND_NAMES_IT[i.id] || i.nome, status };
  });
  const indCount = { code: 0, nocode: 0, gap: 0 };
  indicatori.forEach((i) => { indCount[i.status]++; });
  if (indicatori.length !== 21 || indCount.code !== 10 || indCount.nocode !== 3 || indCount.gap !== 8) {
    fail('unexpected indicator classification: ' + JSON.stringify(indCount));
  }
  const FREQ_IT = { 'Monthly': 'mensile', 'Yearly': 'annuale', 'Every 6 months': 'ogni 6 mesi', 'Every 2 years': 'ogni 2 anni', 'When done': 'quando fatto', 'Once (2027)': 'una volta (2027)' };
  for (const i of indicatori) {
    if (i.frequenza && !FREQ_IT[i.frequenza]) { throw new Error('atlante: unmapped indicator frequency: ' + i.frequenza); }
  }
  const freqText = Object.keys(FREQ_IT).filter((f) => indicatori.some((i) => i.frequenza === f)).map((f) => FREQ_IT[f]).join(', ');

  // -------------------------------------------------------------------------
  // 5. Open questions (16 gaps) in Italian, count checked against domande.json.
  // -------------------------------------------------------------------------
  const GAPS_IT = [
    'Bilancio comunale ufficiale (preventivo, consuntivo), debito, \u00abdebiti fuori bilancio\u00bb',
    'Tasso di riscossione dei tributi (riscossione), TARI',
    'Pianta organica (dotazione organica), posti coperti e vacanti, ruoli apicali',
    'Commissari, dissesto o crisi del Consiglio',
    'Fondi regionali, FSC, POR, POC e risorse non spese',
    'Richieste di condono edilizio, ordinanze di costruire, ordinanze di demolizione',
    'I 20 beni confiscati fuori dall\u2019elenco di Agrorinasce (31 nel 2023, 11 elencati)',
    'Se i posti di lavoro dei beni confiscati sono andati ai residenti',
    'Decessi e tumori a livello comunale dopo il 2011',
    'Qualit\u00e0 dell\u2019aria comunale e incendi locali',
    'Contaminazione delle falde e ex-FS Albanova: cause, proprietario, stato della bonifica',
    'Imprese per comune, andamento 5\u201310 anni, maggiori datori di lavoro',
    'Pendolari verso Aversa e Napoli; passeggeri della stazione di Albanova',
    'Abbandono scolastico; progetti giovani (Servizio civile, \u00abGiovani in Comune\u00bb); vita online dei giovani',
    'I 30.000 euro del 2013 per il controllo incendi (fondo per comune)',
    '\u00abFabbrica delle idee\u00bb, area \u00abAversa\u2013Acerra\u00bb, promesse di trasporto \u00abCasapesenna\u2013Aversa\u00bb'
  ];
  if (domande.domande.length !== 16 || GAPS_IT.length !== 16 || domande.totale !== 16) { fail('expected 16 open questions'); }
  // Token check for the one numbered gap against the source list.
  for (const k of digits(GAPS_IT.join(' '))) {
    const srcText = domande.domande.map((d) => d.gap).join(' ');
    if (!digits(srcText).includes(k)) { fail('gap translation introduces number ' + k + ' not in dati/domande.json'); }
  }

  // -------------------------------------------------------------------------
  // 6. Sources breakdown.
  // -------------------------------------------------------------------------
  const famEntries = Object.entries(fonti.famiglie).sort((a, b) => b[1] - a[1]);
  const famSum = famEntries.reduce((a, [, v]) => a + v, 0);
  if (fonti.totale !== 336 || fonti.fonti.length !== 336 || famSum !== 336) { fail('source totals are not 336'); }
  const senzaUrl = fonti.fonti.filter((f) => f.senza_url).length;
  const lettoIl = fonti.fonti.filter((f) => f.letto_il).length;
  if (senzaUrl !== 10 || lettoIl !== 33) { fail('unexpected source metadata counts'); }

  // Full source list (section 08, collapsible): one item per source, grouped by family.
  // URLs are cut out: the page stays offline, and the verifier forbids http(s) links in the file.
  const cleanSrc = (t) => {
    const i = t.search(/https?:\/\//);
    let s = i >= 0 ? t.slice(0, i) : t;
    s = s.replace(/\[\s*\]/g, '').replace(/\s+/g, ' ').replace(/[\s;,:\u2013\u2014-]+$/, '').trim();
    return s;
  };
  const srcMarkup = (t) => esc(cleanSrc(t))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const srcByFam = {};
  for (const f of fonti.fonti) { (srcByFam[f.famiglia] = srcByFam[f.famiglia] || []).push(f); }
  let srcCount = 0;
  const srcFamilies = famEntries.map(([k, v]) => {
    const list = (srcByFam[k] || []).slice().sort((a, b) => parseInt(a.id.slice(1), 10) - parseInt(b.id.slice(1), 10));
    if (list.length !== v) { fail('source list family count differs from fonti.json: ' + k); }
    const items = list.map((f) => {
      srcCount++;
      if (!cleanSrc(f.testo)) { fail('empty source text for ' + f.id); }
      const noUrl = f.senza_url && f.motivo_senza_url
        ? ' <span class="srcnourl">senza URL: ' + esc(f.motivo_senza_url) + '</span>'
        : '';
      return '<li id="fonte-' + esc(f.id) + '"><span class="src">[' + esc(f.id) + ']</span> ' + srcMarkup(f.testo) + noUrl + '</li>';
    }).join('');
    return '<div class="srcfam"><h3><span class="famlet">' + esc(k) + '</span> ' + v + ' fonti</h3><ul class="srcitems">' + items + '</ul></div>';
  }).join('');
  if (srcCount !== 336 || srcCount !== fonti.totale) { fail('source list should contain all 336 sources, got ' + srcCount); }
  if (/https?:\/\//i.test(srcFamilies)) { fail('source list still contains a URL'); }

  // -------------------------------------------------------------------------
  // 7. Small chart builders (plain HTML + CSS, no libraries, no SVG needed).
  // -------------------------------------------------------------------------
  const barRow = (label, value, display, max, tone = '') => (
    '<div class="brow"><span class="blabel">' + esc(label) + '</span>' +
    '<span class="btrack"><span class="bfill ' + tone + '" style="width:' + pct(value, max) + '"></span></span>' +
    '<span class="bval">' + esc(display) + '</span></div>'
  );
  const gauge = (opts) => {
    // opts: {label, value, display, max, band:[min,max]|null, ticks:[{at,kind,label}] }
    const band = opts.band
      ? '<span class="gband" style="left:' + pct(opts.band[0], opts.max) + ';width:' + pctN(opts.band[1] - opts.band[0], opts.max) + '%"></span>'
      : '';
    const ticks = (opts.ticks || []).map((t) => (
      '<span class="gtick ' + t.kind + '" style="left:' + pct(t.at, opts.max) + '"></span>'
    )).join('');
    return '<div class="gauge" role="img" aria-label="' + esc(opts.aria) + '">' +
      '<div class="gtrack">' + band + '<span class="gfill ' + (opts.tone || '') + '" style="width:' + pct(opts.value, opts.max) + '"></span>' + ticks + '</div>' +
      '<div class="gscale"><span>0%</span><span>' + opts.max + '%</span></div></div>';
  };
  const waffle = (total, on, label, tone = 'warm') => {
    let s = '';
    for (let i = 0; i < total; i++) {
      s += '<span class="sq' + (i < on ? ' on' : '') + '"></span>';
    }
    return '<div class="waffle ' + tone + '" role="img" aria-label="' + esc(label) + '">' + s + '</div>';
  };

  // -------------------------------------------------------------------------
  // 8. Sections.
  // -------------------------------------------------------------------------
  const hero = `
<section class="hero" id="top">
  <div class="wrap">
    <p class="kicker">Atlante civico <span class="dot">\u00b7</span> dati pubblici <span class="dot">\u00b7</span> 31 dicembre 2026</p>
    <h1>Casapesenna<br><em>in numeri</em></h1>
    <p class="lede">Un ritratto del paese costruito solo con dati pubblici e fonti citate: ${fonti.totale} fonti, ${indicatori.length} indicatori seguiti, ${claims.length} luoghi comuni verificati uno per uno, ${GAPS_IT.length} domande ancora senza risposta.</p>
    <div class="hero-stats">
      <div class="hstat"><span class="hn">${itNum(N.pop2026)}</span><span class="hl">abitanti<br>${src('[S2]')} 1\u00ba gennaio 2026</span></div>
      <div class="hstat"><span class="hn">${itNum(N.kids2026)}</span><span class="hl">bambini e ragazzi 3\u201318 anni<br>${src('[S2] [E21]')} \u221228% dal 2011</span></div>
      <div class="hstat"><span class="hn">\u20ac${itNum(N.incomeTown)}</span><span class="hl">reddito medio dichiarato<br>${src('[S7]')} 2024</span></div>
      <div class="hstat"><span class="hn">${N.assetsTotal}</span><span class="hl">beni confiscati<br>${src('[S91]')} 2023</span></div>
    </div>
    <p class="hero-note">Nessun numero \u00e8 stato inventato: ogni cifra viene dai file dello studio o \u00e8 una somma, differenza o divisione calcolata da quei numeri, marcata \u00abcalcolato\u00bb. Ogni cifra porta il suo codice fonte ${src('[S12]')}; il codice rimanda alla fonte pubblica registrata per quel numero.</p>
  </div>
</section>`;

  const secSintesi = `
<section class="sec" id="sintesi" aria-labelledby="h-sintesi">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">01</span><div><h2 id="h-sintesi">Cinque cose che i dati dicono</h2><p class="dek">La sintesi in trenta secondi. Ogni punto apre il capitolo con i grafici e le fonti.</p></div></div>
    <ol class="takeaways">
      <li class="takeaway reveal">
        <span class="tk-num">01</span>
        <span class="tk-tag">Persone</span>
        <h3>La popolazione cresce, i bambini calano.</h3>
        <p>${itNum(N.pop2021)} residenti nel 2021 \u2192 ${itNum(N.pop2026)} al 1\u00ba gennaio 2026. Bambini e ragazzi 3\u201318 anni: ${itNum(N.kids2011)} nel 2011 \u2192 ${itNum(N.kids2026)} nel 2026 (\u221228%). ${src('[F15] [E19] [S2] [E21]')}</p>
        <a class="tk-link" href="#persone">Apri Persone</a>
      </li>
      <li class="takeaway reveal">
        <span class="tk-num">02</span>
        <span class="tk-tag">Lavoro e reddito</span>
        <h3>Il reddito resta sotto la provincia.</h3>
        <p>Reddito medio dichiarato: \u20ac${itNum(N.incomeTown)} nel 2024 contro \u20ac${itNum(N.incomeProv)} in provincia (\u2212${Math.abs(incomeGapPct).toFixed(1).replace('.', ',')}%, calcolato). Occupazione 15+: ${itNum(N.empTown, 1)}% contro ${itNum(N.empProv, 1)}%. ${src('[S7] [S8] [K1]')}</p>
        <a class="tk-link" href="#lavoro">Apri Lavoro e reddito</a>
      </li>
      <li class="takeaway reveal">
        <span class="tk-num">03</span>
        <span class="tk-tag">Rifiuti e salute</span>
        <h3>Due obiettivi ancora lontani.</h3>
        <p>Raccolta differenziata al ${itNum(N.wastePct, 2)}% nel 2025 (${itNum(N.wasteKg)} kg per abitante); obiettivo ${N.wasteTarget24}% entro 24 mesi. Screening: mammella ${itNum(N.breast, 2)}%, colon-retto ${itNum(N.bowel, 2)}%; obiettivo ${N.screenTargetMin}\u2013${N.screenTargetMax}% in 12\u201324 mesi. ${src('[S12] [S49]')}</p>
        <a class="tk-link" href="#servizi">Apri Rifiuti e salute</a>
      </li>
      <li class="takeaway reveal">
        <span class="tk-num">04</span>
        <span class="tk-tag">Beni e conti</span>
        <h3>${N.assetsTotal} beni confiscati, ${N.pnrrProjects} progetti PNRR.</h3>
        <p>Su ${N.assetsTotal} immobili confiscati (2023), ${N.assetsListed} sono nell\u2019elenco Agrorinasce (2026). Progetti PNRR: ${N.pnrrProjects} per \u20ac${itNum(N.pnrrTotal, 2)}, ${N.pnrrDone} segnati completati. ${src('[S91] [S87] [S83]')}</p>
        <a class="tk-link" href="#beni">Apri Beni e conti</a>
      </li>
      <li class="takeaway reveal">
        <span class="tk-num">05</span>
        <span class="tk-tag">Questo atlante</span>
        <h3>${indCount.gap} indicatori su ${indicatori.length} non hanno un dato pubblicato.</h3>
        <p>${indicatori.length} indicatori seguiti: ${indCount.code} con un codice fonte, ${indCount.nocode} con un numero senza codice, ${indCount.gap} senza dato pubblicato. ${GAPS_IT.length} domande restano senza risposta pubblica.</p>
        <div class="tk-links"><a class="tk-link" href="#indicatori">Apri gli indicatori</a><a class="tk-link" href="#domande">Apri le domande</a></div>
      </li>
    </ol>
    <p class="chart-note">Le cifre della sintesi vengono dai capitoli qui sotto e portano gli stessi codici fonte. La sintesi non aggiunge dati: collega quelli gi\u00e0 verificati.</p>
  </div>
</section>`;

  const secPersone = `
<section class="sec alt" id="persone" aria-labelledby="h-persone">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">02</span><div><h2 id="h-persone">Le persone</h2><p class="dek">Il paese non si svuota: cambia. La popolazione cresce, i bambini diminuiscono.</p></div></div>
    <div class="grid2">
      <article class="card reveal">
        <h3>Popolazione e bambini</h3>
        <p class="chart-sub">Due movimenti opposti, 2011\u20132026</p>
        <div class="trend">
          <div class="trow">
            <div class="thead"><span class="tlabel">Bambini e ragazzi 3\u201318 anni</span><span class="delta down">\u221228%</span></div>
            <div class="tbar"><span class="tname">2011</span><span class="ttrack"><span class="tfill warm" style="width:100%"></span></span><span class="tval">${itNum(N.kids2011)}</span></div>
            <div class="tbar"><span class="tname">2026</span><span class="ttrack"><span class="tfill warm" style="width:${pct(N.kids2026, N.kids2011)}"></span></span><span class="tval">${itNum(N.kids2026)}</span></div>
          </div>
          <div class="trow">
            <div class="thead"><span class="tlabel">Popolazione totale</span><span class="delta up">+6,5% <small>calcolato</small></span></div>
            <div class="tbar"><span class="tname">2021</span><span class="ttrack"><span class="tfill cool" style="width:${pct(N.pop2021, N.pop2026)}"></span></span><span class="tval">${itNum(N.pop2021)}</span></div>
            <div class="tbar"><span class="tname">2026</span><span class="ttrack"><span class="tfill cool" style="width:100%"></span></span><span class="tval">${itNum(N.pop2026)}</span></div>
          </div>
        </div>
        <p class="chart-note">Bambini e ragazzi: 1.513 nel 2011 \u2192 1.086 nel 2026 (\u221228%). Popolazione: 6.869 (2021) \u2192 7.314 (1\u00ba gennaio 2026). ${src('[F15] [E19] [S2] [E21]')}</p>
      </article>
      <div class="stack">
        <article class="card statcard reveal">
          <span class="big">${itNum(N.pupils)}</span>
          <h3>alunni nei due plessi principali</h3>
          <p class="muted">Istituto comprensivo, due sedi principali. ${src('[S111]')}</p>
          <p class="gapnote"><strong>Ma il percorso dopo la media non si vede:</strong> abbandono e ragazzi ancora iscritti in seconda superiore risultano \u00abnon pubblicati\u00bb. (indicatori S12 e S13: nessun codice fonte).</p>
        </article>
        <article class="card quotecard reveal">
          <p class="qbig">\u2212${Math.abs(kidsDelta).toFixed(1).replace('.', ',')}%</p>
          <p class="muted">variazione calcolata dei ragazzi 3\u201318 anni tra il 2011 e il 2026 (da 1.513 a 1.086). Lo studio arrotonda al 28%.</p>
        </article>
      </div>
    </div>
  </div>
</section>`;

  const secLavoro = `
<section class="sec" id="lavoro" aria-labelledby="h-lavoro">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">03</span><div><h2 id="h-lavoro">Lavoro e reddito</h2><p class="dek">Si lavora fuori, si guadagna meno. Il divario c\u2019\u00e8, ma \u00e8 di 4,9 punti, non di 15.</p></div></div>
    <div class="grid2">
      <article class="card reveal">
        <h3>Dove lavorano i residenti</h3>
        <p class="chart-sub">${itNum(N.workers)} lavoratori residenti (matrice ISTAT 2021)</p>
        <div class="stackbar" role="img" aria-label="Su ${itNum(N.workers)} lavoratori residenti, ${itNum(N.commute)} (${commuteShare.toFixed(1).replace('.', ',')}%) escono ogni giorno e ${itNum(N.inside)} (${insideShare.toFixed(1).replace('.', ',')}%) lavorano dentro il paese">
          <span class="sseg in" style="width:${insideShare.toFixed(2)}%"><b>${itNum(N.inside)}</b> lavorano nel paese</span>
          <span class="sseg out" style="width:${commuteShare.toFixed(2)}%"><b>${itNum(N.commute)}</b> escono ogni giorno</span>
        </div>
        <div class="legend">
          <span><i class="sw in"></i> ${itNum(N.inside)} dentro (${insideShare.toFixed(1).replace('.', ',')}%, calcolato)</span>
          <span><i class="sw out"></i> ${itNum(N.commute)} fuori (${commuteShare.toFixed(1).replace('.', ',')}%): Aversa, San Cipriano, Casal di Principe, Napoli, Caserta</span>
          <span><i class="sw dot"></i> solo ${N.outsideCampania} su ${itNum(N.workers)} lavorano fuori dalla Campania</span>
        </div>
        <p class="chart-note">La quota 36,1% \u00e8 calcolata da ${itNum(N.inside)} su ${itNum(N.workers)}; lo studio indica ${commuteShare.toFixed(1).replace('.', ',')}% in uscita (matrice ISTAT 2021). ${src('[S25] [S59]')} <span class="src">Parte A3</span></p>
      </article>
      <article class="card reveal">
        <h3>Occupazione, 15 anni e pi\u00f9</h3>
        <p class="chart-sub">2023, stessa serie ISTAT</p>
        <div class="bars">
          ${barRow('Casapesenna', N.empTown, itNum(N.empTown, 1) + '%', 50, 'warm')}
          ${barRow('Provincia di Caserta', N.empProv, itNum(N.empProv, 1) + '%', 50, 'cool')}
          ${barRow('Campania', N.empCam, itNum(N.empCam, 1) + '%', 50, 'cool')}
        </div>
        <p class="chart-note"><strong>Divario: 4,9 punti</strong> con la provincia (non 15). Il tasso copre i 15 anni e pi\u00f9, studenti e pensionati compresi. ${src('[S8] [K1]')}</p>
        <h3 class="mt">Disoccupazione e inattivit\u00e0</h3>
        <div class="bars tight">
          ${barRow('Disoccupazione \u00b7 paese', N.unempTown, itNum(N.unempTown, 1) + '%', 65, 'warm')}
          ${barRow('Disoccupazione \u00b7 provincia', N.unempProv, itNum(N.unempProv, 1) + '%', 65, 'cool')}
          ${barRow('Inattivit\u00e0 \u00b7 paese', N.inactTown, itNum(N.inactTown, 1) + '%', 65, 'warm')}
          ${barRow('Inattivit\u00e0 \u00b7 provincia', N.inactProv, itNum(N.inactProv, 1) + '%', 65, 'cool')}
        </div>
        <p class="chart-note">${src('[K1] [S8] [S9]')}</p>
      </article>
      <article class="card wide reveal">
        <h3>Reddito medio dichiarato, 2024</h3>
        <div class="bars">
          ${barRow('Casapesenna', N.incomeTown, '\u20ac' + itNum(N.incomeTown), 25000, 'warm')}
          ${barRow('Provincia di Caserta', N.incomeProv, '\u20ac' + itNum(N.incomeProv), 25000, 'cool')}
        </div>
        <p class="chart-note"><strong>\u2212\u20ac${itNum(Math.abs(incomeGap))} (\u2212${Math.abs(incomeGapPct).toFixed(1).replace('.', ',')}%, calcolato):</strong> il reddito medio dichiarato in paese \u00e8 circa un quinto sotto quello provinciale. ${src('[S7]')}</p>
      </article>
    </div>
  </div>
</section>`;

  const secServizi = `
<section class="sec alt" id="servizi" aria-labelledby="h-servizi">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">04</span><div><h2 id="h-servizi">Rifiuti e salute</h2><p class="dek">Due numeri misurati, due obiettivi ancora lontani.</p></div></div>
    <div class="grid2">
      <article class="card reveal">
        <h3>Raccolta differenziata</h3>
        <p class="chart-sub">2025, obiettivo 65% entro 24 mesi, 72\u201375% entro 48 mesi</p>
        <div class="bignumrow"><span class="bignum">${itNum(N.wastePct, 2)}%</span><span class="bignumside">${itNum(N.wasteKg)} kg per abitante ${src('[S12]')}</span></div>
        ${gauge({
          aria: 'Raccolta differenziata 58,77% nel 2025. Soglia di stop 63% a 24 mesi; obiettivo 65% a 24 mesi; obiettivo 72-75% a 48 mesi.',
          value: N.wastePct, max: 80,
          band: [N.wasteMin48, N.wasteMax48],
          ticks: [{ at: N.wasteStop24, kind: 'stop' }, { at: N.wasteTarget24, kind: 'goal' }]
        })}
        <div class="legend">
          <span><i class="sw warm"></i> 58,77% nel 2025 ${src('[S12]')}</span>
          <span><i class="sw tick stop"></i> 63%: sotto questa soglia, stop o riprogettazione a 24 mesi</span>
          <span><i class="sw tick goal"></i> 65%: obiettivo a 24 mesi (e soglia di fallimento a 60 mesi)</span>
          <span><i class="sw band"></i> 72\u201375%: obiettivo a 48 mesi</span>
        </div>
        <p class="chart-note">Lo studio confronta con San Cipriano d\u2019Aversa (75,03% nel 2025, porta a porta) ${src('[S12] [S14] [S107]')} e ricorda che il servizio \u00e8 la voce pi\u00f9 pesante del bilancio: \u20ac4,3m nel 2025, 40% della spesa, inclusi gli investimenti. <span class="src">Parte A1.1</span></p>
      </article>
      <article class="card reveal">
        <h3>Screening oncologici</h3>
        <p class="chart-sub">ASL Caserta, 2024: mammella e colon-retto</p>
        <div class="screenrow">
          <div class="scol2"><span class="slabel">Mammella</span><span class="sval">${itNum(N.breast, 2)}%</span></div>
          ${gauge({ aria: 'Screening mammella 30,21% nel 2024; obiettivo 45-50%; soglia di stop 35% a 24 mesi; gate 50% a 60 mesi.', value: N.breast, max: 60, band: [N.screenTargetMin, N.screenTargetMax], ticks: [{ at: N.screenStop24, kind: 'stop' }, { at: N.screenFail60, kind: 'goal' }] })}
          <div class="scol2"><span class="slabel">Colon-retto</span><span class="sval">${itNum(N.bowel, 2)}%</span></div>
          ${gauge({ aria: 'Screening colon-retto 27,93% nel 2024; obiettivo 45-50%; soglia di stop 35% a 24 mesi; gate 50% a 60 mesi.', value: N.bowel, max: 60, band: [N.screenTargetMin, N.screenTargetMax], ticks: [{ at: N.screenStop24, kind: 'stop' }, { at: N.screenFail60, kind: 'goal' }] })}
        </div>
        <div class="legend">
          <span><i class="sw warm"></i> adesione 2024 ${src('[S49]')}</span>
          <span><i class="sw tick stop"></i> 35%: sotto questa soglia, stop a 24 mesi</span>
          <span><i class="sw band"></i> 45\u201350%: obiettivo in 12\u201324 mesi</span>
          <span><i class="sw tick goal"></i> 50%: soglia di fallimento a 60 mesi</span>
        </div>
        <p class="chart-note">Meno di una persona su tre. I dati sono di area ASL Caserta; il Comune non pubblica una pagina di numeri propri. ${src('[S49]')}</p>
      </article>
      <article class="card wide reveal">
        <h3>Il dato che non c\u2019\u00e8</h3>
        <div class="missing">
          <div><span class="mname"><span class="icode">S06</span> Pozzi testati, risultati pubblicati</span><span class="mval">nessuno trovato</span><span class="chart-note">nessun codice fonte</span></div>
          <div><span class="mname"><span class="icode">S07</span> Ex-FS Albanova</span><span class="mval">\u00abdocumenti richiesti\u00bb (feb 2026)</span>${src('[S95]')}</div>
          <div><span class="mname"><span class="icode">S03</span> Ritiri saltati dei rifiuti</span><span class="mval">non pubblicato</span><span class="chart-note">nessun codice fonte</span></div>
        </div>
        <p class="chart-note">Un dato mancante \u00e8 un\u2019informazione: qui non c\u2019\u00e8 zero, c\u2019\u00e8 \u00abnon pubblicato\u00bb. I codici S03, S06 e S07 sono indicatori, non fonti.</p>
      </article>
    </div>
  </div>
</section>`;

  const secBeni = `
<section class="sec" id="beni" aria-labelledby="h-beni">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">05</span><div><h2 id="h-beni">Beni e conti pubblici</h2><p class="dek">Trentuno immobili confiscati, dieci progetti PNRR, un Comune che paga tardi e non pubblica quanto incassa.</p></div></div>
    <div class="grid2">
      <article class="card reveal">
        <h3>Beni confiscati</h3>
        <p class="chart-sub">31 immobili (2023) \u00b7 11 nell\u2019elenco Agrorinasce (2026)</p>
        ${waffle(N.assetsTotal, N.assetsListed, '31 beni confiscati: 11 elencati da Agrorinasce, 20 non nell\u2019elenco')}
        <div class="legend">
          <span><i class="sw warm"></i> ${N.assetsListed} elencati da Agrorinasce (2026) ${src('[S87]')}</span>
          <span><i class="sw hollow"></i> ${N.assetsTotal - N.assetsListed} non nell\u2019elenco, sui 31 totali del 2023 ${src('[S91]')}</span>
        </div>
        <p class="chart-note"><strong>Lavoro:</strong> 3 lavoratori in un campione di 5 beni (2022); oggi il numero totale \u00e8 sconosciuto. ${src('[S88]')}</p>
      </article>
      <div class="stack">
        <article class="card reveal">
          <h3>Progetti PNRR</h3>
          <div class="bignumrow"><span class="bignum small">\u20ac${itNum(N.pnrrTotal, 2)}</span><span class="bignumside">${N.pnrrProjects} progetti ${src('[S83]')}</span></div>
          ${waffle(N.pnrrProjects, N.pnrrDone, '10 progetti PNRR: 5 segnati come completati', 'cool')}
          <div class="legend">
            <span><i class="sw cool"></i> ${N.pnrrDone} segnati completati</span>
            <span><i class="sw hollow"></i> ${N.pnrrProjects - N.pnrrDone} in corso o in progetto</span>
          </div>
          <p class="chart-note">Dati ReGiS letti via Delibo, al 26 dicembre 2026. ${src('[S83]')}</p>
        </article>
      </div>
      <article class="card reveal">
        <h3>Conti del Comune, 2025</h3>
        <div class="tiles">
          <div class="tile"><span class="tl">Entrate correnti</span><b>\u20ac${itNum(N.revenue, 1)}m</b></div>
          <div class="tile"><span class="tl">Spese correnti</span><b>\u20ac${itNum(N.spending, 1)}m</b></div>
          <div class="tile"><span class="tl">Tributi propri</span><b>\u20ac${itNum(N.own, 1)}m</b><span class="tsub">${N.ownShare}% di tutte le entrate</span></div>
          <div class="tile"><span class="tl">Debito</span><b>\u20ac${itNum(N.debt, 1)}m</b></div>
        </div>
        <p class="chart-note">Nota: il 28% di «tutte le entrate» comprende anche le entrate in conto capitale, non solo quelle correnti.</p>
        <p class="chart-note">Fonte descrittiva: OpenBDAP via Delibo, verbale del Consiglio del 10 giugno 2026. <strong>Nessun codice fonte nello studio</strong> per l’indicatore <span class="icode">S16</span> (che non è la fonte [S16]).</p>
      </article>
      <article class="card reveal">
        <h3>Quanto ci mette il Comune a pagare</h3>
        <p class="chart-sub">Tempo medio ai fornitori, 2025</p>
        <div class="bignumrow"><span class="bignum">${N.payDays}<small> giorni</small></span><span class="bignumside">la legge prevede ${N.payLaw} giorni<br>indicatore <span class="icode">S18</span> · nessun codice fonte</span></div>
        ${gauge({ aria: 'Tempo medio di pagamento ai fornitori 126 giorni nel 2025; legge 30 giorni; obiettivo 60 giorni.', value: N.payDays, max: 140, ticks: [{ at: N.payLaw, kind: 'stop' }, { at: N.payTarget, kind: 'goal' }] })}
        <div class="legend">
          <span><i class="sw warm"></i> 126 giorni nel 2025</span>
          <span><i class="sw tick stop"></i> 30 giorni: termine di legge</span>
          <span><i class="sw tick goal"></i> 60 giorni: obiettivo dello studio</span>
        </div>
        <p class="chart-note">Se la riscossione TARI+IMU \u00e8 almeno 85% e i pagamenti scendono sotto i 60 giorni, lo studio dice che il Comune non \u00e8 pi\u00f9 il collo di bottiglia. ${src('Parte A1.2')}</p>
      </article>
      <article class="card wide reveal">
        <h3>Quanto incassa davvero</h3>
        <div class="ghostbar" role="img" aria-label="Tasso di riscossione TARI e IMU non pubblicato; proxy di cassa 48% nel 2025, inferito">
          <span class="ghostfill" style="width:${N.proxy}%"></span>
          <span class="ghostlabel">non pubblicato \u00b7 proxy di cassa ${N.proxy}% (2025, inferito)</span>
        </div>
        <p class="chart-note"><strong>Il tasso vero non c\u2019\u00e8.</strong> Il 48% \u00e8 un proxy di cassa calcolato (\u20ac2,8m su \u20ac5,8m di entrate correnti), non il tasso di riscossione: non va letto come tale. Indicatore <span class="icode">S17</span>, nessun codice fonte.</p>
      </article>
    </div>
  </div>
</section>`;

  const indicatorCards = indicatori.map((i) => {
    const statusLabel = i.status === 'code' ? 'con codice fonte' : (i.status === 'nocode' ? 'numero senza codice' : 'dato non pubblicato');
    return '<article class="ind ' + i.status + '" data-ind="' + esc(i.id) + '">' +
      '<header><span class="icode">' + esc(i.id) + '</span><span class="istatus">' + esc(statusLabel) + '</span></header>' +
      '<h3 class="iname">' + esc(i.nameIt) + '</h3>' +
      '<p class="ival">' + esc(i.oggi) + '</p>' +
      '<p class="imeta">' + esc(i.frequenza) + ' \u00b7 ' + esc(i.fonte_descrittiva) + (i.fonti && i.fonti.length ? ' \u00b7 ' + esc(i.fonti.join(', ')) : '') + '</p>' +
      '</article>';
  }).join('');

  const secIndicatori = `
<section class="sec alt" id="indicatori" aria-labelledby="h-indicatori">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">06</span><div><h2 id="h-indicatori">I 21 indicatori</h2><p class="dek">Cosa il paese misura, e cosa no. Dieci indicatori hanno una fonte con codice; otto dicono \u00abnon pubblicato\u00bb o \u00abnessun dato\u00bb; tre hanno un numero senza codice.</p></div></div>
    <div class="matrixkey reveal">
      <span><b>${indCount.code}</b> con codice fonte</span>
      <span><b>${indCount.nocode}</b> numero senza codice</span>
      <span><b>${indCount.gap}</b> dato non pubblicato</span>
    </div>
    <div class="indfilter noprint reveal" role="group" aria-label="Filtra gli indicatori per stato del dato">
      <button type="button" class="ibtn" data-ind="all" aria-pressed="true">Tutti <b>${indicatori.length}</b></button>
      <button type="button" class="ibtn" data-ind="code" aria-pressed="false">Con codice <b>${indCount.code}</b></button>
      <button type="button" class="ibtn" data-ind="nocode" aria-pressed="false">Senza codice <b>${indCount.nocode}</b></button>
      <button type="button" class="ibtn" data-ind="gap" aria-pressed="false">Non pubblicato <b>${indCount.gap}</b></button>
      <span class="count" id="ind-count" aria-live="polite">${indicatori.length} indicatori mostrati</span>
    </div>
    <div class="matrix">${indicatorCards}</div>
    <p class="chart-note">I valori e i metadati (frequenza, fonte descrittiva) sono riportati nella formulazione originale dello studio (in inglese). Frequenze: ${freqText}.</p>
  </div>
</section>`;

  const claimCards = claims.map((c) => (
    '<article class="claim ' + c.cat + '" data-verdict="' + c.cat + '" data-claim="' + c.n + '">' +
    '<header class="claim-head"><span class="cnum">' + String(c.n).padStart(2, '0') + '</span><span class="chip ' + c.cat + '">' + esc(CAT[c.cat].label) + '</span></header>' +
    '<h3 class="cstmt">' + esc(c.stmt) + '</h3>' +
    '<p class="cverd"><strong>' + esc(CAT[c.cat].label) + '</strong> \u2014 ' + esc(c.verdict) + '</p>' +
    '<p class="crec"><span class="clabel">Cosa dicono i documenti</span>' + esc(c.record) + '</p>' +
    '<p class="csrc">Fonti: ' + esc(c.fonti) + '</p>' +
    '</article>'
  )).join('');

  const secVerita = `
<section class="sec" id="verita" aria-labelledby="h-verita">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">07</span><div><h2 id="h-verita">Tredici cose che si dicono</h2><p class="dek">Verificate una per una contro i documenti pubblici. ${catCount.wrong} sbagliate, ${catCount.partly} in parte vere, ${catCount.unconfirmed} non confermate.</p></div></div>
    <div class="verdictbar reveal" role="img" aria-label="${claims.length} affermazioni: ${catCount.wrong} sbagliate, ${catCount.partly} in parte vere, ${catCount.unconfirmed} non confermate">
      <span class="vb wrong" style="width:${(catCount.wrong / claims.length * 100).toFixed(2)}%">${catCount.wrong} sbagliate</span>
      <span class="vb partly" style="width:${(catCount.partly / claims.length * 100).toFixed(2)}%">${catCount.partly} in parte</span>
      <span class="vb unconfirmed" style="width:${(catCount.unconfirmed / claims.length * 100).toFixed(2)}%">${catCount.unconfirmed} non confermate</span>
    </div>
    <div class="filterbar noprint reveal" role="group" aria-label="Filtra le affermazioni per verdetto">
      <button type="button" class="fbtn" data-filter="all" aria-pressed="true">Tutte <b>${claims.length}</b></button>
      <button type="button" class="fbtn" data-filter="wrong" aria-pressed="false">Sbagliate <b>${catCount.wrong}</b></button>
      <button type="button" class="fbtn" data-filter="partly" aria-pressed="false">In parte <b>${catCount.partly}</b></button>
      <button type="button" class="fbtn" data-filter="unconfirmed" aria-pressed="false">Non confermate <b>${catCount.unconfirmed}</b></button>
      <span class="count" id="claim-count" aria-live="polite">${claims.length} affermazioni mostrate</span>
    </div>
    <div class="claims" id="claims">${claimCards}</div>
    <p class="chart-note">Le ${claims.length} affermazioni mostrate sono state verificate una per una contro i documenti. I numeri sono gli stessi del testo originale; la traduzione italiana \u00e8 fedele e ogni cifra \u00e8 controllata. Tre spunti personali iniziali (nati come piste di verifica e non come affermazioni pubbliche) e un detto locale non confermato sono esclusi da questa pagina.</p>
  </div>
</section>`;

  const gapItems = GAPS_IT.map((g, i) => (
    '<li class="gapitem"><span class="gnum">' + String(i + 1).padStart(2, '0') + '</span><p>' + esc(g) + '</p></li>'
  )).join('');

  const famMax = Math.max(...famEntries.map(([, v]) => v));
  const famBars = famEntries.map(([k, v]) => (
    '<div class="fcol"><span class="fval">' + v + '</span><span class="ftrack"><span class="ffill" style="height:' + pct(v, famMax) + '"></span></span><span class="fname">' + esc(k) + '</span></div>'
  )).join('');

  const secDomande = `
<section class="sec alt" id="domande" aria-labelledby="h-domande">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">08</span><div><h2 id="h-domande">Sedici domande senza risposta pubblica</h2><p class="dek">Quello che il Comune o gli enti non pubblicano (ancora). Ogni riga \u00e8 un dato che manca, non un\u2019opinione.</p></div></div>
    <ol class="gaps reveal">${gapItems}</ol>
    <p class="chart-note">Elenco delle domande ancora senza risposta pubblica (${domande.totale} lacune): dati che il Comune o gli enti non pubblicano (ancora).</p>
  </div>
</section>`;

  const footer = `
<footer class="foot" id="fonti">
  <div class="wrap">
    <div class="sechead reveal"><span class="snum">09</span><div><h2 id="h-fonti">Le fonti</h2><p class="dek">${fonti.totale} fonti registrate, una per codice. ${senzaUrl} sono senza URL con il motivo dichiarato; ${lettoIl} hanno una data di lettura.</p></div></div>
    <div class="srcchart reveal" role="img" aria-label="Fonti per famiglia: ${famEntries.map(([k, v]) => k + ' ' + v).join(', ')}">
      ${famBars}
    </div>
    <details class="srclist reveal" id="elenco-fonti">
      <summary>Tutte le ${fonti.totale} fonti, famiglia per famiglia</summary>
      <p class="srcnote">L\u2019elenco completo delle fonti, una riga per codice. Il testo \u00e8 quello registrato per ogni fonte. Gli indirizzi web non sono in questa pagina: il file resta offline. Per trovare un documento, cerca il titolo o l\u2019ente in un motore di ricerca.</p>
      <div class="srcfamilies">${srcFamilies}</div>
    </details>
    <div class="method reveal">
      <div>
        <h3>Come \u00e8 fatto questo atlante</h3>
        <p>Un solo file HTML, senza connessione, senza cookie, senza tracciamenti e senza moduli da riempire.</p>
        <p>Ogni numero viene da fonti pubbliche (ISTAT, Ministeri, Regione, ASL, Comune, scuola) oppure \u00e8 una somma, differenza o divisione calcolata da quei numeri, marcata \u00abcalcolato\u00bb. I codici ${src('[S12]')} rimandano alla fonte pubblica registrata per quel numero; i link non sono incorporati in questa pagina.</p>
      </div>
      <div>
        <h3>Limiti</h3>
        <p>I dati sono quelli dello studio al 26 dicembre 2026. Dove una fonte manca, la pagina lo dice: \u00abnon pubblicato\u00bb non \u00e8 zero. Le percentuali marcate \u00abcalcolato\u00bb sono semplici divisioni o differenze tra i due numeri citati. Questo atlante \u00e8 un ritratto civico, non un documento ufficiale del Comune. Ultimo aggiornamento: 31 dicembre 2026.</p>
      </div>
    </div>
    <p class="colophon">Atlante civico di Casapesenna \u00b7 dati al 26 dicembre 2026 \u00b7 aggiornato il 31 dicembre 2026 \u00b7 nessun dato personale.</p>
    <p class="footnav"><a class="totop" href="#top">Torna su <span aria-hidden="true">\u2191</span></a></p>
  </div>
</footer>`;

  // -------------------------------------------------------------------------
  // 9. Styles and script.
  // -------------------------------------------------------------------------
  const darkRules = `
html[data-theme="dark"]{color-scheme:dark;--paper:#121816;--paper2:#18201d;--card:#1c2522;--ink:#e9e3d6;--muted:#a6b0a9;--line:#2f3a36;--line2:#47534e;--blue:#3f7a8c;--blue-soft:#9fc0c4;--warm:#c9663f;--warm-soft:#e9b39a;--green:#6fa880;--gold:#c2933a;--shadow:0 1px 0 rgba(0,0,0,.35)}
html[data-theme="dark"] a{color:var(--blue-soft)}
html[data-theme="dark"] .skip{color:#121816}
html[data-theme="dark"] .topbar{background:rgba(18,24,22,.94);border-bottom-color:var(--line)}
html[data-theme="dark"] .nav a:hover{background:rgba(255,255,255,.08)}
html[data-theme="dark"] .src{background:rgba(255,255,255,.06)}
html[data-theme="dark"] code{background:rgba(255,255,255,.09)}
html[data-theme="dark"] .hero{background:#0c1211;color:#f4eee1}
html[data-theme="dark"] .hero .src{color:#f4eee1}
html[data-theme="dark"] .ttrack,html[data-theme="dark"] .btrack,html[data-theme="dark"] .gtrack{background:rgba(255,255,255,.09)}
html[data-theme="dark"] .missing>div,html[data-theme="dark"] .tile{background:rgba(255,255,255,.04)}
html[data-theme="dark"] .fbtn:hover,html[data-theme="dark"] .ibtn:hover{background:rgba(255,255,255,.08)}
html[data-theme="dark"] .fbtn[aria-pressed="true"]:hover,html[data-theme="dark"] .ibtn[aria-pressed="true"]:hover{background:var(--ink)}
html[data-theme="dark"] .snum,html[data-theme="dark"] .tk-num,html[data-theme="dark"] .delta.down,html[data-theme="dark"] .qbig,html[data-theme="dark"] .gnum,html[data-theme="dark"] .dot{color:#e89670}
html[data-theme="dark"] .delta.up{color:var(--blue-soft)}
html[data-theme="dark"] .tk-link{color:var(--blue-soft)}
html[data-theme="dark"] .tk-link:hover{color:#e89670}
html[data-theme="dark"] .claim.wrong{border-top-color:#c25a3b}
html[data-theme="dark"] .sw.tick.stop,html[data-theme="dark"] .gtick.stop{background:#d0654a}
html[data-theme="dark"] .sw.band,html[data-theme="dark"] .gband{background:rgba(111,168,128,.22)}
html[data-theme="dark"] .foot{background:#0c1211;border-top:1px solid var(--line)}
html[data-theme="dark"] .foot .sechead h2,html[data-theme="dark"] .fval,html[data-theme="dark"] .srclist>summary,html[data-theme="dark"] .srcfam h3,html[data-theme="dark"] .method h3{color:#f4eee1}
`;
  const css = `
:root{--paper:#f4eee1;--paper2:#ebe3d2;--card:#fbf7ee;--ink:#18201f;--muted:#59615d;--line:#cfc4ae;--line2:#b9ad95;--blue:#1d4e5f;--blue-soft:#9fc0c4;--warm:#c4552d;--warm-soft:#e9b39a;--green:#3f6b4f;--gold:#b98a2e;--shadow:0 1px 0 rgba(24,32,31,.06)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
.progress{position:fixed;left:0;top:0;width:100%;height:3px;z-index:60;pointer-events:none}
#progress-fill{display:block;width:100%;height:100%;transform-origin:left center;transform:scaleX(0);background:linear-gradient(90deg,var(--warm),var(--gold))}
.sec,.foot{scroll-margin-top:92px}
body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased}
h1,h2,h3,.hn,.big,.bignum,.qbig,.snum{font-family:Georgia,"Times New Roman",serif;font-weight:400}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
a{color:var(--blue)}
.skip{position:absolute;left:-999px;top:0;background:var(--ink);color:#fff;padding:10px 14px;z-index:100}
.skip:focus{left:12px;top:12px}
:focus-visible{outline:3px solid var(--warm);outline-offset:3px}
.src{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.76em;letter-spacing:.01em;border:1px solid var(--line2);border-radius:3px;padding:.05em .35em;white-space:nowrap;color:var(--ink);background:rgba(255,255,255,.35)}
a.src{text-decoration:none}a.src:hover,a.src:focus-visible{border-color:currentColor;text-decoration:underline}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.88em;background:rgba(24,32,31,.06);padding:.08em .3em;border-radius:3px}

.topbar{position:sticky;top:0;z-index:50;background:rgba(244,238,225,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.topbar-in{max-width:1120px;margin:0 auto;padding:9px 28px 7px;display:flex;align-items:center;gap:4px 18px;justify-content:space-between;flex-wrap:wrap}
.brand{font-family:Georgia,"Times New Roman",serif;font-size:1.05rem;color:var(--ink);text-decoration:none;letter-spacing:.01em;white-space:nowrap;flex:1 1 auto}
.brand span{color:var(--muted);font-style:italic}
.nav{display:flex;flex-wrap:wrap;gap:2px;white-space:nowrap;min-width:0;order:3;flex:1 0 100%;margin:0 -7px}
.nav::-webkit-scrollbar{display:none}
.nav a{color:var(--muted);text-decoration:none;font-size:.79rem;letter-spacing:.03em;text-transform:uppercase;padding:7px 9px;border-radius:99px}
.nav a:hover{color:var(--ink);background:rgba(24,32,31,.06)}
.nav a[aria-current="true"]{color:var(--paper);background:var(--ink)}
.pbtn{flex:none;border:1px solid var(--ink);background:transparent;color:var(--ink);font:inherit;font-size:.78rem;letter-spacing:.04em;text-transform:uppercase;padding:7px 12px;border-radius:99px;cursor:pointer}
.pbtn:hover{background:var(--ink);color:var(--paper)}

.hero{background:var(--ink);color:var(--paper);padding:74px 0 56px;position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 82% 12%,rgba(196,85,45,.28),transparent 46%),radial-gradient(ellipse at 12% 92%,rgba(29,78,95,.38),transparent 45%)}
.hero .wrap{position:relative;z-index:1}
.kicker{margin:0 0 26px;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;color:#d8cdb8}
.dot{margin:0 .35em;color:var(--warm)}
.hero h1{margin:0;font-size:clamp(3.1rem,8.4vw,6.8rem);line-height:.94;letter-spacing:-.02em}
.hero h1 em{font-style:italic;color:#e7b9a2}
.lede{max-width:720px;margin:26px 0 36px;font-size:clamp(1.02rem,1.7vw,1.24rem);color:#e7dfd0}
.hero-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-top:1px solid rgba(244,238,225,.22);border-bottom:1px solid rgba(244,238,225,.22)}
.hstat{padding:22px 20px 22px 0;display:flex;flex-direction:column;gap:8px;border-right:1px solid rgba(244,238,225,.16);padding-left:20px}
.hstat:first-child{padding-left:0}
.hstat:last-child{border-right:0}
.hn{font-size:clamp(2.1rem,4.4vw,3.4rem);line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.hl{font-size:.84rem;color:#cfc5b3;line-height:1.45}
.hero .src{border-color:rgba(244,238,225,.35);color:var(--paper);background:rgba(255,255,255,.06)}
.hero-note{max-width:760px;margin:28px 0 0;font-size:.86rem;color:#c8beac}
.hero-note .src{border-color:rgba(244,238,225,.3)}
.takeaways{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.takeaway{grid-column:span 2;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--warm);border-radius:6px;padding:22px 22px 18px;box-shadow:var(--shadow);transition:transform .25s ease,box-shadow .25s ease}
.takeaway:nth-child(1),.takeaway:nth-child(2){grid-column:span 3}
.takeaway:nth-child(2),.takeaway:nth-child(4){border-top-color:var(--blue)}
.takeaway:nth-child(5){border-top-color:var(--gold)}
@media (hover:hover){.takeaway:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(0,0,0,.12)}}
.tk-num{font-family:Georgia,"Times New Roman",serif;font-size:1.15rem;line-height:1;color:var(--warm);font-variant-numeric:tabular-nums}
.tk-tag{margin:5px 0 8px;font-size:.68rem;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-weight:700}
.takeaway h3{margin:0 0 8px;font-family:Georgia,"Times New Roman",serif;font-size:1.32rem;line-height:1.22;font-weight:400}
.takeaway p{margin:0 0 16px;font-size:.92rem;line-height:1.55;color:var(--ink)}
.tk-links{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:auto}
.tk-link{margin-top:auto;align-self:flex-start;font-size:.76rem;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;color:var(--blue);border-bottom:1px solid currentColor;padding-bottom:2px}
.tk-links .tk-link{margin-top:0}
.tk-link:hover{color:var(--warm)}

.sec{padding:74px 0}
.sec.alt{background:var(--paper2)}
.sechead{display:flex;gap:22px;align-items:flex-start;margin-bottom:34px}
.snum{font-size:2.4rem;line-height:1;color:var(--warm);min-width:60px;font-variant-numeric:tabular-nums}
.sechead h2{margin:0;font-size:clamp(1.9rem,3.6vw,2.9rem);line-height:1.06;letter-spacing:-.01em}
.dek{margin:8px 0 0;max-width:820px;color:var(--muted);font-size:1.02rem}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.stack{display:flex;flex-direction:column;gap:20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:24px 24px 20px;box-shadow:var(--shadow)}
.card.wide{grid-column:1/-1}
.card h3{margin:0 0 4px;font-size:1.3rem;letter-spacing:-.01em}
.card h3.mt{margin-top:22px}
.chart-sub{margin:0 0 18px;color:var(--muted);font-size:.86rem}
.chart-note{margin:14px 0 0;color:var(--muted);font-size:.84rem;line-height:1.5}
.muted{color:var(--muted)}

.trend{display:flex;flex-direction:column;gap:18px}
.trow{border-top:1px solid var(--line);padding-top:12px}
.thead{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.tlabel{font-size:.85rem;font-weight:600;letter-spacing:.02em}
.delta{font-family:Georgia,serif;font-size:1.25rem;font-variant-numeric:tabular-nums}
.delta.down{color:var(--warm)}
.delta.up{color:var(--blue)}
.delta small{font-family:system-ui,sans-serif;font-size:.62rem;color:var(--muted);letter-spacing:.03em}
.tbar{display:grid;grid-template-columns:42px 1fr 54px;gap:10px;align-items:center;margin:5px 0;font-size:.82rem;color:var(--muted)}
.track,.ttrack{display:block}
.ttrack{height:16px;background:rgba(24,32,31,.07);border-radius:2px;overflow:hidden}
.tfill{display:block;height:100%;border-radius:2px;transform-origin:left;transition:transform .7s ease}
.tfill.warm{background:var(--warm)}
.tfill.cool{background:var(--blue)}
.tval{text-align:right;font-variant-numeric:tabular-nums;color:var(--ink);font-weight:600}
.statcard .big{display:block;font-size:clamp(3rem,6vw,4.6rem);line-height:.95;letter-spacing:-.02em}
.statcard h3{font-size:1.15rem;margin:8px 0 6px}
.gapnote{margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:.88rem;color:var(--muted)}
.quotecard{background:transparent;border-style:dashed;box-shadow:none}
.qbig{margin:0 0 6px;font-size:2.6rem;color:var(--warm);line-height:1;font-variant-numeric:tabular-nums}
.quotecard p{margin:0;font-size:.9rem}

.bars{display:flex;flex-direction:column;gap:16px}
.bars.tight{gap:9px}
.brow{display:grid;grid-template-columns:minmax(120px,180px) 1fr auto;gap:12px;align-items:center}
.blabel{font-size:.86rem;color:var(--ink)}
.btrack{height:20px;background:rgba(24,32,31,.07);border-radius:2px;overflow:hidden}
.bfill{display:block;height:100%;border-radius:2px;transform-origin:left;transition:transform .7s ease}
.bfill.warm{background:var(--warm)}
.bfill.cool{background:var(--blue)}
.bval{font-variant-numeric:tabular-nums;font-weight:600;font-size:.9rem;text-align:right;min-width:64px}
.big{font-variant-numeric:tabular-nums}

.stackbar{display:flex;height:54px;border-radius:4px;overflow:hidden;margin:12px 0 16px;font-size:.82rem;color:#fff}
.sseg{display:flex;align-items:center;justify-content:center;gap:6px;padding:6px;text-align:center;line-height:1.15;overflow:hidden;white-space:nowrap}
.sseg b{font-family:Georgia,serif;font-size:1.1rem;font-weight:400}
.sseg.in{background:var(--blue)}
.sseg.out{background:var(--warm)}
.legend{display:flex;flex-direction:column;gap:6px;margin:14px 0 0;font-size:.82rem;color:var(--muted)}
.legend span{display:flex;align-items:flex-start;gap:8px}
.sw{flex:none;display:inline-block;width:13px;height:13px;border-radius:2px;margin-top:3px;border:1px solid transparent}
.sw.in,.sw.cool{background:var(--blue)}
.sw.out,.sw.warm{background:var(--warm)}
.sw.hollow{background:transparent;border-color:var(--line2)}
.sw.band{background:rgba(63,107,79,.28);border-color:var(--green)}
.sw.dot{width:8px;height:8px;border-radius:50%;margin:6px 2.5px 0;background:var(--ink)}
.sw.tick{width:4px;height:14px;border-radius:0;background:var(--ink)}
.sw.tick.stop{background:#8c2f17}
.sw.tick.goal{background:var(--blue)}

.bignumrow{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:6px 0 14px}
.bignum{font-size:clamp(2.6rem,5vw,3.8rem);line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bignum.small{font-size:clamp(2rem,3.6vw,2.8rem)}
.bignum small{font-size:.34em;letter-spacing:0;color:var(--muted)}
.bignumside{color:var(--muted);font-size:.88rem;line-height:1.35}

.gauge{margin:6px 0 4px}
.gtrack{position:relative;height:26px;background:rgba(24,32,31,.07);border-radius:2px}
.gfill{display:block;height:100%;border-radius:2px;background:var(--warm);transform-origin:left;transition:transform .8s ease}
.gband{position:absolute;top:0;bottom:0;background:rgba(63,107,79,.28);border-left:1px solid var(--green);border-right:1px solid var(--green)}
.gtick{position:absolute;top:-5px;bottom:-5px;width:2px;background:var(--ink)}
.gtick.stop{background:#8c2f17}
.gtick.goal{background:var(--blue)}
.gscale{display:flex;justify-content:space-between;color:var(--muted);font-size:.74rem;margin-top:8px;font-variant-numeric:tabular-nums}
.screenrow{display:flex;flex-direction:column;gap:4px}
.scol2{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px}
.slabel{font-size:.86rem;font-weight:600}
.sval{font-family:Georgia,serif;font-size:1.5rem;font-variant-numeric:tabular-nums}

.missing{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.missing>div{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:14px;border:1px dashed var(--line2);border-radius:4px;background:rgba(255,255,255,.25)}
.missing .chart-note{margin-top:0}
.missing .mname,.missing .mval{align-self:stretch}
.mname{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.mval{font-family:Georgia,serif;font-size:1.22rem;line-height:1.2}

.waffle{display:grid;grid-template-columns:repeat(10,1fr);gap:7px;max-width:430px;margin:10px 0 8px}
.waffle .sq{display:block;aspect-ratio:1;border-radius:3px;background:transparent;border:1.5px solid var(--line2)}
.waffle .sq.on{background:var(--warm);border-color:var(--warm)}
.waffle.cool .sq.on{background:var(--blue);border-color:var(--blue)}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tile{display:flex;flex-direction:column;gap:3px;padding:14px;border:1px solid var(--line);border-radius:4px;background:rgba(255,255,255,.3)}
.tl{font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.tile b{font-family:Georgia,serif;font-size:1.7rem;font-weight:400;line-height:1.1;font-variant-numeric:tabular-nums}
.tsub{font-size:.74rem;color:var(--muted)}
.ghostbar{position:relative;height:38px;border:1.5px dashed var(--line2);border-radius:3px;overflow:hidden;display:flex;align-items:center}
.ghostfill{position:absolute;left:0;top:0;bottom:0;width:48%;background:repeating-linear-gradient(135deg,rgba(185,138,46,.34) 0 7px,rgba(185,138,46,.14) 7px 14px);border-right:1px dashed var(--gold)}
.ghostlabel{position:relative;padding:0 12px;font-size:.86rem;color:var(--ink)}

.matrixkey{display:flex;gap:22px;flex-wrap:wrap;margin:-8px 0 18px;font-size:.86rem;color:var(--muted)}
.matrixkey b{font-family:Georgia,serif;font-size:1.5rem;font-weight:400;color:var(--ink);margin-right:5px;font-variant-numeric:tabular-nums}
.indfilter{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:-6px 0 18px}
.matrix{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.ind{border:1px solid var(--line);border-left:4px solid var(--blue);border-radius:4px;background:var(--card);padding:14px 16px 12px;display:flex;flex-direction:column;gap:6px;break-inside:avoid}
.ind[hidden]{display:none}
.ind.nocode{border-left-color:var(--gold)}
.ind.gap{border-left-color:var(--line2);background:transparent;border-style:dashed;border-left-style:solid}
.ind header{display:flex;justify-content:space-between;align-items:center;gap:8px}
.icode{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.82rem;font-weight:700}
.istatus{font-size:.66rem;text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
.ind h3{margin:0;font-size:1.02rem;line-height:1.25}
.ival{margin:0;font-size:.8rem;color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.45;overflow-wrap:anywhere}
.ind.gap .ival{color:var(--muted)}
.imeta{margin:auto 0 0;font-size:.72rem;color:var(--muted)}

.verdictbar{display:flex;height:44px;border-radius:4px;overflow:hidden;margin:0 0 18px;color:#fff;font-size:.82rem;font-weight:600}
.vb{display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;padding:0 8px}
.vb.wrong{background:#8c2f17}
.vb.partly{background:var(--gold)}
.vb.unconfirmed{background:var(--blue)}
.filterbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 18px}
.fbtn,.ibtn{font:inherit;font-size:.84rem;border:1px solid var(--ink);background:transparent;color:var(--ink);border-radius:99px;padding:7px 13px;cursor:pointer}
.fbtn b,.ibtn b{font-variant-numeric:tabular-nums}
.fbtn[aria-pressed="true"],.ibtn[aria-pressed="true"]{background:var(--ink);color:var(--paper)}
.fbtn:hover,.ibtn:hover{background:rgba(24,32,31,.08)}
.fbtn[aria-pressed="true"]:hover,.ibtn[aria-pressed="true"]:hover{background:var(--ink)}
.count{font-size:.82rem;color:var(--muted);margin-left:6px}
.claims{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.claim{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--line2);border-radius:4px;padding:18px 20px 16px;break-inside:avoid}
.claim.wrong{border-top-color:#8c2f17}
.claim.partly{border-top-color:var(--gold)}
.claim.unconfirmed{border-top-color:var(--blue)}
.claim-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.cnum{font-family:Georgia,serif;font-size:1.1rem;color:var(--muted);font-variant-numeric:tabular-nums}
.chip{font-size:.66rem;text-transform:uppercase;letter-spacing:.08em;padding:3px 8px;border-radius:99px;color:#fff;font-weight:700;white-space:nowrap}
.chip.wrong{background:#8c2f17}
.chip.partly{background:var(--gold)}
.chip.unconfirmed{background:var(--blue)}
.cstmt{margin:0 0 8px;font-family:Georgia,serif;font-size:1.16rem;line-height:1.3;font-weight:400}
.cverd{margin:0 0 10px;font-size:.86rem;color:var(--ink)}
.cverd strong{text-transform:uppercase;font-size:.72rem;letter-spacing:.06em}
.crec{margin:0;font-size:.9rem;color:var(--ink);line-height:1.55}
.clabel{display:block;font-size:.66rem;text-transform:uppercase;letter-spacing:.09em;color:var(--muted);margin-bottom:3px;font-weight:700}
.csrc{margin:12px 0 0;padding-top:10px;border-top:1px solid var(--line);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.74rem;color:var(--muted)}

.gaps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:0 30px;counter-reset:g}
.gapitem{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--line);align-items:baseline}
.gnum{font-family:Georgia,serif;font-size:.95rem;color:var(--warm);min-width:26px;font-variant-numeric:tabular-nums}
.gapitem p{margin:0;font-size:.95rem}

.foot{background:var(--ink);color:#e5dccb;padding:66px 0 40px}
.foot .snum{color:#e7b9a2}
.foot .sechead h2{color:var(--paper)}
.foot .dek{color:#bfb5a3}
.foot .chart-note{color:#b6ac9a}
.srcchart{display:flex;align-items:flex-end;gap:18px;height:190px;margin:8px 0 30px;padding:14px 6px 0;border-bottom:1px solid rgba(244,238,225,.25)}
.fcol{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:6px;min-width:0}
.ftrack{width:100%;max-width:64px;height:100%;display:flex;align-items:flex-end}
.ffill{display:block;width:100%;background:#e7b9a2;border-radius:2px 2px 0 0;transition:height .8s ease}
.fval{font-family:Georgia,serif;font-size:1.05rem;color:var(--paper);font-variant-numeric:tabular-nums}
.fname{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.82rem;color:#d6ccba}
.srclist{border:1px solid rgba(244,238,225,.28);border-radius:6px;margin:0 0 30px;background:rgba(244,238,225,.04)}
.srclist>summary{cursor:pointer;padding:14px 18px;font-size:.92rem;color:var(--paper);font-weight:600}
.srclist>summary:hover{color:#e7b9a2}
.srclist[open]>summary{border-bottom:1px solid rgba(244,238,225,.2)}
.srcnote{margin:0;padding:14px 18px 0;font-size:.82rem;color:#c8beac;line-height:1.6}
.srcfamilies{padding:2px 18px 16px}
.srcfam{margin-top:18px}
.srcfam h3{margin:0 0 8px;font-size:1.02rem;color:var(--paper);display:flex;align-items:center;gap:8px;font-weight:400}
.famlet{display:inline-flex;align-items:center;justify-content:center;min-width:1.7em;padding:1px 7px;border:1px solid rgba(244,238,225,.5);border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.8rem;color:#efe7d8;background:rgba(255,255,255,.05)}
.srcitems{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.srcitems li{font-size:.82rem;line-height:1.5;color:#ddd3c1}
.srcitems li .src{margin-right:4px}
.srcnourl{color:#b6ac9a;font-style:italic}
.method{display:grid;grid-template-columns:1fr 1fr;gap:30px;border-top:1px solid rgba(244,238,225,.2);padding-top:26px}
.method h3{margin:0 0 8px;color:var(--paper);font-size:1.15rem}
.method p{margin:0 0 10px;font-size:.86rem;color:#c8beac;line-height:1.6}
.foot code{background:rgba(244,238,225,.12);color:#efe7d8}
.foot .src{border-color:rgba(244,238,225,.3);color:#efe7d8;background:rgba(255,255,255,.05)}
.colophon{margin:26px 0 0;padding-top:16px;border-top:1px solid rgba(244,238,225,.2);font-size:.76rem;color:#a79d8b}
.footnav{margin:0}
.totop{display:inline-flex;align-items:center;gap:6px;margin-top:18px;font-size:.76rem;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;color:#efe7d8;border:1px solid rgba(244,238,225,.35);border-radius:99px;padding:7px 13px}
.totop:hover{border-color:#e7b9a2;color:#e7b9a2}

/* progressive reveal: only when JS is on */
.js .reveal{opacity:0;transform:translateY(14px);transition:opacity .6s ease,transform .6s ease}
.js .reveal.in{opacity:1;transform:none}
.js .reveal:not(.in) .bfill,.js .reveal:not(.in) .tfill,.js .reveal:not(.in) .gfill{transform:scaleX(0)}
.js .reveal:not(.in) .ffill{height:0 !important}
@media (prefers-reduced-motion: reduce){
  html{scroll-behavior:auto}
  .js .reveal{opacity:1;transform:none;transition:none}
  .js .reveal .bfill,.js .reveal .tfill,.js .reveal .gfill,.js .reveal .ffill{transition:none;transform:none}
  .tfill,.bfill{transition:none}
  .takeaway{transition:none}
  .takeaway:hover{transform:none}
}
@media screen and (prefers-color-scheme: dark){
${darkRules.replaceAll('html[data-theme="dark"]', 'html:not([data-theme="light"])')}
}
@media screen{
${darkRules}}

@media (max-width:900px){
  .hero-stats{grid-template-columns:1fr 1fr}
  .hstat{border-right:0;border-bottom:1px solid rgba(244,238,225,.16);padding:18px 12px 18px 0}
  .hstat:nth-child(even){padding-left:16px}
  .hstat:nth-last-child(-n+2){border-bottom:0}
  .matrix{grid-template-columns:1fr 1fr}
  .takeaways{grid-template-columns:1fr 1fr}
  .takeaway,.takeaway:nth-child(1),.takeaway:nth-child(2){grid-column:auto}
  .method{grid-template-columns:1fr}
}
@media (max-width:700px){
  body{font-size:16px}
  .wrap{padding:0 18px}
  .topbar-in{padding:8px 18px 6px;gap:4px 10px;flex-wrap:wrap}
  .brand{font-size:.95rem;flex:1 1 auto}
  .nav{order:3;flex:1 0 100%;margin:0 -4px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
  .nav a{font-size:.72rem;padding:6px 8px}
  #btn-print{display:none}
  .sec{padding:52px 0}
  .sechead{gap:14px;margin-bottom:24px}
  .snum{font-size:1.7rem;min-width:40px}
  .grid2{grid-template-columns:1fr}
  .takeaways{grid-template-columns:1fr}
  .hero{padding:52px 0 40px}
  .hero-stats{grid-template-columns:1fr 1fr}
  .lede{font-size:1rem}
  .brow{grid-template-columns:1fr auto;gap:4px 10px}
  .blabel{grid-column:1/-1}
  .btrack{grid-column:1}
  .bval{grid-column:2}
  .stackbar{height:auto;flex-direction:column}
  .sseg{min-height:44px;white-space:normal;width:100% !important}
  .matrix{grid-template-columns:1fr}
  .claims{grid-template-columns:1fr}
  .gaps{grid-template-columns:1fr}
  .missing{grid-template-columns:1fr}
  .verdictbar{height:auto;flex-direction:column}
  .vb{padding:9px 10px;width:100% !important;justify-content:flex-start}
  .srcchart{gap:8px;height:150px}
  .tbar{grid-template-columns:38px 1fr 48px}
  .waffle{grid-template-columns:repeat(7,1fr)}
  .filterbar{gap:6px}
}
@media print{
  @page{size:A4;margin:12mm}
  html{scroll-behavior:auto}
  body{background:#fff;color:#000;font-size:10pt;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .topbar,.skip,.noprint,.filterbar{display:none !important}
  .progress,.totop{display:none !important}
  .wrap{max-width:none;padding:0}
  .hero{background:#fff;color:#000;padding:0 0 12pt;border-bottom:2pt solid #000}
  .hero::after{display:none}
  .hero h1{font-size:34pt}
  .hero h1 em{color:#000}
  .kicker,.lede,.hl,.hero-note{color:#000}
  .hero .src{color:#000;border-color:#666}
  .hero-stats{border-color:#000}
  .hstat{border-color:#bbb;padding:8pt 8pt 8pt 0}
  .hn{font-size:20pt}
  .sec{padding:16pt 0;background:#fff !important;break-inside:auto}
  .sechead{margin-bottom:10pt;break-after:avoid}
  .snum{font-size:18pt;color:#000;min-width:34pt}
  .sechead h2{font-size:20pt}
  .dek,.chart-sub,.chart-note,.legend,.muted{color:#222}
  .grid2{gap:10pt}
  .card{background:#fff;border:1pt solid #999;padding:10pt;box-shadow:none;break-inside:avoid}
  .foot{background:#fff;color:#000;padding:12pt 0 0;border-top:2pt solid #000}
  .foot .snum,.foot .sechead h2,.foot .dek,.foot .chart-note,.method h3,.method p,.colophon,.fval,.fname{color:#000}
  .foot code{background:#eee;color:#000}
  .foot .src{color:#000;border-color:#666;background:#fff}
  .srclist{border-color:#999;background:#fff}
  .srclist>summary,.srcitems li,.srcfam h3,.famlet,.srcnote,.srcnourl{color:#000}
  .famlet{border-color:#666;background:#eee}
  .ffill{background:#555}
  .srcchart{border-color:#000;height:110pt}
  .js .reveal{opacity:1 !important;transform:none !important;transition:none !important}
  .tfill,.bfill,.gfill,.ffill{transition:none !important;transform:none !important}
  .claim[hidden]{display:block !important}
  .ind[hidden]{display:flex !important}
  .claim,.ind,.gapitem,.tile,.missing>div,.trend,.trow{break-inside:avoid}
  .claims{gap:8pt}
  .claim{padding:9pt;border-width:1pt;border-top-width:3pt}
  .cstmt{font-size:11pt}
  .crec{font-size:9pt}
  .gaps{gap:0 14pt}
  .matrix{grid-template-columns:repeat(3,1fr);gap:6pt}
  .ind{padding:7pt;background:#fff}
  .ival{font-size:7pt}
  .imeta{font-size:6.5pt}
  .waffle{max-width:250pt}
  .vb{color:#000}
  .vb.wrong{background:#ddd}
  .vb.partly{background:#eee}
  .vb.unconfirmed{background:#f5f5f5}
  .src{border-color:#777;background:#fff}
  .takeaway{background:#fff;border:1pt solid #999;border-top-width:3pt;padding:9pt;box-shadow:none}
  .tk-num,.tk-link{color:#000}
  a{color:#000;text-decoration:none}
  .foot a{color:#000}
}
`;

  const js = `
(function(){
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.05 });
    reveals.forEach(function(el){ io.observe(el); });
  }
  var btns = Array.prototype.slice.call(document.querySelectorAll('.fbtn'));
  var claims = document.getElementById('claims');
  var live = document.getElementById('claim-count');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      var f = b.getAttribute('data-filter');
      btns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (!claims) { return; }
      var cards = claims.querySelectorAll('.claim');
      var shown = 0;
      Array.prototype.forEach.call(cards, function(c){
        var ok = f === 'all' || c.getAttribute('data-verdict') === f;
        c.hidden = !ok;
        if (ok) { shown++; }
      });
      if (live) { live.textContent = shown + (shown === 1 ? ' affermazione mostrata' : ' affermazioni mostrate'); }
    });
  });
  var ibtns = Array.prototype.slice.call(document.querySelectorAll('.ibtn'));
  var matrix = document.querySelector('.matrix');
  var ilive = document.getElementById('ind-count');
  ibtns.forEach(function(b){
    b.addEventListener('click', function(){
      var f = b.getAttribute('data-ind');
      ibtns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (!matrix) { return; }
      var cards = matrix.querySelectorAll('.ind');
      var shown = 0;
      Array.prototype.forEach.call(cards, function(c){
        var ok = f === 'all' || c.classList.contains(f);
        c.hidden = !ok;
        if (ok) { shown++; }
      });
      if (ilive) { ilive.textContent = shown + (shown === 1 ? ' indicatore mostrato' : ' indicatori mostrati'); }
    });
  });
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  if ('IntersectionObserver' in window && links.length) {
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) { return; }
        links.forEach(function(a){
          if (a.getAttribute('href') === '#' + en.target.id) { a.setAttribute('aria-current', 'true'); }
          else { a.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    links.forEach(function(a){
      var id = a.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (el) { spy.observe(el); }
    });
  }
  var srcBox = document.getElementById('elenco-fonti');
  if (srcBox) {
    document.addEventListener('click', function(e){
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#fonte-"]') : null;
      if (!a) { return; }
      var id = (a.getAttribute('href') || '').slice(1);
      var target = document.getElementById(id);
      if (!target) { return; }
      e.preventDefault();
      if (!srcBox.open) { srcBox.open = true; }
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      target.scrollIntoView({ block: 'center' });
      root.style.scrollBehavior = prev;
      if (window.history && history.replaceState) {
        try { history.replaceState(null, '', '#' + id); } catch (err) { window.location.hash = id; }
      }
    });
    var openSrcHash = function(){
      if (!srcBox.open && (window.location.hash || '').indexOf('#fonte-') === 0) { srcBox.open = true; }
    };
    window.addEventListener('hashchange', openSrcHash);
    openSrcHash();
  }
  var rootEl = document.documentElement;
  var themeBtn = document.getElementById('btn-theme');
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themeIsDark = function(){
    var attr = rootEl.getAttribute('data-theme');
    if (attr === 'dark') { return true; }
    if (attr === 'light') { return false; }
    return !!(darkMq && darkMq.matches);
  };
  var syncThemeBtn = function(){
    if (!themeBtn) { return; }
    themeBtn.textContent = themeIsDark() ? 'Tema chiaro' : 'Tema scuro';
  };
  if (themeBtn) {
    themeBtn.addEventListener('click', function(){
      rootEl.setAttribute('data-theme', themeIsDark() ? 'light' : 'dark');
      syncThemeBtn();
    });
    syncThemeBtn();
    if (darkMq && darkMq.addEventListener) { darkMq.addEventListener('change', syncThemeBtn); }
  }
  var pfill = document.getElementById('progress-fill');
  if (pfill) {
    var setProgress = function(){
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      pfill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', setProgress, { passive: true });
    window.addEventListener('resize', setProgress);
    setProgress();
  }
  var pbtn = document.getElementById('btn-print');
  if (pbtn) { pbtn.addEventListener('click', function(){ window.print(); }); }
})();
`;

  const html = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Casapesenna — Atlante civico dei numeri</title>
<meta name="description" content="Atlante civico di Casapesenna: 336 fonti, 21 indicatori, 13 luoghi comuni verificati, 16 domande aperte. Dati pubblici, nessun modulo da riempire.">
<style>${css}</style>
</head>
<body>
<a class="skip" href="#contenuto">Vai ai contenuti</a>
<div class="progress" aria-hidden="true"><span id="progress-fill"></span></div>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="#top">Atlante civico <span>Casapesenna</span></a>
    <nav class="nav" aria-label="Sezioni">
      <a href="#sintesi">01 Sintesi</a>
      <a href="#persone">02 Persone</a>
      <a href="#lavoro">03 Lavoro</a>
      <a href="#servizi">04 Rifiuti e salute</a>
      <a href="#beni">05 Beni e conti</a>
      <a href="#indicatori">06 Indicatori</a>
      <a href="#verita">07 Verit\u00e0</a>
      <a href="#domande">08 Domande</a>
      <a href="#fonti">09 Fonti</a>
    </nav>
    <button type="button" class="pbtn" id="btn-theme">Tema scuro</button>
    <button type="button" class="pbtn" id="btn-print">Stampa / PDF</button>
  </div>
</header>
<main id="contenuto">
${hero}
${secSintesi}
${secPersone}
${secLavoro}
${secServizi}
${secBeni}
${secIndicatori}
${secVerita}
${secDomande}
</main>
${footer}
<script>${js}</script>
</body>
</html>
`;
  return html;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const html = buildAtlante();
  fs.writeFileSync(OUT, html, 'utf8');
  console.log('atlante: scritto ' + path.relative(ROOT, OUT) + ' (' + Buffer.byteLength(html, 'utf8') + ' byte)');
}
