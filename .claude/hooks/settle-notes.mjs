#!/usr/bin/env node
// Stop hook: a note that changed folder is committed, checked with verify-note-lifecycle, then pushed to main.
// It never pushes commits that touch anything other than notes: those wait for Xavier.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const repo = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const git = (args, env = {}) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: repo, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, ...env } }).trim();
const say = message => { console.log(JSON.stringify(message)); process.exit(0); };
// Blocks once per turn: the second time, the agent has been told and may stop.
const block = reason => input.stop_hook_active ? process.exit(0) : say({ decision: 'block', reason });

if (git(['branch', '--show-current']) !== 'main') process.exit(0);
const { STATES } = await import(pathToFileURL(join(repo, 'docs/box.js')).href);
const folders = STATES.map(s => s.folder), folderOf = path => path.split('/')[0];
const [accepted] = folders;
const moves = diff => diff.split('\n').map(line => line.split('\t'))
  .filter(([status, from, to]) => status.startsWith('R') && folderOf(from) !== folderOf(to))
  .map(([, from, to]) => ({ from, to }));

// A scratch index sees a plain mv as well as a git mv, and leaves the real index alone.
function uncommitted() {
  const dir = mkdtempSync(join(tmpdir(), 'zk-index-')), env = { GIT_INDEX_FILE: join(dir, 'index') };
  try {
    git(['read-tree', 'HEAD'], env);
    const filled = folders.map(f => `:(glob)${f}/**`)
      .filter(spec => git(['ls-files', '--cached', '--others', '--exclude-standard', '--', spec], env));
    if (!filled.length) return [];
    git(['add', '-A', '--', ...filled], env);
    return moves(git(['diff', '--cached', '-M', '--name-status', 'HEAD', '--', ...folders], env));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

try {
  for (const { from, to } of uncommitted()) {
    const title = readFileSync(join(repo, to), 'utf8').match(/^# (.+)$/m)?.[1] ?? to;
    const verb = { [accepted]: 'Accepter', 'au-reposoir': 'Garder' }[folderOf(to)] ?? 'Remettre en brouillon';
    git(['add', '--', to]);
    git(['commit', '-q', '-m', `${verb} la note « ${title} »`, '-m', 'Co-Authored-By: Claude <noreply@anthropic.com>', '--', from, to]);
  }

  const base = git(['merge-base', 'origin/main', 'HEAD']);
  const waiting = moves(git(['diff', '-M', '--name-status', base, 'HEAD', '--', ...folders]));
  if (!waiting.length) process.exit(0);
  const names = waiting.map(m => m.to).join(', ');

  const check = spawnSync(process.execPath, [join(repo, '.claude/verification/check.mjs'), 'verify-note-lifecycle'], { cwd: repo, encoding: 'utf8' });
  if (check.status !== 0) block(`Committed but NOT pushed: verify-note-lifecycle fails for ${names}. Tell Xavier which rule breaks. Don't fill in Xavier's line, and don't move the note back without asking.\n${check.stdout}${check.stderr}`);

  const others = git(['log', '--name-only', '--format=', `${base}..HEAD`]).split('\n').filter(p => p && !folders.includes(folderOf(p)));
  if (others.length) block(`Committed and checked but NOT pushed: ${names}. Unpushed commits on main also touch ${[...new Set(others)].join(', ')}. Ask Xavier whether to push them too.`);

  git(['push', '-q', 'origin', 'HEAD:main']);
  say({ systemMessage: `Note commitée, vérifiée et poussée : ${names}` });
} catch (error) {
  block(`The note that changed folder is not settled (commit, check, push). Tell Xavier. ${error.stderr || error.message}`);
}
