// Chart labels for /statechart.
export const title = 'Ouvrir le site';
const deaf = v => v.typed !== v.applied || v.pressed !== v.filtered;
export const state = v => {
  if (v.phase === 'reading') return deaf(v) ? 'Lecture, demande du lecteur perdue' : 'Lecture des notes sur GitHub…';
  if (v.phase === 'failed') return v.answer === 'refuses' ? 'Échec : GitHub répond par une erreur' : 'Échec : GitHub ne répond pas';
  if (v.phase === 'dead') return 'Notes affichées, page inerte';
  if (deaf(v)) return 'Notes affichées sans tenir compte de la demande';
  if (v.source === 'github') return 'Notes à jour';
  return v.answer === 'refuses' ? 'Copie gardée : GitHub répond par une erreur' : 'Copie gardée : GitHub ne répond pas';
};
export const group = v => ({ reading: 'Lecture', failed: 'Échec', dead: 'Notes affichées', ready: 'Notes affichées' })[v.phase];
export const colors = { Lecture: 'blue', 'Échec': 'orange', 'Notes affichées': 'teal' };
export const step = (action, from, to) => {
  const copy = to.phase === 'failed' ? ' [sans copie gardée]' : ' [avec une copie gardée]';
  if (to.phase === 'dead') return 'les notes arrivent [adresse d’une note, marked absent]';
  if (to.phase === 'ready' && deaf(to) && from.phase === 'reading') return 'les notes arrivent';
  if (action === 'GitHubFine') return 'GitHub répond';
  if (action === 'GitHubFails' || action === 'GitHubRefuses' || action === 'GitHubSilent') {
    return `${to.answer === 'refuses' ? 'GitHub répond par une erreur' : 'GitHub se tait'}${copy}`;
  }
  if (action === 'Retry') return 'réessayer';
  // Pressing the same thing again puts the page back in step by luck: not drawn.
  if (deaf(to) && !deaf(from)) return 'taper ou filtrer trop tôt';
  return to.phase === 'ready' && deaf(from) && !deaf(to) ? 'taper ou filtrer de nouveau' : null;
};
