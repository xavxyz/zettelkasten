// The three journeys, as a reader does them. A step is `act` (a real click, tap or key) and what must then be seen.
// `expect` is a sentence for the report; `holds` returns nothing when it is true, else what is wrong.
import { distance, nearest } from './look.mjs';

const plain = text => text.toLowerCase().replace(/œ/g, 'oe').normalize('NFKD').replace(/\p{M}/gu, '');
const same = (what, found, wanted) => JSON.stringify(found) === JSON.stringify(wanted) ? null : `${what}: ${JSON.stringify(found)}, not ${JSON.stringify(wanted)}`;
const first = (...problems) => problems.find(Boolean) ?? null;

const readPage = page => page.evaluate(() => {
  const text = selector => document.querySelector(selector)?.textContent.trim() ?? '';
  const box = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
  return {
    hash: decodeURIComponent(location.hash), notice: text('#avis'), count: text('#compte'), title: text('#titre'),
    open: !document.querySelector('#panel').hidden, state: text('#entete dd'), panel: box('#panel'), free: box('#registre'),
    enlarge: { shown: document.querySelector('[data-action="agrandir"]').checkVisibility(), word: text('[data-action="agrandir"]') },
    pressed: text('#etats [aria-pressed="true"]'),
    boxes: [...document.querySelectorAll('#flux .pele-node')].map(n => n.textContent.replace(/\s+/g, ' ').trim()),
    rows: [...document.querySelectorAll('.row')].map(r => ({
      id: r.dataset.note, state: r.querySelector('.etat').textContent, title: r.querySelector('.titre').textContent,
      links: r.querySelector('.nombres').textContent.match(/\d+/g).map(Number), shown: !r.hidden, current: r.getAttribute('aria-current') === 'true',
    })),
  };
});
const row = id => `.row[data-note="${id}"]`;
const isOpen = (now, note, view = 'registre') => first(
  same('panel open', now.open, true), same('title', now.title, note.title), same('state', now.state, note.state), same('address', now.hash, `#/${view}/${note.id}`));

/* 1. real notes: the numbers come from GitHub's own answer, read beside the page */
async function searchAndFilter({ step, page, press, type, github }) {
  let notes, query, state;
  const shown = now => now.rows.filter(r => r.shown);
  await step({
    name: 'open', expect: 'The register lists every note that GitHub has on main, with no notice of an old copy.',
    act: () => page.waitForSelector('.row'),
    holds: async now => { notes = now.rows; return first(same('notice', now.notice, ''), same('notes on screen', shown(now).length, await github()), same('count', now.count, `${notes.length} notes`)); },
  });
  await step({
    name: 'search', expect: 'Only the titles that hold the word typed, without its accents, stay in the list, and the count says how many.',
    act: () => {
      const words = notes.flatMap(n => plain(n.title).match(/\p{L}{5,}/gu) ?? []);
      query = words.find(w => notes.some(n => /[^\x00-\x7f]/.test(n.title) && plain(n.title).includes(w))) ?? words[0];
      return type(query);
    },
    holds: now => { const wanted = notes.filter(n => plain(n.title).includes(query));
      return first(same(`titles with "${query}"`, shown(now).map(r => r.id), wanted.map(n => n.id)), same('count', now.count, `${wanted.length} note${wanted.length > 1 ? 's' : ''} sur ${notes.length}`)); },
  });
  await step({
    name: 'search-nothing', expect: 'A word that no title holds empties the list, and the page says so.',
    act: () => type('zzzz'),
    holds: now => first(same('rows', shown(now).length, 0), same('count', now.count, 'aucune note ne correspond')),
  });
  await step({
    name: 'filter', expect: 'With the search emptied and one state pressed, only the notes of that state stay, and its button is darker than the others.',
    act: async () => { await type(''); state = notes.at(-1).state; await press(page.getByRole('button', { name: state, exact: true })); },
    holds: now => first(same('button pressed', now.pressed, state), same(`rows in ${state}`, shown(now).map(r => r.id), notes.filter(n => n.state === state).map(n => n.id))),
  });
  await step({
    name: 'filter-all', expect: '"toutes" gives the whole list back.',
    act: () => press(page.getByRole('button', { name: 'toutes', exact: true })),
    holds: now => first(same('rows', shown(now).length, notes.length), same('button pressed', now.pressed, 'toutes')),
  });
}

