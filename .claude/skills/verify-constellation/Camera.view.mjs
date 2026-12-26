// Chart labels for /statechart.
export const title = 'Explorer la constellation';
export const state = v => {
  if (v.gave === 'lost') return v.owedFrom === 'slide' ? 'Vue perdue après une réouverture rapide' : 'Vue perdue après « recentrer »';
  const slides = typeof v.easing.to === 'number';
  if (v.chosen === 0) return slides ? 'La vue glisse, rien d’ouvert' : v.touched ? 'Vue choisie par le lecteur' : 'Vue d’ensemble';
  return slides ? 'La vue glisse vers la note' : v.touched ? 'Note ouverte, vue choisie' : 'Note au centre';
};
export const group = v => (v.chosen === 0 ? 'Rien d’ouvert' : 'Note ouverte');
export const colors = { 'Rien d’ouvert': 'blue', 'Note ouverte': 'teal' };
export const step = (action, from, to) => ({
  Pan: 'déplacer la vue', Zoom: 'zoomer', Recentre: 'recentrer', Resize: null, Reset: 'recentrer',
  Open: 'ouvrir une note', Close: 'fermer', SlideEnd: 'la glissade finit',
})[action] ?? null;
