// Folk Art: a rooster in a painted garden. Every mark goes through the one loaded brush in the kit (petal, blade). window.renderFrame(p): loop phase 0..1.
import { K, C, PR, TAU, hash, petal, dot, blob, at } from '/kit/scenes/folk_art/kit.js';
import { F, LF, bez, vine, on, drawVine } from '/kit/scenes/folk_art/flora.js';
import { makePost } from '/kit/scenes/folk_art/post.js';
const W = 1080, H = 1920, SS = 2, cv = document.createElement('canvas'); cv.width = W * SS; cv.height = H * SS; const c = cv.getContext('2d'), post = makePost(document.getElementById('c'), cv); K.c = c; K.nf = 1;
let w = 0; const sway = (x, y) => { const k = Math.max(0, (1840 - y) / 900) ** 1.3; return [x + 26 * k * Math.sin(w - y * 0.0022 + (x > 540 ? 0.5 : 0)), y + 7 * k * Math.cos(w + x * 0.01)]; };
const put = (x, y, a, s, f) => { K.gu = 0.1 * Math.sin(w - y * 0.003 + x * 0.004); K.gd = 0.4; at(x, y, a, s, f); K.gu = 0; };
// the garden, drawn on the right and mirrored with small faults: [path, widths, leaves [u, kind, length, side], flower, radius]
const PLAN = [
  [[[700, 1850], [900, 1700], [1010, 1400], [905, 1130]], 24, 11, [[0.18, 'saw', 150, 1], [0.32, 'lobe', 130, -1], [0.46, 'fern', 170, 1], [0.6, 'brush', 120, -1], [0.74, 'saw', 120, 1], [0.87, 'heart', 90, -1]], 'rose', 118],
  [[[905, 1300], [1080, 1180], [1000, 900], [985, 770]], 14, 7, [[0.3, 'brush', 100, 1], [0.5, 'fern', 120, -1], [0.72, 'brush', 84, 1]], 'sun', 82],
  [[[760, 1810], [820, 1700], [840, 1600], [800, 1520]], 13, 7, [[0.35, 'brush', 84, 1], [0.6, 'brush', 78, -1]], 'daisy', 70],
  [[[860, 1760], [960, 1760], [1010, 1690], [985, 1610]], 12, 7, [[0.4, 'brush', 80, -1], [0.7, 'heart', 60, 1]], 'corn', 62],
];
const SIDE = [['poppy', 'daisy', 'sun', 'corn'], ['rose', 'sun', 'daisy', 'corn']], V = []; for (const [i, [P, a, b, lv, , r]] of PLAN.entries()) for (const s of [0, 1]) V.push({ v: vine(bez(P.map(([x, y], q) => [s ? x : W - x + (q > 1 ? [-10, 14, 8, -6][i] : 0), y + (s ? 0 : [22, -30, 14, 8][i])]), 70), a, b), lv, s, i, f: SIDE[s][i], r: r * (s ? 1 : 0.95) });
const bird = () => { const b = Math.sin(w), hx = 408 + 7 * Math.sin(w + 0.4), hy = 1262 + 9 * b;
  // tail: nine long feathers that follow one another
  for (let i = 8; i >= 0; i--) { const a = -1.98 + i * 0.25 + 0.05 * Math.sin(w - i * 0.45), L = 430 - Math.abs(i - 2.6) * 26; petal({ x: 648, y: 1560, a, L, W: 82, b: 0.95 + 0.1 * Math.sin(w - i * 0.45 - 0.8), pr: PR.feather, c1: ['crim', 'turq', 'red', 'leafD', 'mari', 'crim', 'turq', 'red', 'leafD'][i], c2: ['pink', 'cream', 'mari', 'turq', 'red', 'mari', 'cream', 'pink', 'mari'][i], c3: 'cream', vein: 'wine', seed: i + 3, dots: 3 }); }
  // legs
  for (const x of [500, 566]) { petal({ x, y: 1690, a: 1.6, L: 112, W: 20, pr: () => 1, c1: 'mari', edge: 1 }); for (const q of [-0.6, 0.1, 0.75]) petal({ x, y: 1794, a: q > 0.5 ? 2.6 : q < 0 ? 0.5 : 1.3, L: 58, W: 17, b: 0.4, pr: PR.comma, c1: 'mari' }); }
  // body, breast scales, neck
  petal({ x: 706, y: 1540, a: 2.86, L: 420, W: 330, b: 0.7, pr: PR.fat, c1: 'ink', edge: 0 }); petal({ x: 700, y: 1546, a: 2.86, L: 404, W: 306, b: 0.7, pr: PR.fat, c1: 'red', c2: 'crim', seed: 5 });
  petal({ x: 470, y: 1650, a: -1.86, L: 440, W: 200, b: 0.42, pr: PR.leaf, c1: 'mari', c2: 'red', seed: 8 });
  for (let r = 0; r < 7; r++) for (let i = 0; i < 4 + (r > 1 && r < 5 ? 1 : 0); i++) { const n = 4 + (r > 1 && r < 5 ? 1 : 0), u = r / 7, x = 408 + (i - (n - 1) / 2) * 32 + 34 * u + Math.sin(w - r * 0.5) * 2, y = 1330 + r * 44 + 7 * b * (1 - u); petal({ x, y, a: 1.72 - (i - (n - 1) / 2) * 0.16, L: 62, W: 34, pr: PR.drop, c1: ['cream', 'mari', 'red', 'pink'][r % 4], c2: ['mari', 'red', 'mari', 'crim'][r % 4], seed: r * 7 + i }); }
  // wing: three rows of brush marks around a flower
  for (const [n, L, wd, r, a1, a2] of [[8, 190, 50, 26, 'turq', 'cream'], [7, 132, 44, 16, 'mari', 'red'], [6, 84, 34, 6, 'cream', 'pink']]) for (let i = 0; i < n; i++) { const a = -0.42 + (i / (n - 1)) * 1.25 + 0.035 * Math.sin(w * 2 - i * 0.3); petal({ x: 556 + Math.cos(a) * r, y: 1530 + Math.sin(a) * r, a, L, W: wd, b: -0.42, pr: PR.feather, c1: a1, c2: a2, vein: 'wine', seed: i + n }); }
  at(556, 1530, 0.3 * Math.sin(w), 1, () => F.daisy(50, 9));
  // head: comb, face, beak, wattles, eye
  for (let i = 0; i < 5; i++) petal({ x: hx - 26 + i * 19, y: hy - 44 + Math.abs(i - 2) * 6, a: -2.0 + i * 0.27 + 0.06 * Math.sin(w * 2 - i * 0.5), L: 84 - Math.abs(i - 2) * 12, W: 40, pr: PR.comma, c1: 'red', c2: 'crim', seed: i });
  for (const q of [0, 1]) petal({ x: hx - 48 + q * 22, y: hy + 34, a: 1.62 + 0.1 * Math.sin(w * 2 - 1 + q), L: 86 - q * 14, W: 40, pr: PR.comma, c1: 'red', c2: 'pink', seed: 9 + q }); blob(hx, hy, 66, 'ink'); blob(hx, hy, 60, 'mari'); petal({ x: hx + 34, y: hy + 24, a: -2.7, L: 90, W: 46, b: 0.5, pr: PR.comma, c1: 'red', edge: 0 });
  petal({ x: hx - 42, y: hy - 8, a: 3.02, L: 74, W: 38, b: 0.34, pr: (u) => 1 - u, c1: 'gold', c2: 'cream' }); petal({ x: hx - 40, y: hy + 12, a: 2.86, L: 52, W: 22, b: -0.2, pr: (u) => 1 - u, c1: 'mari' }); blob(hx - 8, hy - 12, 20, 'cream'); blob(hx - 10, hy - 12, 12, 'ink'); blob(hx - 14, hy - 17, 4.5, 'cream'); };
