export default {
  sync: 'd8b14e3',
  covers: ['docs/app.js', 'docs/index.html'],
  findings: {},
  models: {
    Panel: { rules: ['ListIsOfThisNote', 'LinksKeepTheView', 'DiagramFits', 'ButtonIsTrue', 'FocusIsKept', 'SizeIsKept'],
      breaks: { 'list-survives': 'ListIsOfThisNote', 'links-not-updated': 'LinksKeepTheView', 'no-observer': 'DiagramFits', 'label-stuck': 'ButtonIsTrue',
        'row-only': 'FocusIsKept', 'close-shrinks': 'SizeIsKept' } },
  },
  mutants: [
    { name: 'list left open', rule: 'ListIsOfThisNote', edits: [['docs/app.js', '  others.hidden = true;\n', '']] },
    { name: 'links not updated', rule: 'LinksKeepTheView', edits: [['docs/app.js', "a.setAttribute('href', address(view, a.dataset.note))", 'a']] },
    { name: 'no redraw on resize', rule: 'DiagramFits', edits: [['docs/app.js', 'flow.clientWidth !== drawnWidth) drawFlow();', 'flow.clientWidth !== drawnWidth) ;']] },
    { name: 'button keeps its word', rule: 'ButtonIsTrue', edits: [['docs/app.js', "large ? 'réduire' : 'agrandir'", "'agrandir'"]] },
    { name: 'focus only on the row', rule: 'FocusIsKept', edits: [['docs/app.js', '!row.hidden ? row', 'true ? row']] },
    { name: 'closing shrinks the panel', rule: 'SizeIsKept', edits: [['docs/app.js', '    else leavePanel(', "    else document.documentElement.classList.remove('grand'), leavePanel("]] },
  ],
};
