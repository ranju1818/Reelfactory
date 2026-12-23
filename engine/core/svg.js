// Drawings with layers. One reader for the server and the engine: it keeps shapes and drops everything else, so a drawing can never carry a script, a link or a font.
import { rgb, hex, lum } from './brand.js';
const TAGS = new Set('svg g path circle ellipse rect line polyline polygon defs linearGradient radialGradient stop clipPath mask use'.split(' '));
const ATTRS = new Set('id d cx cy r rx ry x y x1 y1 x2 y2 fx fy width height points transform fill stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset opacity fill-opacity stroke-opacity fill-rule clip-rule clip-path mask offset stop-color stop-opacity gradientUnits gradientTransform spreadMethod clipPathUnits maskUnits viewBox href data-in data-at data-loop data-speed data-from'.split(' '));
export const INS = ['rise', 'pop', 'drop', 'fade', 'left', 'right', 'grow', 'draw', 'spin'], LOOPS = ['float', 'sway', 'spin', 'pulse', 'blink', 'drift', 'steam', 'bob', 'flicker', 'orbit'];
export const TONES = ['a', 'a-dark', 'a-light', 'b', 'b-dark', 'b-light', 'ink', 'soft', 'paper', 'shade', 'bg'];
const LIMIT = { chars: 220000, nodes: 1600, depth: 14 };
// text in, tree out: [tag, attrs, children]. Throws one plain sentence when it isn't a drawing.
export function readSvg(text) {
  let s = String(text || ''); if (s.length > LIMIT.chars) throw new Error('That drawing is too big. Keep it under 200 KB.');
  s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[^>]*>/gi, ''); const at = s.search(/<svg[\s>]/i); if (at < 0) throw new Error('That is not an SVG drawing.');
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g; re.lastIndex = at; const root = ['root', {}, []], stack = [root]; let m, n = 0, skip = 0;
  while ((m = re.exec(s))) {
    const [, close, tag, raw, self] = m; if (skip) { if (!self) skip += close ? -1 : 1; continue; } if (close) { if (stack.length > 1 && stack.at(-1)[0] === tag) stack.pop(); if (stack.length === 1) break; continue; }
    if (!TAGS.has(tag)) { if (!self) skip = 1; continue; } if (++n > LIMIT.nodes) throw new Error('That drawing has too many shapes. Keep it under 1,600.');
    const a = {}; for (const [, k0, v1, v2] of raw.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) { const k = k0 === 'xlink:href' ? 'href' : k0, v = (v1 ?? v2).trim(); if (ok(k, v)) a[k] = v; else if (k === 'style') for (const p of v.split(';')) { const [q, w] = p.split(/:(.*)/s).map((x) => x?.trim()); if (w && !(q in a) && ok(q, w)) a[q] = w; } }
    const node = [tag, a, []]; stack.at(-1)[2].push(node); if (!self) { if (stack.length > LIMIT.depth) throw new Error('That drawing nests too many groups.'); stack.push(node); }
  }
  const svg = root[2].find((x) => x[0] === 'svg'); if (!svg || !svg[2].length) throw new Error('That drawing is empty.');
  const vb = (svg[1].viewBox || '').split(/[\s,]+/).map(Number), w = parseFloat(svg[1].width) || 1000, h = parseFloat(svg[1].height) || 1000; svg[1] = { viewBox: vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0 ? vb.join(' ') : `0 0 ${w} ${h}` }; return svg;
}
function ok(k, v) {
  if (!ATTRS.has(k) || v.length > 40000 || /[<>&\\]|javascript|expression|@import/i.test(v)) return false; if (k === 'href') return /^#[\w-]+$/.test(v); if (k === 'id') return /^[\w-]{1,60}$/.test(v); if (k === 'data-in') return INS.includes(v); if (k === 'data-loop') return LOOPS.includes(v); if (k === 'data-at') return /^[\p{L}\p{N}\p{M} .,'%-]{1,60}$/u.test(v);
  if (/url\s*\(/i.test(v)) return /^url\(#[\w-]+\)$/.test(v); if (/^(fill|stroke|stop-color)$/.test(k)) return /^(none|currentColor|transparent|[a-z]{3,20}|#[0-9a-f]{3,8}|var\(--[a-z-]+\)|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/a-z]+\))$/i.test(v); return /^[\w\s.,#%()+-]*$/.test(v);
}
export const writeSvg = ([tag, a, kids]) => `<${tag}${tag === 'svg' ? ' xmlns="http://www.w3.org/2000/svg"' : ''}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('')}${kids.length ? `>${kids.map(writeSvg).join('')}</${tag}>` : '/>'}`;
// The brand's colours as the tones a drawing asks for: var(--a), var(--a-dark), var(--b), var(--ink) and so on. Ink stays dark on a dark page too, and the disc behind gets lighter, or every fine line would vanish.
export function tones(P) {
  const to = (v, d) => rgb(v) || d, bg = to(P?.bg, [244, 239, 230]), dark = lum(bg) < 0.3, ink = to(P?.ink, dark ? [245, 244, 240] : [28, 26, 24]), a = to(P?.accent, [224, 83, 47]), b = to(P?.accent2, [31, 122, 108]), W = [255, 255, 255], N = dark ? [10, 11, 16] : ink.map((v) => v * 0.8), m = (x, y, k) => hex(x.map((v, i) => v + (y[i] - v) * k));
  return { a: hex(a), 'a-dark': m(a, N, 0.32), 'a-light': m(a, W, 0.5), b: hex(b), 'b-dark': m(b, N, 0.34), 'b-light': m(b, W, 0.5), ink: dark ? m(bg, [0, 0, 0], 0.45) : hex(ink), soft: dark ? m(bg, W, 0.52) : m(ink, bg, 0.62), paper: dark ? m(bg, W, 0.95) : m(bg, W, 0.82), shade: dark ? m(bg, W, 0.24) : m(bg, ink, 0.13), bg: hex(bg) };
}
export const paint = (text, T) => String(text).replace(/var\(--([a-z-]+)\)/g, (m, k) => T[k] || T.ink);
