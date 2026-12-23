// Take one part of a look from another: type, colours, motion, captions, background, scene change. The rest stays as it was.
import { STYLES, styleById } from './index.js';
import { TRANSITIONS } from '../core/transitions.js';
export const PARTS = { type: 'Type', colours: 'Colours', motion: 'Motion', captions: 'Captions', background: 'Background', transition: 'Scene change' };
export const CHANGES = Object.keys(TRANSITIONS);
const real = (id) => STYLES.some((s) => s.id === id);
export function mixErrors(m, where = 'mix') { const out = []; for (const [k, v] of Object.entries(m || {})) { if (!PARTS[k]) out.push(`"${where}.${k}" is not a part of a look. Use ${Object.keys(PARTS).join(', ')}.`); else if (k === 'transition' ? !CHANGES.includes(v) && !real(v) : k === 'colours' ? v !== 'brand' && !real(v) : !real(v)) out.push(`"${where}.${k}": "${v}" is not a style${k === 'transition' ? ' or a scene change' : ''}.`); } return out; }
// Lettering travels whole: a typeface keeps the weight, spacing and case its own style gave it, or a light serif gets faked into a bold.
const LETTERS = { big: { 'font-weight': '400', 'font-stretch': 'normal', 'letter-spacing': 'normal', 'line-height': '.95', 'text-transform': 'none' }, label: { 'font-weight': '400', 'letter-spacing': '.09em', 'text-transform': 'uppercase', 'font-size': '28px' } };
export const lettersCss = () => STYLES.map((s) => Object.entries(LETTERS).map(([k, base]) => { const d = { ...base }; for (const [, sel, body] of (s.css || '').matchAll(/([^{}]+)\{([^}]*)\}/g)) if (sel.split(',').some((x) => x.trim() === `.${k}`)) for (const p of body.split(';')) { const [n, v] = p.split(/:(.*)/s).map((x) => x?.trim()); if (n in d) d[n] = v; } return `.ty-${s.id}.ty-${s.id} .${k}{${Object.entries(d).map(([n, v]) => `${n}:${v}`).join(';')}}`; }).join('\n')).join('\n');
export function mixed(S, m) {
  if (!m || !Object.keys(m).length) return S; const o = { ...S }, of = (k) => (m[k] && real(m[k]) ? styleById(m[k]) : null), type = of('type'), col = of('colours'), mo = of('motion'), cap = of('captions'), bg = of('background');
  if (type) { o.fonts = type.fonts; o.typeOf = type.id; } if (col) { o.palettes = col.palettes; o.cycle = null; }
  if (mo) o.motion = mo.motion; if (cap) { o.caption = { ...cap.caption }; o.captionsOf = cap.id; }
  if (bg && !S.world) { o.background = bg.background; o.overlay = bg.overlay; } if (m.transition) o.transition = CHANGES.includes(m.transition) ? m.transition : of('transition')?.transition || S.transition;
  return o;
}
