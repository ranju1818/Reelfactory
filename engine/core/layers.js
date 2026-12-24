// Free layers: words, shapes, pictures, clips, motion pieces, punch-in zooms and sounds, each at its own time and place over the reel.
// Where a layer sits and how big it is are shares of the frame, so one layer fits every shape of reel. Everything is a pure function of t.
import { h, starred, artUrl } from './dom.js'; import { clamp, lerp, ease } from './time.js'; import { rgb, contrast } from './brand.js'; import { SOUNDS } from './sounds.js'; import { MOTIONS, mount as mountPiece, picturesOf, readPictures } from '../motion/index.js';

export const LAYERS = {
  text: { name: 'Text', icon: 'type', line: 'Words anywhere on the frame.' },
  box: { name: 'Box', icon: 'square', line: 'A rectangle: a card, a bar, a highlight.' },
  ring: { name: 'Circle', icon: 'circle', line: 'A circle or an oval, filled or as an outline.' },
  picture: { name: 'Picture', icon: 'image', line: 'A logo, a screenshot, a sticker from the library.' },
  clip: { name: 'Clip', icon: 'film', line: 'A video from your files, playing in a window.' },
  motion: { name: 'Motion', icon: 'spark', line: 'A piece from the motion library.' },
  zoom: { name: 'Zoom', icon: 'zoom', line: 'Pushes the picture in on a point, and back out.' },
  sound: { name: 'Sound', icon: 'wave', line: 'One sound effect at one moment.' },
};
export const ENTERS = { none: 'Cut', fade: 'Fade', pop: 'Pop', rise: 'Rise', drop: 'Drop', left: 'From the left', right: 'From the right', wipe: 'Wipe', blur: 'Focus', type: 'Typed' };
export const EXITS = { none: 'Cut', fade: 'Fade', pop: 'Shrink', rise: 'Sink', drop: 'Lift', left: 'To the left', right: 'To the right', wipe: 'Wipe', blur: 'Blur' };
export const MOVES = { none: 'Still', float: 'Float', pulse: 'Pulse', sway: 'Sway', spin: 'Spin' };
export const FACES = { display: 'Headline', body: 'Body', accent: 'Accent', label: 'Label', mono: 'Mono' };
export const INKS = { ink: 'Ink', accent: 'Accent', second: 'Second', bg: 'Background', card: 'Card', white: 'White', black: 'Black' };
const HEX = /^#[0-9a-f]{6}$/i, FILM = /\.(mp4|mov|webm|m4v)$/i, VISUAL = (t) => t !== 'zoom' && t !== 'sound';
const inkOk = (v) => v == null || v === 'none' || !!INKS[v] || HEX.test(v), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;