/* 2. from the register: open, read the diagram, follow links, enlarge, close */
async function readANote({ step, page, press, check, size }) {
  await page.waitForSelector('.row', { state: 'attached' });
  const { rows } = await readPage(page), find = id => rows.find(r => r.id === id);
  let note = rows.find(r => r.links[0] >= 2 && r.links[1] >= 1) ?? rows.find(r => r.links[0] && r.links[1]);
  if (!note) throw new Error('No note has links both ways: this journey needs one.');
  const portrait = size.width < size.height;
  await step({
    name: 'open', expect: 'The note opens beside the register (below it in portrait) with its title and state, and its row is highlighted.',
    act: () => press(page.locator(row(note.id))),
    holds: now => first(isOpen(now, note), same('highlighted rows', now.rows.filter(r => r.current).map(r => r.id), [note.id]),
      now.free.width && (portrait ? now.free.bottom <= now.panel.y + 1 : now.free.right <= now.panel.x + 1) ? null : 'the panel covers the register'),
  });
  await step({
    name: 'diagram', expect: 'The diagram shows the note on a darker ground, one box per linked note and passage of research, and every text fits in its box.',
    act: () => page.evaluate(() => { const own = document.querySelector('#flux [data-id="n0"]').getBoundingClientRect(), panel = document.querySelector('#panel'), r = panel.getBoundingClientRect(); panel.scrollTop += own.y + own.height / 2 - r.y - r.height / 2; }),
    holds: async now => {
      const spills = await page.evaluate(() => [...document.querySelectorAll('#flux .pele-node')].filter(n => {
        const [text, shape] = [n.querySelector('text'), n.querySelector('rect, path, polygon')].map(e => e.getBoundingClientRect());
        return text.left < shape.left || text.right > shape.right || text.top < shape.top || text.bottom > shape.bottom;
      }).map(n => n.textContent));
      const [before, after] = note.links, limit = await page.evaluate(() => document.querySelector('#flux').clientWidth < 600 ? 3 : 6);
      const side = n => n > limit + 1 ? limit + 1 : n;
      const research = await page.evaluate(() => document.querySelectorAll('#flux a[target="_blank"]').length);
      const own = await page.locator('#flux [data-id="n0"]').boundingBox();
      const inSight = own.x >= now.panel.x && own.x + own.width <= now.panel.right && own.y >= now.panel.y && own.y + own.height <= now.panel.bottom;
      return first(inSight ? null : 'the box of the open note is out of sight', same('text out of its box', spills, []), same('boxes', now.boxes.length, 1 + side(before) + side(after) + research));
    },
  });
  await step({
    name: 'text', expect: 'Under the diagram, the title and the text of the note read easily, and no line is cut at the side.',
    act: () => page.evaluate(() => { const top = s => document.querySelector(s).getBoundingClientRect(); document.querySelector('#panel').scrollTop += top('#titre').top - top('#barre').bottom - 8; }),
    holds: () => page.locator('#texte').evaluate(e => e.innerText.trim().length > 0 && e.getBoundingClientRect().top < innerHeight ? null : 'the text is not on screen'),
  });
  await step({
    name: 'follow-diagram', target: page.locator('#flux a[data-note]').first(), expect: 'Pressing a box of the diagram opens that note, still in the register.',
    act: async () => { const link = page.locator('#flux a[data-note]').first(); note = find(await link.getAttribute('data-note')); await press(link); },
    holds: now => isOpen(now, note),
  });
  await step({
    name: 'follow-text', target: page.locator('#texte a[data-note]').first(), expect: 'Pressing the title after "Lien" in the text opens that note, from its top.',
    act: async () => { const link = page.locator('#texte a[data-note]').first(); note = find(await link.getAttribute('data-note')); await press(link); },
    holds: async now => first(isOpen(now, note), same('scroll of the panel', await page.evaluate(() => document.querySelector('#panel').scrollTop), 0)),
  });
  await step({
    name: 'enlarge', expect: portrait ? 'The note fills the screen and the button now says "réduire".' : 'There is no "agrandir" button: only a phone held upright has one.',
    act: () => portrait ? press(page.locator('[data-action="agrandir"]')) : null,
    holds: now => portrait
      ? first(same('button', now.enlarge.word, 'réduire'), same('panel', [now.panel.y, Math.round(now.panel.height)], [0, size.height]))
      : same('"agrandir" shown', now.enlarge.shown, false),
  });
  await step({
    name: 'close', expect: 'The panel is gone, the register has the whole screen again, and the row of the note is in sight.',
    act: () => press(page.locator('[data-action="fermer"]')),
    holds: async now => { const at = await page.locator(row(note.id)).boundingBox();
      check('row-in-sight', at && at.y + at.height > now.free.y && at.y < size.height ? null : `the row of "${note.title}" has the focus but is out of sight`);
      return first(same('panel open', now.open, false), same('address', now.hash, '#/registre'), same('width of the register', now.free.width, size.width)); },
  });
}

