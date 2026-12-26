// Runs the real docs/*.js without a browser: a fake canvas for sky.js, jsdom for app.js.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { npmModules } from './tools.mjs';

const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
let copies = 0;
const load = (docs, file, fresh) => import(pathToFileURL(join(docs, file)).href + (fresh ? `?${++copies}` : ''));

/* every sequence of `events`, shortest first */
export function* sequences(events, longest) {
  let shorter = [[]];
  for (let length = 1; length <= longest; length++) {
    const next = [];
    for (const start of shorter) for (const event of events) { const s = [...start, event]; next.push(s); yield s; }
    shorter = next;
  }
}
/* the shortest sequence that breaks each rule */
export class Verdict {
  constructor(rules) { this.found = Object.fromEntries(rules.map(r => [r, null])); }
  breaks(rule, steps, detail) { this.found[rule] ??= `${steps.join(' → ')} : ${detail}`; }
}

/* ---- sky.js ---- */
let now = 0, frames = [];
const setClock = () => {
  now = 0; frames = [];
  define('requestAnimationFrame', f => frames.push(f));
  performance.now = () => now;
  define('devicePixelRatio', 1);
  define('matchMedia', () => ({ matches: false }));
};
const fakeContext = written => new Proxy({}, {
  get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: s.length * 6 }) : k === 'fillText' ? s => written.push(s) : () => {},
  set: (t, k, v) => (t[k] = v, true),
});
export async function skyBench(docs, stars = 5) {
  const { createSky } = await load(docs, 'sky.js'), { fakeBox } = await load(docs, 'box.js');
  const box = fakeBox(stars), ids = box.notes.map(n => n.id), all = new Set(ids);
  return ({ sized = true } = {}) => {
    setClock();
    const on = {}, written = [], opened = [];
    // Low enough for the height to set the scale: a taller bar then makes the box smaller.
    const canvas = { getContext: () => fakeContext(written), clientWidth: 1200, clientHeight: 600, style: {}, setPointerCapture() {}, addEventListener: (name, f) => { on[name] = f; } };
    // As on the page: the panel leaves a narrow column, where the bar takes two lines.
    const free = () => (bench.note ? { x: 0, y: 132, width: 400, height: 424 } : { x: 0, y: 44, width: 1200, height: 512 });
    const sky = createSky(canvas, box, { free, button: () => ({ x: 0, y: 0, width: 1, height: 1 }), open: id => { opened.push(id); bench.show(id); } });
    const bench = {
      sky, canvas, ids, opened, written, free,
      get pending() { return frames.length > 0; },
      note: null, query: '',
      show(note, query = bench.query) { bench.note = note; bench.query = query; sky.show({ note, matches: all, query }); },
      send(type, x, y, more = {}) { on[type]({ type, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', button: 0, shiftKey: false, deltaY: 0, deltaMode: 0, preventDefault() {}, ...more }); },
      run(ms) { for (const end = now + ms; now < end;) { now += 20; const due = frames; frames = []; due.forEach(f => f(now)); } },
      at: id => sky.screen(id),
    };
    bench.show(null);
    if (sized) { sky.resize(); bench.run(500); }
    return bench;
  };
}

/* ---- app.js ---- */
export const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const REPO_FILES = { hub: 1, moyeu: 2 };   // two hubs, so that the box "et n autres" is drawn
export function sampleNotes() {
  const files = [];
  const note = (id, title, ...links) => files.push({ path: `scribouillis/${id}.md`, sha: `sha-${id}`, md: [`# ${title}`, ...links.map(t => `**Lien** : *${t}*, parce que c'est un essai.`)].join('\n\n') });
  for (const id of Object.keys(REPO_FILES)) {
    note(id, `Le ${id}`, 'Une note liée à hub 0');
    for (let i = 0; i < 9; i++) note(`${id}-${i}`, `Une note liée à ${id} ${i}`, `Le ${id}`);
  }
  return files;
}
export async function appBench(docs, { hash = '', libs = true, copy = false, answer = 'fine' } = {}) {
  const modules = npmModules(), need = createRequire(join(modules, 'x.js'));
  const { JSDOM } = need('jsdom');
  const dom = new JSDOM(readFileSync(join(docs, 'index.html'), 'utf8').replace(/<script.*?<\/script>/g, ''), { url: `https://notes.test/${hash}` });
  const { window } = dom, { document } = window;
  const files = sampleNotes();
  const bench = { window, document, answer, waiting: [], width: 1000, observers: [], hashListeners: 0 };
  setClock();
  const listen = window.addEventListener.bind(window);
  for (const [name, value] of Object.entries({
    window, document, location: window.location, localStorage: window.localStorage,
    addEventListener: (type, ...rest) => { if (type === 'hashchange') bench.hashListeners++; listen(type, ...rest); },
    ResizeObserver: class { constructor(f) { this.f = f; } observe(target) { bench.observers.push({ target, f: this.f }); } },
    CSS: { escape: s => s.replace(/[^\w-]/g, c => `\\${c}`) },
    fetch: url => new Promise((resolve, reject) => bench.waiting.push(() => {
      if (bench.answer === 'silent') return reject(new TypeError('fetch failed'));
      if (bench.answer === 'refuses') return resolve({ ok: false, status: 403 });
      const file = files.find(f => url.endsWith(f.path));
      resolve({ ok: true, json: async () => ({ sha: 'main', tree: files.map(({ path, sha }) => ({ path, sha })) }), text: async () => file.md });
    })),
  })) define(name, value);
  const proto = window.HTMLElement.prototype;
  Object.defineProperty(proto, 'clientWidth', { configurable: true, get: () => bench.width });
  Object.defineProperty(proto, 'clientHeight', { configurable: true, get: () => 800 });
  proto.scrollIntoView = window.Element.prototype.scrollIntoView = () => {};
  window.HTMLCanvasElement.prototype.getContext = () => fakeContext([]);
  define('marked', undefined); define('pele', undefined);
  if (libs) { define('marked', need('marked')); define('pele', need('pele')); }
  if (copy) {
    window.localStorage.setItem('zk:liste', JSON.stringify({ commit: 'main', date: Date.UTC(2026, 0, 1), files: files.map(({ path, sha }) => ({ path, sha })) }));
    for (const f of files) window.localStorage.setItem(`zk:texte:${f.sha}`, f.md);
  }
  bench.$ = selector => document.querySelector(selector);
  bench.click = target => target.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  bench.key = key => document.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
  bench.type = text => { bench.$('input[type=search]').focus(); bench.$('input[type=search]').value = text; bench.$('input[type=search]').dispatchEvent(new window.Event('input', { bubbles: true })); };
  bench.go = async address => { if (window.location.hash !== address) { window.location.hash = address; await tick(); await tick(); } };
  bench.resize = width => { bench.width = width; for (const o of bench.observers) o.f(); };
  /* lets GitHub answer until nothing waits any more */
  bench.release = async () => { for (let quiet = 0; quiet < 3;) { const due = bench.waiting.splice(0); due.forEach(f => f()); quiet = due.length ? 0 : quiet + 1; await tick(); } };
  const quiet = console.error; console.error = () => {};
  bench.crash = null;
  bench.onReject = error => { bench.crash = error; };
  process.on('unhandledRejection', bench.onReject);
  bench.close = () => { process.off('unhandledRejection', bench.onReject); console.error = quiet; window.close(); };
  await load(docs, 'app.js', true);
  return bench;
}
