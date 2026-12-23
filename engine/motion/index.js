// The motion library: pieces of animation drawn in code, in the brand's own colours. One list drives the scene, the backdrops, the dashboard and the checks.
// A piece is a pure function of time: mount() gives a canvas and seek(t) paints it for that second.
import { clamp, hash } from '../core/time.js';
import { rgb, lum } from '../core/brand.js';
import { MOTIONS, GROUPS } from './pieces.js';
import { SHAPES, grid, stamp, drawShape, picture, isPicture, readPictures } from './shape.js';

export { MOTIONS, GROUPS, SHAPES, readPictures, isPicture };
export const motionNames = () => Object.keys(MOTIONS);
// the options of a piece with what was asked laid over them. A number is kept inside its range, a choice inside its list.
export function optionsOf(name, asked = {}) {
  const M = MOTIONS[name], o = {}; if (!M) return o;
  for (const [key, d] of Object.entries(M.opts)) { let v = asked[key]; if (v == null || v === '') v = d.d; if (d.pick && !d.pick.includes(v)) v = d.d; if (d.min != null) v = clamp(Number.isFinite(+v) ? +v : d.d, d.min, d.max); o[key] = v; }
  for (const key of ['items', 'toOn', 'snapOn']) if (asked[key] != null) o[key] = asked[key]; return o;
}
// what is wrong with the data of a motion scene, in words a person can act on
export function motionErrors(d = {}) {
  const M = MOTIONS[d.name], out = []; if (!M) return [`"${d.name}" is not a motion. Use one of: ${motionNames().join(', ')}`];
  for (const [key, o] of Object.entries(M.opts)) { const v = d[key]; if (v == null || v === '') continue; if (o.pick && !o.pick.includes(v)) out.push(`"${key}" for ${d.name} is one of: ${o.pick.join(', ')}`); if (o.min != null && !(+v >= o.min && +v <= o.max)) out.push(`"${key}" for ${d.name} is a number from ${o.min} to ${o.max}`); }
  if (M.group === 'type' && !(d.text || d.title)) out.push(`${d.name} needs "text": the words it shows`);
  return out;
}
// every picture a motion scene will draw, so they can be read before the first frame
export const picturesOf = (d = {}) => [d.of, d.to, ...(Array.isArray(d.items) ? d.items.map((x) => x?.src) : [])].filter(isPicture);

// The brand's tones with a strength: c.a(0.5) is the accent, half there. w and k are light and shade.
// A second colour that is really the ink or the page would turn a piece grey, so a tint of the accent stands in for it.
export function tones(P, soft = 1) {
  const bg = rgb(P.bg) || rgb(P.bg2) || [20, 20, 22], dark = lum(bg) < 0.4, ink = rgb(P.ink) || (dark ? [245, 245, 240] : [20, 20, 22]), a = rgb(P.accent) || ink, far = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]), b0 = rgb(P.accent2), b = b0 && far(b0, ink) > 70 && far(b0, bg) > 70 && far(b0, a) > 40 ? b0 : a.map((v) => v + (255 - v) * 0.48), card = rgb(P.card) || (dark ? bg.map((v) => v + (255 - v) * 0.1) : [255, 255, 255]);
  const of = (v, m = soft) => (k) => `rgba(${v[0]},${v[1]},${v[2]},${+clamp(k * m).toFixed(3)})`, flat = (v) => `rgb(${v.map(Math.round).join(',')})`;
  return { dark, bg: flat(bg), card: flat(card), on: rgb(P.accentInk) ? flat(rgb(P.accentInk)) : dark ? flat(bg) : '#fff', i: of(ink), a: of(a), b: of(b), w: of([255, 255, 255]), k: of([0, 0, 0]) };
}
// How loud the voice is at a second, 0 to 1, from the times of the words. Without words it idles gently.
export function voice(words) {
  const W = (words || []).filter((w) => w.e > w.s); if (!W.length) return (t) => 0.3 + 0.2 * Math.sin(t * 2.1) * Math.sin(t * 0.7);
  return (t) => { let v = 0; for (const w of W) { if (t < w.s - 0.07 || t > w.e + 0.3) continue; const k = t < w.s ? (t - w.s + 0.07) / 0.07 : t > w.e ? 1 - (t - w.e) / 0.3 : 1; v = Math.max(v, k * (0.72 + 0.28 * Math.abs(Math.sin((t - w.s) * 15)))); } return clamp(v); };
}

