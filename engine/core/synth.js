// Music, and effects for the names the recorded bank does not have. All computed, so there is nothing to license. Runs in Node and in the browser. 48 kHz float mono in, stereo out.
export const SR = 48000; const TAU = Math.PI * 2;
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (s) => new Float32Array(Math.ceil(s * SR)), ex = (t, k) => Math.exp(-t * k);
const gen = (s, f) => { const b = buf(s); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; };
function filt(b, type, fc, q = 0.7) { let l = 0, bd = 0; const o = new Float32Array(b.length); for (let i = 0; i < b.length; i++) { const f = Math.min(1.4, 2 * Math.sin((Math.PI * Math.min(typeof fc === 'function' ? fc(i / SR) : fc, 15000)) / (SR * 1.0))); const h = b[i] - l - q * bd; bd += f * h; l += f * bd; o[i] = type === 'lp' ? l : type === 'hp' ? h : bd; } return o; }
const noiseB = (s) => gen(s, rnd), env = (b, f) => { for (let i = 0; i < b.length; i++) b[i] *= f(i / SR); return b; };
const add = (...bs) => { const o = new Float32Array(Math.max(...bs.map((b) => b.length))); for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i]; return o; };
const sweep = (s, f0, f1, k, amp = 1) => { let p = 0; return gen(s, (t) => { p += (TAU * (f1 + (f0 - f1) * ex(t, k))) / SR; return Math.sin(p) * amp; }); };
const bell = (s, f, k, parts = [[1, 1], [2.76, 0.4], [5.4, 0.2]]) => gen(s, (t) => parts.reduce((n, [r, a]) => n + Math.sin(TAU * f * r * t) * a * ex(t, k * (0.6 + r * 0.5)), 0));
const shift = (b, s) => { const o = new Float32Array(b.length + Math.round(s * SR)); o.set(b, Math.round(s * SR)); return o; };
const FX = {
  pop: (v) => env(sweep(0.13, 260 + v * 40, 820 + v * 90, 38, 0.8), (t) => Math.min(1, t * 900) * ex(t, 34)),
  tick: (v) => env(add(filt(noiseB(0.04), 'hp', 5000).map((x) => x * 0.3), bell(0.05, 2300 + v * 200, 90)), (t) => ex(t, 110) * 0.8),
  key: (v) => env(add(filt(noiseB(0.05), 'bp', 2600 + v * 500).map((x) => x * 0.8), sweep(0.05, 420, 180, 90, 0.35)), (t) => ex(t, 95)),
  click: () => add(env(bell(0.05, 1900, 80), (t) => ex(t, 90)), shift(env(bell(0.05, 1300, 80), (t) => ex(t, 100) * 0.6), 0.055)),
  swipe: (v) => env(filt(noiseB(0.3), 'bp', (t) => 900 + t * (9000 + v * 900), 0.55), (t) => Math.sin(Math.min(1, t / 0.28) * Math.PI) ** 1.5 * 0.9),
  air: () => env(filt(noiseB(0.6), 'bp', (t) => 500 + Math.sin((t / 0.6) * Math.PI) * 1500, 0.8), (t) => Math.sin(Math.min(1, t / 0.6) * Math.PI) ** 2 * 0.55),
  whoosh: (v) => add(env(filt(noiseB(0.55), 'bp', (t) => 260 + Math.sin(Math.min(1, t / 0.5) * Math.PI * 0.8) * (3200 + v * 300), 0.6), (t) => Math.sin(Math.min(1, t / 0.54) * Math.PI) ** 2.2 * 1.1), env(sweep(0.5, 70, 150, 4, 0.35), (t) => Math.sin(Math.min(1, t / 0.5) * Math.PI) ** 2)),
  zoom: () => env(add(filt(noiseB(0.6), 'bp', (t) => 200 + t * 5200, 0.5), sweep(0.6, 90, 420, -2.2, 0.2)), (t) => Math.min(1, t / 0.42) ** 2 * (t > 0.42 ? ex(t - 0.42, 26) : 1) * 0.8),
  pencil: (v) => env(filt(noiseB(0.34), 'bp', 3400 + v * 400, 0.35), (t) => (0.4 + 0.6 * Math.abs(Math.sin(t * 58))) * Math.sin(Math.min(1, t / 0.34) * Math.PI) * 0.6),
  paper: (v) => env(filt(noiseB(0.28), 'hp', 1700 + v * 300), (t) => (0.3 + 0.7 * Math.abs(Math.sin(t * 90 + v)) * Math.abs(Math.sin(t * 37))) * Math.sin(Math.min(1, t / 0.28) * Math.PI) * 0.6),
  tiles: () => { let o = buf(0.95); for (let i = 0; i < 34; i++) { const b = env(add(filt(noiseB(0.04), 'bp', 2400 + (i % 7) * 260), bell(0.04, 1500 + (i % 5) * 180, 90).map((x) => x * 0.4)), (t) => ex(t, 120) * (0.35 + 0.3 * Math.sin((i / 34) * Math.PI))); o = add(o, shift(b, (i / 34) ** 0.85 * 0.85)); } return o; },
  thud: () => env(add(sweep(0.4, 150, 48, 22), filt(noiseB(0.05), 'lp', 900).map((x) => x * 0.6)), (t) => ex(t, 11)),
  hit: () => env(add(sweep(0.3, 210, 58, 34), filt(noiseB(0.12), 'bp', 1700).map((x, i) => x * 0.8 * ex(i / SR, 40))), (t) => ex(t, 14)),
  stamp: () => env(add(sweep(0.4, 130, 52, 30, 1.1), filt(noiseB(0.16), 'lp', 2600).map((x, i) => x * ex(i / SR, 34))), (t) => ex(t, 12)),
  boom: () => env(add(sweep(1.5, 118, 33, 7, 1.1), filt(noiseB(0.5), 'lp', 420).map((x, i) => x * 0.8 * ex(i / SR, 9))), (t) => ex(t, 3.1)),
  chime: (v) => add(...[523.25, 659.25, 783.99, 1046.5].map((f, i) => shift(bell(1.3, f * (1 + v * 0.0), 3.6).map((x) => x * 0.22), i * 0.065))),
  success: () => add(shift(bell(0.7, 783.99, 6).map((x) => x * 0.35), 0), shift(bell(0.9, 1174.66, 5).map((x) => x * 0.4), 0.09)),
  notify: (v) => add(bell(0.5, 1046.5 + v * 20, 9).map((x) => x * 0.35), shift(bell(0.5, 1396.9, 9).map((x) => x * 0.35), 0.075)),
  cash: () => add(env(filt(noiseB(0.1), 'hp', 4000), (t) => ex(t, 60) * 0.5), shift(bell(0.9, 2093, 5, [[1, 1], [1.5, 0.6], [2.7, 0.3]]).map((x) => x * 0.3), 0.06), shift(bell(0.9, 2637, 5).map((x) => x * 0.22), 0.12)),
  shutter: () => add(env(filt(noiseB(0.05), 'bp', 3200), (t) => ex(t, 80)), shift(env(filt(noiseB(0.06), 'bp', 2200), (t) => ex(t, 70)), 0.08)),
  glitch: () => gen(0.26, (t) => (Math.sin(TAU * (180 + Math.floor(t * 46) * 137 % 900) * t) > 0 ? 0.35 : -0.35) * (Math.floor(t * 60) % 3 ? 1 : 0.1) * ex(t, 7)),
  riser: () => env(add(filt(noiseB(1.4), 'bp', (t) => 400 + t * t * 3000, 0.5).map((x) => x * 0.5), sweep(1.4, 160, 640, -0.9, 0.12)), (t) => (t / 1.4) ** 2 * (t > 1.34 ? (1.4 - t) / 0.06 : 1)),
  fill: () => env(sweep(0.6, 190, 520, -1.4, 0.28), (t) => Math.sin(Math.min(1, t / 0.6) * Math.PI) ** 0.8 * 0.7),
};
export const SFX_NAMES = Object.keys(FX);
export const synthFx = (name, v = 0) => { if (!FX[name]) return null; seed = 7 + v * 31; return normPeak(FX[name](v)); };
const normPeak = (b) => { let m = 0; for (const x of b) m = Math.max(m, Math.abs(x)); if (m) for (let i = 0; i < b.length; i++) b[i] /= m; const f = Math.min(b.length, 240); for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f; return b; };