const ground = () => { c.fillStyle = '#15101f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(540, 1450, 100, 540, 1300, 1150); g.addColorStop(0, '#40152c'); g.addColorStop(0.55, '#231329'); g.addColorStop(1, '#120d1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  K.mono = [44, 25, 50]; for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const y = 40 + r * 330; at(540 + s * 330, y + 90, 0, 1, () => { for (let i = 0; i < 6; i++) at(0, 0, -1.57 + s * (0.5 + i * 0.42), 1, () => LF[['saw', 'fern', 'lobe', 'brush', 'fern', 'saw'][i]](170, 1, s)); F.daisy(66, 9); }); } K.mono = null;
  for (let i = 0; i < 90; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * 1250; K.c.fillStyle = C(['mari', 'cream', 'red', 'turq'][i % 4], -0.25, 0.75); dot(x, y, (2 + 3 * hash(i, 3)) * (0.75 + 0.35 * Math.sin(w + i))); } };
const meadow = () => { for (let i = 0; i < 46; i++) { const x = -20 + i * 25, h = hash(i, 5); petal({ x, y: 1870, a: -1.57 + (h - 0.5) * 0.7 + 0.07 * Math.sin(w - x * 0.006), L: 90 + 90 * hash(i, 6), W: 28 + 14 * h, b: (h - 0.5) * 1.2, pr: PR.leaf, c1: i % 2 ? 'leafD' : 'leaf', c2: i % 3 ? 'leaf' : 'turq', vein: 'gold', seed: i }); } c.fillStyle = C('wine'); c.fillRect(0, 1850, W, 80); for (let i = 0; i < 28; i++) { petal({ x: 20 + i * 40, y: 1888, a: -1.57, L: 40, W: 34, pr: PR.drop, c1: i % 2 ? 'mari' : 'red', c2: i % 2 ? 'red' : 'cream' }); blob(i * 40, 1896, 6, 'cream'); } };
window.renderFrame = async (p) => { w = p * TAU; K.t = 0; K.ph = -9; K.px = 1; K.gu = 0; c.setTransform(SS, 0, 0, SS, 0, 0); ground();
  for (const q of V) { drawVine(q.v, 1, sway); for (const [u, k, L, s] of q.lv) { const e = on(q.v, u, sway), sd = s * (q.s ? 1 : -1); put(e[0], e[1], e[2] + sd * 0.62, 1, () => LF[k](L, 1, -sd)); } } for (const q of V) { const e = on(q.v, 1, sway); put(e[0], e[1], 0.12 * Math.sin(w + q.i), 1 + 0.02 * Math.sin(w * 2 + q.i), () => F[q.f](q.r, 9)); }
  meadow(); bird(); post({ x: 540, y: 960, s: 1 }, p * 3); };
window.ready = Promise.resolve();
