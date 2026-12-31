// Consistency checks for the agent operating folder (agente/ + AGENTS.md) and
// the repository front door (root README.md).
// Run: node agente/verifica-agente.mjs
// No dependencies. Read-only. Exits 1 on any failed check.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const read = (p) => fs.readFileSync(p, 'utf8');

const AGENT_FILES = [
  'README.md',
  'ISTRUZIONI.md',
  'STRATEGIA.md',
  'LOOP.md',
  'STATO.md',
  'BACKLOG.md',
  'REGISTRO.md',
  'DOMANDE-APERTE.md',
  'LEZIONI.md',
  'NOTA-R8-QUALITA-DELLA-VITA-E-STRADE.md',
  'verifica-agente.mjs',
  'verifica-tutto.mjs',
  'verifica-coerenza.mjs',
  'costruisci-dati.mjs',
  'verifica-dati.mjs',
  'costruisci-atlante.mjs',
  'verifica-atlante.mjs',
  'verifica-atlante-browser.mjs'
];

let passed = 0;
const failures = [];
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok   ' + name);
  } catch (err) {
    failures.push({ name, err });
    console.log('FAIL ' + name + '\n     ' + String(err && err.message ? err.message : err).split('\n').join('\n     '));
  }
}
function assert(cond, msg) {
  if (!cond) { throw new Error(msg); }
}

const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const agents = exists('AGENTS.md') ? read(path.join(ROOT, 'AGENTS.md')) : '';
const stato = read(path.join(HERE, 'STATO.md'));
const backlog = read(path.join(HERE, 'BACKLOG.md'));
const loop = read(path.join(HERE, 'LOOP.md'));
const registro = read(path.join(HERE, 'REGISTRO.md'));
const domande = read(path.join(HERE, 'DOMANDE-APERTE.md'));
const readme = read(path.join(HERE, 'README.md'));

check('required files exist (root AGENTS.md + agente/ files)', () => {
  assert(exists('AGENTS.md'), 'AGENTS.md missing at repository root');
  for (const f of AGENT_FILES) {
    assert(fs.existsSync(path.join(HERE, f)), 'missing agente/' + f);
  }
});

check('AGENTS.md points to the loop files and names the trigger', () => {
  for (const f of ['STATO', 'BACKLOG', 'LOOP', 'ISTRUZIONI', 'DOMANDE-APERTE', 'REGISTRO', 'STRATEGIA']) {
    assert(agents.includes('agente/' + f + '.md'), 'AGENTS.md should reference agente/' + f + '.md');
  }
  assert(agents.includes('agente/verifica-agente.mjs'), 'AGENTS.md should name the agent checker');
  assert(/go on/i.test(agents), 'AGENTS.md should describe the "go on" trigger');
  assert(agents.includes('cause-profonde.md'), 'AGENTS.md should point to the claims table');
});

check('README maps every file in the folder', () => {
  for (const f of AGENT_FILES) {
    assert(readme.includes(f), 'agente/README.md does not list ' + f);
  }
});

