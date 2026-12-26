// The rules of Loading, checked on the real docs/app.js and docs/source.js.
import { Verdict, appBench, tick } from '../../verification/bench.mjs';

export const rules = ['ReaderIsHeard', 'PageIsAlive', 'BlameIsTrue', 'CopyIsSaid', 'ListensOnce'];
const SAYS = { fine: 'GitHub répond', refuses: 'GitHub refuse (403)', silent: 'GitHub ne répond pas' };

export default async function check(docs) {
  const verdict = new Verdict(rules);
  const yesNo = [false, true];
  for (const first of ['fine', 'refuses', 'silent']) for (const copy of yesNo) for (const libs of [true, false])
    for (const onNote of yesNo) for (const typed of yesNo) for (const pressed of yesNo) for (const second of ['fine', 'silent']) {
      if (second === 'silent' && (first === 'fine' || copy)) continue;   // no second try in these cases
      const steps = [`ouvrir ${onNote ? 'l’adresse d’une note' : 'le registre'}${copy ? ' avec une copie gardée' : ''}${libs ? '' : ', marked et pele absents'}`];
      const b = await appBench(docs, { hash: onNote ? '#/registre/hub' : '', libs, copy, answer: first });
      if (typed) { b.type('moyeu'); steps.push('taper « moyeu » pendant la lecture'); }
      if (pressed) { b.click(b.$('[data-state="notes acceptées"]') ?? b.$('#etats button:nth-child(2)')); steps.push('presser un état pendant la lecture'); }
      steps.push(SAYS[first]);
      await b.release();
      let answer = first;
      if (b.$('#reessayer')) {
        judgeNotice(b, answer, steps, verdict);
        b.answer = answer = second;
        b.click(b.$('#reessayer')); steps.push('réessayer', SAYS[second]);
        await b.release();
      }
      judge(b, { answer, copy, typed, pressed }, steps, verdict);
      await tick();
      b.close();
    }
  return verdict.found;
}

function judgeNotice(b, answer, steps, verdict) {
  const says = b.$('#avis').textContent;
  const blames = /ne répond pas/.test(says) ? 'silent' : /répond par une erreur \(403\)/.test(says) ? 'refuses' : 'fine';
  if (blames !== answer) verdict.breaks('BlameIsTrue', steps, `la page dit « ${says.split(/[,:]/)[0].trim()} »`);
  return says;
}
function judge(b, { answer, copy, typed, pressed }, steps, verdict) {
  const says = judgeNotice(b, answer, steps, verdict);
  if (b.hashListeners > 1) verdict.breaks('ListensOnce', steps, `listen() a tourné ${b.hashListeners} fois`);
  const rows = [...b.document.querySelectorAll('.row')];
  if (!rows.length) return;
  if ((answer !== 'fine' && copy) !== /notes lues le/.test(says)) verdict.breaks('CopyIsSaid', steps, `l’avis dit « ${says} »`);
  if (b.crash) verdict.breaks('PageIsAlive', steps, `la page plante (${b.crash.message})`);
  if (!b.$('#panel').hidden && !b.$('#texte').textContent.trim()) verdict.breaks('PageIsAlive', steps, 'la note s’ouvre vide');
  const shown = () => rows.filter(r => !r.hidden).length;
  const count = shown();
  if (typed && !pressed && count === rows.length) verdict.breaks('ReaderIsHeard', steps, 'le champ dit « moyeu » et toutes les notes restent affichées');
  if (pressed && !typed && count === rows.length) verdict.breaks('ReaderIsHeard', steps, 'le bouton n’a rien fait');
  b.type('aucun titre');
  if (shown()) verdict.breaks('PageIsAlive', steps, `la recherche ne réagit plus (${b.crash?.message ?? 'aucune erreur'})`);
}
