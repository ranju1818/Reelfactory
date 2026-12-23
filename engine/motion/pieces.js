// The motion pieces. Each one draws itself on a canvas for any time t, from nothing but t, a seed and its options.
// make(k) runs once and returns draw(g, t). k: W, H (the box), u (short side / 1080), c (the brand's tones: c.a(0.8) is the accent at 80%),
// h(i, s) (a number from 0 to 1 that is always the same for the same i), p (options), on (when it arrives), dur, say(t) (how loud the voice is, 0 to 1),
// grid(of, cols), stamp(of, size, color), draw(g, of, x, y, size) and text(str) from shape.js and index.js.
import { clamp, lerp, noise } from '../core/time.js';
import { shapePath } from './shape.js';

const TAU = Math.PI * 2, fr = (x) => x - Math.floor(x), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - (1 - clamp(x)) ** 3, back = (x) => { x = clamp(x); return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2; };
const dot = (g, x, y, r) => { if (r < 0.25) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const SOLIDS = (() => { const f = (1 + Math.sqrt(5)) / 2, perm = (a, b, c) => [[a, b, c], [c, a, b], [b, c, a]], pm = (l) => l.flatMap(([x, y, z]) => [[x, y, z], [-x, y, z], [x, -y, z], [x, y, -z], [-x, -y, z], [-x, y, -z], [x, -y, -z], [-x, -y, -z]]), uniq = (l) => [...new Map(l.map((v) => [v.map((n) => n.toFixed(3)).join(), v])).values()], unit = (l) => { const m = Math.max(...l.map((v) => Math.hypot(...v))); return l.map((v) => v.map((n) => n / m)); }; return { icosa: unit(uniq(pm(perm(0, 1, f)))), cube: unit(uniq(pm([[1, 1, 1]]))), octa: unit(uniq(pm(perm(1, 0, 0)))), dodeca: unit(uniq(pm([[1, 1, 1], ...perm(0, 1 / f, f)]))), tetra: unit([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) }; })();
const edgesOf = (V) => { const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let m = 9; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) m = Math.min(m, d(V[i], V[j])); const E = []; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (d(V[i], V[j]) < m * 1.02) E.push([i, j]); return E; };
// a line of points round a box with round corners, and along any list of points: where is the point at a share s of the way?
const along = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = L[L.length - 1] || 1; return { len, pts, at(s) { const d = clamp(s) * len; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; } }; };
const boxLine = (x, y, w, hh, r, n = 220) => { const pts = [], per = 2 * (w + hh - 4 * r) + TAU * r; for (let i = 0; i <= n; i++) { let d = (i / n) * per; const side = (len, f) => { if (d <= len) { pts.push(f(d)); return true; } d -= len; return false; }, arc = (cx, cy, a0) => side((TAU * r) / 4, (q) => [cx + Math.cos(a0 + q / r) * r, cy + Math.sin(a0 + q / r) * r]); void (side(w - 2 * r, (q) => [x + r + q, y]) || arc(x + w - r, y + r, -Math.PI / 2) || side(hh - 2 * r, (q) => [x + w, y + r + q]) || arc(x + w - r, y + hh - r, 0) || side(w - 2 * r, (q) => [x + w - r - q, y + hh]) || arc(x + r, y + hh - r, Math.PI / 2) || side(hh - 2 * r, (q) => [x, y + hh - r - q]) || arc(x + r, y + r, Math.PI) || pts.push([x + r, y])); } return pts; };

export const GROUPS = { dots: ['Dot pictures', 'A shape, an icon, a word or your own picture, built from dots and pixels'], light: ['Light', 'Soft things that glow and breathe'], particles: ['Particles', 'Many small things that move as one'], lines: ['Lines', 'Bars, waves and curves that draw themselves'], progress: ['Progress', 'How full, how far, how long'], type: ['Type', 'A line of words that arrives with an effect'], cards: ['Cards', 'Pictures and cards with depth'] };
const OF = { d: 'star', kind: 'shape', name: 'Shape' }, CELLS = (d, min, max) => ({ d, min, max, name: 'Detail' }), TEXT = (d) => ({ d, kind: 'text', name: 'Words' });

