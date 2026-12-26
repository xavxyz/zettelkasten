// The rules of Camera, Pointer and Names, checked on the real docs/sky.js.
import { Verdict, sequences, skyBench } from '../../verification/bench.mjs';

export const rules = ['ViewGivenBack', 'ViewGivenBackAfterQuickOpen', 'ViewGivenBackAfterRecentre', 'UntouchedIsCentred',
  'MovingNeverOpens', 'NoHandOverNothing', 'PictureIsCurrent'];
const CORNER = [3, 597];   // no star there at rest

export default async function check(docs) {
  const verdict = new Verdict(rules);
  const open = await skyBench(docs);
  camera(open, verdict);
  pointer(open, verdict);
  // more than LABELS_AT_REST stars: hovering one is then the only way to read its name
  names(await skyBench(docs, 60), verdict);
  return verdict.found;
}

/* Camera: every sequence of 5 events */
function camera(open, verdict) {
  const events = {
    'ouvrir la note 1': b => b.show(b.ids[0]),
    'ouvrir la note 2': b => b.show(b.ids[1]),
    'fermer': b => b.show(null),
    'faire glisser la vue': b => { b.send('pointerdown', ...CORNER, { shiftKey: true }); b.send('pointermove', 90, 560); b.send('pointercancel', 90, 560); },
    'zoomer': b => b.send('wheel', 600, 400, { deltaY: -100 }),
    'recentrer': b => b.sky.recentre(),
    'changer la taille': b => b.sky.resize(),
    'attendre la fin': b => b.run(500),
    'attendre 100 ms': b => b.run(100),
  };
  const replay = steps => { const b = open(); for (const s of steps) events[s](b); return b; };
  const view = b => { const p = b.at(b.ids[0]), q = b.at(b.ids[2]); return [p.x, p.y, q.x, q.y]; };
  const settled = steps => { const b = replay(steps); b.run(500); return view(b); };
  const same = (v, w) => v.every((x, i) => Math.abs(x - w[i]) < 0.5);
  const framed = settled([]);
  const opens = s => s.startsWith('ouvrir');
  for (const steps of sequences(Object.keys(events), 5)) {
    if (steps.at(-1) !== 'fermer') continue;
    let from = null, owed = null, zoomed = false, moving = false, touched = false, noteOpen = false;
    for (const [i, s] of steps.slice(0, -1).entries()) {
      if (opens(s) && !noteOpen) { owed = settled(steps.slice(0, i)); from = moving ? 'ViewGivenBackAfterQuickOpen' : 'ViewGivenBack'; noteOpen = true; zoomed = false; }
      if (s === 'fermer') noteOpen = false;
      if (s === 'recentrer' || (s === 'changer la taille' && !touched)) { touched = false; zoomed = false; owed = framed; from = 'ViewGivenBackAfterRecentre'; }
      else if (s === 'changer la taille') owed = null;
      if (s === 'zoomer') zoomed = true;
      if (s === 'zoomer' || s === 'faire glisser la vue') { touched = true; moving = false; }
      else if (s === 'attendre la fin' || s === 'changer la taille') moving = false;
      else if (s !== 'attendre 100 ms') moving = true;
    }
    if (!noteOpen || !owed || zoomed) continue;
    const end = settled(steps);
    if (!same(end, owed)) {
      const off = Math.hypot(end[0] - owed[0], end[1] - owed[1]);
      verdict.breaks(from, steps, `la vue rendue est à ${off.toFixed(0)} px de celle d'avant l'ouverture`);
    }
  }
  for (const steps of sequences(['ouvrir la note 1', 'ouvrir la note 2', 'fermer', 'recentrer', 'changer la taille'], 3)) {
    const b = replay(steps); b.run(500);
    const middle = b.free(), at = b.note ? b.at(b.note) : null;
    if (at ? Math.hypot(at.x - middle.x - middle.width / 2, at.y - middle.y - middle.height / 2) > 0.5 : !same(view(b), framed)) {
      verdict.breaks('UntouchedIsCentred', steps, 'la vue n’est pas centrée');
    }
  }
}

