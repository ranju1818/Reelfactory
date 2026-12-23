// What you pick, remembered. Two openings side by side, one choice, and the styles you would post move up. Stored in projects/<id>/taste.json.
import path from 'node:path'; import { pdir, getProject, listReels } from './store.js'; import { readJson, writeJson, UserError } from './util.js'; import { STYLES, styleById } from './styles.js'; import { rgb, lum } from '../engine/core/brand.js'; import { hookType } from './learn.js';
const file = (p) => path.join(pdir(p), 'taste.json'), fresh = () => ({ n: 0, style: {}, trait: {}, hook: {}, log: [] });
export const taste = (p) => ({ ...fresh(), ...readJson(file(p), {}) });
const HAND = ['storybook', 'marker', 'drafting', 'collage', 'cutpaste', 'folkart', 'oilpaint', 'woodblock'], SOLID = ['clay', 'claymation', 'clockwork', 'tinyworld', 'popup', 'blownglass', 'knitted', 'launch3d', 'tunnel', 'mosaic'];
// plain words, because they are shown to you
export function traits(id) { const S = styleById(id), m = S.palettes.main, bg = rgb(m.bg) || [255, 255, 255], sat = (c) => (Math.max(...c) ? (Math.max(...c) - Math.min(...c)) / Math.max(...c) : 0); return [lum(bg) < 0.18 ? 'dark pages' : 'light pages', sat(bg) > 0.35 && lum(bg) > 0.03 ? 'coloured pages' : 'plain pages', S.music.bpm >= 114 ? 'fast cuts' : S.music.bpm <= 90 ? 'slow, calm pace' : 'an easy pace', HAND.includes(id) ? 'things made by hand' : SOLID.includes(id) ? 'solid 3D worlds' : 'flat, graphic screens', ['slam', 'pop', 'clip', 'type', 'drop'].includes(S.motion.enter) ? 'hard, snappy moves' : 'soft moves'].filter((t) => t !== 'plain pages' && t !== 'an easy pace'); }
const of = (o, k) => o[k] || 0, T = (t, id) => traits(id).reduce((a, k) => a + of(t.trait, k), 0) / 4;
export const score = (t, id) => of(t.style, id) + T(t, id);
// best first; a style never shown sits in the middle and is still offered
export const rank = (t) => STYLES.map((s) => s.id).sort((a, b) => score(t, b) - score(t, a));
const LINES = ['The first second decides.', 'Most people never hear the best part.'];
// one question at a time: a style we are unsure of against one that is close to it, both saying your own words
export function duel(p, seed = 0) {
  const pr = getProject(p), t = taste(p), seen = {}; for (const l of t.log) for (const s of [l.a, l.b]) seen[s] = (seen[s] || 0) + 1; const R = listReels(p).filter((r) => !r.broken && r.scenes?.[0]?.say), n = t.log.length + seed, order = STYLES.map((s) => s.id).sort((a, b) => of(seen, a) - of(seen, b) || ((n * 7 + STYLES.findIndex((s) => s.id === a) * 11) % STYLES.length) - ((n * 7 + STYLES.findIndex((s) => s.id === b) * 11) % STYLES.length)), a = order[0], left = order.slice(1).filter((x) => traits(x).join() !== traits(a).join()), b = t.n > 5 ? left.sort((x, y) => Math.abs(score(t, x) - score(t, a)) - Math.abs(score(t, y) - score(t, a)) || of(seen, x) - of(seen, y))[0] : left[0];
  const r = R.length ? R[n % R.length] : null, line = r ? [r.scenes[0].say, r.scenes[1]?.say].filter(Boolean).join('\n') : (pr.description ? `${pr.name}. ${pr.description}` : LINES.join('\n')).slice(0, 220); return { a, b, line, from: r?.title || null, n: t.n };
}
export function vote(p, { a, b, win, hook }) {
  getProject(p); if (![a, b].every((x) => STYLES.some((s) => s.id === x)) || a === b || ![a, b, 'none'].includes(win)) throw new UserError('Pick one of the two.'); const t = taste(p), up = (o, k, v) => { o[k] = +(of(o, k) + v).toFixed(3); };
  if (win === 'none') { for (const s of [a, b]) up(t.style, s, -0.5); } else { const lose = win === a ? b : a, gap = 1 / (1 + Math.exp(score(t, win) - score(t, lose))); up(t.style, win, 1.2 * gap + 0.3); up(t.style, lose, -(0.9 * gap + 0.2)); const W = traits(win), L = traits(lose); for (const k of W) if (!L.includes(k)) up(t.trait, k, 0.5); for (const k of L) if (!W.includes(k)) up(t.trait, k, -0.5); }
  if (win !== 'none') t.n++; t.log = [...t.log, { a, b, win, at: new Date().toISOString() }].slice(-200); if (hook) up(t.hook, hookType(hook), 1); writeJson(file(p), t); return { ...t, ...read(t) };
}
// choosing one draft over others counts too, and it also says something about the opening
export function chose(p, win, others) { const t = taste(p), up = (o, k, v) => { o[k] = +(of(o, k) + v).toFixed(3); }; for (const r of others) if (r.style !== win.style) { up(t.style, win.style, 0.6 / others.length); up(t.style, r.style, -0.4 / others.length); } up(t.hook, hookType(win.scenes[0].say), 1); t.n++; writeJson(file(p), t); return t; }
export function read(t) { const best = rank(t).filter((s) => of(t.style, s) > 0).slice(0, 5), L = Object.entries(t.trait).sort((a, b) => b[1] - a[1]), likes = L.filter(([, v]) => v >= 0.9).slice(0, 3).map(([k]) => k), avoids = L.filter(([, v]) => v <= -0.9).reverse().slice(0, 2).map(([k]) => k); return { best, likes, avoids, ready: t.n >= 6 }; }
// one line for the writer
export function forBrief(p) { const t = taste(p), r = read(t); if (!r.ready) return ''; const H = Object.entries(t.hook).sort((a, b) => b[1] - a[1])[0]; return `They like ${r.likes.join(', ') || 'no one look over another'}${r.avoids.length ? `, and pass over ${r.avoids.join(', ')}` : ''}.${H?.[1] > 1 ? ` Of the openings they were shown they keep picking a ${H[0]}.` : ''}`; }
