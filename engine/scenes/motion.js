// A piece from the motion library as a scene, with a line of words if there is one.
// Where it sits follows the piece: a box with the words under it, the full width, or the whole frame behind the words.
import { MOTIONS, mount, picturesOf, readPictures } from '../motion/index.js';
const SOUND = { halftone: ['air', 0.5], pixels: ['type', 0.6], gather: ['whoosh', 0.5], solid: ['air', 0.5], burst: ['pop', 0.9], fill: ['fill', 0.7], ring: ['riser', 0.5], glitch: ['glitch', 0.7], scramble: ['type', 0.6], collage: ['shuffle', 0.6], holo: ['shine', 0.6] };
// the face of the headline in this look, read from the page so a brand's own font is used
const faceOf = (c) => { const probe = c.h('div.big', { style: { position: 'absolute', visibility: 'hidden' } }, 'A'); c.root.append(probe); const f = getComputedStyle(probe).fontFamily; probe.remove(); return f || c.S.fonts?.display || 'sans-serif'; };
/** Puts a piece into any scene: c.motion('orb', {}, 600, 600). Read its pictures first with c.pictures([...]). */
export function piece(c, name, opts = {}, w = c.W, hh = w, more = {}) {
  const m = mount(name, { P: c.P, W: Math.round(w), H: Math.round(hh), opts, seed: (c.reel?.seed || 1) + c.index * 3, words: c.words, dur: c.dur, on: c.at(opts.on, 0.12), at: (cue, fallback) => c.at(cue, fallback), face: faceOf(c), ...more });
  c.on((t) => m.seek(t)); return m.el;
}
export async function motion(c, p) {
  const { h, W, H } = c, M = MOTIONS[p.name]; if (!M) throw new Error(`"${p.name}" is not a motion`);
  await readPictures(picturesOf(p), c.src);
  const F = c.format, type = M.group === 'type', words = type ? null : p.title || p.text, on = c.at(p.on, 0.12), opts = { ...p, text: p.text || p.title, on }, value = M.opts.value && p.value != null ? +p.value : null, snd = SOUND[p.name];
  const T = words ? c.big(words, 112, { textAlign: 'center', maxWidth: W }) : null, sub = p.sub || p.label ? c.label(p.sub || p.label) : null, late = Math.min(0.55, c.dur * 0.22);
  if (snd) c.sfx(snd[0], on, snd[1]); if (p.name === 'fireworks') for (let t = on + 0.6; t < c.dur - 0.3; t += 0.78) c.sfx('pop', t, 0.5); if (p.name === 'neon') c.sfx('click', on + 1.5, 0.6);
  if (M.fit === 'bleed') {
    // the whole frame, behind the words. Beside a person on camera it keeps to its own part of the picture.
    const whole = !F.face, w = whole ? F.w : W, hh = whole ? F.h : H; c.root.append(h('div.abs', { style: { left: whole ? -F.stage[0] : 0, top: whole ? -F.stage[1] : 0, width: w, height: hh } }, piece(c, p.name, opts, w, hh)));
    const box = h('div.abs.col', { style: { inset: 0, alignItems: 'center', justifyContent: 'center', gap: H * 0.03 } }, T && c.enter(T, late), sub && c.enter(sub, late + 0.25, { silent: true })); c.root.append(box); if (T) { T.style.textShadow = `0 0 ${Math.round(H * 0.02)}px ${c.P.bg}, 0 0 ${Math.round(H * 0.05)}px ${c.P.bg}`; c.late.push(() => c.fitText(T, W, H * 0.7)); } return;
  }
  if (M.fit === 'wide') {
    const rest = (T ? 0.26 : 0) + (sub ? 0.1 : 0), hh = Math.round(H * (type ? 0.86 - rest : 0.56)), el = piece(c, p.name, opts, W, hh);
    c.root.append(h('div.abs.col', { style: { inset: 0, alignItems: 'center', justifyContent: 'center', gap: H * 0.025 } }, T && c.enter(T, late), h('div', { style: { width: W, height: hh, flex: 'none' } }, el), sub && c.enter(sub, type ? on + 0.9 : late + 0.25, { silent: true }))); if (T) c.late.push(() => c.fitText(T, W, H * 0.24)); return;
  }
  const below = value != null && p.name !== 'ring', under = !!(T || sub || below), side = W > H * 1.25 && under, size = Math.round(side ? Math.min(H * 0.96, W * 0.5) : Math.min(W * (M.group === 'dots' || M.group === 'progress' ? 1.12 : 1), H * (under ? (below && T ? 0.62 : 0.74) : 0.96))), el = piece(c, p.name, opts, size, size);
  const num = value == null ? null : c.odometer(value, { size: p.name === 'ring' ? Math.round(size * 0.17) : 170, prefix: p.prefix || '', suffix: p.suffix ?? '%', at: on + 0.1, dur: 1.4 });
  const stage = h('div', { style: { position: 'relative', width: size, height: size, flex: 'none' } }, el, num && p.name === 'ring' ? h('div.abs.center', { style: { inset: 0 } }, num) : null);
  const text = h(`div.col`, { style: { alignItems: side ? 'flex-start' : 'center', gap: H * 0.015, maxWidth: side ? W * 0.46 : W } }, num && p.name !== 'ring' ? num : null, T && c.enter(T, late), sub && c.enter(sub, late + 0.25, { silent: true }));
  if (T && side) T.style.textAlign = 'left';
  c.root.append(h(`div.abs${side ? '.row' : '.col'}`, { style: { inset: 0, alignItems: 'center', justifyContent: 'center', gap: side ? 50 : H * 0.012 } }, stage, under ? text : null));
  if (T) c.late.push(() => c.fitText(T, side ? W * 0.46 : W, side ? H * 0.8 : Math.max(60, H - size - H * 0.06 - (num && p.name !== 'ring' ? 190 : 0))));
}
