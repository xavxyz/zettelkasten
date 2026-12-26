#!/usr/bin/env node
// node .claude/verification/check.mjs [--prove] [skill ...]
// Checks the models and the real code against the same rules. --prove also breaks each rule on purpose.
import { execFile, execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { npmModules, tlcTools } from './tools.mjs';

const here = dirname(fileURLToPath(import.meta.url)), repo = join(here, '../..'), skills = join(here, '../skills');
const self = fileURLToPath(import.meta.url);

/* child mode: one real.mjs, in its own process */
if (process.argv[2] === '--real') {
  const [skill, docs, options] = process.argv.slice(3);
  const { default: check } = await import(join(skills, skill, 'real.mjs'));
  const found = await check(docs, JSON.parse(options));
  process.stdout.write(`\n@@${JSON.stringify(found)}`, () => process.exit(0));
  await new Promise(() => {});
}

const prove = process.argv.includes('--prove');
// verify-site drives a browser and has no model: it runs by itself.
const known = readdirSync(skills).filter(s => existsSync(join(skills, s, 'verify.mjs')));
const wanted = process.argv.slice(2).filter(a => a !== '--prove');
const unknown = wanted.filter(s => !known.includes(s));
if (unknown.length) { console.error(`Unknown: ${unknown.join(', ')}. Known: ${known.join(', ')}`); process.exit(2); }

const scratch = mkdtempSync(join(tmpdir(), 'zk-verify-'));
const slots = Math.max(1, Math.min(6, availableParallelism() - 2));
let running = 0; const queue = [];
const run = (file, args, options = {}) => new Promise((resolve, reject) => {
  const start = () => { running++; execFile(file, args, { maxBuffer: 1 << 28, ...options }, (error, stdout, stderr) => {
    running--; queue.shift()?.();
    if (error && typeof error.code !== 'number') reject(error); else resolve({ code: error?.code ?? 0, stdout, stderr });
  }); };
  if (running < slots) start(); else queue.push(start);
});

const { jar, java } = await tlcTools();
npmModules();

async function tlc(skill, model, rules, fault = 'none') {
  const dir = mkdtempSync(join(scratch, `${model}-`));
  const cfg = readFileSync(join(skills, skill, `${model}.cfg`), 'utf8').split('\n').filter(l => l && !l.startsWith('INVARIANT'))
    .map(l => l.replace(/Break = ".*"/, `Break = "${fault}"`));
  cpSync(join(skills, skill, `${model}.tla`), join(dir, `${model}.tla`));
  writeFileSync(join(dir, `${model}.cfg`), [...cfg, ...rules.map(r => `INVARIANT ${r}`)].join('\n'));
  // TLC unpacks its own modules into java.io.tmpdir: shared, two runs at once would break each other.
  const { code, stdout } = await run(java, [`-Djava.io.tmpdir=${dir}`, '-XX:+UseParallelGC', '-Xmx1g', '-cp', jar, 'tlc2.TLC', '-workers', '1', '-metadir', join(dir, 'states'), `${model}.tla`], { cwd: dir });
  const broken = stdout.match(/Invariant (\w+) is violated/)?.[1] ?? null;
  if (code !== 0 && !broken) throw new Error(`TLC failed on ${model}:\n${stdout}`);
  return { broken, states: Number(stdout.match(/(\d+) distinct states found/g)?.at(-1).split(' ')[0]), steps: [...stdout.matchAll(/^State \d+: <(\w+)/gm)].map(m => m[1]) };
}
const steps = text => text.split(' : ')[0].split(' → ').length;
async function real(skill, docs, { parts = 1, until = null } = {}) {
  const runs = await Promise.all(Array.from({ length: parts }, async (_, part) => {
    const { code, stdout, stderr } = await run(process.execPath, [self, '--real', skill, docs, JSON.stringify({ part: parts > 1 ? part : null, until })]);
    if (code) throw new Error(`real.mjs of ${skill} failed:\n${stderr}`);
    return JSON.parse(stdout.split('\n@@').at(-1));
  }));
  return Object.fromEntries(Object.keys(runs[0]).map(rule => [rule, runs.map(r => r[rule]).filter(Boolean).sort((a, b) => steps(a) - steps(b))[0] ?? null]));
}

let bad = 0;
const out = (ok, text) => { if (!ok) bad++; return `  ${ok ? 'ok ' : 'NON'} ${text}`; };

async function verify(skill) {
  const { default: v } = await import(join(skills, skill, 'verify.mjs'));
  const lines = [], finding = rule => rule in v.findings;
  const { parts = 1, rules: checked } = await import(join(skills, skill, 'real.mjs'));
  const changed = execFileSync('git', ['diff', '--name-only', v.sync, '--', ...v.covers], { cwd: repo, encoding: 'utf8' }).trim();
  if (changed) lines.push(`  !!! changed since the sync commit ${v.sync}, read it against the model: ${changed.split('\n').join(', ')}`);

  const jobs = [];
  for (const [model, { rules }] of Object.entries(v.models)) {
    const holding = rules.filter(r => !finding(r));
    if (holding.length) jobs.push(tlc(skill, model, holding).then(r => out(!r.broken, `model ${model}: ${r.broken ? `${r.broken} BREAKS: ${r.steps.join(' → ')}` : `${holding.join(', ')} hold (${r.states} states)`}`)));
    for (const rule of rules.filter(finding)) jobs.push(tlc(skill, model, [rule]).then(r => out(r.broken, r.broken ? `model ${model}: known finding ${rule}: ${r.steps.join(' → ')}` : `model ${model}: ${rule} no longer breaks: take it out of findings`)));
  }
  jobs.push(real(skill, join(repo, 'docs'), { parts }).then(found => checked.map(rule => {
    const trace = found[rule];
    if (finding(rule)) return out(trace, trace ? `code: known finding ${rule}: ${trace}` : `code: ${rule} no longer breaks: take it out of findings`);
    return out(!trace, trace ? `code: ${rule} BREAKS: ${trace}` : `code: ${rule} holds`);
  }).join('\n')));

  if (prove) {
    for (const [model, { breaks }] of Object.entries(v.models)) for (const [fault, rule] of Object.entries(breaks)) {
      jobs.push(tlc(skill, model, [rule], fault).then(r => out(r.broken === rule, `proof: model ${model} with "${fault}" ${r.broken ? 'breaks' : 'DOES NOT break'} ${rule}`)));
    }
    v.mutants.forEach((mutant, i) => jobs.push((async () => {
      const copy = join(scratch, `${skill}-mutant-${i}`);
      if (mutant.change) {
        execFileSync('git', ['clone', '-q', '--no-hardlinks', repo, copy]);
        mutant.change(copy, (...args) => execFileSync('git', ['-c', 'user.name=x', '-c', 'user.email=x@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: copy, stdio: 'pipe' }));
      } else {
        cpSync(join(repo, 'docs'), join(copy, 'docs'), { recursive: true });
        for (const [file, from, to] of mutant.edits) {
          const path = join(copy, file), text = readFileSync(path, 'utf8');
          if (!text.includes(from)) return out(false, `proof: ${mutant.name}: the text to break is no longer in ${file}`);
          writeFileSync(path, text.replace(from, () => to));
        }
      }
      const found = await real(skill, join(copy, 'docs'), { until: mutant.rule });
      return out(found[mutant.rule], `proof: code with "${mutant.name}" ${found[mutant.rule] ? `breaks ${mutant.rule}: ${found[mutant.rule]}` : `DOES NOT break ${mutant.rule}`}`);
    })()));
  }
  lines.push(...await Promise.all(jobs));
  return `${skill}\n${lines.join('\n')}`;
}

try {
  const reports = await Promise.all((wanted.length ? wanted : known).map(verify));
  console.log(reports.join('\n\n'));
  console.log(bad ? `\n${bad} line(s) marked NON.` : '\nEverything is as recorded: the rules hold, except the known findings.');
} finally { rmSync(scratch, { recursive: true, force: true }); }
process.exit(bad ? 1 : 0);
