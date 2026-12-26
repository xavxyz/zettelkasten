// What is measured on the page and on the pixels of a capture. Every function here only reads.

/* in the page: what sticks out of the screen, or is cropped by a box that does not scroll */
export const findOverflow = () => {
  const width = Math.min(innerWidth, screen.width || innerWidth), found = [];
  const name = e => e.id ? `#${e.id}` : `${e.closest('[id]') ? `#${e.closest('[id]').id} ` : ''}${e.tagName.toLowerCase()}`;
  for (const e of document.querySelectorAll('#vue, #vue *, #panel, #panel *')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue;
    if (!e.checkVisibility({ visibilityProperty: true })) continue;
    const box = e.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    let low = 0, high = width, frame = 'the screen', scrolls = false;
    for (let up = e.parentElement; up && up !== document.body; up = up.parentElement) {
      const { overflowX } = getComputedStyle(up);
      if (overflowX === 'visible') continue;
      if (overflowX !== 'hidden') { scrolls = up.id !== 'registre'; if (scrolls) break; }
      const r = up.getBoundingClientRect();
      if (r.right < high) { high = r.right; frame = name(up); }
      low = Math.max(low, r.left);
    }
    if (scrolls) continue;
    const out = Math.max(box.right - high, low - box.left);
    if (out > 1) found.push(`${name(e)} sticks ${Math.round(out)} px out of ${frame}`);
    if (e.id === 'panel' && (box.top < -1 || box.bottom > innerHeight + 1)) found.push(`#panel is higher than the screen`);
  }
  return [...new Set(found)];
};

/* in the page: the visible texts, one rectangle per line. Names on the canvas are not in the page. */
export const findTexts = () => {
  const texts = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const add = (element, text, r) => {
    const left = Math.max(r.left, 0), right = Math.min(r.right, innerWidth), top = Math.max(r.top, 0), bottom = Math.min(r.bottom, innerHeight);
    if (right - left < 6 || bottom - top < 8) return;
    const ends = [[left + 2, top + 3], [right - 2, bottom - 3], [(left + right) / 2, (top + bottom) / 2]];
    const own = element.closest('a, button, .pele-node, .pele-edge-label') ?? element;
    // Skip what the panel or the sticky bar covers. The legend lets the pointer through: nothing can be asked about it.
    if (getComputedStyle(element).pointerEvents !== 'none' && !ends.every(([x, y]) => { const e = document.elementFromPoint(x, y); return e && (own.contains(e) || e.contains(own)); })) return;
    texts.push({ text: text.trim().slice(0, 40), x: left, y: top, w: right - left, h: bottom - top });
  };
  while (walker.nextNode()) {
    const node = walker.currentNode, element = node.parentElement;
    if (!node.data.trim() || !element.checkVisibility({ visibilityProperty: true })) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    for (const r of range.getClientRects()) add(element, node.data, r);
  }
  const search = document.querySelector('input[type=search]');
  add(search, `field: ${search.value || search.placeholder}`, search.getBoundingClientRect());
  return texts;
};

/* in a blank page that holds the capture: colours really painted */
export const measure = async ({ png, scale, texts, stars }) => {
  const image = new Image(); image.src = `data:image/png;base64,${png}`; await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const linear = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const light = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  // Background: the commonest colour. Ink: the contrast that 1 % of the pixels reach, so that one stray pixel does not count.
  const contrasts = texts.map(t => {
    const { data } = context.getImageData(Math.round(t.x * scale), Math.round(t.y * scale), Math.max(1, Math.round(t.w * scale)), Math.max(1, Math.round(t.h * scale)));
    const count = new Map();
    for (let i = 0; i < data.length; i += 4) { const key = data[i] << 16 | data[i + 1] << 8 | data[i + 2]; count.set(key, (count.get(key) ?? 0) + 1); }
    const of = key => light(key >> 16, key >> 8 & 255, key & 255);
    const paper = of([...count].sort((a, b) => b[1] - a[1])[0][0]);
    let left = Math.max(3, data.length / 400);
    for (const [r, n] of [...count].map(([key, n]) => [ratio(of(key), paper), n]).sort((a, b) => b[0] - a[0])) {
      left -= n;
      if (left <= 0) return { text: t.text, ratio: Math.round(r * 10) / 10 };
    }
  });

  // A star as 8 rings, from its centre to its edge: 0 is paper, 1 is its darkest ring.
  // The median around each ring ignores the links and the names, which touch it on one side only.
  const profiles = stars.map(({ x, y, reach }) => {
    const at = (px, py) => { const [r, g, b] = context.getImageData(Math.round(px), Math.round(py), 1, 1).data; return 250 - (r + g + b) / 3; };
    const ring = distance => Array.from({ length: 24 }, (_, i) => at(x * scale + distance * Math.cos(i * Math.PI / 12), y * scale + distance * Math.sin(i * Math.PI / 12))).sort((a, b) => a - b)[12];
    const rings = Array.from({ length: Math.round(reach * scale) }, (_, d) => ring(d));
    const most = Math.max(...rings);
    if (most < 12) return null;
    const edge = rings.findLastIndex(v => v > most / 2) + 0.5;
    return Array.from({ length: 8 }, (_, i) => Math.round(100 * Math.max(0, Math.min(1, ring(edge * (i + 0.5) / 8) / most))) / 100);
  });
  return { contrasts, profiles };
};

export const distance = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
export const nearest = (profile, references) => Object.entries(references).filter(([, r]) => r)
  .sort(([, a], [, b]) => distance(profile, a) - distance(profile, b))[0]?.[0];
