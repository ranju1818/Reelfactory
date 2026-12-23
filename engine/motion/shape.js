// A shape a motion piece can build from dots, pixels, particles or liquid.
// "of" is one of the plain shapes below, any line icon by name, a picture read before the first frame, or else a short word.
import { iconNodes } from '../core/dom.js';

const PICS = new Map(), MADE = new Map(), PATHS = new Map();
const poly = (n, r, turn = -Math.PI / 2, inner = 1, cy = 50) => `${Array.from({ length: n * (inner === 1 ? 1 : 2) }, (_, i) => { const m = inner === 1 ? n : n * 2, a = turn + (i * Math.PI * 2) / m, q = inner !== 1 && i % 2 ? r * inner : r; return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * q).toFixed(2)} ${(cy + Math.sin(a) * q).toFixed(2)}`; }).join(' ')} Z`;
const ball = (x, y, r) => `M${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y} Z`;
// each one sits on a square of 100 by 100
export const SHAPES = {
  circle: ball(50, 50, 42),
  heart: 'M50 88 C22 66 8 50 8 32 C8 18 19 8 31 8 C39 8 46 12 50 20 C54 12 61 8 69 8 C81 8 92 18 92 32 C92 50 78 66 50 88 Z',
  star: poly(5, 47, -Math.PI / 2, 0.42, 53),
  spark: poly(4, 48, -Math.PI / 2, 0.26),
  drop: 'M50 6 C36 26 18 46 18 64 A32 32 0 0 0 82 64 C82 46 64 26 50 6 Z',
  bolt: 'M58 4 L14 56 L44 56 L36 96 L86 40 L56 40 Z',
  diamond: 'M50 6 L88 50 L50 94 L12 50 Z',
  hex: poly(6, 45),
  triangle: 'M50 10 L92 84 L8 84 Z',
  square: 'M22 10 H78 A12 12 0 0 1 90 22 V78 A12 12 0 0 1 78 90 H22 A12 12 0 0 1 10 78 V22 A12 12 0 0 1 22 10 Z',
  flower: [0, 1, 2, 3, 4, 5].map((i) => ball(50 + Math.cos((i * Math.PI) / 3) * 25, 50 + Math.sin((i * Math.PI) / 3) * 25, 19)).join(' ') + ball(50, 50, 15),
  cloud: 'M28 80 A21 21 0 0 1 24 39 A27 27 0 0 1 73 35 A23 23 0 0 1 74 80 Z',
  moon: 'M64 8 A44 44 0 1 0 92 60 A36 36 0 0 1 64 8 Z',
  leaf: 'M50 6 C84 22 90 60 50 94 C10 60 16 22 50 6 Z',
  flame: 'M52 4 C56 24 80 38 80 62 A30 30 0 0 1 20 62 C20 48 28 40 34 30 C36 40 40 46 46 46 C46 32 44 18 52 4 Z',
  play: 'M26 10 L88 50 L26 90 Z',
  check: 'M10 54 L24 40 L42 58 L76 20 L90 34 L42 86 Z',
  arrow: 'M50 6 L88 46 L64 46 L64 94 L36 94 L36 46 L12 46 Z',
  plus: 'M38 10 H62 V38 H90 V62 H62 V90 H38 V62 H10 V38 H38 Z',
};
export const isPicture = (of) => /^art:[a-z]+\/|\.(png|jpe?g|webp|svg|gif)$/i.test(String(of || ''));
// a picture has to be read before the first frame, because a frame can't wait for one
export async function readPictures(list, src) { await Promise.all([...new Set(list.filter(isPicture))].map(async (of) => { if (PICS.has(of)) return; try { const im = new Image(); im.src = src(of); await im.decode(); PICS.set(of, im); } catch { PICS.set(of, null); } })); }
export const picture = (of) => PICS.get(of) || null;
export const shapePath = (of) => { if (!SHAPES[of]) return null; if (!PATHS.has(of)) PATHS.set(of, new Path2D(SHAPES[of])); return PATHS.get(of); };

const nodePath = ([tag, a]) => {
  const p = new Path2D(), n = (k, d = 0) => +(a[k] ?? d);
  if (tag === 'path') return new Path2D(a.d);
  if (tag === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2);
  else if (tag === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, Math.PI * 2);
  else if (tag === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); }
  else if (tag === 'rect') p.roundRect(n('x'), n('y'), n('width'), n('height'), Math.min(n('rx', n('ry')), n('width') / 2, n('height') / 2));
  else if (tag === 'polyline' || tag === 'polygon') { String(a.points || '').trim().split(/[\s,]+/).map(Number).forEach((v, i, l) => { if (i % 2) (i === 1 ? p.moveTo(l[i - 1], v) : p.lineTo(l[i - 1], v)); }); if (tag === 'polygon') p.closePath(); }
  return p;
};
// words, as big as the square allows, on one line or stacked
const words = (g, text, x, y, size, face) => {
  const all = String(text).trim().split(/\s+/).slice(0, 6), rows = all.length > 1 && all.join(' ').length > 7 ? all : [all.join(' ')], font = (px) => `700 ${px}px ${face || 'sans-serif'}`; let px = size / rows.length;
  g.font = font(100); const wide = Math.max(...rows.map((r) => g.measureText(r).width)) / 100; px = Math.min(px, (size * 0.98) / wide);
  g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((r, i) => g.fillText(r, x + size / 2, y + size / 2 + (i - (rows.length - 1) / 2) * px * 0.96));
};
// draws it in the current fill colour, inside a square
export function drawShape(g, of, x, y, size, { face, stroke = 2.3 } = {}) {
  const P = shapePath(of), im = picture(of), nodes = !P && !im && iconNodes(of);
  g.save();
  if (P) { g.translate(x, y); g.scale(size / 100, size / 100); g.fill(P); }
  else if (im) { const w = im.naturalWidth || im.width || 1, hh = im.naturalHeight || im.height || 1, k = Math.min(size / w, size / hh); g.drawImage(im, x + (size - w * k) / 2, y + (size - hh * k) / 2, w * k, hh * k); }
  else if (nodes) { g.translate(x + size * 0.04, y + size * 0.04); g.scale((size * 0.92) / 24, (size * 0.92) / 24); g.lineWidth = stroke; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle; for (const n of nodes) g.stroke(nodePath(n)); }
  else words(g, isPicture(of) || !of ? '?' : of, x, y, size, face);
  g.restore();
}
const keep = (key, make) => { if (!MADE.has(key)) { if (MADE.size > 80) MADE.clear(); MADE.set(key, make()); } return MADE.get(key); };
// the shape on its own small canvas, in one colour: a mask to cut with, or a tinted copy to draw
export const stamp = (of, size, { face, color = '#fff', stroke } = {}) => keep(`s|${of}|${size}|${face}|${color}|${stroke}`, () => {
  const el = document.createElement('canvas'), n = Math.max(2, Math.round(size)); el.width = el.height = n; const g = el.getContext('2d'); g.fillStyle = color; drawShape(g, of, 0, 0, n, { face, stroke });
  if (picture(of) && color !== 'own') { g.globalCompositeOperation = 'source-in'; g.fillRect(0, 0, n, n); } return el;
});
// how much of each cell of a square grid the shape covers, 0 to 1. A photo gives its light and dark instead.
export const grid = (of, cols, { face, dark = true, stroke } = {}) => keep(`g|${of}|${cols}|${face}|${dark}|${stroke}`, () => {
  const q = 4, n = cols * q, photo = !!picture(of), el = document.createElement('canvas'); el.width = el.height = n; const g = el.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; drawShape(g, of, 0, 0, n, { face, stroke });
  const d = g.getImageData(0, 0, n, n).data, v = new Float32Array(cols * cols); let lo = 1, hi = 0;
  for (let j = 0; j < cols; j++) for (let i = 0; i < cols; i++) { let s = 0; for (let b = 0; b < q; b++) for (let a = 0; a < q; a++) { const o = ((j * q + b) * n + i * q + a) * 4, al = d[o + 3] / 255, l = (0.2126 * d[o] + 0.7152 * d[o + 1] + 0.0722 * d[o + 2]) / 255; s += photo ? al * (dark ? l : 1 - l) : al; } v[j * cols + i] = s / (q * q); lo = Math.min(lo, v[j * cols + i]); hi = Math.max(hi, v[j * cols + i]); }
  if (photo && hi - lo > 0.05) for (let i = 0; i < v.length; i++) v[i] = (v[i] - lo) / (hi - lo);
  return { cols, v };
});
