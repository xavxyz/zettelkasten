import { ALL, STATES, fakeBox, filterNotes, flowText, fold, parseBox } from './box.js';
import { REPO, readNotes } from './source.js';
import { createSky } from './sky.js';

const $ = selector => document.querySelector(selector);
const [bar, search, notice, register, panel, flow] =
  ['header', 'input[type=search]', '#avis', '#registre', '#panel', '#flux'].map($);
const html = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

let box, sky;
let state = { view: 'registre', note: null, filter: { state: ALL, q: '' } };

const address = (view, note) => `#/${view}${note ? `/${encodeURIComponent(note)}` : ''}`;
function readAddress() {
  const [, view = 'registre', id = ''] = location.hash.match(/^#\/(registre|constellation)(?:\/(.+))?$/) ?? [];
  let note = null;
  try { note = decodeURIComponent(id); } catch { /* a broken address opens the view alone */ }
  return { view, note: box.byId.has(note) ? note : null };
}

/* one place turns the state into the page */
function update(change) {
  const before = state;
  state = { ...state, ...change };
  const { view, note, filter } = state;
  document.body.className = `${view} ${note ? 'ouvert' : ''}`;
  document.title = note ? box.byId.get(note).title : 'Notes';
  for (const link of document.querySelectorAll('nav a')) {
    link.setAttribute('href', address(link.dataset.view, note));
    link.setAttribute('aria-current', link.dataset.view === view);
  }
  for (const button of document.querySelectorAll('[data-state]')) {
    button.setAttribute('aria-pressed', button.dataset.state === filter.state);
  }

  const matches = filterNotes(box, filter);
  for (const row of register.querySelectorAll('.row')) {
    row.hidden = !matches.has(row.dataset.note);
    row.setAttribute('aria-current', row.dataset.note === note);
  }
  $('#compte').textContent = matches.size === box.notes.length ? plural(matches.size, 'note')
    : matches.size ? `${plural(matches.size, 'note')} sur ${box.notes.length}` : 'aucune note ne correspond';

  panel.hidden = !note;
  if (note !== before.note) {
    if (note) openPanel(box.byId.get(note));
    else (view === 'registre' ? rowOf(before.note) : $('#sky')).focus({ preventScroll: true });
  } else if (view !== before.view) {
    panel.querySelectorAll('[data-note]').forEach(a => a.setAttribute('href', address(view, a.dataset.note)));
  }
  if (note && (note !== before.note || view !== before.view)) rowOf(note).scrollIntoView({ block: 'center' });
  sky.show({ note, matches, query: fold(filter.q) });
}

/* register */
const rowOf = id => register.querySelector(`.row[data-note="${CSS.escape(id)}"]`);
function buildRegister() {
  register.innerHTML = box.notes.map(n => `<a class="row" data-note="${html(n.id)}" href="${address('registre', n.id)}">
    <span class="mono etat">${n.state}</span>
    <span class="titre">${html(n.title)}</span>
    <span class="mono nombres">${box.inc(n.id).length} depuis · ${box.out(n.id).length} vers</span></a>`).join('')
    + '<p id="compte" class="mono" role="status"></p>';
}

/* panel */
const noteLink = (id, text, label) =>
  `<a data-note="${html(id)}" href="${address(state.view, id)}"${label ? ` aria-label="${html(label)}"` : ''}>${text}</a>`;

function openPanel(note) {
  const before = box.inc(note.id), after = box.out(note.id);
  const step = (links, direction, text, name) => {
    if (!links.length) return `<span>${text}</span>`;
    if (links.length > 1) return `<button data-action="${direction}" aria-expanded="false" aria-controls="liste-${direction}">${text}</button>`;
    return noteLink(links[0].id, text, `${text}, ${name} : ${box.byId.get(links[0].id).title}`)
      .replace('<a ', `<a data-action="${direction}" `);
  };
  const list = (links, direction) => links.length > 1
    ? `<ul id="liste-${direction}" hidden>${links.map(l => `<li>${noteLink(l.id, html(box.byId.get(l.id).title))}</li>`).join('')}</ul>` : '';
  $('#entete').innerHTML = `<dl>
    <div><dt>État</dt><dd>${note.state}</dd></div>
    <div><dt>Fichier</dt><dd><a href="https://github.com/${REPO}/blob/main/${html(note.path)}">${html(note.path)}</a></dd></div>
    <div><dt>Liens</dt><dd class="pas">${step(before, 'depuis', `← ${before.length} depuis`, 'précédent')} <i>·</i> ${step(after, 'vers', `${after.length} vers →`, 'suivant')}</dd></div>
    </dl>${list(before, 'depuis')}${list(after, 'vers')}`;

  $('#titre').textContent = note.title;
  const text = $('#texte');
  text.innerHTML = marked.parse(note.md.replace(/^# .+\n/m, ''));
  for (const strong of text.querySelectorAll('strong')) {
    if (!/^Liens?$/.test(strong.textContent)) continue;
    const title = strong.parentElement.querySelector('em');
    const link = title && after.find(l => fold(box.byId.get(l.id).title) === fold(title.textContent));
    if (link) title.outerHTML = noteLink(link.id, title.outerHTML);
  }
  for (const a of panel.querySelectorAll('#entete a[href^="http"], #texte a[href^="http"]')) Object.assign(a, { target: '_blank', rel: 'noopener' });

  drawFlow();
  panel.scrollTop = 0;
  panel.focus({ preventScroll: true });
}

function unfold(direction, open) {
  const button = panel.querySelector(`button[data-action="${direction}"]`);
  button.setAttribute('aria-expanded', open);
  $(`#liste-${direction}`).hidden = !open;
}

/* flow: Pele draws, the attributes that CSS cannot reach are set here */
let drawnWidth = 0;
function drawFlow() {
  const note = box.byId.get(state.note);
  flow.hidden = !(box.inc(note.id).length + box.out(note.id).length + note.research.length);
  if (flow.hidden) return;
  const width = drawnWidth = flow.clientWidth;
  const narrow = width < 600;
  const { text, nodes } = flowText(box, note.id, narrow);
  let drawing;
  for (const wrappingWidth of narrow ? [130, 115, 105] : [200, 160, 130, 115]) {
    drawing = pele.render(text, {
      fontFamily: 'Georgia', fontSize: narrow ? 14 : 15, autoDirection: false,
      config: { flowchart: { curve: 'step', nodeSpacing: narrow ? 16 : 22, rankSpacing: narrow ? 30 : 34, wrappingWidth } },
    });
    if (drawing.width <= width) break;
  }
  flow.innerHTML = drawing.svg;
  const svg = flow.firstElementChild;
  // The last few pixels are gained by shrinking, down to labels of 12 px on screen. Beyond that the flow scrolls.
  const shrink = narrow ? 1 : Math.min(1, Math.max(12 / 13, width / drawing.width));
  svg.style.cssText = `font-size:${narrow ? 14 : 15}px;width:${drawing.width * shrink}px;height:auto`;
  svg.querySelectorAll('.pele-edge').forEach(drawCaps);
  svg.querySelectorAll('.pele-edge-label rect').forEach(roundPill);
  svg.querySelectorAll('.pele-shape-rect rect').forEach(rect => rect.setAttribute('rx', 5));
  for (const node of svg.querySelectorAll('.pele-node')) {
    const opens = nodes[node.dataset.id];
    if (!opens) continue;
    const link = document.createElementNS(svg.namespaceURI, 'a');
    link.setAttribute('aria-label', opens.title);
    if (opens.note) { link.dataset.note = opens.note; link.setAttribute('href', address(state.view, opens.note)); }
    if (opens.url) { link.setAttribute('href', opens.url); link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener'); }
    if (opens.list) { link.dataset.unfold = opens.list; link.setAttribute('href', '#'); }
    node.replaceWith(link);
    link.append(node);
  }
  const own = svg.querySelector('[data-id="n0"]').getBoundingClientRect(), frame = flow.getBoundingClientRect();
  flow.scrollLeft = own.x + own.width / 2 - frame.x - frame.width / 2;
}

const numbers = path => path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
function drawCaps(edge) {
  const [line, marker] = edge.querySelectorAll('path');
  const [x0, y0, x1, y1] = numbers(line);
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  const circle = document.createElementNS(edge.namespaceURI, 'circle');
  for (const [name, value] of Object.entries({ class: 'depart', r: 3.5, cx: x0 + (x1 - x0) / length * 4.5, cy: y0 + (y1 - y0) / length * 4.5 })) {
    circle.setAttribute(name, value);
  }
  edge.append(circle);
  // The arrow Pele draws is too small to be hollow: same point, larger triangle.
  const [tipX, tipY, ax, ay, bx, by] = numbers(marker);
  const back = Math.hypot((ax + bx) / 2 - tipX, (ay + by) / 2 - tipY);
  const [ux, uy] = [((ax + bx) / 2 - tipX) / back, ((ay + by) / 2 - tipY) / back];
  const [tx, ty] = [tipX + ux * 2, tipY + uy * 2];
  marker.setAttribute('d', `M${tx},${ty}L${tx + ux * 9 - uy * 5},${ty + uy * 9 + ux * 5}L${tx + ux * 9 + uy * 5},${ty + uy * 9 - ux * 5}Z`);
}
function roundPill(rect) {
  const grow = (position, size, by) => {
    rect.setAttribute(position, rect.getAttribute(position) - by);
    rect.setAttribute(size, +rect.getAttribute(size) + 2 * by);
  };
  grow('x', 'width', 5);
  grow('y', 'height', 3);
  rect.setAttribute('rx', Math.min(25, rect.getAttribute('height') / 2));
}

/* events */
function listen() {
  addEventListener('hashchange', () => update(readAddress()));
  search.addEventListener('input', () => update({ filter: { ...state.filter, q: search.value } }));
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-state], [data-action], [data-unfold]');
    if (!target) return;
    const { state: wanted, action, unfold: direction } = target.dataset;
    if (wanted) update({ filter: { ...state.filter, state: wanted } });
    if (action === 'fermer') location.hash = address(state.view);
    if (action === 'recentrer') sky.recentre();
    if (action === 'agrandir') {
      const large = document.documentElement.classList.toggle('grand');
      target.setAttribute('aria-pressed', large);
      target.textContent = large ? 'réduire' : 'agrandir';
    }
    if (target.hasAttribute('aria-expanded')) unfold(action, target.getAttribute('aria-expanded') === 'false');
    if (direction) { event.preventDefault(); unfold(direction, true); panel.scrollTop = 0; }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.note) location.hash = address(state.view);
  });
  new ResizeObserver(() => { if (state.note && flow.clientWidth && flow.clientWidth !== drawnWidth) drawFlow(); }).observe(flow);
  new ResizeObserver(() => sky.resize()).observe($('#sky'));
}