let ruler = null;
const measure = (font) => { ruler ||= document.createElement('canvas').getContext('2d'); ruler.font = font; return (s) => ruler.measureText(s).width; };
// Words set as big as the box allows, on up to four lines. "*Starred*" words are the hot ones.
export function setType(text, W, H, face) {
  const words = []; let hot = false; for (const part of String(text || '').split(/(\*)/)) { if (part === '*') { hot = !hot; continue; } for (const w of part.split(/\s+/).filter(Boolean)) words.push({ s: w, hot }); }
  if (!words.length) words.push({ s: '?', hot: false });
  const font = (px) => `700 ${px}px ${face || 'sans-serif'}`, lay = (px) => { const m = measure(font(px)), sp = m(' '), rows = []; let row = [], w = 0; for (const x of words) { const ww = m(x.s); if (row.length && w + sp + ww > W * 0.94) { rows.push({ row, w }); row = []; w = 0; } w += (row.length ? sp : 0) + ww; row.push(x); } rows.push({ row, w }); return { rows, sp, m }; };
  let px = Math.min(H * 0.6, W * 0.34), L = lay(px); for (let i = 0; i < 60 && (L.rows.length * px * 1.04 > H * 0.92 || L.rows.some((r) => r.w > W * 0.94)); i++) { px *= 0.94; L = lay(px); }
  const lh = px * 1.04, top = (H - L.rows.length * lh) / 2, rows = [], all = [];
  L.rows.forEach(({ row, w }, j) => { let x = (W - w) / 2; const y = top + j * lh + px * 0.82, parts = []; for (const word of row) { const last = parts[parts.length - 1]; if (last && last.hot === word.hot) last.s += ` ${word.s}`; else parts.push({ s: word.s, x, hot: word.hot }); let cx = x; for (const ch of word.s) { const cw = L.m(ch); all.push({ s: ch, x: cx, y, w: cw, hot: word.hot }); cx += cw; } x += L.m(word.s) + L.sp; } rows.push({ y, parts }); });
  return { font: font(px), size: px, rows, all };
}

/** Puts one piece on a canvas. Returns { el, seek(t) }. P is a palette; W and H are the box it draws in; ratio is canvas pixels for each of those. */
export function mount(name, { P, W, H, opts = {}, seed = 1, words = null, dur = 5, on = 0.15, at = null, face = 'sans-serif', soft = 1, ratio = 1, c = null } = {}) {
  const M = MOTIONS[name] || MOTIONS.halftone, el = document.createElement('canvas'); el.width = Math.max(2, Math.round(W * ratio)); el.height = Math.max(2, Math.round(H * ratio)); el.style.width = `${W}px`; el.style.height = `${H}px`; el.style.display = 'block';
  const g = el.getContext('2d'), draw = build(M, { W, H, c: c || tones(P, soft), p: optionsOf(MOTIONS[name] ? name : 'halftone', opts), seed, words, dur, on, at, face, soft, ratio });
  return { el, piece: M, seek(t) { g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H); g.save(); try { draw(g, Math.max(0, t)); } finally { g.restore(); } } };
}
function build(M, { W, H, c, p, seed, words, dur, on, at, face, soft, ratio }) {
  const n = seed * 0.6180339 + 0.11, k = { W, H, ratio, u: Math.min(W, H) / 1080, c, p, n, on, dur, soft, say: voice(words), h: (i, s = 0) => hash(i + 0.37, s + n), at: (cue, fallback) => (at ? at(cue, fallback) : typeof cue === 'number' ? cue : fallback), picture,
    grid: (of, cols, o = {}) => grid(of, cols, { face, dark: c.dark, ...o }), stamp: (of, size, color = '#fff') => stamp(of, Math.round(size * ratio), { face, color }), draw: (g, of, x, y, size) => drawShape(g, of, x, y, size, { face }),
    letters: (text) => setType(text, W, H, face),
    // the words on a canvas of their own, to be cut into strips or tinted
    text(text, { ink, hot }) { const L = setType(text, W, H, face), o = document.createElement('canvas'); o.width = Math.round(W * ratio); o.height = Math.round(H * ratio); const g = o.getContext('2d'); g.scale(ratio, ratio); g.font = L.font; g.textBaseline = 'alphabetic'; for (const r of L.rows) for (const q of r.parts) { g.fillStyle = q.hot ? hot : ink; g.fillText(q.s, q.x, r.y); } return o; } };
  try { return M.make(k); } catch (e) { console.error(e); return () => {}; }
}
// A piece as a backdrop behind a whole reel. patterns.js gives it its own box and tones; it stays slow and faint there.
export function wall(name, k) { const P = { bg: k.c.bg, ink: k.c.i(1), accent: k.c.a(1), accent2: k.c.b(1) }, draw = build(MOTIONS[name], { W: k.W, H: k.H, c: tones(P, 0.5), p: optionsOf(name), seed: k.n, words: null, dur: 99, on: 0, at: null, face: 'sans-serif', soft: 0.5, ratio: 1 }); return (g, t) => { g.save(); try { draw(g, t * 0.6); } finally { g.restore(); } }; }
export const WALLS = Object.entries(MOTIONS).filter(([, m]) => m.wall).map(([id]) => id);