export const MOTIONS = {
  // ---------- dot pictures ----------
  halftone: { name: 'Dot picture', line: 'A printed dot screen swells into a shape and keeps breathing', group: 'dots', fit: 'box', opts: { of: OF, cells: CELLS(44, 18, 80) },
    make(k) {
      const { W, H, c, p } = k, n = Math.round(p.cells), F = k.grid(p.of, n), side = Math.min(W, H) * 0.94, s = side / n, x0 = (W - side) / 2, y0 = (H - side) / 2;
      return (g, t) => {
        const q = t - k.on, v = k.say(t), pos = fr(t * 0.16) * 1.5 - 0.25;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const f = F.v[j * n + i], x = x0 + (i + 0.5) * s, y = y0 + (j + 0.5) * s, d = Math.hypot(i - n / 2, j - n / 2) / n;
          if (f < 0.06) { g.fillStyle = c.i(0.1); dot(g, x, y, s * 0.07 * sm(q / 0.4 + 0.4)); continue; }
          const band = Math.exp(-(((i + j) / (2 * n) - pos) ** 2) / 0.0022), arrive = sm((q - d * 0.9) / 0.5), wave = 0.5 + 0.5 * Math.sin(d * 11 - t * 2.3);
          g.fillStyle = band > 0.55 ? c.b(1) : c.a(1); dot(g, x, y, s * 0.5 * f ** 0.75 * (0.7 + 0.2 * wave + 0.12 * v + 0.1 * band) * arrive);
        }
      };
    } },
  pixels: { name: 'Pixel build', line: 'Square pixels drop in and stack up into the shape, then a light runs over it', group: 'dots', fit: 'box', opts: { of: { ...OF, d: 'heart' }, cells: CELLS(24, 12, 46) },
    make(k) {
      const { W, H, c, p } = k, n = Math.round(p.cells), F = k.grid(p.of, n, { stroke: 2.9 }), side = Math.min(W, H) * 0.92, s = side / n, x0 = (W - side) / 2, y0 = (H - side) / 2, cells = [];
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (F.v[j * n + i] > 0.4) { const r = k.h(i * 31 + j, 1); cells.push({ i, j, r, at: ((n - 1 - j) / n) * 1.0 + r * 0.22, tone: r < 0.1 ? 'b' : r < 0.14 ? 'i' : 'a' }); }
      return (g, t) => {
        const q = t - k.on, sweep = fr((t - k.on - 1.6) * 0.33) * 2.4 - 0.7;
        for (const e of cells) {
          const a = out((q - e.at) / 0.42); if (a <= 0) continue; const x = x0 + e.i * s, y = y0 + e.j * s - (1 - a) * H * 0.45, light = q > 1.5 ? Math.exp(-(((e.i + e.j) / (2 * n) - sweep) ** 2) / 0.004) : 0, blink = k.h(e.i + e.j * 57, Math.floor(t * 2.5)) > 0.985 ? 0.45 : 0;
          g.fillStyle = c[e.tone](e.tone === 'a' ? 0.78 + 0.22 * e.r : 0.95); g.fillRect(x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88);
          if (light + blink > 0.05) { g.fillStyle = c.w(Math.min(0.55, light * 0.38 + blink)); g.fillRect(x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88); }
        }
      };
    } },
  gather: { name: 'Gather', line: 'Loose dots drift, then fly together into a shape. Give it a second shape and they change into it', group: 'dots', fit: 'box', opts: { of: { ...OF, d: 'heart' }, to: { d: '', kind: 'shape', name: 'Then becomes' }, cells: CELLS(38, 18, 60) },
    make(k) {
      const { W, H, c, p, u } = k, n = Math.round(p.cells), side = Math.min(W, H) * 0.9, s = side / n, x0 = (W - side) / 2, y0 = (H - side) / 2;
      const pts = (of) => { const F = k.grid(of, n), l = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (F.v[j * n + i] > 0.3) l.push([x0 + (i + 0.5) * s, y0 + (j + 0.5) * s, F.v[j * n + i]]); return l; };
      const A = pts(p.of), B = p.to ? pts(p.to) : null, N = Math.max(A.length, B?.length || 0), t2 = k.at(p.toOn, k.on + Math.max(1.6, (k.dur - k.on) * 0.55));
      return (g, t) => {
        const q = t - k.on, q2 = t - t2;
        for (let i = 0; i < N; i++) {
          const r1 = k.h(i, 2), r2 = k.h(i, 3), a = A[(i * 7) % A.length], b = B && B[(i * 11) % B.length], e = out((q - r1 * 0.5) / 0.95), m = b ? sm((q2 - r2 * 0.4) / 0.9) : 0;
          const sx = r1 * W + noise(t * 0.3, i) * 60 * u, sy = r2 * H + noise(t * 0.27, i + 40) * 60 * u, swirl = Math.sin(e * Math.PI) * 70 * u, ang = r2 * TAU + t;
          let x = lerp(sx, a[0], e) + Math.cos(ang) * swirl, y = lerp(sy, a[1], e) + Math.sin(ang) * swirl, f = a[2];
          if (b) { const hop = Math.sin(m * Math.PI) * 90 * u; x = lerp(x, b[0], m) + Math.cos(ang * 1.3) * hop; y = lerp(y, b[1], m) + Math.sin(ang * 1.3) * hop; f = lerp(f, b[2], m); }
          const breathe = 0.86 + 0.14 * Math.sin(t * 1.7 + r1 * TAU); g.fillStyle = m > 0.5 ? c.b(1) : e > 0.6 ? c.a(1) : c.i(0.5 + 0.5 * e); dot(g, x, y, lerp(3.2 * u * (0.6 + r2), s * 0.46 * f ** 0.6 * breathe, e));
        }
      };
    } },
  dotwave: { name: 'Dot wave', line: 'A sheet of dots that ripples', group: 'dots', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, s = 48 * u * (k.soft < 1 ? 1.25 : 1), src = [0, 1, 2].map((i) => [k.h(i, 4) * W, k.h(i, 5) * H, 0.9 + k.h(i, 6) * 0.9, k.h(i, 7) * TAU]);
      return (g, t) => { const grow = sm((t - k.on) / 0.9 + (k.soft < 1 ? 1 : 0)); for (let y = s / 2; y < H + s; y += s) for (let x = s / 2; x < W + s; x += s) { let z = 0; src.forEach(([sx, sy, sp, ph], n) => { z += [0.62, 0.26, 0.12][n] * Math.sin((Math.hypot(x - sx, y - sy) / u) * 0.0125 - t * sp + ph); }); z = z * 0.5 + 0.5; g.fillStyle = z > 0.8 ? c.a(0.95) : c.i(0.16 + z * 0.22); dot(g, x, y, s * (0.07 + 0.38 * z * z) * grow); } };
    } },
  solid: { name: 'Turning solid', line: 'A wire shape with many faces turns in space, another inside it', group: 'dots', fit: 'box', opts: { of: { d: 'icosa', pick: Object.keys(SOLIDS), name: 'Solid' } },
    make(k) {
      const { W, H, c, p, u } = k, V = SOLIDS[p.of] || SOLIDS.icosa, E = edgesOf(V), V2 = SOLIDS[p.of === 'octa' ? 'cube' : 'octa'], E2 = edgesOf(V2), R = Math.min(W, H) * 0.4;
      const turn = (V0, ry, rx, sc) => V0.map(([x, y, z]) => { const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry), y1 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx), f = 3.2 / (3.2 + z2); return [W / 2 + x1 * R * sc * f, H / 2 + y1 * R * sc * f, z2]; });
      const wire = (g, P, Ed, col, lw) => { for (const [a, b] of [...Ed].sort((m, o) => P[o[0]][2] + P[o[1]][2] - P[m[0]][2] - P[m[1]][2])) { const z = (P[a][2] + P[b][2]) / 2, near = clamp(0.5 - z * 0.5); g.strokeStyle = c[col](0.18 + 0.82 * near); g.lineWidth = lw * (0.6 + 0.7 * near); g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke(); } for (const v of P) { const near = clamp(0.5 - v[2] * 0.5); g.fillStyle = c[col](0.3 + 0.7 * near); dot(g, v[0], v[1], lw * (0.9 + 1.5 * near)); } };
      return (g, t) => { const q = t - k.on, sc = back(q / 0.9), v = k.say(t); g.lineCap = 'round'; wire(g, turn(V2, -t * 0.55, 0.5 + t * 0.21, 0.4 * sc * (1 + 0.12 * v)), E2, 'b', 4 * u); wire(g, turn(V, t * 0.42 + (1 - out(q / 1.2)) * 2.2, 0.42 + Math.sin(t * 0.33) * 0.22, sc), E, 'a', 6 * u); };
    } },

  // ---------- light ----------
  orb: { name: 'Voice orb', line: 'A soft ball of colour that breathes, and swells with every word that is said', group: 'light', fit: 'box', opts: {},
    make(k) {
      const { W, H, c } = k, R0 = Math.min(W, H) * 0.28, cx = W / 2, cy = H / 2, blobs = [0, 1, 2, 3, 4].map((i) => ({ ax: 0.25 + k.h(i, 8) * 0.4, ay: 0.25 + k.h(i, 9) * 0.4, sx: 0.5 + k.h(i, 10) * 0.7, sy: 0.4 + k.h(i, 11) * 0.7, ph: k.h(i, 12) * TAU, tone: 'bwbia'[i] }));
      const glow = (g, x, y, r0, r1, stops) => { const G = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => G.addColorStop(o, col)); return G; };
      return (g, t) => {
        const q = t - k.on, v = k.say(t), r = R0 * back(q / 0.8) * (1 + 0.11 * v + 0.02 * Math.sin(t * 1.3)); if (r <= 1) return;
        g.fillStyle = glow(g, cx, cy, r * 0.5, Math.min(r * 1.75, Math.min(W, H) / 2), [[0, c.a(0.4 + 0.25 * v)], [0.45, c.a(0.12)], [1, c.a(0)]]); g.fillRect(0, 0, W, H);
        g.save(); g.beginPath(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, rr = r * (1 + 0.04 * Math.sin(3 * a + t * 1.1) + 0.028 * Math.sin(5 * a - t * 1.7) + 0.05 * v * Math.sin(2 * a + t * 2.6)); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.clip();
        g.fillStyle = glow(g, cx - r * 0.25, cy - r * 0.3, r * 0.1, r * 1.5, [[0, c.b(1)], [0.6, c.a(1)], [1, c.a(1)]]); g.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
        g.fillStyle = c.a(1); g.globalAlpha = 0.35; g.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6); g.globalAlpha = 1;
        for (const b of blobs) { const x = cx + Math.sin(t * b.sx + b.ph) * r * b.ax * 1.6, y = cy + Math.cos(t * b.sy + b.ph * 1.7) * r * b.ay * 1.6, br = r * (0.55 + 0.2 * Math.sin(t * 0.7 + b.ph)); g.fillStyle = glow(g, x, y, 0, br, [[0, c[b.tone](b.tone === 'w' ? 0.55 : b.tone === 'i' ? 0.3 : 0.9)], [1, c[b.tone](0)]]); g.fillRect(x - br, y - br, br * 2, br * 2); }
        g.fillStyle = glow(g, cx, cy, r * 0.62, r * 1.1, [[0, c.k(0)], [1, c.k(0.3)]]); g.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6); g.restore();
        g.fillStyle = glow(g, cx - r * 0.34, cy - r * 0.42, 0, r * 0.42, [[0, c.w(0.55)], [1, c.w(0)]]); g.fillRect(cx - r, cy - r, r * 2, r * 2);
      };
    } },
  mesh: { name: 'Colour mesh', line: 'Fields of your colours drift into each other, very slowly', group: 'light', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c } = k, M = Math.max(W, H), B = [0, 1, 2, 3, 4, 5].map((i) => ({ x: k.h(i, 13), y: k.h(i, 14), sx: 0.07 + k.h(i, 15) * 0.09, sy: 0.06 + k.h(i, 16) * 0.09, ph: k.h(i, 17) * TAU, r: 0.42 + k.h(i, 18) * 0.3, tone: 'abaibi'[i] }));
      return (g, t) => { const grow = k.soft < 1 ? 1 : sm((t - k.on) / 1.2 + 0.25); for (const b of B) { const x = (b.x + Math.sin(t * b.sx * TAU + b.ph) * 0.22) * W, y = (b.y + Math.cos(t * b.sy * TAU + b.ph) * 0.2) * H, r = b.r * M * grow, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, c[b.tone](b.tone === 'i' ? 0.16 : 0.62)); G.addColorStop(1, c[b.tone](0)); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); } };
    } },
  aurora: { name: 'Aurora edge', line: 'A band of light runs round the edge of the frame', group: 'light', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, m = 30 * u, L = along(boxLine(m, m, W - m * 2, H - m * 2, 70 * u, 260)), N = L.pts.length - 1;
      return (g, t) => {
        const grow = k.soft < 1 ? 1 : sm((t - k.on) / 1.4); g.lineCap = 'butt';
        for (const [lw, al, core] of [[90 * u, 0.09], [44 * u, 0.2], [12 * u, 0.95], ...(c.dark ? [[4 * u, 0.5, 1]] : [])]) for (let i = 0; i < N; i++) {
          const s = i / N; if (s > grow) break; const a = (0.5 + 0.5 * Math.sin(TAU * (s * 3 + t * 0.19))) ** 2 * 0.8 + 0.2, tone = Math.sin(TAU * (s * 2 - t * 0.11)) > 0 ? 'a' : 'b';
          g.strokeStyle = c[core ? 'w' : tone](al * a); g.lineWidth = lw; g.beginPath(); g.moveTo(L.pts[i][0], L.pts[i][1]); g.lineTo(L.pts[i + 1][0], L.pts[i + 1][1]); g.stroke();
        }
      };
    } },
  sonar: { name: 'Sonar', line: 'Rings spread from one point, thicker when the voice is loud', group: 'light', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, wall = k.soft < 1, cx = wall ? (0.2 + k.h(1, 19) * 0.6) * W : W / 2, cy = wall ? (0.25 + k.h(2, 19) * 0.5) * H : H / 2, T = wall ? 1.8 : 0.62, life = T * 6, sp = (Math.hypot(W, H) * 0.62) / life;
      return (g, t) => {
        const first = Math.floor((t - life) / T);
        for (let n = first; n <= Math.floor(t / T); n++) { const born = n * T, age = t - born; if (born < (wall ? -99 : k.on) || age < 0 || age > life) continue; const f = 1 - age / life, loud = wall ? 0.3 : k.say(born); g.strokeStyle = c[n % 3 ? 'i' : 'a']((n % 3 ? 0.5 : 1) * f ** 1.2); g.lineWidth = (4 + 14 * loud) * u * (0.45 + 0.55 * f); g.beginPath(); g.arc(cx, cy, Math.max(0.1, age * sp), 0, TAU); g.stroke(); }
        if (!wall) { const v = k.say(t), r = (26 + 22 * v) * u * back((t - k.on) / 0.5); g.fillStyle = c.a(0.25); dot(g, cx, cy, r * 1.9); g.fillStyle = c.a(1); dot(g, cx, cy, r); }
      };
    } },
  twinkle: { name: 'Twinkle', line: 'Small four-point stars that come and go', group: 'light', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, S = Array.from({ length: 84 }, (_, i) => ({ x: k.h(i, 20) * W, y: k.h(i, 21) * H, r: (10 + k.h(i, 22) ** 2.2 * 58) * u, sp: 0.7 + k.h(i, 23) * 1.6, ph: k.h(i, 24) * TAU, tone: k.h(i, 25) < 0.22 ? 'a' : k.h(i, 25) < 0.34 ? 'b' : 'i' }));
      return (g, t) => { const grow = k.soft < 1 ? 1 : sm((t - k.on) / 0.8 + 0.2); for (const s of S) { const b = Math.max(0, Math.sin(t * s.sp + s.ph)) ** 2.2 * grow, r = s.r * (0.35 + 0.65 * b); if (b < 0.03) { g.fillStyle = c.i(0.2); dot(g, s.x, s.y, 1.6 * u); continue; } g.fillStyle = c[s.tone]((s.tone === 'i' ? 0.75 : 1) * (0.25 + 0.75 * b)); g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + t * 0.12, q = i % 2 ? r * 0.16 : r; g.lineTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q); } g.closePath(); g.fill(); } };
    } },

  // ---------- particles ----------
  vortex: { name: 'Vortex', line: 'Hundreds of specks spiral into the middle', group: 'particles', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, R = Math.hypot(W, H) * 0.56, N = 300, pos = (i, t) => { const rho = 1 - fr(k.h(i, 26) + t * (0.035 + k.h(i, 27) * 0.05)), a = k.h(i, 28) * TAU + t * 0.35 + (1 - rho) ** 1.5 * 9; return [W / 2 + Math.cos(a) * rho * R, H / 2 + Math.sin(a) * rho * R * 0.94, rho]; };
      return (g, t) => { const grow = k.soft < 1 ? 1 : sm((t - k.on) / 1 + 0.15); g.lineCap = 'round'; for (let i = 0; i < N; i++) { const [x, y, rho] = pos(i, t), [x0, y0, r0] = pos(i, t - 0.16); if (r0 < rho) continue; const tone = i % 7 === 0 ? 'a' : i % 11 === 0 ? 'b' : 'i'; g.strokeStyle = c[tone]((tone === 'i' ? 0.5 : 0.95) * Math.sin(Math.PI * clamp(rho)) ** 0.7 * grow); g.lineWidth = (1.6 + 4.6 * (1 - rho)) * u; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); } };
    } },
  burst: { name: 'Burst', line: 'Confetti, hearts, petals, stars or sparks fly out from one point and fall', group: 'particles', fit: 'bleed', opts: { of: { d: 'confetti', pick: ['confetti', 'hearts', 'petals', 'stars', 'sparks'], name: 'What flies' } },
    make(k) {
      const { W, H, c, p, u } = k, N = 110, ox = W / 2, oy = H * 0.56, path = { hearts: shapePath('heart'), stars: shapePath('star') }[p.of];
      return (g, t) => {
        g.lineCap = 'round';
        for (let i = 0; i < N; i++) {
          const wave = i % 3 === 2 ? 0.55 : 0, q = t - k.on - wave - k.h(i, 29) * 0.08; if (q < 0) continue; const spark = p.of === 'sparks', life = spark ? 1.5 + k.h(i, 30) * 0.9 : 99, f = clamp(1 - q / life); if (f <= 0) continue;
          const a = -Math.PI / 2 + (k.h(i, 31) - 0.5) * Math.PI * 1.7, v0 = (700 + k.h(i, 32) * 1500) * u * (wave ? 0.7 : 1), dr = (1 - Math.exp(-2.4 * q)) / 2.4, m = 60 * u, down = spark ? 520 * u * q * q : (150 + k.h(i, 37) * 170) * u * Math.max(0, q - 0.35) ** 1.25, x = ox + Math.cos(a) * v0 * dr + Math.sin(q * (1.4 + k.h(i, 38)) + i) * 26 * u, y0 = oy + Math.sin(a) * v0 * dr + down, y = spark || y0 < H + m ? y0 : ((y0 + m) % (H + 2 * m)) - m, s = (14 + k.h(i, 33) * 22) * u, tone = 'abia'[i % 4];
          g.fillStyle = g.strokeStyle = c[tone]((tone === 'i' ? 0.8 : 1) * Math.min(1, f * 2.2) * (y0 < H + m ? 1 : 0.7));
          if (spark) { const vx = Math.cos(a) * v0 * Math.exp(-2.4 * q), vy = Math.sin(a) * v0 * Math.exp(-2.4 * q) + 1040 * u * q, m = Math.hypot(vx, vy) || 1, len = Math.min(70 * u, m * 0.06) + 6 * u; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (vx / m) * len, y - (vy / m) * len); g.stroke(); continue; }
          g.save(); g.translate(x, y); g.rotate(k.h(i, 34) * TAU + q * (2 + k.h(i, 35) * 5) * (i % 2 ? 1 : -1));
          if (path) { g.scale((s * 1.5) / 100, (s * 1.5) / 100); g.translate(-50, -50); g.fill(path); } else if (p.of === 'petals') { g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(q * 3 + i))); g.beginPath(); g.ellipse(0, 0, s * 0.8, s * 0.42, 0, 0, TAU); g.fill(); } else { g.scale(1, Math.cos(q * (5 + k.h(i, 36) * 6) + i)); g.fillRect(-s * 0.55, -s * 0.3, s * 1.1, s * 0.6); }
          g.restore();
        }
      };
    } },
  fireworks: { name: 'Fireworks', line: 'Shells climb, burst and rain down, one after another', group: 'particles', fit: 'bleed', opts: {},
    make(k) {
      const { W, H, c, u } = k, gap = 0.78, N = 46;
      return (g, t) => {
        g.lineCap = 'round';
        for (let n = Math.max(0, Math.floor((t - k.on - 3.2) / gap)); n <= Math.floor((t - k.on) / gap); n++) {
          const q = t - k.on - n * gap; if (q < 0) continue; const x0 = (0.18 + k.h(n, 37) * 0.64) * W, ax = x0 + (k.h(n, 38) - 0.5) * W * 0.16, ay = (0.2 + k.h(n, 39) * 0.26) * H, rise = 0.6, tone = c.dark ? 'abi'[n % 3] : 'ab'[n % 2], R = (300 + k.h(n, 40) * 190) * u;
          if (q < rise) { const e = out(q / rise), e0 = out(Math.max(0, q - 0.09) / rise); g.strokeStyle = c[tone](0.9); g.lineWidth = 6 * u; g.beginPath(); g.moveTo(lerp(x0, ax, e0), lerp(H * 1.02, ay, e0)); g.lineTo(lerp(x0, ax, e), lerp(H * 1.02, ay, e)); g.stroke(); continue; }
          const a = q - rise, f = clamp(1 - a / 1.7); if (f <= 0) continue; const at = (i, s) => { const an = (i / N) * TAU + k.h(n, 41), sp = 0.55 + k.h(i * 13 + n, 42) * 0.45, d = R * sp * (1 - Math.exp(-3.2 * s)); return [ax + Math.cos(an) * d, ay + Math.sin(an) * d + 170 * u * s * s]; };
          if (a < 0.14) { g.fillStyle = c.w(0.6 * (1 - a / 0.14)); dot(g, ax, ay, R * 0.42 * (a / 0.14)); }
          for (let i = 0; i < N; i++) { const [x, y] = at(i, a), [xb, yb] = at(i, Math.max(0, a - 0.09)), tw = k.h(i, Math.floor(t * 18) + n) > 0.3 ? 1 : 0.35; g.strokeStyle = c[i % 5 === 0 && c.dark ? 'w' : tone](f ** 1.3 * tw); g.lineWidth = (2 + 5 * f) * u; g.beginPath(); g.moveTo(xb, yb); g.lineTo(x, y); g.stroke(); }
        }
      };
    } },
  fall: { name: 'Falling', line: 'Snow, petals, leaves or rain coming down', group: 'particles', fit: 'bleed', wall: true, opts: { of: { d: 'petals', pick: ['petals', 'snow', 'leaves', 'rain'], name: 'What falls' } },
    make(k) {
      const { W, H, c, p, u } = k, rain = p.of === 'rain', N = rain ? 90 : 54, leaf = shapePath('leaf');
      return (g, t) => {
        const grow = k.soft < 1 ? 1 : sm((t - k.on) / 0.8 + 0.2); g.lineCap = 'round';
        for (let i = 0; i < N; i++) {
          const z = 0.35 + k.h(i, 43) * 0.65, sp = (rain ? 1500 : 130 + k.h(i, 44) * 120) * u * z, m = 80 * u, y = fr(k.h(i, 45) + (t * sp) / (H + m * 2)) * (H + m * 2) - m, x = k.h(i, 46) * W + (rain ? -y * 0.12 : Math.sin(t * (0.6 + k.h(i, 47)) + i) * 46 * u * z), s = (rain ? 3 : p.of === 'snow' ? 9 : 24) * u * z, tone = rain || p.of === 'snow' ? 'i' : 'aabi'[i % 4];
          g.fillStyle = g.strokeStyle = c[tone]((tone === 'i' ? 0.55 : 0.9) * z * grow);
          if (rain) { g.lineWidth = s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7 * u * z, y - 58 * u * z); g.stroke(); continue; }
          if (p.of === 'snow') { dot(g, x, y, s); continue; }
          g.save(); g.translate(x, y); g.rotate(k.h(i, 48) * TAU + Math.sin(t * 0.9 + i) * 0.9); if (p.of === 'leaves') { g.scale((s * 1.9) / 100, ((s * 1.9) / 100) * (0.5 + 0.5 * Math.abs(Math.cos(t * 1.1 + i)))); g.translate(-50, -50); g.fill(leaf); } else { g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.3 + i))); g.beginPath(); g.ellipse(0, 0, s, s * 0.52, 0, 0, TAU); g.fill(); } g.restore();
        }
      };
    } },

  // ---------- lines ----------
  bars: { name: 'Voice bars', line: 'A row of soft bars that rise and fall with the voice', group: 'lines', fit: 'wide', opts: { cells: { d: 25, min: 9, max: 41, name: 'Bars' } },
    make(k) {
      const { W, H, c, p } = k, N = Math.round(p.cells) | 1, span = W * 0.86, step = span / N, x0 = (W - span) / 2 + step / 2, top = Math.min(H * 0.42, W * 0.36);
      return (g, t) => { const q = t - k.on; g.lineCap = 'round'; g.lineWidth = step * 0.56; const G = g.createLinearGradient(x0, 0, x0 + span, 0); G.addColorStop(0, c.b(1)); G.addColorStop(0.5, c.a(1)); G.addColorStop(1, c.b(1)); g.strokeStyle = G; for (let i = 0; i < N; i++) { const win = Math.sin((Math.PI * (i + 0.5)) / N) ** 0.8, v = k.say(t - Math.abs(i - N / 2) * 0.012), hh = top * (0.05 + (0.16 + 0.84 * v) * win * (0.35 + 0.65 * Math.abs(noise(t * 3.4 + i * 0.41, i)))) * out((q - Math.abs(i - N / 2) * 0.03) / 0.5), x = x0 + i * step; g.beginPath(); g.moveTo(x, H / 2 - hh); g.lineTo(x, H / 2 + hh); g.stroke(); } };
    } },
  swell: { name: 'Swell', line: 'Layered waves along the bottom, higher when the voice is loud', group: 'lines', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, L = [0, 1, 2, 3].map((i) => ({ y: 0.62 + i * 0.085, amp: (54 - i * 8) * u, f: (0.0034 + i * 0.0011) / u, sp: 0.5 + i * 0.22, ph: k.h(i, 49) * TAU, tone: 'baba'[i], al: [0.3, 0.42, 0.6, 0.95][i] }));
      return (g, t) => { const v = k.soft < 1 ? 0.3 : k.say(t), grow = k.soft < 1 ? 1 : out((t - k.on) / 1); for (const l of L) { g.fillStyle = c[l.tone](l.al); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, lerp(H * 1.05, l.y * H, grow) + l.amp * (0.6 + 0.9 * v) * (Math.sin(x * l.f + t * l.sp + l.ph) + 0.45 * Math.sin(x * l.f * 2.3 - t * l.sp * 1.4))); g.lineTo(W, H); g.closePath(); g.fill(); } };
    } },
  spiro: { name: 'Spirograph', line: 'A curve draws itself with one pen, then turns slowly', group: 'lines', fit: 'box', opts: { cells: { d: 6, min: 3, max: 11, name: 'Petals' } },
    make(k) {
      const { W, H, c, p, u } = k, m = Math.round(p.cells) - 1, R = Math.min(W, H) * 0.3, n = 720, at = (th, sc, a, rot) => { const x = Math.cos(th) + a * Math.cos(m * th), y = Math.sin(th) - a * Math.sin(m * th); return [W / 2 + (x * Math.cos(rot) - y * Math.sin(rot)) * R * sc, H / 2 + (x * Math.sin(rot) + y * Math.cos(rot)) * R * sc]; };
      return (g, t) => {
        const q = t - k.on; g.lineCap = g.lineJoin = 'round';
        [[1, 0.52, 'a', 7, 0], [0.74, 0.7, 'b', 4.5, 0.35], [0.46, 0.4, 'i', 3, 0.7]].forEach(([sc, a, tone, lw, late], j) => { const e = sm((q - late) / 2.1), rot = t * 0.14 * (j % 2 ? -1 : 1), last = Math.floor(e * n); if (last < 1) return; g.strokeStyle = c[tone](tone === 'i' ? 0.55 : 1); g.lineWidth = lw * u; g.beginPath(); for (let i = 0; i <= last; i++) { const [x, y] = at((i / n) * TAU, sc, a, rot); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); if (e < 1) { const [x, y] = at((last / n) * TAU, sc, a, rot); g.fillStyle = c[tone](1); dot(g, x, y, lw * 1.9 * u); } });
      };
    } },
  circuit: { name: 'Circuit', line: 'Traces on a board, with pulses running along them', group: 'lines', fit: 'bleed', wall: true, opts: {},
    make(k) {
      const { W, H, c, u } = k, s = 90 * u, cols = Math.ceil(W / s), rows = Math.ceil(H / s), T = Array.from({ length: 16 }, (_, n) => { let x = Math.floor(k.h(n, 50) * cols), y = Math.floor(k.h(n, 51) * rows), hz = k.h(n, 52) < 0.5; const pts = [[x * s, y * s]]; for (let i = 0; i < 5 + Math.floor(k.h(n, 53) * 5); i++) { const d = (1 + Math.floor(k.h(n * 17 + i, 54) * 4)) * (k.h(n * 19 + i, 55) < 0.5 ? -1 : 1); if (hz) x = clamp(x + d, 0, cols); else y = clamp(y + d, 0, rows); hz = !hz; pts.push([x * s, y * s]); } return { L: along(pts), sp: 0.12 + k.h(n, 56) * 0.16, ph: k.h(n, 57), tone: n % 4 === 0 ? 'b' : 'a' }; });
      return (g, t) => {
        const grow = k.soft < 1 ? 1 : sm((t - k.on) / 1.3); g.lineCap = g.lineJoin = 'round';
        for (const tr of T) { const P = tr.L.pts, end = tr.L.at(grow); g.strokeStyle = c.i(0.22); g.lineWidth = 4 * u; g.beginPath(); g.moveTo(P[0][0], P[0][1]); let d = 0; for (let i = 1; i < P.length; i++) { const seg = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d + seg > grow * tr.L.len) { g.lineTo(end[0], end[1]); break; } g.lineTo(P[i][0], P[i][1]); d += seg; } g.stroke(); g.fillStyle = c.i(0.4); dot(g, P[0][0], P[0][1], 8 * u); g.strokeStyle = c.i(0.4); g.lineWidth = 3 * u; g.beginPath(); g.arc(end[0], end[1], 9 * u, 0, TAU); g.stroke(); }
        for (const tr of T) { const head = fr(t * tr.sp + tr.ph) * 1.2 - 0.1; if (head > grow) continue; for (const [lw, al] of [[16 * u, 0.22], [6 * u, 1]]) { g.strokeStyle = c[tr.tone](al); g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 8; i++) { const [x, y] = tr.L.at(head - 0.1 + i * 0.0125); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } }
      };
    } },

  // ---------- progress ----------
  fill: { name: 'Liquid fill', line: 'A shape fills with liquid up to a number out of 100', group: 'progress', fit: 'box', opts: { of: { ...OF, d: 'drop' }, value: { d: 72, min: 0, max: 100, name: 'How full' } },
    make(k) {
      const { W, H, c, p, u } = k, S = Math.round(Math.min(W, H) * 0.86), x0 = (W - S) / 2, y0 = (H - S) / 2, mask = k.stamp(p.of, S), shell = k.stamp(p.of, S, c.i(1)), o = document.createElement('canvas'); o.width = o.height = Math.round(S * k.ratio); const og = o.getContext('2d'), B = Array.from({ length: 14 }, (_, i) => i);
      return (g, t) => {
        const q = t - k.on, lvl = (clamp(p.value / 100) * out(q / 1.5)), top = S * (1 - lvl), calm = 0.35 + 0.65 * (1 - out((q - 0.6) / 1.6));
        og.setTransform(k.ratio, 0, 0, k.ratio, 0, 0); og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, S, S);
        const surf = (ph, amp) => { og.beginPath(); og.moveTo(0, S); for (let x = 0; x <= S + 8; x += 8) og.lineTo(x, top + amp * calm * (Math.sin(x * 0.012 / u + t * 2.2 + ph) + 0.5 * Math.sin(x * 0.027 / u - t * 3.1 + ph))); og.lineTo(S, S); og.closePath(); og.fill(); };
        if (lvl > 0.001) { og.fillStyle = c.b(1); surf(2.1, 16 * u); const G = og.createLinearGradient(0, top, 0, S); G.addColorStop(0, c.a(1)); G.addColorStop(1, c.a(1)); og.fillStyle = G; surf(0, 13 * u); const D = og.createLinearGradient(0, top, 0, S); D.addColorStop(0.35, c.k(0)); D.addColorStop(1, c.k(0.26)); og.fillStyle = D; og.fillRect(0, top, S, S); for (const i of B) { const sp = 0.16 + k.h(i, 58) * 0.2, yy = S - fr(k.h(i, 59) + t * sp) * (S - top + 20 * u), xx = (0.15 + k.h(i, 60) * 0.7) * S + Math.sin(t * 2 + i) * 8 * u; if (yy > top + 14 * u) { og.fillStyle = c.w(0.34); og.beginPath(); og.arc(xx, yy, (4 + k.h(i, 61) * 9) * u, 0, TAU); og.fill(); } } }
        og.globalCompositeOperation = 'destination-in'; og.drawImage(mask, 0, 0, S, S);
        g.globalAlpha = 0.16 * sm(q / 0.4 + 0.2); g.drawImage(shell, x0, y0, S, S); g.globalAlpha = 1; g.drawImage(o, x0, y0, S, S);
      };
    } },
  ring: { name: 'Progress ring', line: 'A ring sweeps round to a number out of 100, ticks lighting as it passes', group: 'progress', fit: 'box', opts: { value: { d: 72, min: 0, max: 100, name: 'How far' } },
    make(k) {
      const { W, H, c, p, u } = k, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.33, lw = 40 * u;
      return (g, t) => {
        const q = t - k.on, e = clamp(p.value / 100) * out(q / 1.5), a0 = -Math.PI / 2, sc = back(q / 0.6); if (sc <= 0) return; g.save(); g.translate(cx, cy); g.scale(sc, sc); g.lineCap = 'round';
        g.strokeStyle = c.i(0.13); g.lineWidth = lw; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        for (let i = 0; i < 60; i++) { const a = a0 + (i / 60) * TAU, on = i / 60 <= e && e > 0; g.strokeStyle = on ? c.a(0.95) : c.i(0.2); g.lineWidth = (i % 5 ? 3 : 5) * u; g.beginPath(); g.moveTo(Math.cos(a) * (R + lw * 0.95), Math.sin(a) * (R + lw * 0.95)); g.lineTo(Math.cos(a) * (R + lw * (i % 5 ? 1.3 : 1.55)), Math.sin(a) * (R + lw * (i % 5 ? 1.3 : 1.55))); g.stroke(); }
        const n = Math.max(1, Math.ceil(e * 90)); g.lineWidth = lw; for (let i = 0; i < n; i++) { const f0 = (i / n) * e, f1 = ((i + 1) / n) * e; g.strokeStyle = f0 / Math.max(0.001, e) < 0.5 ? c.b(1) : c.a(1); g.lineCap = i === 0 || i === n - 1 ? 'round' : 'butt'; g.beginPath(); g.arc(0, 0, R, a0 + f0 * TAU - 0.004, a0 + f1 * TAU); g.stroke(); }
        if (e > 0) { const hx = Math.cos(a0 + e * TAU) * R, hy = Math.sin(a0 + e * TAU) * R, G = g.createRadialGradient(hx, hy, 0, hx, hy, lw * 1.5); G.addColorStop(0, c.w(0.75)); G.addColorStop(0.35, c.a(0.5)); G.addColorStop(1, c.a(0)); g.fillStyle = G; g.fillRect(hx - lw * 1.5, hy - lw * 1.5, lw * 3, lw * 3); }
        g.strokeStyle = c.i(0.22); g.lineWidth = 3 * u; g.setLineDash([4 * u, 14 * u]); g.lineDashOffset = -t * 30 * u; g.beginPath(); g.arc(0, 0, R - lw * 1.1, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
      };
    } },
  loader: { name: 'Thinking', line: 'A small loop for the moment something is working: dots, an arc or a grid', group: 'progress', fit: 'box', opts: { of: { d: 'dots', pick: ['dots', 'arc', 'grid'], name: 'Loop' } },
    make(k) {
      const { W, H, c, p, u } = k, cx = W / 2, cy = H / 2, S = Math.min(W, H);
      return (g, t) => {
        const sc = back((t - k.on) / 0.5); if (sc <= 0) return; g.save(); g.translate(cx, cy); g.scale(sc, sc);
        if (p.of === 'arc') { const a = t * 3.2, sweep = 0.9 + 0.75 * Math.sin(t * 2.1); g.lineCap = 'round'; g.strokeStyle = c.i(0.13); g.lineWidth = 34 * u; g.beginPath(); g.arc(0, 0, S * 0.2, 0, TAU); g.stroke(); g.strokeStyle = c.a(1); g.beginPath(); g.arc(0, 0, S * 0.2, a, a + sweep + 0.5); g.stroke(); }
        else if (p.of === 'grid') { const s = S * 0.13; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const z = 0.5 + 0.5 * Math.sin(t * 4.2 - (i + j) * 0.8), w = s * (0.42 + 0.5 * z); g.fillStyle = z > 0.6 ? c.a(1) : c.i(0.3 + 0.3 * z); g.beginPath(); g.roundRect((i - 1) * s * 1.18 - w / 2, (j - 1) * s * 1.18 - w / 2, w, w, w * 0.24); g.fill(); } }
        else for (let i = 0; i < 3; i++) { const ph = fr(t * 0.95 - i * 0.16), up = ph < 0.5 ? Math.sin(ph * 2 * Math.PI) : 0, r = S * 0.058; g.fillStyle = c.k(0.12); g.beginPath(); g.ellipse((i - 1) * S * 0.17, S * 0.1, r * (1.1 - 0.4 * up), r * 0.22, 0, 0, TAU); g.fill(); g.fillStyle = 'aba'[i] === 'a' ? c.a(1) : c.b(1); g.beginPath(); g.ellipse((i - 1) * S * 0.17, S * 0.04 - up * S * 0.13, r * (1 - 0.1 * up + (up < 0.06 ? 0.12 : 0)), r * (1 + 0.14 * up - (up < 0.06 ? 0.12 : 0)), 0, 0, TAU); g.fill(); }
        g.restore();
      };
    } },

  // ---------- type ----------
  glitch: { name: 'Glitch', line: 'The words tear sideways in strips with colour ghosts, then hold still, and twitch now and then', group: 'type', fit: 'wide', opts: { text: TEXT('Signal *found*') },
    make(k) {
      const { W, H, c, p, u } = k, base = k.text(p.text, { ink: c.i(1), hot: c.a(1) }), A = k.text(p.text, { ink: c.a(0.85), hot: c.a(0.85) }), B = k.text(p.text, { ink: c.b(0.85), hot: c.b(0.85) });
      return (g, t) => {
        const q = t - k.on; if (q < 0) return; const win = Math.floor(t * 1.4), tw = k.h(win, 62) > 0.7 && fr(t * 1.4) < 0.16 ? 0.5 : 0, e = Math.max(1 - q / 0.75, tw), step = Math.floor(t * 15), off = (e * 30 + 3) * u;
        g.globalAlpha = 0.9; g.drawImage(A, -off, 0, W, H); g.drawImage(B, off, 0, W, H); g.globalAlpha = 1;
        let y = 0, n = 0; const sx = base.width / W; while (y < H) { const hh = Math.max(6, (0.03 + k.h(n, step) * 0.12) * H), dx = e > 0.02 && k.h(n + 9, step) < 0.42 ? (k.h(n + 3, step) - 0.5) * e * 300 * u : 0; g.drawImage(base, 0, y * sx, base.width, hh * sx, dx, y, W, hh); y += hh; n++; }
      };
    } },
  scramble: { name: 'Decoder', line: 'Random letters settle into the real words, left to right', group: 'type', fit: 'wide', opts: { text: TEXT('Now *live*') },
    make(k) {
      const { c, p } = k, L = k.letters(p.text), N = L.all.length, step = Math.min(0.055, 1.5 / Math.max(1, N)), G = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=?';
      return (g, t) => {
        const q = t - k.on; if (q < 0) return; g.font = L.font; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
        L.all.forEach((ch, i) => { const done = q > 0.2 + i * step + 0.12, near = q > i * step; if (!near) return; if (done) { g.fillStyle = ch.hot ? c.a(1) : c.i(1); g.fillText(ch.s, ch.x + ch.w / 2, ch.y); } else { g.fillStyle = c.a(0.85); g.fillText(G[Math.floor(k.h(i, Math.floor(t * 17)) * G.length)], ch.x + ch.w / 2, ch.y); } });
        const head = L.all[Math.min(N - 1, Math.floor((q - 0.2) / step))]; if (head && q < 0.32 + N * step && Math.floor(t * 6) % 2 === 0) { g.fillStyle = c.a(1); g.fillRect(head.x + head.w + L.size * 0.04, head.y - L.size * 0.72, L.size * 0.09, L.size * 0.78); }
      };
    } },
  neon: { name: 'Neon sign', line: 'A light traces the outline of the words, then the sign flickers on', group: 'type', fit: 'wide', opts: { text: TEXT('Open *late*') },
    make(k) {
      const { c, p, u } = k, L = k.letters(p.text), seq = [0.15, 1, 0.2, 1, 1, 0.3, 1];
      return (g, t) => {
        const q = t - k.on; if (q < 0) return; const e = sm(q / 1.5), lit = q < 1.5 ? 0 : q < 1.5 + seq.length * 0.07 ? seq[Math.floor((q - 1.5) / 0.07)] : 0.93 + 0.07 * noise(t * 9, 3), len = L.size * 7;
        g.font = L.font; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = g.lineCap = 'round';
        for (const row of L.rows) for (const part of row.parts) {
          const col = part.hot ? 'b' : 'a';
          if (lit > 0) { g.save(); g.shadowColor = c[col](0.9 * lit); g.shadowBlur = 46 * u; g.fillStyle = c[col](0.16 * lit); g.fillText(part.s, part.x, row.y); g.restore(); }
          g.save(); g.setLineDash([len, len]); g.lineDashOffset = len * (1 - e); g.shadowColor = c[col](0.8); g.shadowBlur = (lit > 0 ? 26 : 12) * u; g.strokeStyle = c[col](0.35 + 0.65 * Math.max(lit, 0.6)); g.lineWidth = Math.max(3, L.size * 0.034); g.strokeText(part.s, part.x, row.y); g.shadowBlur = 0; g.strokeStyle = c.w(0.75 * Math.max(lit, 0.25)); g.lineWidth = Math.max(1, L.size * 0.009); g.strokeText(part.s, part.x, row.y); g.restore();
        }
      };
    } },

  // ---------- cards ----------
  collage: { name: 'Collage', line: 'Cards float at different depths, then snap together into a tidy grid', group: 'cards', fit: 'box', opts: { cells: { d: 9, min: 4, max: 12, name: 'Cards' } },
    make(k) {
      const { W, H, c, p, u } = k, items = (Array.isArray(p.items) && p.items.length ? p.items : null), N = items ? Math.min(12, items.length) : Math.round(p.cells), cols = N <= 4 ? 2 : N <= 9 ? 3 : 4, rows = Math.ceil(N / cols), side = Math.min(W, H) * 0.9, gap = 16 * u, cell = Math.min((side - gap * (cols - 1)) / cols, (Math.min(H, side * 1.25) - gap * (rows - 1)) / rows), gw = cols * cell + (cols - 1) * gap, gh = rows * cell + (rows - 1) * gap, auto = ['star', 'heart', 'bolt', 'leaf', 'drop', 'flower', 'moon', 'diamond', 'spark', 'cloud', 'flame', 'play'];
      const T = Array.from({ length: N }, (_, i) => { const it = items?.[i] || {}, of = it.src || it.icon || auto[i % auto.length], z = 0.42 + k.h(i, 63) * 0.58; return { i, of, own: !!k.picture(of), z, x: (0.12 + k.h(i, 64) * 0.76) * W, y: (0.12 + k.h(i, 65) * 0.76) * H, r: (k.h(i, 66) - 0.5) * 0.5, gx: (W - gw) / 2 + (i % cols) * (cell + gap), gy: (H - gh) / 2 + Math.floor(i / cols) * (cell + gap), tone: 'abi'[i % 3] }; });
      const snap = k.at(p.snapOn, k.on + Math.max(1.1, (k.dur - k.on) * 0.4));
      return (g, t) => {
        const q = t - k.on;
        for (const e of [...T].sort((a, b) => a.z - b.z)) {
          const inn = back((q - e.i * 0.05) / 0.5); if (inn <= 0) continue; const m = out((t - snap - e.i * 0.045) / 0.7), s0 = cell * (0.5 + 0.55 * e.z), s = lerp(s0, cell, m) * inn, x = lerp(e.x + noise(t * 0.25, e.i) * 40 * u * e.z - s0 / 2, e.gx, m), y = lerp(e.y + noise(t * 0.22, e.i + 30) * 50 * u * e.z - s0 / 2, e.gy, m), rot = e.r * (1 - m) + Math.sin(t * 0.6 + e.i) * 0.05 * (1 - m);
          g.save(); g.translate(x + s / 2, y + s / 2); g.rotate(rot); g.globalAlpha = lerp(0.45 + 0.55 * e.z, 1, m); g.shadowColor = c.k(0.3); g.shadowBlur = 30 * u * e.z; g.shadowOffsetY = 14 * u * e.z; g.fillStyle = e.own ? c.card : e.tone === 'i' ? c.card : c[e.tone](1); g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * 0.14); g.fill(); g.shadowColor = 'transparent';
          if (e.own) { g.clip(); const im = k.picture(e.of), w = im.naturalWidth || im.width || 1, hh = im.naturalHeight || im.height || 1, f = Math.max(s / w, s / hh); g.drawImage(im, -(w * f) / 2, -(hh * f) / 2, w * f, hh * f); } else { g.fillStyle = e.tone === 'i' ? c.a(1) : c.on; k.draw(g, e.of, -s * 0.28, -s * 0.28, s * 0.56); }
          g.restore();
        }
      };
    } },
  holo: { name: 'Foil card', line: 'A card with a foil sheen tilts from side to side, a shape pressed into it', group: 'cards', fit: 'box', opts: { of: OF },
    make(k) {
      const { W, H, c, p, u } = k, w = Math.min(W, H) * 0.6, hh = w * 1.3, mark = k.stamp(p.of, Math.round(w * 0.5), c.w(0.92)), dip = k.stamp(p.of, Math.round(w * 0.5), c.k(0.32));
      return (g, t) => {
        const q = t - k.on, inn = back(q / 0.7); if (inn <= 0) return; const th = Math.sin(t * 0.95) * 0.5 + (1 - out(q / 0.9)) * 1.6, cs = Math.cos(th), shift = Math.sin(th) * w * 0.9;
        g.save(); g.translate(W / 2, H / 2 + Math.sin(t * 1.2) * 8 * u); g.transform(cs * inn, Math.sin(th) * 0.1, 0, inn, 0, 0);
        g.shadowColor = c.k(0.35); g.shadowBlur = 60 * u; g.shadowOffsetY = 30 * u; g.fillStyle = c.a(1); g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, w * 0.09); g.fill(); g.shadowColor = 'transparent'; g.clip();
        const G = g.createLinearGradient(-w + shift, -hh / 2, w + shift, hh / 2), tones = [c.a(1), c.b(1), c.w(0.55), c.a(1), c.b(1), c.i(0.55), c.a(1), c.b(1), c.w(0.55), c.a(1)]; tones.forEach((col, i) => G.addColorStop(i / (tones.length - 1), col)); g.fillStyle = G; g.fillRect(-w / 2, -hh / 2, w, hh);
        const sx = -w / 2 + ((Math.sin(th) + 1) / 2) * w, S = g.createLinearGradient(sx - w * 0.28, 0, sx + w * 0.28, 0); S.addColorStop(0, c.w(0)); S.addColorStop(0.5, c.w(0.6)); S.addColorStop(1, c.w(0)); g.fillStyle = S; g.fillRect(-w / 2, -hh / 2, w, hh);
        g.drawImage(dip, -w * 0.25 + 3 * u, -w * 0.25 - hh * 0.06 + 4 * u, w * 0.5, w * 0.5); g.drawImage(mark, -w * 0.25, -w * 0.25 - hh * 0.06, w * 0.5, w * 0.5);
        g.fillStyle = c.w(0.75); for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(-w * 0.34, hh * (0.24 + i * 0.065), w * [0.68, 0.5, 0.3][i], hh * 0.028, hh * 0.014); g.fill(); }
        g.strokeStyle = c.w(0.5); g.lineWidth = 4 * u; g.beginPath(); g.roundRect(-w / 2 + 2 * u, -hh / 2 + 2 * u, w - 4 * u, hh - 4 * u, w * 0.085); g.stroke(); g.restore();
      };
    } },
};
