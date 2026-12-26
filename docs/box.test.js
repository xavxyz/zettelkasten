import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ALL, STATES, cut, fakeBox, filterNotes, flowText, layout, parseBox } from './box.js';

const repo = new URL('../', import.meta.url);
const realFiles = STATES.flatMap(({ folder }) => readdirSync(new URL(folder, repo))
  .filter(name => name.endsWith('.md'))
  .map(name => ({ path: `${folder}/${name}`, md: readFileSync(new URL(`${folder}/${name}`, repo), 'utf8') })));
const file = (path, title, ...lines) => ({ path, md: [`# ${title}`, ...lines].join('\n\n') });

test('the real notes: every written link finds its note', () => {
  const box = parseBox(realFiles);
  assert.equal(box.notes.length, realFiles.length);
  for (const note of box.notes) {
    const { md } = realFiles.find(f => f.path === note.path);
    assert.equal(note.links.length, md.split('**Lien** :').length - 1, note.path);
    assert.equal(note.research.length, md.split(/^- (?:Appuie|Nuance) :/m).length - 1, note.path);
  }
});

test('a real note gives its state, title, reason and passages', () => {
  const note = parseBox(realFiles).byId.get('une-boite-de-notes-repond-a-qui-la-questionne');
  assert.equal(note.title, "Une boîte de notes ne répond qu'à celui qui lui pose une question");
  assert.equal(note.links[0].to, 'on-peut-lancer-plus-qu-on-ne-peut-suivre');
  assert.match(note.links[0].why, /^une note est aussi une chose lancée\./);
  assert.deepEqual(note.research.map(r => r.kind), ['appuie', 'nuance']);
  assert.match(note.research[0].url, /^https:\/\/github\.com\/.+#L133-L138$/);
});

test('states come from folders and order the notes, then titles', () => {
  const box = parseBox([file('scribouillis/c.md', 'Zèbre'), file('scribouillis/d.md', 'Écho'), file('au-reposoir/b.md', 'B'), file('notes-acceptees/a.md', 'Z')]);
  assert.deepEqual(box.notes.map(n => [n.id, n.state]), [['a', 'notes acceptées'], ['b', 'au reposoir'], ['d', 'scribouillis'], ['c', 'scribouillis']]);
});

test('several links, loops, islands and unknown titles', () => {
  const box = parseBox([
    file('notes-acceptees/a.md', 'L’œil décide', '**Lien** : *Second*, parce que oui. Et encore.', '**Lien** : *Troisième*, parce qu’il le faut', '**Lien** : *Jamais écrite*, parce que non'),
    file('notes-acceptees/b.md', 'Second', "**Lien** : *L'œil décide*, parce qu'on boucle."),
    file('notes-acceptees/c.md', 'Troisième'),
    file('notes-acceptees/d.md', 'Île'),
  ]);
  assert.deepEqual(box.out('a'), [{ id: 'b', why: 'oui. Et encore.' }, { id: 'c', why: 'il le faut' }]);
  assert.deepEqual(box.inc('a'), [{ id: 'b', why: 'on boucle.' }]);
  assert.deepEqual([box.out('d'), box.inc('d')], [[], []]);
});

test('the filter ignores accents and ligatures, and combines state and title', () => {
  const box = parseBox([file('notes-acceptees/a.md', 'L’œil et la règle'), file('scribouillis/b.md', 'La REGLE seule'), file('scribouillis/c.md', '幽種佳花')]);
  const found = (state, q) => [...filterNotes(box, { state, q })];
  assert.deepEqual(found(ALL, 'régle'), ['a', 'b']);
  assert.deepEqual(found(ALL, 'oeil'), ['a']);
  assert.deepEqual(found('scribouillis', 'regle'), ['b']);
  assert.deepEqual(found(ALL, '佳花'), ['c']);
  assert.deepEqual(found('au reposoir', ''), []);
});

test('the flow keeps Mermaid safe from the text of the notes', () => {
  const nasty = 'Un "titre" [et] #1 | `code` ; %% <b>';
  const box = parseBox([
    file('notes-acceptees/a.md', nasty, '**Lien** : *B*, parce que a|b "c" --> d]. Suite.', '- Nuance : [Un "passage"](https://example.org/p#L1), parce que.'),
    file('notes-acceptees/b.md', 'B'),
  ]);
  const { text, nodes } = flowText(box, 'a', false);
  const labels = [...text.matchAll(/"([^"]*)"/g)].map(m => m[1]);
  assert.equal(labels.length, 5);
  for (const label of labels) assert.doesNotMatch(label.replace(/#\d+;/g, ''), /["#`|<>[\]{}]/);
  const read = label => label.replace(/#(\d+);/g, (_, code) => String.fromCharCode(code)).replace(/\u00a0/g, ' ');
  assert.ok(labels.map(read).includes('Un "titre" [et] #1 | code ; %% <b>'));
  assert.ok(labels.map(read).includes('a|b "c" --> d]'));
  assert.deepEqual(Object.values(nodes).map(n => n.note ?? n.url), ['b', 'https://example.org/p#L1']);
});

test('the flow of a hub stays short and sends to the list', () => {
  const many = Array.from({ length: 20 }, (_, i) => file(`notes-acceptees/n${i}.md`, `N${i}`, '**Lien** : *Centre*, parce que oui'));
  const { nodes } = flowText(parseBox([file('notes-acceptees/centre.md', 'Centre'), ...many]), 'centre', false);
  assert.equal(Object.values(nodes).filter(n => n.note).length, 6);
  assert.deepEqual(Object.values(nodes).at(-1), { title: 'et 14 autres', list: 'depuis' });
});

test('a long reason is cut on a word', () => {
  assert.equal(cut('un deux trois quatre', 12), 'un deux…');
  assert.equal(cut('court', 12), 'court');
});

test('the layout is the same at each opening, inside the unit sphere, with no two stars together', () => {
  const places = layout(fakeBox(300));
  assert.deepEqual(places, layout(fakeBox(300)));
  const all = [...places.values()];
  assert.ok(all.every(p => Math.hypot(...p) <= 1 + 1e-9));
  const closest = Math.min(...all.flatMap((a, i) => all.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))));
  assert.ok(closest > 0.01, `closest pair: ${closest}`);
});