/** What is wrong with a reel's layers, in words. Node and the browser share this. */
export function layerErrors(list, sceneIds = []) {
  if (list == null) return []; if (!Array.isArray(list)) return ['"layers" is a list']; if (list.length > 150) return ['more than 150 layers'];
  const out = [], seen = new Set();
  list.forEach((l, i) => {
    const n = `layer ${i + 1}`, E = (m) => out.push(`${n}: ${m}`); if (!l || typeof l !== 'object' || Array.isArray(l)) return out.push(`${n} is not an object`);
    if (!LAYERS[l.type]) return E(`"type" must be one of ${Object.keys(LAYERS).join(', ')}`);
    if (typeof l.id !== 'string' || !/^[\w-]{1,40}$/.test(l.id) || seen.has(l.id)) E('needs an "id" of its own, letters and digits'); seen.add(l.id);
    if (!num(l.at, 0, 3600)) E('"at" is the second it starts'); if (l.type !== 'sound' && !num(l.dur, 0.05, 3600)) E('"dur" is how many seconds it stays');
    if (l.scene != null && !sceneIds.includes(l.scene)) E(`there is no scene "${l.scene}"`);
    for (const k of ['x', 'y']) if (l[k] != null && !num(l[k], -0.5, 1.5)) E(`"${k}" is a share of the frame, 0 to 1`);
    for (const k of ['w', 'h']) if (l[k] != null && !num(l[k], 0.005, 3)) E(`"${k}" is a share of the frame, 0 to 1`);
    if (l.rot != null && !num(l.rot, -360, 360)) E('"rot" is degrees'); if (l.opacity != null && !num(l.opacity, 0, 1)) E('"opacity" is 0 to 1');
    if (l.enter != null && !ENTERS[l.enter]) E(`"enter" must be one of ${Object.keys(ENTERS).join(', ')}`); if (l.exit != null && !EXITS[l.exit]) E(`"exit" must be one of ${Object.keys(EXITS).join(', ')}`); if (l.move != null && !MOVES[l.move]) E(`"move" must be one of ${Object.keys(MOVES).join(', ')}`);
    for (const k of ['color', 'fill', 'stroke', 'bg']) if (!inkOk(l[k])) E(`"${k}" is ${Object.keys(INKS).join(', ')}, none, or a colour like #ffcc00`);
    if (l.sound != null && !SOUNDS[l.sound]) E(`"${l.sound}" is not a sound`); if (l.gain != null && !num(l.gain, 0, 2)) E('"gain" is 0 to 2');
    if (l.name != null && (typeof l.name !== 'string' || l.name.length > 80)) E('"name" is a short label');
    if (l.type === 'text') { if (typeof l.text !== 'string' || !l.text.trim() || l.text.length > 400) E('"text" is the words, up to 400 letters'); if (l.size != null && !num(l.size, 12, 420)) E('"size" is 12 to 420'); if (l.font != null && !FACES[l.font]) E(`"font" must be one of ${Object.keys(FACES).join(', ')}`); if (l.align != null && !['left', 'center', 'right'].includes(l.align)) E('"align" is left, center or right'); }
    if (l.type === 'picture' || l.type === 'clip') { if (typeof l.src !== 'string' || !l.src || /\.\.|^[/\\]|^[a-z]+:/i.test(l.src.replace(/^art:/, ''))) E('"src" is a file in media/ or a picture from the library'); else if (l.type === 'clip' && !FILM.test(l.src)) E('a clip needs a video file'); else if (l.type === 'picture' && FILM.test(l.src)) E('that file is a video: use a clip'); if (l.fit != null && !['cover', 'contain'].includes(l.fit)) E('"fit" is cover or contain'); if (l.from != null && !num(l.from, 0, 36000)) E('"from" is where the clip starts, in seconds'); }
    if (l.type === 'motion' && !MOTIONS[l.piece]) E(`"piece" must be one of the motion library: ${Object.keys(MOTIONS).slice(0, 8).join(', ')}, ...`);
    if (l.type === 'zoom') { if (!num(l.scale, 1.02, 4)) E('"scale" is 1.02 to 4'); if (l.ramp != null && !num(l.ramp, 0, 3)) E('"ramp" is the seconds it takes to push in, 0 for a hard cut'); }
    if (l.type === 'sound' && !l.sound) E('"sound" is missing');
    if ((l.type === 'box' || l.type === 'ring') && l.line != null && !num(l.line, 0, 80)) E('"line" is the width of the outline, 0 to 80');
    if (l.radius != null && !num(l.radius, 0, 400)) E('"radius" is 0 to 400');
  });
  return out;
}
/** The second a layer starts: counted from its scene when it has one, so it stays with its line when the words change. */
export const startOf = (l, starts) => Math.max(0, (l.scene != null && starts[l.scene] != null ? starts[l.scene] : 0) + (+l.at || 0));
/** The media files a reel's layers need as frames. */
export const layerClips = (list) => (Array.isArray(list) ? list.filter((l) => l && l.type === 'clip' && !l.hidden && FILM.test(l.src || '')).map((l) => ({ src: l.src, sec: (+l.from || 0) + (+l.dur || 0) + 0.5 })) : []);

const onInk = (c) => { const q = rgb(c); return !q || contrast([255, 255, 255], q) >= 3 ? '#ffffff' : '#111111'; };
const inkOf = (v, P, fallback) => (v == null ? fallback : v === 'none' ? 'transparent' : HEX.test(v) ? v : { ink: P.ink, accent: P.accent, second: P.accent2 || P.accent, bg: P.bg, card: P.card || P.bg, white: '#ffffff', black: '#111111' }[v] || fallback);
const onOf = (v, P) => ({ accent: P.accentInk, ink: P.bg, bg: P.ink, card: P.cardInk || P.ink, white: '#111111', black: '#ffffff' }[v] || onInk(inkOf(v, P, P.accent)));
// what an entrance does to a layer at k, where 0 is not there yet and 1 is settled. An exit runs the same thing backwards.
const FX = {
  fade: (m, k) => { m.o *= ease.out(k); },
  pop: (m, k) => { m.s *= lerp(0.62, 1, ease.back(k)); m.o *= clamp(k * 3.2); },
  rise: (m, k, u) => { m.dy += (1 - ease.outQuart(k)) * 70 * u; m.o *= clamp(k * 2.6); },
  drop: (m, k, u) => { m.dy -= (1 - ease.outQuart(k)) * 70 * u; m.o *= clamp(k * 2.6); },
  left: (m, k, u, W) => { m.dx -= (1 - ease.outQuart(k)) * W * 0.42; m.o *= clamp(k * 2.6); },
  right: (m, k, u, W) => { m.dx += (1 - ease.outQuart(k)) * W * 0.42; m.o *= clamp(k * 2.6); },
  wipe: (m, k) => { m.clip = 100 - ease.inOut(k) * 100; },
  blur: (m, k, u) => { m.blur += (1 - ease.out(k)) * 22 * u; m.o *= ease.out(k); },
  type: (m, k) => { m.typed = k; },
};