const N = (m) => 440 * 2 ** ((m - 69) / 12);
const PROG = { bright: [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [55, 59, 62, 67]], focus: [[57, 60, 64, 71], [53, 57, 60, 64], [60, 64, 67, 74], [55, 59, 62, 69]], dark: [[57, 60, 64, 67], [57, 60, 65, 69], [53, 57, 60, 64], [52, 56, 59, 64]] };
// More tunes for each mood. A reel with a "tune" number gets one of these in its own key, with its own pattern; without one, the first set above plays as it always did.
const MORE = { bright: [[[65, 69, 72, 76], [67, 71, 74, 79], [64, 67, 71, 74], [57, 60, 64, 67]], [[60, 64, 67, 74], [55, 59, 62, 67], [57, 60, 64, 71], [65, 69, 72, 76]], [[60, 64, 67, 69], [62, 65, 69, 72], [65, 69, 72, 74], [60, 64, 67, 71]]], focus: [[[57, 60, 64, 67], [60, 64, 67, 71], [55, 59, 62, 67], [53, 57, 60, 67]], [[62, 65, 69, 72], [57, 60, 64, 67], [58, 62, 65, 69], [60, 64, 67, 72]], [[60, 62, 67, 71], [57, 62, 64, 69], [53, 57, 60, 67], [55, 60, 62, 67]]], dark: [[[57, 60, 64, 69], [53, 57, 60, 65], [55, 58, 62, 65], [52, 56, 59, 64]], [[62, 65, 69, 74], [58, 62, 65, 70], [55, 58, 62, 67], [57, 61, 64, 69]], [[57, 60, 64, 71], [57, 60, 63, 69], [55, 59, 62, 67], [53, 57, 60, 64]]] };
const ARPS = [[[0, 0], [2, 1], [4, 2], [8, 3], [10, 2], [12, 1]], [[0, 3], [6, 2], [8, 1], [14, 0]], [[2, 0], [4, 1], [7, 2], [10, 3], [12, 2], [15, 1]], [[0, 0], [4, 2], [6, 3], [10, 1], [12, 3]], [[0, 2], [3, 3], [8, 1], [11, 0]]], SLOW = [[[0, 0], [4, 1], [8, 2], [12, 3]], [[0, 2], [7, 1]], [[0, 3], [5, 2], [10, 0]]];
export function tuneOf(n, mood, kit) { if (!Number.isInteger(n) || n < 1) return null; const m = MORE[mood] || MORE.bright, a = kit === 'none' ? SLOW : ARPS, x = Math.imul(n, 2654435761) >>> 0; return { chords: m[x % m.length], arp: a[(x >>> 5) % a.length], up: ((x >>> 11) % 9) - 4 }; }
const LEAD = {
  keys: (f, d) => gen(d, (t) => (Math.sin(TAU * f * t + 1.1 * ex(t, 5) * Math.sin(TAU * f * 2 * t)) + 0.25 * Math.sin(TAU * f * 3 * t) * ex(t, 9)) * ex(t, 3.2) * Math.min(1, t * 300)),
  glass: (f, d) => gen(d, (t) => (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 3.01 * t) * ex(t, 4) + 0.2 * Math.sin(TAU * f * 5.03 * t) * ex(t, 8)) * ex(t, 2.2) * Math.min(1, t * 120)),
  marimba: (f, d) => gen(d, (t) => (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 3.93 * t) * ex(t, 22)) * ex(t, 8) * Math.min(1, t * 700)),
  string: (f, d) => pluck(f, d, 0.996), santoor: (f, d) => add(pluck(f, d, 0.9985), pluck(f * 1.003, d, 0.9985).map((x) => x * 0.7)),
  square: (f, d) => filt(gen(d, (t) => (Math.sin(TAU * f * t) > 0 ? 0.5 : -0.5) + (Math.sin(TAU * f * 1.006 * t) > 0 ? 0.3 : -0.3)), 'lp', (t) => 700 + 2600 * ex(t, 9)).map((x, i) => x * ex(i / SR, 5)),
};
function pluck(f, d, k) { const n = Math.max(2, Math.round(SR / f)), r = Float32Array.from({ length: n }, rnd), o = buf(d); let p = 0; for (let i = 0; i < o.length; i++) { const q = (p + 1) % n; o[i] = r[p]; r[p] = (r[p] * 0.5 + r[q] * 0.5) * k; p = q; } return o; }
const DR = { kick: () => env(sweep(0.32, 170, 46, 30), (t) => ex(t, 9)), snare: () => env(add(filt(noiseB(0.2), 'bp', 2100, 0.8), sweep(0.2, 230, 170, 20, 0.5)), (t) => ex(t, 20)), clap: () => env(filt(noiseB(0.2), 'bp', 1500, 0.5), (t) => (t < 0.03 ? Math.abs(Math.sin(t * 330)) : 1) * ex(t, 19)), hat: () => env(filt(noiseB(0.06), 'hp', 8000), (t) => ex(t, 70) * 0.6), shaker: () => env(filt(noiseB(0.09), 'hp', 6000), (t) => Math.sin(Math.min(1, t / 0.09) * Math.PI) * 0.4), rim: () => bell(0.06, 1700, 70), dhB: () => env(sweep(0.36, 128, 68, 14, 1.1), (t) => ex(t, 8)), dhT: () => env(add(sweep(0.16, 420, 330, 30, 0.8), filt(noiseB(0.04), 'hp', 3000).map((x) => x * 0.4)), (t) => ex(t, 22)) };
const KIT = { // 16 steps per bar
  soft: { kick: 'x.......x.......', rim: '....x.......x...', shaker: '..x...x...x...x.' }, pulse: { kick: 'x...x...x...x...', hat: '..x...x...x...x.', rim: '............x...' }, house: { kick: 'x...x...x...x...', clap: '....x.......x...', hat: '..x...x...x...x.', shaker: 'xxxxxxxxxxxxxxxx' }, folk: { kick: 'x.....x...x.....', shaker: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' }, dhol: { dhB: 'x.....x.x.....x.', dhT: '...x.x....xx.x..', clap: '....x.......x...', shaker: '..x...x...x...x.' }, none: {},
};
// cues = scene start times: the arrangement grows with the story and opens up again at the end
// The music holds its breath: out in 70 ms, back on the beat in 15.
export function hush(ch, stops = []) { for (const [a, b] of stops) for (const x of ch) { const p = Math.round(a * SR), q = Math.round(b * SR), o = 0.07 * SR, n = 0.015 * SR; for (let i = Math.max(0, p); i < q && i < x.length; i++) x[i] *= Math.max(0, 1 - (i - p) / o, 1 - (q - i) / n); } return ch; }
export function renderMusic({ bpm = 104, kit = 'soft', lead = 'keys', mood = 'bright', tune = 0 } = {}, dur, cuts = [], { stops = [], loop = false } = {}) {
  seed = 11; const L = new Float32Array(Math.ceil(dur * SR)), R = new Float32Array(L.length), put = (b, t, g, pan = 0) => { const a = Math.round(t * SR), l = g * Math.cos(((pan + 1) * Math.PI) / 4) * 1.2, r = g * Math.sin(((pan + 1) * Math.PI) / 4) * 1.2; for (let i = 0; i < b.length && a + i < L.length; i++) if (a + i >= 0) { L[a + i] += b[i] * l; R[a + i] += b[i] * r; } };
  const beat = 60 / bpm, bar = beat * 4, st = beat / 4, tn = tuneOf(tune, mood, kit), pr = tn ? tn.chords.map((c) => c.map((m) => m + tn.up)) : PROG[mood] || PROG.bright, K = KIT[kit] || {}, d = {}; for (const k in DR) d[k] = normPeak(DR[k]()); const inst = LEAD[lead] || LEAD.keys, memo = {}, note = (m, s) => (memo[`${m}:${s}`] ||= normPeak(inst(N(m), s))), bars = Math.ceil(dur / bar), last = cuts.at(-1) ?? dur * 0.8, first = cuts[1] ?? bar;
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar, ch = pr[b % 4], lvl = t0 < first - 0.2 ? 0.55 : t0 > last - 0.2 ? 0.75 : 1;
    { const s = bar * 1.08, pad = buf(s); for (const m of ch) for (const det of [-0.004, 0.004]) { const f = N(m - (m > 64 ? 12 : 0)) * (1 + det); for (let i = 0; i < pad.length; i++) { const t = i / SR; pad[i] += (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2 * t)) * 0.07 * Math.min(1, t / 0.35) * Math.min(1, (s - t) / 0.4); } } put(pad, t0, 0.95 * lvl, -0.15); }
    const bass = N(ch[0] - 24), bs = kit === 'none' ? [0] : kit === 'house' ? [2, 6, 10, 14] : [0, 6, 8]; for (const q of bs) put(gen(beat * (kit === 'none' ? 3.6 : 0.85), (t) => (Math.sin(TAU * bass * t) + 0.35 * Math.sin(TAU * bass * 2 * t)) * Math.min(1, t * 90) * ex(t, kit === 'none' ? 0.8 : 3)), t0 + q * st, 0.34 * lvl);
    const arp = tn ? tn.arp : kit === 'none' ? [[0, 0], [6, 2], [10, 1]] : [[0, 0], [3, 2], [6, 1], [8, 3], [11, 2], [14, 1]]; for (const [q, n] of arp) if (!(b % 4 === 3 && q > 11)) put(note(ch[n] + 12, Math.min(1.4, beat * 2)), t0 + q * st, (q % 8 ? 0.13 : 0.18) * lvl, n % 2 ? 0.35 : -0.35);
    if (b >= (dur < 14 ? 0 : 1)) for (const [k, pat] of Object.entries(K)) for (let q = 0; q < 16; q++) if (pat[q] === 'x' && !(lvl < 0.8 && t0 > last && (k === 'clap' || k === 'hat'))) put(d[k], t0 + q * st + (q % 2 ? st * 0.08 : 0), { kick: 0.42, snare: 0.24, clap: 0.17, hat: 0.1, shaker: 0.055, rim: 0.12, dhB: 0.42, dhT: 0.2 }[k] * lvl * (k === 'shaker' && q % 4 ? 0.7 : 1), { hat: 0.3, shaker: -0.3, dhT: 0.2, rim: 0.25 }[k] || 0);
  }
  hush([L, R], stops); const f = Math.round((loop ? 0.04 : 0.7) * SR); for (let i = 0; i < f && i < L.length; i++) { const k = i / f; L[L.length - 1 - i] *= k; R[R.length - 1 - i] *= k; } return [L, R];
}