/* Pointer: every sequence of 5 events, with two fingers and a mouse */
function pointer(open, verdict) {
  const star = b => b.at(b.ids[0]);
  const touch = (type, id) => b => { const { x, y } = star(b); b.send(type, x + (id - 1) * 5, y, { pointerId: id, pointerType: 'touch' }); };
  const events = {
    'poser le doigt 1': touch('pointerdown', 1), 'poser le doigt 2': touch('pointerdown', 2),
    'lever le doigt 1': touch('pointerup', 1), 'lever le doigt 2': touch('pointerup', 2),
    'déplacer le doigt 1': b => { const { x, y } = star(b); b.send('pointermove', x + 40, y, { pointerType: 'touch' }); },
    'survoler une étoile': b => { const { x, y } = star(b); b.send('pointermove', x, y); },
    'survoler le vide': b => b.send('pointermove', ...CORNER),
    'sortir': b => b.send('pointerleave', 0, 0),
    'ouvrir la note 2': b => { b.show(b.ids[1]); b.run(500); },
  };
  const isDown = { 1: false, 2: false };
  for (const steps of sequences(Object.keys(events), 5)) {
    isDown[1] = isDown[2] = false;
    let moved = false, possible = true;
    for (const s of steps) {
      const f = s.match(/doigt (\d)/)?.[1], any = isDown[1] || isDown[2];
      if (s.startsWith('poser')) { if (isDown[f]) possible = false; moved = any; isDown[f] = true; }
      else if (f && !isDown[f]) possible = false;
      else if (s.startsWith('lever')) isDown[f] = false;
      else if (s.startsWith('déplacer')) moved = true;
      else if (any) possible = false;
      if (!possible) break;
    }
    const last = steps.at(-1);
    if (!possible || !(last.startsWith('lever') || last === 'survoler le vide')) continue;
    const b = open();
    for (const s of steps.slice(0, -1)) events[s](b);
    const before = b.opened.length;
    events[last](b);
    if (last.startsWith('lever') && moved && b.opened.length > before) verdict.breaks('MovingNeverOpens', steps, 'une note s’ouvre');
    if (last === 'survoler le vide' && b.canvas.style.cursor === 'pointer') verdict.breaks('NoHandOverNothing', steps, 'le curseur reste une main');
  }
}

/* Names: after any event, either a frame is coming or a forced redraw writes the same names */
function names(open, verdict) {
  const events = {
    'donner sa taille au canvas': b => b.sky.resize(),
    'ouvrir la note 1': b => b.show(b.ids[0]),
    'fermer': b => b.show(null),
    'chercher': b => b.show(b.note, b.query ? '' : 'le'),
    'survoler une étoile': b => { const { x, y } = b.at(b.ids[0]); b.send('pointermove', x, y); },
    'survoler le vide': b => b.send('pointermove', ...CORNER),
    'zoomer': b => b.send('wheel', 600, 400, { deltaY: -100 }),
    'attendre la fin': b => b.run(500),
  };
  for (const steps of sequences(Object.keys(events), 4)) {
    const b = open({ sized: false });
    let sized = false, drawn = [];
    for (const s of steps) {
      if (!sized && /survoler|zoomer/.test(s)) { sized = null; break; }
      b.written.length = 0;
      events[s](b);
      if (s.startsWith('donner')) { sized = true; drawn = []; }
      if (s === 'attendre la fin' && b.written.length) drawn = [...b.written];
    }
    if (!sized || b.pending) continue;
    // `written` may hold several frames: the last one is compared.
    b.written.length = 0; b.show(b.note); b.run(20);
    const wanted = [...b.written];
    if (drawn.slice(-wanted.length || Infinity).join('|') !== wanted.join('|')) verdict.breaks('PictureIsCurrent', steps, 'l’image ne montre pas l’état courant, et aucune image n’est prévue');
  }
}
