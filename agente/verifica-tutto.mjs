// One command that runs every test suite listed in AGENTS.md "## Tests".
// Run: node agente/verifica-tutto.mjs
// No dependencies. Repository files are not modified (browser tests use temp folders).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const SELF = 'agente/verifica-tutto.mjs';

const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
const start = agents.indexOf('## Tests');
const end = agents.indexOf('## End of every round', start);
if (start < 0 || end < 0) {
  console.error('FAIL: AGENTS.md must contain "## Tests" and "## End of every round"');
  process.exit(1);
}
const section = agents.slice(start, end);
const cmds = [...new Set(Array.from(section.matchAll(/\bnode\s+([^\s`]+)/g)).map((m) => m[1].replace(/\\/g, '/')))].filter((c) => c !== SELF);

if (cmds.length === 0) {
  console.error('FAIL: no test commands found in AGENTS.md "## Tests"');
  process.exit(1);
}

const results = [];
for (const script of cmds) {
  const abs = path.join(ROOT, script);
  process.stdout.write('== node ' + script + '\n');
  if (!fs.existsSync(abs)) {
    console.log('MISSING ' + script);
    results.push({ script, ok: false, line: 'script missing' });
    continue;
  }
  const run = spawnSync(process.execPath, [abs], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 600000,
    maxBuffer: 64 * 1024 * 1024
  });
  const out = (run.stdout || '') + (run.stderr ? '\n' + run.stderr : '');
  const lines = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const last = lines.length ? lines[lines.length - 1] : '(no output)';
  // A suite is skipped only when it exits 0 and its final line is the explicit SKIP line.
  const skipped = run.status === 0 && /^SKIP\b/.test(last);
  const passed = !skipped && run.status === 0 && /(^|\s)0 failed\b/.test(last);
  const ok = passed || skipped;
  if (ok) {
    console.log(last);
  } else {
    console.log(out.split(/\r?\n/).slice(-40).join('\n'));
    console.log('exit=' + run.status + (run.error ? ' error=' + run.error.message : ''));
  }
  results.push({ script, ok, passed, line: last, skipped });
}

const failed = results.filter((r) => !r.ok);
const nSkipped = results.filter((r) => r.skipped).length;
const nPassed = results.filter((r) => r.passed).length;
console.log('\n----');
console.log('verifica-tutto: ' + nPassed + ' passed, ' + nSkipped + ' skipped, ' + failed.length + ' failed (of ' + results.length + ' suites).');
if (failed.length) {
  for (const f of failed) { console.log('FAILED ' + f.script); }
  process.exitCode = 1;
}
if (nSkipped > 0) {
  for (const r of results.filter((x) => x.skipped)) { console.log('SKIPPED ' + r.script); }
}
