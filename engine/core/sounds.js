// The sound of a reel: which take of which recording plays for each move, and how loud. Pure, so the render and the live preview sound the same.
// The recordings in engine/sounds were made with Earshot. See engine/sounds/CREDITS.md.
import BANK from '../sounds/index.js'; import { SR, synthFx, SFX_NAMES } from './synth.js';
export const PACKS = { foley: { name: 'Real objects', line: 'Paper, tape, scissors, a stamp on a desk. Every move sounds like the thing it is.' }, soft: { name: 'Soft', line: 'Small, clean taps and air. For apps and calm subjects.' }, arcade: { name: 'Arcade', line: 'Coins, jumps and lasers from an old console.' }, synth: { name: 'Synthetic', line: 'Pure tones and noise. Paper and tools still use recordings.' } };
const ORDER = { foley: ['foley'], soft: ['soft', 'foley'], arcade: ['arcade', 'soft', 'foley'], synth: ['foley'] }, SAME = { tiles: 'shuffle' };
const SCREENS = ['minimal', 'glass', 'tech', 'terminal', 'swiss', 'tunnel', 'launch3d', 'kinetic', 'bouncy', 'mosaic', 'blownglass', 'lightpaint'];
export const packFor = (reel, styleId) => (PACKS[reel?.sounds] ? reel.sounds : SCREENS.includes(styleId) ? 'soft' : 'foley');
export const SOUNDS = Object.fromEntries([...Object.entries(BANK.foley).map(([k, v]) => [k, v.says]), ...SFX_NAMES.filter((k) => !BANK.foley[k]).map((k) => [k, { zoom: 'Sweep of air', tiles: 'Cards shuffled', glitch: 'Broken signal' }[k] || k])]);
export function take(name, pack, n = 0) { if (pack === 'synth' && SFX_NAMES.includes(name)) return null; for (const p of ORDER[pack] || ORDER.foley) { const e = BANK[p]?.[name] || BANK[p]?.[SAME[name]]; if (e) return { ...e.takes[n % e.takes.length], hit: !!e.hit }; } return null; }
// how present each sound is in the mix, once all are equally loud
const LEVEL = { boom: 1, stamp: 1, thud: 0.8, hit: 0.85, drop: 0.85, whoosh: 0.62, zoom: 0.55, tiles: 0.6, shuffle: 0.6, cash: 0.7, tick: 0.3, key: 0.32, click: 0.6, pop: 0.6, air: 0.45, paper: 0.62, pencil: 0.5, marker: 0.45, swipe: 0.45, riser: 0.5, fill: 0.5, tape: 0.62, tear: 0.7, crumple: 0.6, slap: 0.8, snip: 0.75, staple: 0.8, type: 0.4, bell: 0.55, chime: 0.55, shine: 0.45 };
// Peaks alone fool the ear: a snap and a rustle with the same peak are not equally loud. So: the loudest 40 ms decide, and the peak only sets a ceiling.
function even(b) { const w = Math.round(SR * 0.04); let pk = 0, best = 0; for (const x of b) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < b.length; i += w >> 1) { let e = 0; const z = Math.min(b.length, i + w); for (let k = i; k < z; k++) e += b[k] * b[k]; best = Math.max(best, e / w); } return pk ? Math.min(1 / pk, 0.3 / Math.sqrt(best)) : 0; }
const plan = (list, pack) => { const seen = {}; return list.map((x) => { const n = (seen[x.name] = (seen[x.name] ?? -1) + 1); return { ...x, n, take: take(x.name, pack, n) }; }); };
export const filesFor = (list, pack) => [...new Set(plan(list, pack).map((x) => x.take?.f).filter(Boolean))];
// one mono track with every effect in place. bufs: file name -> samples
export function mixFx(list, dur, { pack = 'foley', bufs = new Map() } = {}) {
  const out = new Float32Array(Math.ceil(dur * SR)), g = new Map();
  for (const x of plan(list, pack)) { const key = x.take?.f || `${x.name}${x.n % 4}`, b = x.take ? bufs.get(x.take.f) : (bufs.get(key) || bufs.set(key, synthFx(x.name, x.n % 4)).get(key)); if (!b?.length) continue; if (!g.has(key)) g.set(key, even(b)); const k = g.get(key) * (LEVEL[x.name] ?? 0.6) * (x.gain ?? 1), a = Math.round((x.t - (x.take?.hit ? x.take.peak : 0)) * SR); for (let i = Math.max(0, -a); i < b.length && a + i < out.length; i++) out[a + i] += b[i] * k; }
  return out;
}
