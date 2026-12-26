// The rules of NoteLifecycle, checked on the note files and their git history.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const rules = ['KeptHasResearch', 'KeptByXavier', 'AcceptedHasRested'];
// Folders give the state since this commit. Before it, notes/ also held notes that had not rested.
const FOLDERS_SINCE = '93a555a';
// notes-acceptees/ was called notes/ at first. Going from one to the other is a renaming, not an acceptance.
const wasAccepted = (path, accepted) => [accepted, 'notes'].includes(path?.split('/')[0]);
const lastLine = md => md.match(/^\*\*Xavier\*\*\s*:\s*(.*)$/m)?.[1].replace(/^je (?:la )?garde parce que…?/, '').trim() ?? '';

export default async function check(docs) {
  const repo = join(docs, '..');
  const { STATES, parseBox } = await import(pathToFileURL(join(docs, 'box.js')).href);
  const git = (...args) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: repo, encoding: 'utf8' });
  const found = Object.fromEntries(rules.map(r => [r, []]));
  const [accepted, resting] = STATES.map(s => s.folder);
  const paths = git('ls-files', accepted, resting).split('\n').filter(p => p.endsWith('.md'));
  const known = new Set(git('rev-list', `${FOLDERS_SINCE}..HEAD`).split('\n'));
  for (const path of paths) {
    const md = readFileSync(join(repo, path), 'utf8'), name = basename(path, '.md');
    if (!parseBox([{ path, md }]).notes[0].research.length) found.KeptHasResearch.push(name);
    if (!lastLine(md)) found.KeptByXavier.push(name);
    if (!path.startsWith(`${accepted}/`)) continue;
    // newest first: commit, day, path at that commit, path before it
    const history = git('log', '--follow', '--format=@%H %ad', '--date=short', '--name-status', '--', path).split('\n@')
      .map(entry => { const [head, , change = ''] = entry.replace(/^@/, '').split('\n'); const [commit, day] = head.split(' '); const [status, ...files] = change.split('\t'); return { commit, day, at: files.at(-1), from: status?.startsWith('M') ? files[0] : files.at(-2) }; });
    const arrival = history.findIndex(h => wasAccepted(h.at, accepted) && !wasAccepted(h.from, accepted));
    if (!known.has(history[arrival].commit)) continue;
    const kept = history.slice(arrival).filter(h => lastLine(git('show', `${h.commit}:${h.at}`))).at(-1);
    if (kept.day >= history[arrival].day) found.AcceptedHasRested.push(`${name} (gardée et acceptée le ${kept.day})`);
  }
  return Object.fromEntries(rules.map(r => [r, found[r].length ? found[r].join(' ; ') : null]));
}
