// Chart labels for /statechart.
export const title = 'Cycle de vie des notes';
export const state = v => {
  if (v.folder === 'none') return 'Pas encore de note';
  if (v.folder === 'thrown') return 'Jetée';
  if (v.folder === 'brouillons') return v.lastLine ? 'Gardée, encore dans brouillons/' : 'Scribouillis';
  if (v.folder === 'en-repos') return v.night ? 'Au reposoir, prête à relire' : 'Au reposoir';
  return 'Acceptée';
};
export const group = v => ({ none: 'Avant', thrown: 'Jetée', brouillons: 'brouillons/', 'en-repos': 'en-repos/', notes: 'notes/' })[v.folder];
export const colors = { Avant: 'tan', 'Jetée': 'pink', 'brouillons/': 'yellow', 'en-repos/': 'blue', 'notes/': 'teal' };
export const step = (action, from, to) => ({
  AgentDrafts: 'l’agent rédige',
  XavierThrowsAway: 'Xavier la jette',
  XavierKeeps: 'Xavier finit la dernière ligne',
  AgentMovesToRest: `l’agent la déplace [lien de recherche, ${from.night ? 'après' : 'avant'} la nuit]`,
  NightPasses: from.folder === 'en-repos' ? 'une nuit passe' : null,
  NothingBothers: 'rien ne gêne Xavier',
  Revised: 'on la révise',
})[action] ?? null;
