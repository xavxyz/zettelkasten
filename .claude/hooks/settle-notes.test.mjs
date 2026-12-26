// node --test .claude/hooks/settle-notes.test.mjs
// Replays, in scratch clones with their own origin, the two notes an agent left uncommitted on 2026-12-26.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), source = join(here, '../..');

function clone(t, before) {
  const dir = mkdtempSync(join(tmpdir(), 'zk-settle-')), origin = join(dir, 'origin.git'), repo = join(dir, 'repo');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
  run(dir, 'clone', '-q', '--bare', source, origin);
  run(origin, 'update-ref', 'refs/heads/main', before);
  run(origin, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  run(dir, 'clone', '-q', origin, repo);
  const git = (...args) => run(repo, ...args);
  git('config', 'user.name', 'x'); git('config', 'user.email', 'x@example.invalid'); git('config', 'commit.gpgsign', 'false');
  // Asynchronous, so that the tests run side by side.
  const stop = (input = {}) => new Promise((resolve, reject) => {
    const hook = spawn(process.execPath, [join(here, 'settle-notes.mjs')], { cwd: repo, env: { ...process.env, CLAUDE_PROJECT_DIR: repo }, stdio: ['pipe', 'pipe', 'inherit'] });
    let out = '';
    hook.stdout.on('data', data => { out += data; });
    hook.on('error', reject);
    hook.on('close', code => code ? reject(new Error(`hook exited with ${code}`)) : resolve(out ? JSON.parse(out) : null));
    hook.stdin.end(JSON.stringify(input));
  });
  const move = (name, text) => {
    mkdirSync(join(repo, 'au-reposoir'), { recursive: true });
    renameSync(join(repo, 'scribouillis', name), join(repo, 'au-reposoir', name));
    if (text) writeFileSync(join(repo, 'au-reposoir', name), text);
  };
  return { repo, git, stop, move, pushed: () => run(origin, 'rev-parse', 'main') };
}

describe('settle-notes', { concurrency: 5 }, () => {
for (const [before, after, name] of [
  ['97ae6b2', 'b7d499c', 'quand-la-regle-et-l-oeil-se-contredisent.md'],
  ['b7d499c', '3916ed3', 'une-erreur-qui-revient-demande-un-controle.md'],
]) test(`settles ${name}, left uncommitted`, async t => {
  const { repo, git, stop, move, pushed } = clone(t, before);
  move(name, execFileSync('git', ['show', `${after}:au-reposoir/${name}`], { cwd: source, encoding: 'utf8' }));
  writeFileSync(join(repo, 'README.tmp'), 'not a note'); git('add', 'README.tmp');
  assert.match((await stop()).systemMessage, new RegExp(name));
  assert.equal(pushed(), git('rev-parse', 'HEAD'));
  assert.equal(git('rev-parse', 'HEAD:au-reposoir'), git('rev-parse', `${after}:au-reposoir`));
  assert.equal(git('status', '--porcelain'), 'A  README.tmp');
  assert.equal(await stop(), null);
});

const name = 'une-erreur-qui-revient-demande-un-controle.md';

test('does not push a note without the last line, and blocks only once', async t => {
  const { stop, move, pushed, git } = clone(t, 'b7d499c'), before = pushed();
  move(name);
  const { decision, reason } = await stop();
  assert.equal(decision, 'block'); assert.match(reason, /KeptByXavier BREAKS/);
  assert.equal(pushed(), before);
  assert.equal(await stop({ stop_hook_active: true }), null);
  assert.notEqual(git('rev-parse', 'HEAD'), before);
});

test('does not push other work along with a note', async t => {
  const { repo, git, stop, move, pushed } = clone(t, 'b7d499c'), before = pushed();
  writeFileSync(join(repo, 'other.txt'), 'x'); git('add', 'other.txt'); git('commit', '-qm', 'other');
  move(name, readFileSync(join(repo, 'scribouillis', name), 'utf8').replace('parce que…', 'parce que essai.'));
  assert.match((await stop()).reason, /other\.txt/);
  assert.equal(pushed(), before);
});

test('leaves an edited draft alone', async t => {
  const { repo, git, stop } = clone(t, 'b7d499c'), head = git('rev-parse', 'HEAD');
  writeFileSync(join(repo, 'scribouillis', name), '# Autre\n');
  assert.equal(await stop(), null);
  assert.equal(git('rev-parse', 'HEAD'), head);
});
});
