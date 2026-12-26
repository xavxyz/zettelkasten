// The box of notes, without DOM or network.

// The folder gives the state. `ring` and `core` draw the star: core is the filled part of the radius.
export const STATES = [
  { folder: 'notes-acceptees', label: 'notes acceptées', ring: false, core: 1 },
  { folder: 'au-reposoir', label: 'au reposoir', ring: true, core: 0.42 },
  { folder: 'scribouillis', label: 'scribouillis', ring: true, core: 0 },
];
export const ALL = 'toutes';

const NOTE_PATH = /^([^/]+)\/([^/]+)\.md$/;
const stateOf = path => STATES.find(s => s.folder === path.match(NOTE_PATH)?.[1]);
export const isNote = path => Boolean(stateOf(path));

export const fold = text => text.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const plain = md => md.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim();

const LINK = /\*\*Liens?\*\*\s*:\s*\*(.+?)\*,?\s*(.*)/g;
const RESEARCH = /^[-*] (Appuie|Nuance)\s*:\s*\[(.+?)\]\((https?:[^\s)]+)\)/gm;

function parseNote({ path, md }) {
  const id = path.match(NOTE_PATH)[2];
  return {
    id, path, md,
    title: plain(md.match(/^# (.+)$/m)?.[1] ?? id),
    state: stateOf(path).label,
    research: [...md.matchAll(RESEARCH)].map(m => ({ kind: m[1].toLowerCase(), title: plain(m[2]), url: m[3] })),
  };
}

export function parseBox(files) {
  const rank = note => STATES.findIndex(s => s.label === note.state);
  const byId = new Map();
  for (const note of files.map(parseNote).sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, 'fr'))) {
    if (!byId.has(note.id)) byId.set(note.id, note);
  }
  const notes = [...byId.values()];
  const byTitle = new Map(notes.map(n => [fold(n.title), n.id]));
  const out = new Map(notes.map(n => [n.id, []]));
  const inc = new Map(notes.map(n => [n.id, []]));
  for (const note of notes) {
    note.links = [];
    for (const [, title, reason] of note.md.matchAll(LINK)) {
      const to = byTitle.get(fold(title));
      if (!to || to === note.id || note.links.some(l => l.to === to)) continue;
      const link = { to, why: plain(reason).replace(/^parce qu(?:e\s+|['’]\s*)/, '') };
      note.links.push(link);
      out.get(note.id).push({ id: to, why: link.why });
      inc.get(to).push({ id: note.id, why: link.why });
    }
  }
  return { notes, byId, out: id => out.get(id), inc: id => inc.get(id) };
}

export function filterNotes(box, { state, q }) {
  const query = fold(q);
  return new Set(box.notes
    .filter(n => (state === ALL || n.state === state) && fold(n.title).includes(query))
    .map(n => n.id));
}

export function cut(text, max) {
  return text.length <= max ? text : text.slice(0, max).replace(/[\s,;:]+\S*$/, '') + '…';
}

const firstSentence = text => (text.match(/^.*?[.!?…](?=\s|$)/)?.[0] ?? text).replace(/\.$/, '');
// French keeps these marks on the line of their word.
const bound = text => text.replace(/ (?=[:;?!»])/g, '\u00a0').replace(/« /g, '«\u00a0');
const quoted = text => `"${bound(text).replace(/["#`|<>[\]{}&*_\\%;]/g, c => `#${c.charCodeAt(0)};`)}"`;

// The neighbourhood of a note as Mermaid text. `nodes` says what each drawn node opens.
export function flowText(box, id, narrow) {
  const limit = narrow ? 3 : 6;
  const nodes = {};
  const lines = [];
  const side = (links, prefix, direction) => {
    const shown = links.length > limit + 1 ? links.slice(0, limit) : links;
    const names = shown.map((link, i) => {
      const name = prefix + i;
      const { title } = box.byId.get(link.id);
      nodes[name] = { title, note: link.id };
      lines.push(`${name}[${quoted(title)}]`);
      return [name, link.why && `|${quoted(cut(firstSentence(link.why), 110))}|`];
    });
    if (shown.length < links.length) {
      const title = `et ${links.length - shown.length} autres`;
      nodes[prefix + 'x'] = { title, list: direction };
      lines.push(`${prefix}x[${quoted(title)}]`);
      names.push([prefix + 'x', '']);
    }
    return names;
  };
  lines.push(`n0[${quoted(box.byId.get(id).title)}]`);
  const before = side(box.inc(id), 'a', 'depuis');
  const after = side(box.out(id), 'b', 'vers');
  const research = box.byId.get(id).research.map((r, i) => {
    nodes['r' + i] = { title: r.title, url: r.url };
    lines.push(`r${i}([${quoted(r.title)}])`);
    return ['r' + i, r.kind];
  });
  if (narrow) {
    for (const group of [before, [...after, ...research]]) {
      group.slice(1).forEach(([name], i) => lines.push(`${group[i][0]} ~~~ ${name}`));
    }
  }
  for (const [name, why] of before) lines.push(`${name} -->${why} n0`);
  for (const [name, why] of after) lines.push(`n0 -->${why} ${name}`);
  for (const [name, kind] of research) lines.push(`n0 -.->|${quoted(kind)}| ${name}`);
  return { text: [`flowchart ${narrow ? 'TB' : 'LR'}`, ...lines].join('\n'), nodes };
}

function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Force layout in 3D, inside the unit sphere. Gravity is uneven so that the box is wider than deep.
export function layout(box) {
  const n = box.notes.length;
  const index = new Map(box.notes.map((note, i) => [note.id, i]));
  const edges = box.notes.flatMap((note, i) => note.links.map(l => [i, index.get(l.to)]));
  const random = seeded(42);
  const p = Float64Array.from({ length: 3 * n }, () => random() * 2 - 1);
  const move = new Float64Array(3 * n);
  const gravity = [0.7, 1.1, 1.5];
  const k = 1.4 / Math.cbrt(n);
  for (let round = 0, heat = 0.12; round < 160; round++, heat *= 0.975) {
    move.fill(0);
    for (let i = 0; i < 3 * n; i += 3) {
      for (let j = i + 3; j < 3 * n; j += 3) {
        const x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2];
        const force = k * k / (x * x + y * y + z * z + 1e-4);
        move[i] += x * force; move[i + 1] += y * force; move[i + 2] += z * force;
        move[j] -= x * force; move[j + 1] -= y * force; move[j + 2] -= z * force;
      }
    }
    for (const [from, to] of edges) {
      const a = 3 * from, b = 3 * to;
      const force = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]) / k;
      for (let c = 0; c < 3; c++) {
        const pull = (p[a + c] - p[b + c]) * force;
        move[a + c] -= pull; move[b + c] += pull;
      }
    }
    for (let i = 0; i < 3 * n; i += 3) {
      for (let c = 0; c < 3; c++) move[i + c] -= p[i + c] * gravity[c];
      const step = Math.min(1, heat / (Math.hypot(move[i], move[i + 1], move[i + 2]) + 1e-9));
      for (let c = 0; c < 3; c++) p[i + c] += move[i + c] * step;
    }
  }
  const middle = [0, 1, 2].map(c => {
    let low = Infinity, high = -Infinity;
    for (let i = c; i < 3 * n; i += 3) { low = Math.min(low, p[i]); high = Math.max(high, p[i]); }
    return (low + high) / 2;
  });
  let radius = 1e-9;
  for (let i = 0; i < 3 * n; i += 3) {
    radius = Math.max(radius, Math.hypot(p[i] - middle[0], p[i + 1] - middle[1], p[i + 2] - middle[2]));
  }
  return new Map(box.notes.map((note, i) => [note.id, middle.map((m, c) => (p[3 * i + c] - m) / radius)]));
}

