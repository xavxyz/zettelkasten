// The constellation: positions computed once in 3D, drawn flat. Depth reads in size and grey only.
import { STATES, layout } from './box.js';

const PAPER = '#faf9f6', CHOSEN = '#8a8a86', FADED = '#dddad3';
const DEPTH = 3.2;            // distance from the eye to the centre of the box, whose radius is 1
const LABELS_AT_REST = 40;    // with more stars than this on screen, only the useful names are written
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

// Ink when near, a lighter grey when far. Kept in a table to avoid building colours at each frame.
const GREYS = Array.from({ length: 33 }, (_, i) => {
  const mix = (near, far) => Math.round(far + (near - far) * (i / 32));
  return `rgb(${mix(53, 168)},${mix(52, 166)},${mix(49, 160)})`;
});
const greyAt = depth => GREYS[Math.round(clamp((depth + 1) / 2, 0, 1) * 32)];

const turn = (m, dx, dy) => {
  const [cx, sx, cy, sy] = [Math.cos(dx), Math.sin(dx), Math.cos(dy), Math.sin(dy)];
  const byX = [m[0] * cx + m[6] * sx, m[1] * cx + m[7] * sx, m[2] * cx + m[8] * sx,
    m[3], m[4], m[5],
    m[6] * cx - m[0] * sx, m[7] * cx - m[1] * sx, m[8] * cx - m[2] * sx];
  return [byX[0], byX[1], byX[2],
    byX[3] * cy + byX[6] * sy, byX[4] * cy + byX[7] * sy, byX[5] * cy + byX[8] * sy,
    byX[6] * cy - byX[3] * sy, byX[7] * cy - byX[4] * sy, byX[8] * cy - byX[5] * sy];
};
const LANDSCAPE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const PORTRAIT = [0, 1, 0, -1, 0, 0, 0, 0, 1];   // the box is wider than high: a quarter turn fits it on a phone