/* 3. from the constellation: open one note of each state, and recognise the state on the star */
async function recogniseStates({ step, page, touch, press, profile, check, size }) {
  await page.waitForSelector('.row', { state: 'attached' });
  const { rows } = await readPage(page), states = [...new Set(rows.map(r => r.state))];
  // window.__sky says where a star is; the click itself goes to the screen.
  const stars = async () => {
    const [places, area] = await page.evaluate(ids => [ids.map(id => window.__sky.screen(id)), document.querySelector('#registre').getBoundingClientRect().toJSON()], rows.map(r => r.id));
    const all = rows.map((r, i) => ({ ...r, ...places[i] }));
    const alone = s => Math.min(...all.filter(o => o !== s).map(o => Math.hypot(o.x - s.x, o.y - s.y)));
    return all.filter(s => s.x > area.x + 15 && s.x < area.right - 15 && s.y > area.y + 15 && s.y < area.bottom - 15).sort((a, b) => alone(b) - alone(a));
  };
  let atRest = {}, legend = {}, chosen = {};
  await step({
    name: 'constellation', expect: 'Every state has its own drawing, the same on the stars as in the legend at the bottom.',
    act: () => press(page.locator('nav a[data-view="constellation"]')),
    holds: async () => {
      const seen = await stars();
      const examples = states.map(state => seen.find(s => s.state === state));
      const icons = await page.evaluate(() => [...document.querySelectorAll('#legende span')].map(s => { const r = s.querySelector('svg').getBoundingClientRect(); return { state: s.textContent.trim(), x: r.x + r.width / 2, y: r.y + r.height / 2, reach: 6 }; }));
      const missing = states.filter((_, i) => !examples[i]);
      if (missing.length) return `no star in sight for ${missing.join(', ')}`;
      atRest = await profile('rest', examples.map(s => ({ ...s, reach: 13 })));
      legend = await profile('legend', icons);
      states.forEach((a, i) => states.slice(i + 1).forEach(b => {
        const d = distance(atRest[a], atRest[b]);
        check('states-differ', d > 0.15 ? null : `"${a}" and "${b}" are drawn alike (distance ${d.toFixed(2)})`);
      }));
      for (const state of states) { const like = nearest(atRest[state], legend); check('legend', like === state ? null : `a star "${state}" looks like "${like}" in the legend`); }
      return null;
    },
  });
  for (const state of states) {
    let star;
    await step({
      name: `star-${plain(state).replace(/ /g, '-')}`, expect: `Clicking a star opens its note, and the star still shows that the note is in "${state}".`,
      act: async () => { star = (await stars()).find(s => s.state === state); await touch(star.x, star.y); },
      holds: async now => {
        const wrong = isOpen(now, star, 'constellation');
        if (wrong) return `${wrong}, after a click at ${Math.round(star.x)}, ${Math.round(star.y)}`;
        const place = await page.evaluate(id => window.__sky.screen(id), star.id);
        chosen = { ...chosen, ...await profile('chosen', [{ state, ...place, reach: 13 }]) };
        const like = nearest(chosen[state], atRest);
        check('chosen-state', like === state ? null : `the open star is in "${state}" but looks like "${like}": to its own state ${distance(chosen[state], atRest[state]).toFixed(2)}, to "${like}" ${distance(chosen[state], atRest[like]).toFixed(2)}`);
        return null;
      },
    });
    await step({
      name: `close-${plain(state).replace(/ /g, '-')}`, expect: 'The panel is gone, and the whole box is in sight again.',
      act: () => press(page.locator('[data-action="fermer"]')),
      holds: async now => first(same('panel open', now.open, false), same('address', now.hash, '#/constellation'), same('width of the view', now.free.width, size.width)),
    });
  }
}

export { readPage };
export const JOURNEYS = {
  1: { title: 'search and filter the real notes', start: '#/registre', run: searchAndFilter },
  2: { title: 'read a note from the register', start: '#/registre', run: readANote },
  3: { title: 'open stars and recognise their state', start: '#/registre', run: recogniseStates },
};
