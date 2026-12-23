// Backgrounds. Each gets (layer, {P, W, H}) and returns update(t, i) where i is the scene index. Always slow: they support, never compete.
import { h, path, alpha, mix } from '../core/dom.js';
import { hash, noise, lerp } from '../core/time.js';
const fill = (style) => h('div.layer', { style });
const grid = (c, s, w = 1) => `linear-gradient(${c} ${w}px,transparent ${w}px) 0 0/${s}px ${s}px,linear-gradient(90deg,${c} ${w}px,transparent ${w}px) 0 0/${s}px ${s}px`;

export const BACKGROUNDS = {
  // paper with a printed dot screen that grows out of one corner
  halftone(l, { P, W, H }, i = 0) {
    const d = 34, c = (x, y, a) => h('div.abs', { style: { left: x, top: y, width: W * 0.95, height: W * 0.95, backgroundImage: `radial-gradient(circle,${P.accent} 0 38%,transparent 41%)`, backgroundSize: `${d}px ${d}px`, opacity: a, maskImage: 'radial-gradient(circle,#000,transparent 68%)', WebkitMaskImage: 'radial-gradient(circle,#000,transparent 68%)' } }), a = c(i % 2 ? W * 0.5 : -W * 0.5, -W * 0.42, 0.8), b = c(i % 2 ? -W * 0.5 : W * 0.52, H - W * 0.55, 0.35);
    l.append(fill({ background: `radial-gradient(ellipse at 50% 30%,${mix(P.bg, '#ffffff', 0.35)},${P.bg} 60%,${P.bg2})` }), a, b); return (t) => { const j = Math.floor(t * 8); a.style.transform = `translate(${((hash(j, 1) - 0.5) * 2).toFixed(1)}px,${((hash(j, 2) - 0.5) * 2).toFixed(1)}px)`; };
  },
  plain: () => null,
  // a flat wall with a fine grain and faint clouds, lit from above. Drawn once, it never moves
  plaster(l, { P, W, H }) {
    const n = 200, t = Object.assign(document.createElement('canvas'), { width: n, height: n }), q = t.getContext('2d'), d = q.createImageData(n, n), c = h('canvas.abs', { width: W, height: H, style: { left: 0, top: 0 } }), g = c.getContext('2d'); for (let i = 0; i < n * n; i++) { const v = hash(i, 5) - 0.5; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0 ? 255 : 0; d.data[i * 4 + 3] = Math.abs(v) * 2 * 40; } q.putImageData(d, 0, 0);
    g.fillStyle = P.bg; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; for (const [k, a] of [[14, 0.2], [5, 0.16], [1, 0.6]]) { g.globalAlpha = a; for (let y = 0; y < H; y += n * k) for (let x = 0; x < W; x += n * k) g.drawImage(t, x, y, n * k, n * k); } g.globalAlpha = 1;
    const s = g.createRadialGradient(W * 0.42, H * 0.1, 0, W * 0.5, H * 0.3, Math.max(W, H) * 0.8); s.addColorStop(0, 'rgba(255,255,255,.13)'); s.addColorStop(0.45, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = s; g.fillRect(0, 0, W, H); l.append(c); return null;
  },
  // a cotton screen lit by one oil lamp, between two printed borders
  cloth(l, { P, W, H }, i = 0) {
    const b = Math.round(Math.min(W, H) * 0.075), glow = h('div.abs', { style: { left: -W * 0.3, top: -H * 0.1, width: W * 1.6, height: H * 1.2, background: `radial-gradient(ellipse at 50% 56%,${mix(P.bg, '#fff3cf', 0.62)},${P.bg} 34%,${P.bg2} 66%,${mix(P.bg2, '#1a0602', 0.62)} 92%)` } });
    const weave = fill({ background: `repeating-linear-gradient(0deg,${alpha(P.ink, 0.05)} 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,${alpha(P.ink, 0.04)} 0 1px,transparent 1px 5px)` });
    const strip = (top) => { const n = Math.ceil(W / b) + 1, d = Array.from({ length: n }, (_, k) => `M${k * b} 0h${b}l-${b / 2} ${b * 0.62}Z`).join(''), s = h('svg.abs', { width: n * b, height: b * 1.5, viewBox: `0 0 ${n * b} ${b * 1.5}` }, h('rect', { x: 0, y: 0, width: n * b, height: b * 0.62, fill: P.ink }), h('path', { d, transform: `translate(0 ${b * 0.6})`, fill: P.ink }), Array.from({ length: n * 2 }, (_, k) => h('circle', { cx: k * b * 0.5 + b * 0.25, cy: b * 0.31, r: b * 0.12, fill: k % 2 ? P.accent : P.bg }))); Object.assign(s.style, top ? { left: 0, top: 0 } : { left: 0, bottom: 0, transform: 'scaleY(-1)' }); return s; };
    l.append(h('div.layer', { style: { overflow: 'hidden' } }, glow, weave, strip(true), strip(false))); return (t) => { const f = noise(t * 2.1, i + 3) * 0.05 + noise(t * 7, 5) * 0.022; glow.style.transform = `translate(${noise(t * 0.4, 2) * 26}px,${noise(t * 0.5, 9) * 20}px) scale(${1 + f * 0.6})`; glow.style.filter = `brightness(${1 + f})`; };
  },
  // one sunrise that lasts the whole reel: the light only ever goes one way
  sunrise(l, { P, W, H }) {
    const hz = H * 0.83, r = Math.min(W, H) * 0.17, sun = h('div.abs', { style: { left: W / 2 - r * 4, top: hz - r * 4, width: r * 8, height: r * 8, background: `radial-gradient(circle,${mix(P.bg2, '#fff6e4', 0.86)} 0 12.2%,${alpha(mix(P.bg2, '#ffe9c6', 0.6), 0.85)} 12.8%,${alpha(P.bg2, 0)} 50%)` } });
    const hill = (k, y, a, c) => h('path', { d: `M-80 ${H}V${hz - y}C${W * (0.12 + k * 0.1)} ${hz - y - a} ${W * (0.3 + k * 0.07)} ${hz - y + a * 0.5} ${W * 0.55} ${hz - y - a * 0.4}S${W * 0.86} ${hz - y + a * 0.4} ${W + 80} ${hz - y - a * 0.7}V${H}Z`, fill: c }), far = h('svg.abs', { width: W, height: H, style: { left: 0, top: 0, overflow: 'visible' } }, hill(0, H * 0.02, H * 0.045, mix(P.bg, P.bg2, 0.72))), near = h('svg.abs', { width: W, height: H, style: { left: 0, top: 0, overflow: 'visible' } }, hill(2, -H * 0.006, H * 0.03, mix(P.bg2, P.accent2, 0.26)));
    const water = h('div.abs', { style: { left: 0, right: 0, top: hz + H * 0.02, bottom: 0, background: `linear-gradient(${mix(P.bg2, P.accent2, 0.3)},${mix(P.bg, P.accent2, 0.42)})` } }), rays = Array.from({ length: 16 }, (_, k) => h('div.abs', { style: { left: W / 2 - 200, width: 400, top: hz + H * 0.026 + k * H * 0.0095, height: 3 + k * 0.45, borderRadius: 9, background: mix(P.bg2, '#fff6e4', 0.75), opacity: 0.75 - k * 0.04 } }));
    l.append(h('div.layer', { style: { overflow: 'hidden' } }, fill({ background: `linear-gradient(${P.bg} 34%,${P.bg2} 82%)` }), sun, far, near, water, rays));
    return (t) => { const k = 1 - Math.exp(-t / 16); sun.style.transform = `translateY(${lerp(r * 0.55, -r * 0.92, k)}px) scale(${1 + 0.015 * Math.sin(t * 0.7)})`; far.style.transform = `translateX(${Math.sin(t * 0.09) * 14}px)`; near.style.transform = `translateX(${-Math.sin(t * 0.09) * 26}px)`; rays.forEach((e, i) => { e.style.transform = `translateX(${noise(t * 0.5, i) * 46}px) scaleX(${0.3 + i * 0.05 + 0.24 * noise(t * 0.7, i + 40)})`; }); };
  },
  // an empty photo set: a curved wall, a floor, and the shadow of a window moving slowly across it
  sidelight(l, { P, W, H }, i = 0) {
    const bar = (k) => h('div.abs', { style: { left: `${k * 27}%`, top: 0, width: '19%', height: '100%', background: `linear-gradient(90deg,transparent,${mix(P.bg, '#ffffff', 0.8)} 16% 84%,transparent)` } }), beam = h('div.abs', { style: { left: -W * 0.35, top: -H * 0.12, width: Math.max(W, H) * 0.95, height: Math.max(W, H) * 1.25, opacity: 0.5, maskImage: 'linear-gradient(200deg,#000 10%,transparent 74%)', WebkitMaskImage: 'linear-gradient(200deg,#000 10%,transparent 74%)' } }, [0, 1, 2, 3].map(bar));
    l.append(fill({ background: `linear-gradient(${mix(P.bg, '#ffffff', 0.12)},${P.bg} 62%,${P.bg2} 84%,${mix(P.bg2, P.bg, 0.35)})` }), h('div.layer', { style: { overflow: 'hidden' } }, beam)); return (t) => { beam.style.transform = `rotate(24deg) translateX(${(i % 2 ? 40 : 0) + t * 7}px)`; };
  },
  hairlines(l, { P }) { l.append(fill({ background: `repeating-linear-gradient(0deg,${alpha(P.ink, 0.018)} 0 2px,transparent 2px 48px)` })); },
  softGrid(l, { P }) { const a = fill({ background: grid(alpha(P.ink, 0.05), 90, 2), inset: '-90px' }); l.append(a); return (t) => { a.style.transform = `translate(${(t * 6) % 90}px,${(t * 6) % 90}px)`; }; },
  draftGrid(l, { P, W, H }) {
    const a = fill({ background: `${grid(alpha(P.line, 0.07), 45, 1)},${grid(alpha(P.line, 0.12), 180, 2)}`, inset: '-180px' });
    const marks = Array.from({ length: 9 }, (_, i) => h('div.abs', { style: { left: 60 + hash(i) * (W - 160), top: 120 + hash(i, 1) * (H - 240), color: alpha(P.accent, 0.55), fontFamily: 'var(--f-label)', fontSize: 30 } }, '+'));
    const vig = fill({ background: `radial-gradient(ellipse at 50% 45%,transparent 50%,${alpha('#000', 0.22)} 110%)` });
    l.append(a, ...marks, vig); return (t) => { a.style.transform = `translate(${-(t * 5) % 180}px,${-(t * 3) % 180}px)`; };
  },
  darkGrid(l, { P, W, H }) {
    const a = fill({ background: grid(alpha(P.line, 0.42), 72, 1) }), g = h('div.abs', { style: { width: W * 1.3, height: W * 1.3, background: `radial-gradient(circle,${alpha(P.accent, 0.1)},transparent 62%)` } });
    l.append(a, g, fill({ background: `radial-gradient(ellipse at 50% 50%,transparent 30%,${P.bg} 92%)` }));
    return (t) => { g.style.transform = `translate(${-W * 0.15 + noise(t * 0.25, 1) * 160}px,${H * 0.22 + noise(t * 0.2, 2) * 200}px)`; };
  },
  clouds(l, { P, W, H }) {
    const c = (i) => h('svg.abs', { viewBox: '0 0 220 90', width: 240 + hash(i) * 120, style: { top: H * (0.06 + 0.17 * i), opacity: 0.8, overflow: 'visible' } }, path('M30 76h150a26 26 0 0 0 2-52 38 38 0 0 0-70-12 30 30 0 0 0-48 14A25 25 0 0 0 30 76z', { stroke: alpha(P.mute, 0.6), 'stroke-width': 5, fill: P.bg }));
    const cs = [0, 1, 2].map(c); l.append(...cs);
    return (t) => cs.forEach((e, i) => { e.style.transform = `translateX(${((hash(i, 3) * W + t * (12 + i * 7)) % (W + 400)) - 300}px)`; });
  },
  dots(l, { P }) { l.append(fill({ background: `radial-gradient(${alpha(P.ink, 0.13)} 3px,transparent 3.5px) 0 0/54px 54px` })); },
  lightLeaks(l, { P, W, H }) {
    const b = [P.accent2, P.accent, P.bg2].map((c, i) => h('div.abs', { style: { width: W * 1.2, height: W * 1.2, background: `radial-gradient(circle,${alpha(c, i === 2 ? 0.8 : 0.26)},transparent 60%)`, filter: 'blur(40px)' } }));
    l.append(...b, fill({ background: `radial-gradient(ellipse at 50% 50%,transparent 42%,${alpha('#000', 0.6)} 112%)` }));
    return (t) => b.forEach((e, i) => { e.style.transform = `translate(${lerp(-0.5, 0.5, hash(i)) * W + noise(t * 0.22, i) * W * 0.35}px,${hash(i, 4) * H * 0.7 + noise(t * 0.17, i + 9) * H * 0.18}px)`; });
  },
  paperTicks(l, { P, W, H }) {
    const tick = (n, v) => Array.from({ length: n }, (_, i) => h('div.abs', { style: v ? { left: 0, top: i * 40, width: i % 5 ? 14 : 28, height: 2, background: alpha(P.ink, 0.35) } : { top: 0, left: i * 40, height: i % 5 ? 14 : 28, width: 2, background: alpha(P.ink, 0.35) } }));
    l.append(fill({ background: grid(alpha(P.ink, 0.045), 80, 2) }), ...tick(H / 40, 1), ...tick(W / 40, 0));
  },
  blobs(l, { P, W, H }) {
    const cs = [P.accent, P.accent2, '#ffb48a', '#8fd8ff'].map((c, i) => h('div.abs', { style: { width: W * 0.95, height: W * 0.95, borderRadius: '50%', background: `radial-gradient(circle,${alpha(c, 0.62)},transparent 66%)`, filter: 'blur(30px)' } }));
    l.append(fill({ background: `linear-gradient(160deg,${P.bg},${P.bg2})` }), ...cs);
    return (t) => cs.forEach((e, i) => { e.style.transform = `translate(${(hash(i, 2) - 0.45) * W + noise(t * 0.16, i) * 260}px,${hash(i, 5) * H - W * 0.4 + noise(t * 0.14, i + 5) * 300}px)`; });
  },
  magazine(l, { P, W, H }, i) {
    const n = String(12 + i * 2).padStart(2, '0'), s = { fontFamily: 'var(--f-label)', fontSize: 24, letterSpacing: '.18em', color: P.mute };
    l.append(h('div.abs', { style: { left: 60, right: 60, top: H * 0.108, height: 2, background: alpha(P.ink, 0.5) } }), h('div.abs', { style: { left: 60, right: 60, top: H * 0.905, height: 2, background: alpha(P.ink, 0.3) } }), h('div.abs', { style: { ...s, right: 60, top: H * 0.915 } }, n));
  },
  stickers(l, { P, W, H }, i) {
    const star = (r) => Array.from({ length: 24 }, (_, k) => { const a = (k * Math.PI) / 12, q = k % 2 ? r * 0.78 : r; return `${100 + Math.cos(a) * q},${100 + Math.sin(a) * q}`; }).join(' ');
    const defs = [[-70, H * 0.04, 260, P.accent2], [W - 190, H * 0.85, 280, P.accent], [W - 150, H * 0.02, 180, '#fff'], [-60, H * 0.88, 200, '#fff']];
    const els = defs.map(([x, y, s, c], k) => h('svg.abs', { viewBox: '0 0 200 200', width: s, style: { left: x, top: y } }, k % 2 ? h('polygon', { points: star(92), fill: c, stroke: '#111', 'stroke-width': 7, 'stroke-linejoin': 'round' }) : h('circle', { cx: 100, cy: 100, r: 86, fill: c, stroke: '#111', 'stroke-width': 7 })));
    l.append(...els); return (t) => els.forEach((e, k) => { e.style.transform = `rotate(${t * (k % 2 ? 24 : -16) + i * 30}deg)`; });
  },
  studio(l, { P, W, H }) {
    const a = h('div.abs', { style: { width: W * 2, height: H * 1.4, background: `radial-gradient(ellipse at 45% 30%,${mix(P.bg, '#ffffff', 0.22)},${P.bg} 38%,${P.bg2} 78%)` } });
    const fl = h('div.abs', { style: { left: 0, right: 0, bottom: 0, height: H * 0.4, background: `linear-gradient(0deg,${alpha('#000', 0.14)},transparent)` } });
    l.append(a, fl); return (t) => { a.style.transform = `translate(${-W * 0.5 + noise(t * 0.3, 3) * W * 0.22}px,${-H * 0.14 + noise(t * 0.26, 8) * H * 0.1}px)`; };
  },
  columns(l, { P, W, H }) { for (let i = 0; i <= 6; i++) l.append(h('div.abs', { style: { left: 60 + (i * (W - 120)) / 6, top: 0, width: 2, height: H, background: alpha(P.ink, 0.07) } })); },
  phosphor(l, { P, W, H }) {
    const cols = Array.from({ length: 16 }, (_, i) => h('div.abs', { style: { left: (i * W) / 16, top: 0, width: W / 16, fontFamily: 'var(--f-body)', fontSize: 24, lineHeight: 1.6, color: alpha(P.accent, 0.1), textAlign: 'center', whiteSpace: 'pre' } }, Array.from({ length: 70 }, (_, k) => '01<>/{}#$_+=;'[Math.floor(hash(i * 70 + k) * 13)]).join('\n')));
    l.append(...cols, fill({ background: `radial-gradient(ellipse at 50% 45%,${alpha(P.accent, 0.13)},transparent 55%),radial-gradient(ellipse at 50% 50%,transparent 55%,${alpha('#000', 0.75)} 105%)` }));
    return (t) => cols.forEach((e, i) => { e.style.transform = `translateY(${-300 + ((t * (22 + hash(i) * 46)) % 300)}px)`; });
  },
  clayHills(l, { P, W, H }) {
    const b = [[0.1, 0.06, 210, P.accent2], [0.86, 0.13, 150, P.accent], [0.93, 0.86, 250, P.bg2], [0.06, 0.9, 300, P.bg2]].map(([x, y, s, c]) => h('div.abs', { style: { left: W * x - s / 2, top: H * y - s / 2, width: s, height: s, borderRadius: '50%', background: c, boxShadow: `inset -14px -22px 34px ${alpha(P.ink, 0.2)},inset 14px 18px 26px rgba(255,255,255,.65),0 30px 40px -18px ${alpha(P.ink, 0.3)}` } }));
    l.append(fill({ background: `radial-gradient(ellipse at 50% 30%,${mix(P.bg, '#fff', 0.35)},${P.bg} 70%)` }), ...b);
    return (t) => b.forEach((e, i) => { e.style.transform = `translateY(${Math.sin(t * 1.1 + i * 1.7) * 16}px)`; });
  },
  kraft(l, { P, W, H }) {
    const scrap = (i) => h('div.abs', { style: { left: hash(i) * W - 200, top: hash(i, 2) * H - 160, width: 420 + hash(i, 3) * 260, height: 260 + hash(i, 4) * 260, background: i % 3 ? mix(P.bg, '#ffffff', 0.22) : alpha(P.accent2, 0.3), transform: `rotate(${(hash(i, 6) - 0.5) * 50}deg)`, clipPath: 'polygon(1% 4%,12% 0,30% 3%,55% 1%,78% 4%,99% 0,97% 30%,100% 62%,96% 97%,70% 95%,42% 100%,18% 96%,2% 99%,3% 60%)' } });
    l.append(...[1, 2, 3, 4, 5].map(scrap), fill({ background: `radial-gradient(${alpha(P.ink, 0.09)} 2.4px,transparent 3px) 0 0/16px 16px`, opacity: 0.6 }));
  },
  tiles: () => null, tunnel: () => null,
  // one light in the dark, leaning in from the top corner
  beam(l, { P, W, H }) {
    const cone = h('div.abs', { style: { left: W * 0.16, top: -H * 0.3, width: W * 1.3, height: H * 1.25, background: `conic-gradient(from 188deg at 62% 0%,transparent 0deg,${alpha(P.accent, 0.5)} 17deg,transparent 40deg)`, filter: 'blur(46px)', transformOrigin: '62% 0%' } }), pool = h('div.abs', { style: { left: -W * 0.1, top: H * 0.5, width: W * 1.2, height: H * 0.6, background: `radial-gradient(ellipse,${alpha(P.accent, 0.26)},transparent 64%)`, filter: 'blur(30px)' } });
    l.append(fill({ background: `linear-gradient(180deg,${P.bg2},${P.bg} 62%)` }), pool, cone, fill({ background: `${grid(alpha(P.ink, 0.045), 108, 2)}`, maskImage: 'radial-gradient(ellipse at 50% 40%,#000,transparent 72%)' }));
    return (t) => { cone.style.transform = `rotate(${(noise(t * 0.22, 2) * 7).toFixed(2)}deg)`; pool.style.opacity = 0.8 + noise(t * 0.3, 5) * 0.2; };
  },
  // a tidy desk seen from above: paper notes and small blocks round the edge, the middle left clear
  desk(l, { P, W, H }) {
    const tone = [P.accent2, P.card, P.accent, mix(P.accent2, P.card, 0.45), mix(P.accent, P.bg, 0.5)], spots = [[0.8, -0.03, 0.27, 9], [0.09, 0.035, 0.07, -12], [0.5, 0.05, 0.045, 24], [0.05, 0.31, 0.1, 6], [0.88, 0.34, 0.09, -8], [-0.06, 0.8, 0.24, -7], [0.84, 0.78, 0.13, 13], [0.36, 0.9, 0.07, -18], [0.62, 0.95, 0.11, 5]];
    l.append(fill({ background: `radial-gradient(ellipse at 34% 22%,${mix(P.bg, '#ffffff', 0.22)},${P.bg} 52%,${P.bg2})` }));
    const els = spots.map(([x, y, s, r], i) => { const e = h('div.abs', { style: { left: x * W, top: y * H, width: s * W, height: s * W * (i % 3 === 0 ? 1.12 : 1), background: tone[i % tone.length], borderRadius: i % 3 ? 8 : 3, boxShadow: `${6 + s * 60}px ${10 + s * 90}px ${20 + s * 110}px ${-6 - s * 20}px rgba(20,24,70,.42),inset 0 0 0 1px rgba(255,255,255,.16)` } }); l.append(e); return [e, r, i]; });
    return (t) => { for (const [e, r, i] of els) { const k = 1 - 2 ** (-9 * Math.max(0, Math.min(1, t * 1.6 - i * 0.05))); e.style.transform = `translateY(${((1 - k) * -90 + noise(t * 0.3, i) * 7).toFixed(1)}px) rotate(${(r + noise(t * 0.25, i + 20) * 2).toFixed(2)}deg)`; e.style.opacity = Math.min(1, k * 2); } };
  },
};

// Overlays sit above everything except the captions.
export const OVERLAYS = {
  grain(l, { W, H }) {
    const s = h('svg.abs', { width: W + 300, height: H + 300, style: { left: -150, top: -150, opacity: 0.17, mixBlendMode: 'overlay' } }, h('filter', { id: 'rf-grain' }, h('feTurbulence', { type: 'fractalNoise', baseFrequency: '.85', numOctaves: 2, seed: 4 }), h('feColorMatrix', { type: 'saturate', values: 0 })), h('rect', { width: '100%', height: '100%', filter: 'url(#rf-grain)' }));
    l.append(s); return (t) => { const f = Math.floor(t * 12); s.style.transform = `translate(${(hash(f) - 0.5) * 240}px,${(hash(f, 2) - 0.5) * 240}px)`; };
  },
  scanlines(l, { P, H }) {
    const bar = h('div.abs', { style: { left: 0, right: 0, height: 260, background: `linear-gradient(180deg,transparent,${alpha(P.accent, 0.07)},transparent)` } });
    l.append(fill({ background: 'repeating-linear-gradient(0deg,rgba(0,0,0,.32) 0 2px,transparent 2px 6px)' }), bar);
    return (t) => { bar.style.transform = `translateY(${((t * 420) % (H + 520)) - 260}px)`; };
  },
  sparks(l, { P, W, H, cuts }) {
    const c = h('canvas.abs', { width: W, height: H }), g = c.getContext('2d'); l.append(c);
    return (t) => {
      g.clearRect(0, 0, W, H);
      for (const [n, at] of cuts.entries()) {
        const k = (t - at + 0.12) / 0.95; if (k <= 0 || k >= 1) continue;
        for (let i = 0; i < 420; i++) {
          const a = hash(i, n) * 6.283, v = 300 + hash(i, n + 20) * 1250, e = 1 - (1 - k) ** 2.4, x = W / 2 + Math.cos(a) * v * e, y = H * 0.52 + Math.sin(a) * v * e + 260 * k * k, d = (1 - k) * 34 + 3;
          g.strokeStyle = i % 3 ? `rgba(255,240,215,${(1 - k) * 0.85})` : P.accent; g.globalAlpha = i % 3 ? 1 : 1 - k; g.lineWidth = 2 + hash(i, 9) * 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * d, y - Math.sin(a) * d); g.stroke();
        }
      }
      g.globalAlpha = 1;
    };
  },
};
