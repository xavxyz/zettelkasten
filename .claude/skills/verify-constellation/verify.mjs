export default {
  sync: 'd8b14e3',
  covers: ['docs/sky.js'],
  findings: {},
  models: {
    Camera: { rules: ['ViewGivenBack', 'ViewGivenBackAfterQuickOpen', 'ViewGivenBackAfterRecentre', 'UntouchedIsCentred'],
      breaks: { 'save-on-switch': 'ViewGivenBack', 'open-without-aim': 'UntouchedIsCentred',
        'save-mid-slide': 'ViewGivenBackAfterQuickOpen', 'recentre-forgets': 'ViewGivenBackAfterRecentre', 'fit-kept': 'UntouchedIsCentred' } },
    Pointer: { rules: ['MovingNeverOpens', 'NoHandOverNothing'], breaks: { 'second-finger-ignored': 'MovingNeverOpens', 'cursor-left': 'NoHandOverNothing' } },
    Names: { rules: ['PictureIsCurrent'], breaks: { 'hover-without-redraw': 'PictureIsCurrent', 'resize-without-redraw': 'PictureIsCurrent' } },
  },
  mutants: [
    { name: 'view saved again when switching notes', rule: 'ViewGivenBack', edits: [['docs/sky.js', 'if (next && !chosen) {', 'if (next) {']] },
    { name: 'view saved in the middle of a slide', rule: 'ViewGivenBackAfterQuickOpen', edits: [['docs/sky.js', 'easing?.to ?? camera', 'camera']] },
    { name: 'recentring forgets the view to give back', rule: 'ViewGivenBackAfterRecentre', edits: [['docs/sky.js', 'beforePanel = chosen && { framed: true, zoom: 1 };', 'beforePanel = null;']] },
    { name: 'scale kept from beside the panel', rule: 'UntouchedIsCentred', edits: [['docs/sky.js', 'if (back?.framed) fit();', '']] },
    { name: 'cursor left as a hand', rule: 'NoHandOverNothing', edits: [['docs/sky.js', "canvas.addEventListener('pointerleave', () => hover(null));", "canvas.addEventListener('pointerleave', () => { hovered = null; redraw(); });"]] },
    { name: 'opening does not aim', rule: 'UntouchedIsCentred', edits: [['docs/sky.js', 'if (chosen) return aim(true);', 'if (chosen) return redraw();']] },
    { name: 'second finger ignored', rule: 'MovingNeverOpens', edits: [['docs/sky.js', 'else gesture.dragged = true;', '']] },
    { name: 'hover without redraw', rule: 'PictureIsCurrent', edits: [['docs/sky.js', "canvas.style.cursor = star ? 'pointer' : '';\n    redraw();", "canvas.style.cursor = star ? 'pointer' : '';"]] },
  ],
};
