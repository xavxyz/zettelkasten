import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const move = (repo, git, from, to, edit = md => md) => {
  mkdirSync(join(repo, to.split('/')[0]), { recursive: true });
  git('mv', from, to);
  writeFileSync(join(repo, to), edit(readFileSync(join(repo, to), 'utf8')));
  git('commit', '-qam', 'scratch');
};
const essai = 'notes/essai.md';
const keep = md => md.replace(/^\*\*Xavier\*\*.*$/m, '**Xavier** : je la garde parce que essai.');
// A note written for the proof, so that it does not depend on the drafts of the day.
const draft = (repo, git) => {
  const path = 'brouillons/essai.md';
  mkdirSync(join(repo, 'brouillons'), { recursive: true });
  writeFileSync(join(repo, path), `# Une note d'essai pour la vérification\n\n${'Une ligne pour que git suive le fichier.\n\n'.repeat(5)}- Appuie : [Un passage](https://example.invalid/), parce que essai.\n\n**Xavier** : je la garde parce que…\n`);
  git('add', path); git('commit', '-qm', 'scratch');
  return path;
};

export default {
  sync: 'd8b14e3',
  covers: ['docs/agents/notes.md', 'docs/box.js'],
  findings: {},
  models: {
    NoteLifecycle: { rules: ['KeptHasResearch', 'KeptByXavier', 'FinishedHasRested'],
      breaks: { 'no-research-check': 'KeptHasResearch', 'no-last-line': 'KeptByXavier', 'no-night': 'FinishedHasRested' } },
  },
  mutants: [
    { name: 'a kept note without research', rule: 'KeptHasResearch', change: (repo, git) => move(repo, git, draft(repo, git), 'en-repos/essai.md', md => keep(md).replace(/^- (Appuie|Nuance).*$/gm, '')) },
    { name: 'a draft moved without the last line', rule: 'KeptByXavier', change: (repo, git) => move(repo, git, draft(repo, git), 'en-repos/essai.md') },
    { name: 'kept and finished the same day', rule: 'FinishedHasRested', change: (repo, git) => { move(repo, git, draft(repo, git), 'en-repos/essai.md', keep); move(repo, git, 'en-repos/essai.md', essai); } },
  ],
};