function buildBar() {
  $('#etats').innerHTML = [ALL, ...STATES.map(s => s.label)]
    .map(label => `<button data-state="${label}" aria-pressed="false">${label}</button>`).join('');
  $('#legende').innerHTML = STATES.map(({ label, ring, core }) => `<span><svg viewBox="-6 -6 12 12" aria-hidden="true">
    ${ring ? '<circle r="5" class="anneau"/>' : ''}<circle r="${5 * core}"/></svg> ${label}</span>`).join('');
}

async function start() {
  notice.textContent = 'Lecture des notes sur GitHub…';
  const demo = +new URLSearchParams(location.search).get('demo');
  let since = null;
  try {
    if (demo > 0) box = fakeBox(Math.min(demo, 2000));
    else {
      const read = await readNotes();
      box = parseBox(read.files);
      since = read.since;
    }
  } catch (error) {
    console.error(error);
    notice.innerHTML = 'GitHub ne répond pas, et ce navigateur ne garde aucune copie des notes. <button id="reessayer">réessayer</button>';
    $('#reessayer').onclick = start;
    return;
  }
  notice.textContent = since
    ? `GitHub ne répond pas : notes lues le ${new Date(since).toLocaleString('fr', { dateStyle: 'long', timeStyle: 'short' })}.` : '';
  buildRegister();
  sky = window.__sky = createSky($('#sky'), box, {
    free: () => register.getBoundingClientRect(),
    button: () => $('[data-action="recentrer"]').getBoundingClientRect(),
    open: id => { location.hash = address(state.view, id); },
  });
  update(readAddress());
  listen();
}

buildBar();
start();