// `free()` gives the rectangle that neither the bar nor the panel covers, `button()` one that names must avoid.
export function createSky(canvas, box, { free, button, open }) {
  const context = canvas.getContext('2d');
  const places = layout(box);
  const stars = box.notes.map(note => ({
    id: note.id, at: places.get(note.id), draw: STATES.find(s => s.label === note.state),
    links: box.out(note.id).length + box.inc(note.id).length, name: null, x: 0, y: 0, depth: 0, size: 1,
  }));
  const byId = new Map(stars.map(s => [s.id, s]));
  const edges = box.notes.flatMap(n => n.links.map(l => [byId.get(n.id), byId.get(l.to)]));
  const byLinks = [...stars].sort((a, b) => b.links - a.links);

  let width = 0, height = 0, scale = 1;
  let camera = { rotation: LANDSCAPE, zoom: 1, x: 0, y: 0 };
  let touched = false;      // the reader has moved the camera
  let beforePanel = null;   // the view to give back when the note closes: a place, or `framed` for the whole box
  let easing = null, frame = 0;
  let chosen = null, matching = null, searching = false, hovered = null;
  let labels = [];

  const project = () => {
    const r = camera.rotation, reach = scale * camera.zoom;
    for (const star of stars) {
      const [x, y, z] = star.at;
      star.depth = r[6] * x + r[7] * y + r[8] * z;
      star.size = DEPTH / (DEPTH - star.depth);
      star.x = camera.x + (r[0] * x + r[1] * y + r[2] * z) * star.size * reach;
      star.y = camera.y + (r[3] * x + r[4] * y + r[5] * z) * star.size * reach;
    }
  };
  const centre = () => { const r = free(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };

  // Slides the picture, without turning or zooming it: nothing moves relative to the rest.
  function slideTo(x, y, smooth) {
    easing = null;
    if (smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      easing = { from: { x: camera.x, y: camera.y }, to: { x, y }, start: performance.now() };
    } else Object.assign(camera, { x, y });
    redraw();
  }
  function aim(smooth) {
    const middle = centre();
    if (!chosen) return slideTo(middle.x, middle.y, smooth);
    project();
    slideTo(camera.x + middle.x - chosen.x, camera.y + middle.y - chosen.y, smooth);
  }

  // Sets the scale at which the whole box fits the free place, and gives the rotation it fits in.
  function fit() {
    const top = free().y;
    const w = width - 2 * clamp(width * 0.1, 44, 150), h = height - top - 130;
    const rotation = w < h ? PORTRAIT : LANDSCAPE, kept = camera;
    camera = { rotation, zoom: 1, x: 0, y: 0 };
    scale = 1;
    project();
    const extent = axis => 2 * Math.max(...stars.map(s => Math.abs(s[axis])), 1e-3);
    scale = Math.min(w / extent('x'), h / extent('y'));
    camera = kept;
    return rotation;
  }
  function reset(smooth) {
    camera = { ...camera, rotation: fit(), zoom: 1 };
    touched = false;
    beforePanel = chosen && { framed: true, zoom: 1 };
    aim(smooth);
  }

  function resize() {
    const ratio = devicePixelRatio || 1;
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width) return;
    canvas.width = width * ratio; canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!touched) reset(false); else if (chosen) aim(false); else redraw();
  }

  /* drawing */
  const unit = () => clamp(Math.sqrt(30 / stars.length), 0.34, 1) * clamp(Math.min(width, height) / 700, 0.78, 1) * Math.sqrt(clamp(camera.zoom, 0.5, 9));
  const radius = star => 8 * unit() * star.size;

  function nameOf(star) {
    if (star.name) return star.name;
    const lines = [''];
    for (const word of box.byId.get(star.id).title.split(' ')) {
      const longer = `${lines.at(-1)} ${word}`.trim();
      if (longer.length <= 24 || !lines.at(-1)) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    if (lines.length > 3) { lines.length = 3; lines[2] += '…'; }
    return (star.name = { lines, width: Math.max(...lines.map(l => context.measureText(l).width)) });
  }

  // Greedy: the most useful names first, each on the side where it covers no name, no star, and the fewest links.
  function placeLabels(isLit) {
    const area = free();
    const onScreen = stars.filter(s => s.x > area.x && s.x < area.x + area.width && s.y > area.y && s.y < area.y + area.height);
    const wanted = new Set([chosen, hovered].filter(Boolean));
    if (chosen) byLinks.filter(isLit).forEach(s => wanted.add(s));
    else if (searching || onScreen.length <= LABELS_AT_REST) byLinks.filter(isLit).forEach(s => wanted.add(s));
    const line = 15, near = 6;
    const reserved = button();
    const crosses = (box, [a, b]) => {
      let start = 0, end = 1;
      for (const [from, along, low, high] of [[a.x, b.x - a.x, box.x - 3, box.x + box.w + 3], [a.y, b.y - a.y, box.y - 1, box.y + box.h + 1]]) {
        if (Math.abs(along) < 1e-6) { if (from < low || from > high) return false; continue; }
        const [t1, t2] = [(low - from) / along, (high - from) / along];
        start = Math.max(start, Math.min(t1, t2)); end = Math.min(end, Math.max(t1, t2));
      }
      return start < end;
    };
    const meets = (box, x, y, w, h) => box.x < x + w + near && x < box.x + box.w + near && box.y < y + h + 3 && y < box.y + box.h + 3;
    labels = [];
    for (const star of wanted) {
      const { lines, width: w } = nameOf(star);
      const h = lines.length * line, gap = radius(star) + 5;
      const [left, right, up, down] = [star.x - gap - w, star.x + gap, star.y - gap - h, star.y + gap];
      const sides = [
        { x: star.x - w / 2, y: down }, { x: star.x - w / 2, y: up },
        { x: right, y: star.y - h / 2, align: 'left' }, { x: left, y: star.y - h / 2, align: 'right' },
        { x: right - 4, y: down - 8, align: 'left' }, { x: left + 4, y: down - 8, align: 'right' },
        { x: right - 4, y: up + 8, align: 'left' }, { x: left + 4, y: up + 8, align: 'right' },
      ].map(side => ({ star, lines, line, w, h, align: 'center', ...side }));
      let best = null, fewest = Infinity;
      for (const side of sides) {
        const inside = side.x >= area.x + 4 && side.x + w <= area.x + area.width - 4 && side.y >= area.y + 2 && side.y + h <= area.y + area.height - 2;
        if (!inside || labels.some(l => meets(side, l.x, l.y, l.w, l.h)) || meets(side, reserved.x, reserved.y, reserved.width, reserved.height)
          || onScreen.some(s => s !== star && meets(side, s.x, s.y, 0, 0))) continue;
        const crossed = edges.filter(e => crosses(side, e)).length;
        if (crossed < fewest) { best = side; fewest = crossed; }
        if (!crossed) break;
      }
      if (best) labels.push(best);
    }
  }

  function draw(now) {
    frame = 0;
    if (easing) {
      const t = clamp((now - easing.start) / 420, 0, 1), eased = 1 - (1 - t) ** 3;
      camera.x = easing.from.x + (easing.to.x - easing.from.x) * eased;
      camera.y = easing.from.y + (easing.to.y - easing.from.y) * eased;
      if (t === 1) easing = null; else redraw();
    }
    project();
    const near = chosen && new Set([chosen.id, ...box.out(chosen.id).map(l => l.id), ...box.inc(chosen.id).map(l => l.id)]);
    const isLit = star => star === chosen || (matching.has(star.id) && (!near || near.has(star.id)));
    const u = unit(), deepest = Math.max(1e-3, ...stars.map(s => Math.abs(s.depth)));
    context.font = 'italic 13px Georgia, serif';
    context.fillStyle = PAPER;
    context.fillRect(0, 0, width, height);
    context.lineCap = 'round';

    const drawEdge = ([a, b], strong) => {
      const length = Math.hypot(b.x - a.x, b.y - a.y), size = (a.size + b.size) / 2;
      const thick = 4.6 * u * size, from = radius(a) + thick * 1.5, to = radius(b) + thick * 1.5;
      if (length < from + to) return;
      const dx = (b.x - a.x) / length, dy = (b.y - a.y) / length;
      context.strokeStyle = strong ? greyAt((a.depth + b.depth) / 2 / deepest) : FADED;
      context.lineWidth = thick;
      context.beginPath();
      context.moveTo(a.x + dx * from, a.y + dy * from);
      context.lineTo(b.x - dx * to, b.y - dy * to);
      context.stroke();
    };
    const isStrong = ([a, b]) => isLit(a) && isLit(b) && (!chosen || a === chosen || b === chosen);
    edges.forEach(e => isStrong(e) || drawEdge(e, false));
    edges.forEach(e => isStrong(e) && drawEdge(e, true));

    const drawStar = star => {
      const r = radius(star), colour = isLit(star) ? greyAt(star.depth / deepest) : FADED;
      const disc = (size, fill) => { context.beginPath(); context.arc(star.x, star.y, size, 0, 7); context.fillStyle = fill; context.fill(); };
      disc(r, star === chosen ? CHOSEN : star.draw.ring ? PAPER : colour);
      if (star.draw.ring) {
        context.strokeStyle = colour;
        context.lineWidth = Math.max(1, r * 0.26);
        context.beginPath(); context.arc(star.x, star.y, r - context.lineWidth / 2, 0, 7); context.stroke();
      }
      if (star.draw.core) disc(r * star.draw.core, colour);
    };
    const byDepth = [...stars].sort((a, b) => a.depth - b.depth);
    byDepth.forEach(s => isLit(s) || drawStar(s));
    byDepth.forEach(s => isLit(s) && drawStar(s));

    placeLabels(isLit);
    context.textBaseline = 'middle';
    context.strokeStyle = PAPER;
    context.lineWidth = 4;
    context.lineJoin = 'round';
    context.fillStyle = GREYS[32];
    for (const label of labels) {
      context.textAlign = label.align;
      label.lines.forEach((text, i) => {
        const x = label.x + { left: 0, center: label.w / 2, right: label.w }[label.align], y = label.y + (i + 0.5) * label.line;
        context.strokeText(text, x, y);
        context.fillText(text, x, y);
      });
    }
  }
  function redraw() { if (!frame && width) frame = requestAnimationFrame(draw); }

  /* gestures */
  function hover(star) {
    if (star === hovered) return;
    hovered = star;
    canvas.style.cursor = star ? 'pointer' : '';
    redraw();
  }
  function starAt(x, y, reach) {
    let best = null, distance = Infinity;
    for (const star of stars) {
      const d = Math.hypot(star.x - x, star.y - y);
      if (d < distance && d <= Math.max(reach, radius(star))) { best = star; distance = d; }
    }
    return best ?? labels.find(l => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h)?.star ?? null;
  }
  // Turns around the chosen star, or around what is in the middle once zoomed in.
  function rotate(dx, dy) {
    project();
    const middle = centre();
    const from = star => Math.hypot(star.x - middle.x, star.y - middle.y);
    const pivot = chosen ?? (camera.zoom > 1.5 ? stars.reduce((a, b) => (from(b) < from(a) ? b : a)) : null);
    const before = pivot && { x: pivot.x, y: pivot.y };
    camera.rotation = turn(camera.rotation, dx * 0.006, dy * 0.006);
    if (!pivot) return;
    project();
    camera.x += before.x - pivot.x; camera.y += before.y - pivot.y;
  }
  function zoom(factor, x, y) {
    const next = clamp(camera.zoom * factor, 0.5, 14), ratio = next / camera.zoom;
    camera.zoom = next;
    camera.x = x + (camera.x - x) * ratio;
    camera.y = y + (camera.y - y) * ratio;
  }
  function moved() { touched = true; easing = null; redraw(); }

  const pointers = new Map();
  let gesture = null;   // { x, y, dragged } of the first finger, or of the mouse
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) gesture = { x: e.clientX, y: e.clientY, dragged: false, pan: e.shiftKey || e.button === 2 };
    else gesture.dragged = true;
  });
  canvas.addEventListener('pointermove', e => {
    const last = pointers.get(e.pointerId), now = { x: e.clientX, y: e.clientY };
    if (!last) {
      return hover(e.pointerType === 'mouse' ? starAt(now.x, now.y, 14) : null);
    }
    if (pointers.size === 1) {
      if (!gesture.dragged && Math.hypot(now.x - gesture.x, now.y - gesture.y) < (e.pointerType === 'mouse' ? 4 : 9)) return;
      gesture.dragged = true;
      const dx = now.x - last.x, dy = now.y - last.y;
      if (gesture.pan) { camera.x += dx; camera.y += dy; } else rotate(dx, dy);
      pointers.set(e.pointerId, now);
    } else {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const x = (now.x + other.x) / 2, y = (now.y + other.y) / 2;
      camera.x += (now.x - last.x) / 2; camera.y += (now.y - last.y) / 2;
      zoom(Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(last.x - other.x, last.y - other.y)), x, y);
      pointers.set(e.pointerId, now);
    }
    moved();
  });
  const release = e => {
    const tapped = e.type === 'pointerup' && pointers.size === 1 && gesture && !gesture.dragged;
    pointers.delete(e.pointerId);
    if (!tapped) return;
    const star = starAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 14 : 26);
    if (star) open(star.id);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => hover(null));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const lines = e.deltaMode === 1 ? 16 : 1;
    zoom(Math.exp(-clamp(e.deltaY * lines, -120, 120) * (e.ctrlKey ? 0.01 : 0.0025)), e.clientX, e.clientY);
    moved();
  }, { passive: false });

  return {
    resize,
    recentre: () => reset(true),
    show({ note, matches, query }) {
      const next = note ? byId.get(note) : null;
      matching = matches;
      searching = Boolean(query);
      if (next === chosen) return redraw();
      // During a slide, the view to give back is the one it was going to.
      if (next && !chosen) { const { x, y } = easing?.to ?? camera; beforePanel = { x, y, zoom: camera.zoom }; }
      chosen = next;
      hover(null);
      if (!width) return;
      if (chosen) return aim(true);
      // Closing gives the view back as it was, unless the reader zoomed somewhere else meanwhile.
      const back = beforePanel?.zoom === camera.zoom ? beforePanel : null;
      if (back?.framed) fit();   // it was fitted beside the panel, where the bar is higher
      if (!touched || back?.framed) aim(true);
      else if (back) slideTo(back.x, back.y, true);
      else redraw();
    },
    screen(id) {
      project();
      const { x, y } = byId.get(id);
      return { x, y };
    },
  };
}