// Invented notes to test the scale: hubs, loops, islands, several links per note.
export function fakeBox(n) {
  const random = seeded(7);
  const pick = list => list[Math.floor(random() * list.length)];
  const words = 'goût regard essai silence outil contrôle projet lien geste calme seuil atelier jardin sentier fleur soin'.split(' ');
  const titles = Array.from({ length: n }, (_, i) => `Le ${pick(words)} demande un ${pick(words)}, pas un ${pick(words)} (${i + 1})`);
  const hubs = titles.filter((_, i) => i % 60 === 5);
  return parseBox(titles.map((title, i) => {
    const near = () => titles[Math.max(0, Math.min(n - 1, i + Math.round((random() - 0.5) * 24)))];
    const count = random() < 0.08 ? 0 : random() < 0.3 ? 3 : 1;
    const links = Array.from({ length: count }, () => (random() < 0.15 ? pick(hubs) : near()))
      .map(to => `**Lien** : *${to}*, parce que cette note factice en éclaire une autre. Elle ne dit rien de plus.`);
    const folder = random() < 0.25 ? 'notes-acceptees' : random() < 0.25 ? 'au-reposoir' : 'scribouillis';
    const passage = `- ${i % 2 ? 'Appuie' : 'Nuance'} : [Un passage factice](https://github.com/), parce que c'est un exemple.`;
    return { path: `${folder}/factice-${i + 1}.md`, md: [`# ${title}`, '**La source dit** : texte factice.', ...links, passage].join('\n\n') };
  }));
}