/** Builds a reel's layers. put(el, front, sceneIndex) places one; sceneAt(t) says which scene a moment belongs to. */
export async function buildLayers({ list = [], put, W, H, duration, starts = {}, only = false, sceneAt, src, seed = 1 }) {
  const u = Math.min(W, H) / 1080, items = [], clips = [], sounds = [], zooms = [], errors = [], pics = [];
  for (const l of Array.isArray(list) ? list : []) {
    if (!l || l.hidden || !LAYERS[l.type] || (l.scene != null ? starts[l.scene] == null : only)) continue;
    const a = startOf(l, starts), b = Math.min(duration, a + (+l.dur || 0)), q = sceneAt(Math.min(a, duration - 0.001)), P = q.P; if (a >= duration) continue;
    if (l.sound && SOUNDS[l.sound]) sounds.push({ name: l.sound, t: +a.toFixed(3), gain: l.gain ?? 1, own: 1 }); if (l.type === 'sound') continue;
    if (l.type === 'zoom') { zooms.push({ a, b, k: clamp(+l.scale || 1.25, 1, 4), x: l.x ?? 0.5, y: l.y ?? 0.42, ramp: Math.min(l.ramp ?? 0.3, (b - a) / 2) }); continue; }
    const w = l.w != null ? l.w * W : null, hh = l.h != null ? l.h * H : null, it = { l, a, b, P, enter: l.enter ?? 'fade', exit: l.exit ?? 'fade', shown: null }; let el;
    try {
      if (l.type === 'text') {
        const face = { display: 'big', accent: 'big', body: 'body', label: 'label', mono: 'mono' }[l.font || 'display'], size = (l.size || 84) * u, bg = l.bg && l.bg !== 'none' ? inkOf(l.bg, P, P.accent) : null, ink = inkOf(l.color, P, bg ? onOf(l.bg, P) : P.ink), text = String(l.text || '');
        const t = h(`div.${face}`, { style: { fontSize: size, lineHeight: 1.08, textAlign: l.align || 'center', color: ink, whiteSpace: 'pre-wrap', overflowWrap: 'break-word', maxWidth: 'none', margin: 0, ...(l.font === 'accent' ? { fontFamily: 'var(--f-accent)', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-.01em', textTransform: 'none' } : {}), ...(l.shadow ? { textShadow: `0 ${3 * u}px ${22 * u}px rgba(0,0,0,.5)` } : {}), ...(bg ? { background: bg, padding: '.2em .46em .26em', borderRadius: l.radius != null ? l.radius * u : size * 0.3 } : {}) } });
        if (it.enter === 'type' || it.exit === 'type') { it.chars = [...text.replace(/\*/g, '')].map((ch) => h('span', {}, ch)); t.append(...it.chars); } else t.append(...starred(text, bg ? ink : inkOf(l.mark, P, P.accent)));
        el = h('div', { style: { width: w ?? 'max-content', maxWidth: w ? 'none' : W * 0.92, display: 'flex', justifyContent: { left: 'flex-start', right: 'flex-end' }[l.align] || 'center' } }, t); if (bg) t.style.setProperty('--on', bg);
      } else if (l.type === 'box' || l.type === 'ring') {
        const fill = inkOf(l.fill, P, l.stroke && l.stroke !== 'none' ? 'transparent' : P.accent), line = (l.line ?? (l.stroke && l.stroke !== 'none' ? 8 : 0)) * u, ww = w ?? W * 0.3, hv = hh ?? (l.type === 'ring' ? ww : ww * 0.5);
        el = h('div', { style: { width: ww, height: hv, boxSizing: 'border-box', background: fill, border: line ? `${line}px solid ${inkOf(l.stroke, P, P.ink)}` : 'none', borderRadius: l.type === 'ring' ? '50%' : (l.radius ?? 0) * u, ...(l.shadow ? { boxShadow: `0 ${10 * u}px ${44 * u}px rgba(0,0,0,.28)` } : {}) } });
      } else if (l.type === 'picture' || l.type === 'clip') {
        const film = l.type === 'clip', ww = w ?? W * 0.4, im = h('img', { alt: '', draggable: 'false', style: { width: '100%', height: hh ? '100%' : 'auto', objectFit: l.fit || 'cover', display: 'block' }, ...(film ? { 'data-clip': l.src, 'data-from': l.from || 0 } : { src: src(l.src, P) }) });
        el = h('div', { style: { width: ww, height: hh ?? (film ? ww * 0.5625 : 'auto'), borderRadius: (l.radius ?? 0) * u, overflow: 'hidden', background: film ? '#000' : 'transparent', ...(l.line ? { outline: `${l.line * u}px solid ${inkOf(l.stroke, P, '#ffffff')}` } : {}), ...(l.shadow ? { boxShadow: `0 ${10 * u}px ${44 * u}px rgba(0,0,0,.32)` } : {}) } }, im);
        if (film) { im.style.height = '100%'; clips.push({ el: im, src: l.src, from: +l.from || 0, box: { start: a, end: b } }); } else pics.push(im);
      } else if (l.type === 'motion') {
        const ww = Math.round(w ?? W * 0.6), hv = Math.round(hh ?? ww), opts = { ...(l.opts || {}), ...(l.text ? { text: l.text } : {}) }; await readPictures(picturesOf(opts), (s) => src(s, P));
        const m = mountPiece(l.piece, { P, W: ww, H: hv, opts, seed: seed + items.length * 3, dur: Math.max(0.5, b - a), on: 0.12, ratio: 1 }); it.piece = m; el = h('div', { style: { width: ww, height: hv, borderRadius: (l.radius ?? 0) * u, overflow: 'hidden' } }, m.el);
      }
    } catch (e) { errors.push({ layer: l.id, error: String(e?.message || e) }); continue; }
    Object.assign(el.style, { position: 'absolute', left: `${(l.x ?? 0.5) * W}px`, top: `${(l.y ?? 0.5) * H}px`, transformOrigin: '50% 50%', display: 'none' }); el.dataset.layer = l.id;
    const d = b - a; it.inD = it.enter === 'none' ? 0 : Math.min(it.enter === 'type' ? Math.max(0.3, (it.chars?.length || 10) * 0.04) : 0.36, d * 0.5); it.outD = it.exit === 'none' ? 0 : Math.min(0.24, d * 0.4); it.el = el; put(el, !!l.front, q.index); items.push(it);
  }
  await Promise.all(pics.map((im) => im.decode().catch(() => errors.push({ error: `picture did not load: ${im.getAttribute('src')}` }))));
  function paint(t) {
    for (const it of items) {
      const on = t >= it.a - 1e-6 && (t < it.b || (it.b >= duration - 1e-6 && t <= duration)); if (!on) { if (it.shown !== false) { it.el.style.display = 'none'; it.shown = false; } continue; }
      if (!it.shown) { it.el.style.display = it.l.type === 'text' ? 'flex' : 'block'; it.shown = true; }
      const l = it.l, x = t - it.a, m = { o: l.opacity ?? 1, dx: 0, dy: 0, s: 1, r: l.rot || 0, blur: 0, clip: 0, typed: 1 };
      if (it.inD) FX[it.enter]?.(m, clamp(x / it.inD), u, W); if (it.outD && it.b < duration - 1e-6) FX[it.exit]?.(m, clamp((it.b - t) / it.outD), u, W);
      if (l.move === 'float') m.dy += Math.sin(x * 1.7) * 12 * u; else if (l.move === 'pulse') m.s *= 1 + 0.04 * Math.sin(x * 5.2); else if (l.move === 'sway') m.r += Math.sin(x * 2.3) * 2.6; else if (l.move === 'spin') m.r += x * 42;
      const st = it.el.style; st.opacity = m.o.toFixed(3); st.transform = `translate(-50%,-50%) translate(${m.dx.toFixed(2)}px,${m.dy.toFixed(2)}px) rotate(${m.r.toFixed(3)}deg) scale(${m.s.toFixed(4)})`; st.filter = m.blur > 0.05 ? `blur(${m.blur.toFixed(1)}px)` : 'none'; st.clipPath = m.clip > 0.05 ? `inset(-8% ${m.clip.toFixed(2)}% -8% -8%)` : 'none';
      if (it.chars) { const n = Math.round(m.typed * it.chars.length); if (n !== it.n) { it.n = n; it.chars.forEach((c, i) => { c.style.visibility = i < n ? 'visible' : 'hidden'; }); } }
      it.piece?.seek(x);
    }
  }
  // the strongest push at this moment, and the point it pushes in on
  function zoomAt(t) { let best = null; for (const z of zooms) { if (t < z.a || t >= z.b) continue; const k = z.ramp > 0 ? Math.min(ease.inOut(clamp((t - z.a) / z.ramp)), ease.inOut(clamp((z.b - t) / z.ramp))) : 1, s = 1 + (z.k - 1) * k; if (!best || s > best.s) best = { s, x: z.x, y: z.y }; } return best && best.s > 1.0005 ? best : null; }
  return { items, clips, sounds, zooms, errors, paint, zoomAt, remove: () => items.forEach((it) => it.el.parentNode?.remove()) };
}
export { VISUAL as isVisual, artUrl };