check('root README is the project front door under the chosen name', () => {
  assert(exists('README.md'), 'README.md missing at repository root');
  const rootReadme = read(path.join(ROOT, 'README.md'));
  assert(/^# Atlante civico di Casapesenna\b/m.test(rootReadme), 'root README.md must open with "# Atlante civico di Casapesenna"');
  for (const token of ['atlante-civico-casapesenna', 'https://paolodibello.github.io/atlante-civico-casapesenna/', 'atlante.html', 'screenshot.png', 'indice.md', 'agente/verifica-tutto.mjs', 'dati/', 'kit-comune-aperto/cruscotto.html']) {
    assert(rootReadme.includes(token), 'root README.md should mention ' + token);
  }
  assert(!/scoreboard/i.test(rootReadme), 'root README.md must not call the project or a page a "scoreboard"');
  const links = Array.from(rootReadme.matchAll(/\]\(([^)#\s]+)\)/g)).map((x) => x[1]);
  assert(links.length >= 5, 'root README.md should link to the main files');
  for (const rel of links) {
    if (/^https?:\/\//.test(rel)) { continue; }
    assert(exists(rel), 'root README.md links to a missing path: ' + rel);
  }
  assert(exists('index.html') && exists('atlante.html') && read(path.join(ROOT, 'index.html')) === read(path.join(ROOT, 'atlante.html')),
    'index.html must be an exact copy of atlante.html (the GitHub Pages landing page)');
});

// ---------------------------------------------------------------------------
// BACKLOG structure
// ---------------------------------------------------------------------------
const itemRe = /^### ([A-Z]\d{2}) — (.+)$/gm;
const items = [];
let m;
while ((m = itemRe.exec(backlog))) {
  const start = m.index;
  const after = backlog.slice(m.index + m[0].length);
  const nextHeading = after.search(/\r?\n#{2,3} /); // next ## or ### heading, if any
  const block = nextHeading >= 0 ? backlog.slice(start, m.index + m[0].length + nextHeading) : backlog.slice(start);
  items.push({ id: m[1], title: m[2].trim(), block });
}

check('backlog has items with unique ids and titles', () => {
  assert(items.length >= 5, 'expected at least 5 backlog items, found ' + items.length);
  const ids = items.map((x) => x.id);
  assert(new Set(ids).size === ids.length, 'duplicate backlog ids: ' + ids.join(', '));
  for (const it of items) {
    assert(it.title.length > 3, 'empty title for ' + it.id);
  }
});

check('every backlog item has Status / Why / Deliverable / DoD / Proof', () => {
  const statusRe = /^- \*\*Status:\*\* (NEXT|READY|IN PROGRESS|BLOCKED|DONE|DROPPED)\b/m;
  for (const it of items) {
    assert(statusRe.test(it.block), it.id + ': missing or invalid Status (allowed: NEXT, READY, IN PROGRESS, BLOCKED, DONE, DROPPED)');
    for (const field of ['Why', 'Deliverable', 'DoD', 'Proof']) {
      const re = new RegExp('^- \\*\\*' + field + ':\\*\\* \\S', 'm');
      assert(re.test(it.block), it.id + ': missing or empty **' + field + ':**');
    }
  }
});

check('exactly one NEXT, and it is not DONE or BLOCKED', () => {
  const statusOf = (b) => {
    const s = /^- \*\*Status:\*\* (NEXT|READY|IN PROGRESS|BLOCKED|DONE|DROPPED)/m.exec(b);
    return s ? s[1] : null;
  };
  const open = items.filter((x) => ['READY', 'IN PROGRESS'].includes(statusOf(x.block)));
  const next = items.filter((x) => statusOf(x.block) === 'NEXT');
  assert(next.length <= 1, 'more than one NEXT: ' + next.map((x) => x.id).join(', '));
  if (open.length > 0) {
    assert(next.length === 1, 'there are READY/IN PROGRESS items but no NEXT');
  }
});

check('the NEXT item matches STATO "Next round"', () => {
  const next = items.find((x) => /^- \*\*Status:\*\* NEXT\b/m.test(x.block));
  if (!next) { return; }
  const statNext = /\*\*Next round:\*\* ([A-Z]\d{2})/.exec(stato);
  assert(statNext, 'STATO.md must contain "**Next round:** Cxx — ..."');
  assert(statNext[1] === next.id, 'STATO says next is ' + statNext[1] + ' but BACKLOG NEXT is ' + next.id);
});

check('done items appear in the Done archive', () => {
  const done = items.filter((x) => /^- \*\*Status:\*\* DONE\b/m.test(x.block));
  const archive = backlog.slice(backlog.indexOf('## Done archive'));
  for (const it of done) {
    assert(archive.includes(it.id), it.id + ' is DONE but missing from "## Done archive"');
  }
});

// ---------------------------------------------------------------------------
// Tests: AGENTS.md commands must exist and have a passing/SKIP row in STATO
// ---------------------------------------------------------------------------
const testSection = agents.slice(agents.indexOf('## Tests'), agents.indexOf('## End of every round'));
const commands = [...new Set(Array.from(testSection.matchAll(/\bnode\s+([^\s`]+)/g)).map((x) => x[1].replace(/\\/g, '/')))];

check('AGENTS.md lists every kit suite, the one-command runner, the agent checker, the coherence checker and the evidence-pack checker', () => {
  for (const c of [
    'agente/verifica-tutto.mjs',
    'agente/verifica-agente.mjs',
    'agente/verifica-coerenza.mjs',
    'agente/verifica-dati.mjs',
    'agente/verifica-atlante.mjs',
    'agente/verifica-atlante-browser.mjs',
    'kit-comune-aperto/verifica.mjs',
    'kit-comune-aperto/verifica-browser.mjs',
    'kit-differenziata/verifica.mjs',
    'kit-differenziata/verifica-browser.mjs',
    'kit-differenziata/verifica-zone.mjs',
    'kit-differenziata/verifica-zone-browser.mjs',
    'kit-screening/verifica.mjs',
    'kit-screening/verifica-browser.mjs',
    'kit-beni-confiscati/verifica.mjs',
    'kit-beni-confiscati/verifica-browser.mjs',
    'kit-scuola/verifica.mjs',
    'kit-scuola/verifica-browser.mjs',
    'kit-sondaggio/verifica.mjs',
    'kit-sondaggio/verifica-browser.mjs'
  ]) {
    assert(commands.includes(c), 'AGENTS.md test section does not list ' + c);
  }
});

check('every test command points to an existing script', () => {
  for (const c of commands) {
    assert(exists(c), 'test script named in AGENTS.md does not exist: ' + c);
  }
});

check('STATO "Last test run" table records pass or SKIP for every command', () => {
  const start = stato.indexOf('## Last test run');
  assert(start >= 0, 'STATO.md has no "## Last test run" section');
  const rest = stato.slice(start);
  const end = rest.indexOf('\n## ', 1);
  const section = end >= 0 ? rest.slice(0, end) : rest;
  const rows = section.split(/\r?\n/).filter((l) => /^\|/.test(l));
  const parsed = rows.map((l) => l.split('|').map((c) => c.trim()));
  for (const c of commands) {
    const row = parsed.find((cells) => cells.some((cell) => cell.includes('node ' + c)));
    assert(row, 'STATO.md test table has no row for: node ' + c);
    const cmdIndex = row.findIndex((cell) => cell.includes('node ' + c));
    const result = row[cmdIndex + 1] || '';
    assert(/^(pass|SKIP)\b/.test(result), 'STATO.md result for ' + c + ' must start with "pass" or "SKIP", found: ' + JSON.stringify(result));
  }
});

// ---------------------------------------------------------------------------
// DOMANDE-APERTE
// ---------------------------------------------------------------------------
const qRe = /^### (Q\d+) — (.+)$/gm;
const questions = [];
while ((m = qRe.exec(domande))) {
  const start = m.index;
  const after = domande.slice(m.index + m[0].length);
  const next = after.search(/\r?\n### /);
  const block = next >= 0 ? domande.slice(start, m.index + m[0].length + next) : domande.slice(start);
  questions.push({ id: m[1], block });
}

check('every open question has Status, Question and a Default if no answer', () => {
  assert(questions.length >= 1, 'expected at least one question in DOMANDE-APERTE.md');
  const ids = questions.map((q) => q.id);
  assert(new Set(ids).size === ids.length, 'duplicate question ids: ' + ids.join(', '));
  for (const q of questions) {
    assert(/^- \*\*Status:\*\* (open|closed)/m.test(q.block), q.id + ': Status must be open or closed');
    assert(/^- \*\*Question:\*\* \S/m.test(q.block), q.id + ': missing **Question:**');
    assert(/^- \*\*Default if no answer:\*\* \S/m.test(q.block), q.id + ': missing **Default if no answer:**');
  }
});

// ---------------------------------------------------------------------------
// REGISTRO
// ---------------------------------------------------------------------------
const rRe = /^## R(\d+) — (\d{4}-\d{2}-\d{2}) — (.+)$/gm;
const rounds = [];
while ((m = rRe.exec(registro))) {
  const start = m.index;
  const after = registro.slice(m.index + m[0].length);
  const next = after.search(/\r?\n## R\d+ — /);
  const block = next >= 0 ? registro.slice(start, m.index + m[0].length + next) : registro.slice(start);
  rounds.push({ n: Number(m[1]), date: m[2], title: m[3].trim(), block });
}

check('round log is unique, ascending and each entry has Proof and Next', () => {
  assert(rounds.length >= 1, 'REGISTRO.md has no round entries');
  for (let i = 1; i < rounds.length; i++) {
    assert(rounds[i].n > rounds[i - 1].n, 'round numbers must be ascending and unique');
  }
  for (const r of rounds) {
    assert(/^- \*\*Proof:\*\* \S/m.test(r.block), 'R' + r.n + ': missing **Proof:**');
    assert(/^- \*\*Next:\*\* \S/m.test(r.block), 'R' + r.n + ': missing **Next:**');
    assert(/^- \*\*Changed:\*\* \S/m.test(r.block), 'R' + r.n + ': missing **Changed:**');
  }
});

check('the latest round is referenced in STATO "Last round done"', () => {
  const last = rounds[rounds.length - 1];
  if (!last) { return; }
  const stat = /\*\*Last round done:\*\* R(\d+)/.exec(stato);
  assert(stat, 'STATO.md must contain "**Last round done:** R# ..."');
  assert(Number(stat[1]) === last.n, 'STATO says last round R' + stat[1] + ' but REGISTRO ends at R' + last.n);
});

check('LOOP defines the trigger words and the seven steps', () => {
  for (const token of ['go on', 'status', 'Round Report', 'Definition of Done', 'Prove']) {
    assert(loop.toLowerCase().includes(token.toLowerCase()), 'LOOP.md should mention: ' + token);
  }
  for (let i = 1; i <= 7; i++) {
    assert(loop.includes('### Step ' + i + ' '), 'LOOP.md is missing "### Step ' + i + ' "');
  }
});

// ---------------------------------------------------------------------------
// Project harness: opencode.json + .opencode/ + LEZIONI.md
// ---------------------------------------------------------------------------
const lezioni = exists('agente/LEZIONI.md') ? read(path.join(HERE, 'LEZIONI.md')) : '';
function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/.exec(text);
  return m ? { head: m[1], body: m[2] } : null;
}

check('LEZIONI.md is wired into the rules and has lessons', () => {
  assert(lezioni.length > 0, 'agente/LEZIONI.md is missing');
  assert(agents.includes('agente/LEZIONI.md'), 'AGENTS.md should point to agente/LEZIONI.md');
  assert(loop.includes('LEZIONI.md'), 'LOOP.md should instruct reading/updating agente/LEZIONI.md');
  const ids = Array.from(lezioni.matchAll(/^### L(\d+) — /gm)).map((x) => Number(x[1]));
  assert(ids.length >= 10, 'LEZIONI.md should hold at least 10 numbered lessons (L1, L2, ...)');
  for (let i = 1; i < ids.length; i++) {
    assert(ids[i] > ids[i - 1], 'LEZIONI.md lesson numbers must be ascending and unique');
  }
});

check('OpenCode project harness is valid and wired', () => {
  assert(exists('opencode.json'), 'opencode.json is missing at the repository root');
  let cfg;
  try { cfg = JSON.parse(read(path.join(ROOT, 'opencode.json'))); }
  catch (err) { throw new Error('opencode.json is not valid JSON: ' + err.message); }
  assert(cfg.$schema === 'https://opencode.ai/config.json', 'opencode.json should declare the OpenCode config $schema');
  assert(Array.isArray(cfg.instructions) && cfg.instructions.includes('agente/ISTRUZIONI.md'), 'opencode.json instructions should load agente/ISTRUZIONI.md');
  for (const p of cfg.instructions) {
    if (!/^https?:\/\//.test(p)) { assert(exists(p), 'opencode.json instruction path does not exist: ' + p); }
  }
  const perms = Array.isArray(cfg.permissions) ? cfg.permissions : [];
  for (const f of ['cause-profonde.md', 'the-solution.md']) {
    assert(perms.some((r) => r.action === 'edit' && r.effect === 'ask' && String(r.resource).includes(f)), 'opencode.json should ask before editing ' + f);
  }
  assert(perms.some((r) => r.action === 'shell' && r.effect === 'deny'), 'opencode.json should deny at least one shell pattern (no publishing/network)');

  const files = {
    'giro command': '.opencode/commands/giro.md',
    'stato command': '.opencode/commands/stato.md',
    'prova command': '.opencode/commands/prova.md',
    'verificatore agent': '.opencode/agents/verificatore.md',
    'ricercatore agent': '.opencode/agents/ricercatore.md',
    'kit-di-campo skill': '.opencode/skills/kit-di-campo/SKILL.md'
  };
  for (const [label, rel] of Object.entries(files)) {
    assert(exists(rel), label + ' missing: ' + rel);
    const fm = frontmatter(read(path.join(ROOT, rel)));
    assert(fm, label + ' must start with YAML frontmatter and have a body');
    assert(/^description:\s*\S/m.test(fm.head), label + ' frontmatter needs a description');
    assert(fm.body.trim().length > 80, label + ' body is too short');
  }
  for (const rel of ['.opencode/commands/giro.md', '.opencode/commands/stato.md', '.opencode/commands/prova.md']) {
    assert(/LOOP\.md/.test(read(path.join(ROOT, rel))), rel + ' should point to agente/LOOP.md');
  }
  for (const rel of ['.opencode/agents/verificatore.md', '.opencode/agents/ricercatore.md']) {
    const fm = frontmatter(read(path.join(ROOT, rel)));
    assert(/^mode:\s*subagent\b/m.test(fm.head), rel + ' must be mode: subagent');
    assert(/effect:\s*deny\b/.test(fm.head), rel + ' must deny broad permissions in frontmatter');
  }
  const skill = frontmatter(read(path.join(ROOT, '.opencode/skills/kit-di-campo/SKILL.md')));
  assert(/^name:\s*\S/m.test(skill.head), 'kit-di-campo skill needs a name');
  assert(/ISTRUZIONI\.md/.test(skill.body) && /verifica-browser\.mjs/.test(skill.body), 'kit-di-campo skill should point to ISTRUZIONI.md and the browser test');
});

console.log('\n' + passed + ' checks passed, ' + failures.length + ' failed.');
if (failures.length) { process.exitCode = 1; }
