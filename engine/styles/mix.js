// Take one part of a look from another: type, colours, motion, captions, background, scene change. The rest stays as it was.
import { STYLES, styleById } from './index.js';
import { TRANSITIONS } from '../core/transitions.js';
import { rgb, hex, lum, contrast, readable } from '../core/brand.js';
import { PATTERNS, pattern, patternId } from './patterns.js';
export const PARTS = { type: 'Type', colours: 'Colours', motion: 'Motion', captions: 'Captions', background: 'Background', transition: 'Scene change' };
export const CHANGES = Object.keys(TRANSITIONS);
const real = (id) => STYLES.some((s) => s.id === id);
// Colours read from a picture instead of borrowed from a style: { bg, ink, accent, accent2 } as hex. Only bg is needed. Whatever came in, the result reads.
export const isPalette = (v) => !!rgb(v?.bg) && Object.entries(v).every(([k, c]) => ['bg', 'ink', 'accent', 'accent2'].includes(k) && rgb(c));
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), W = [255, 255, 255], N = [14, 14, 16];
export function palettesFrom({ bg, ink, accent, accent2 }) {
  const one = (B, I, A, A2) => { const dark = lum(B) < 0.3, i = readable(I, B, 7), a = readable(A, B, 3), card = dark ? blend(B, W, 0.09) : lum(B) > 0.8 ? W : blend(B, W, 0.62), a2 = readable(A2, B, 2.2); return Object.fromEntries(Object.entries({ bg: B, bg2: dark ? blend(B, N, 0.4) : blend(B, i, 0.07), ink: i, mute: readable(blend(i, B, 0.42), B, 3.4), card, cardInk: readable(I, card, 7), line: blend(i, B, 0.8), accent: a, accentInk: contrast(W, a) >= 3 ? W : N, accent2: a2, good: readable([35, 165, 90], B, 3), bad: readable([224, 52, 79], B, 3) }).map(([k, c]) => [k, hex(c)])); };
  const B = rgb(bg), I = rgb(ink) || (lum(B) < 0.3 ? W : N), A = rgb(accent) || blend(I, B, 0.3), A2 = rgb(accent2) || blend(A, I, 0.4); return { main: one(B, I, A, A2), invert: one(readable(I, B, 7), B, A, A2) };
}
export function mixErrors(m, where = 'mix') { const out = []; for (const [k, v] of Object.entries(m || {})) { if (!PARTS[k]) out.push(`"${where}.${k}" is not a part of a look. Use ${Object.keys(PARTS).join(', ')}.`); else if (k === 'background' && String(v).startsWith('art:') ? !patternId(v) : k === 'transition' ? !CHANGES.includes(v) && !real(v) : k === 'colours' ? v !== 'brand' && !(v && typeof v === 'object' ? isPalette(v) : real(v)) : !real(v)) out.push(`"${where}.${k}": "${v}" is not a style${k === 'transition' ? ' or a scene change' : k === 'background' ? `, or a drawn backdrop: art:<name>:<number>, with one of ${Object.keys(PATTERNS).join(', ')}` : ''}.`); } return out; }
// Lettering travels whole: a typeface keeps the weight, spacing and case its own style gave it, or a light serif gets faked into a bold.
const LETTERS = { big: { 'font-weight': '400', 'font-stretch': 'normal', 'letter-spacing': 'normal', 'line-height': '.95', 'text-transform': 'none' }, label: { 'font-weight': '400', 'letter-spacing': '.09em', 'text-transform': 'uppercase', 'font-size': '28px' } };
export const lettersCss = () => STYLES.map((s) => Object.entries(LETTERS).map(([k, base]) => { const d = { ...base }; for (const [, sel, body] of (s.css || '').matchAll(/([^{}]+)\{([^}]*)\}/g)) if (sel.split(',').some((x) => x.trim() === `.${k}`)) for (const p of body.split(';')) { const [n, v] = p.split(/:(.*)/s).map((x) => x?.trim()); if (n in d) d[n] = v; } return `.ty-${s.id}.ty-${s.id} .${k}{${Object.entries(d).map(([n, v]) => `${n}:${v}`).join(';')}}`; }).join('\n')).join('\n');
export function mixed(S, m) {
  if (!m || !Object.keys(m).length) return S; const o = { ...S }, of = (k) => (m[k] && real(m[k]) ? styleById(m[k]) : null), type = of('type'), col = of('colours'), mo = of('motion'), cap = of('captions'), bg = of('background');
  if (type) { o.fonts = type.fonts; o.typeOf = type.id; } if (col) { o.palettes = col.palettes; o.cycle = null; } if (isPalette(m.colours)) { o.palettes = palettesFrom(m.colours); o.cycle = null; o.ownColours = true; }
  if (mo) o.motion = mo.motion; if (cap) { o.caption = { ...cap.caption }; o.captionsOf = cap.id; }
  if (bg && !S.world) { o.background = bg.background; o.overlay = bg.overlay; } const art = !S.world && patternId(m.background); if (art) { o.background = (l, k, i) => pattern(l, k, art.name, art.seed, i); o.overlay = S.overlay === 'grain' ? 'grain' : null; } if (m.transition) o.transition = CHANGES.includes(m.transition) ? m.transition : of('transition')?.transition || S.transition;
  return o;
}
