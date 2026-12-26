export default {
  sync: 'd8b14e3',
  covers: ['docs/app.js', 'docs/source.js', 'docs/index.html'],
  findings: {},
  models: {
    Loading: { rules: ['ReaderIsHeard', 'PageIsAlive', 'BlameIsTrue', 'CopyIsSaid', 'ListensOnce'],
      breaks: { 'copy-not-said': 'CopyIsSaid', 'listen-in-start': 'ListensOnce',
        'listen-last': 'ReaderIsHeard', 'marked-required': 'PageIsAlive', 'one-reason': 'BlameIsTrue' } },
  },
  mutants: [
    { name: 'copy not said', rule: 'CopyIsSaid', edits: [['docs/source.js', 'since: listing.date', 'since: null']] },
    { name: 'listen() at the top of start()', rule: 'ListensOnce', edits: [
      ['docs/app.js', 'listen();\nstart();', 'start();'],
      ['docs/app.js', 'async function start() {', 'async function start() {\n  listen();']] },
    { name: 'listen() at the end of start()', rule: 'ReaderIsHeard', edits: [
      ['docs/app.js', 'listen();\nstart();', 'start();'],
      ['docs/app.js', '  update(readAddress());\n}\n\nbuildBar', '  update(readAddress());\n  listen();\n}\n\nbuildBar']] },
    { name: 'marked required', rule: 'PageIsAlive', edits: [['docs/app.js', 'globalThis.marked ? marked.parse(md)', 'true ? marked.parse(md)']] },
    { name: 'one reason for every error', rule: 'BlameIsTrue', edits: [['docs/source.js', '`GitHub répond par une erreur (${response.status})`', "'GitHub ne répond pas'"]] },
  ],
};
