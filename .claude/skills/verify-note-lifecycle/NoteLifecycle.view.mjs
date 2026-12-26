// Chart labels for /statechart.
export const title = 'Cycle de vie des notes';
export const state = v => {
  if (v.folder === 'none') return 'Pas encore de note';
  if (v.folder === 'thrown') return 'Jetée';
  if (v.folder === 'scribouillis') return v.lastLine ? 'Gardée, encore dans scribouillis/' : 'Scribouillis';
  if (v.folder === 'au-reposoir') return v.night ? 'Au reposoir, prête à relire' : 'Au reposoir';
  return 'Acceptée';
};
export const group = v => ({ none: 'Avant', thrown: 'Jetée', scribouillis: 'scribouillis/', 'au-reposoir': 'au-reposoir/', 'notes-acceptees': 'notes-acceptees/' })[v.folder];
export const colors = { Avant: 'tan', 'Jetée': 'pink', 'scribouillis/': 'yellow', 'au-reposoir/': 'blue', 'notes-acceptees/': 'teal' };
export const step = (action, from, to) => ({
  AgentDrafts: 'l’agent rédige',
  XavierThrowsAway: 'Xavier la jette',
  XavierKeeps: 'Xavier finit la dernière ligne',
  AgentMovesToRest: `l’agent la déplace [lien de recherche, ${from.night ? 'après' : 'avant'} la nuit]`,
  NightPasses: from.folder === 'au-reposoir' ? 'une nuit passe' : null,
  NothingBothers: 'rien ne gêne Xavier',
  Revised: 'on la révise',
})[action] ?? null;
