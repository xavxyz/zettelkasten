// The rules of Panel, checked on the real docs/app.js: every sequence of 4 events, in one page put back between two sequences.
// `part` splits the work by first event, `until` stops at the first break of a rule.
import { Verdict, appBench, sequences } from '../../verification/bench.mjs';

export const rules = ['ListIsOfThisNote', 'LinksKeepTheView', 'DiagramFits', 'ButtonIsTrue', 'FocusIsKept', 'SizeIsKept'];
const WIDE = 1000, NARROW = 400;

export const parts = 8;
export default async function check(docs, { part = null, until = null } = {}) {
  const verdict = new Verdict(rules);
  const b = await appBench(docs);
  await b.release();
  const view = () => (b.window.location.hash.includes('constellation') ? 'constellation' : 'registre');
  const note = () => b.window.location.hash.split('/')[2] ?? null;
  const press = async selector => { const button = b.$(selector); button.focus(); b.click(button); await b.go(b.window.location.hash); };
  const settle = async () => { await new Promise(r => setTimeout(r, 0)); };
  let unfolded = null, asked = false;
  const events = {
    'ouvrir la note 1': () => b.go(`#/${view()}/hub`),
    'ouvrir la note 2': () => b.go(`#/${view()}/moyeu`),
    'presser « fermer »': () => note() && press('[data-action="fermer"]'),
    'changer de vue': () => b.go(`#/${view() === 'registre' ? 'constellation' : 'registre'}${note() ? `/${note()}` : ''}`),
    'déplier « et n autres »': () => { const box = note() && b.$('[data-unfold="depuis"]'); if (box) { b.click(box); unfolded = note(); } },
    'presser « agrandir »': () => { if (note()) { asked = !asked; return press('[data-action="agrandir"]'); } },
    'tourner l’écran': () => b.resize(b.width === WIDE ? NARROW : WIDE),
    'filtrer': () => b.type(b.$('input[type=search]').value ? '' : 'aucun titre'),
  };
  const reset = async () => {
    await b.go('#/registre'); b.type(''); b.resize(WIDE); await settle();
    if (b.document.documentElement.classList.contains('grand')) b.click(b.$('[data-action="agrandir"]'));
    b.document.activeElement.blur?.(); unfolded = null; asked = false;
  };
  for (const steps of sequences(Object.keys(events), 4)) {
    if (part !== null && Object.keys(events).indexOf(steps[0]) !== part) continue;
    if (until && verdict.found[until]) break;
    await reset();
    for (const s of steps) { await events[s](); await settle(); }
    const id = note();
    if (id) {
      if (!b.$('#autres').hidden && unfolded !== id) verdict.breaks('ListIsOfThisNote', steps, `la liste de « ${unfolded ?? 'aucune note'} » reste sous « ${id} »`);
      const stray = [...b.$('#panel').querySelectorAll('[data-note]')].find(a => !a.closest('[hidden]') && !a.getAttribute('href').startsWith(`#/${view()}/`));
      if (stray) verdict.breaks('LinksKeepTheView', steps, `un lien mène à ${stray.getAttribute('href')}`);
      // The boxes shown tell for which width the diagram was drawn: 3 neighbours on a narrow screen, 6 on a wide one.
      const boxes = b.$('#flux').querySelectorAll('[data-id^="a"]').length - 1, wanted = b.width === WIDE ? 6 : 3;
      if (boxes !== wanted) verdict.breaks('DiagramFits', steps, `${boxes} voisines dessinées au lieu de ${wanted}`);
    }
    const large = b.document.documentElement.classList.contains('grand');
    if (b.$('[data-action="agrandir"]').textContent !== (large ? 'réduire' : 'agrandir')) verdict.breaks('ButtonIsTrue', steps, 'le bouton dit le contraire de ce qu’il fait');
    if (large !== asked) verdict.breaks('SizeIsKept', steps, 'le panneau a changé de taille tout seul');
    if (!id && b.document.activeElement.closest('[hidden]')) verdict.breaks('FocusIsKept', steps, 'le focus est sur un élément caché');
  }
  b.close();
  return verdict.found;
}
