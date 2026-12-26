// Chart labels for /statechart.
export const title = 'Lire une note';
export const state = v => {
  if (v.focus === 'nowhere') return 'Note fermée, clavier perdu';
  const place = v.view === 'registre' ? 'Registre' : 'Constellation';
  if (v.note === 0) return place;
  if (v.view === 'registre' && v.rowHidden) return v.focus === 'panel' ? 'Ligne filtrée, clavier dans le panneau' : 'Ligne filtrée, clavier dans la recherche';
  return `${place}, note ouverte`;
};
export const group = v => (v.note === 0 ? 'Parcourir' : 'Lire');
export const colors = { Parcourir: 'blue', Lire: 'teal' };
export const step = (action, from, to) => ({
  Open: 'ouvrir une note',
  Close: 'fermer',
  SwitchView: 'changer de vue',
  Filter: 'filtrer',
  Unfold: 'cliquer dans le panneau', Enlarge: 'cliquer dans le panneau', BackToPanel: 'cliquer dans le panneau',
})[action] ?? null;
