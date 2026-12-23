// The scene kit. Every scene gets a ctx: space, palette, words, timeline, sound and style-aware building blocks.
import { rgb, contrast } from './brand.js';
import { h, path, icon, fmt, alpha, mix, fitText, hasIcon, starred, artUrl, picOf } from './dom.js';
import { Timeline, clamp, lerp, seg, hash, noise, ease, apply } from './time.js';
import { findCue, norm } from './cues.js';
import { piece } from '../scenes/motion.js'; import { readPictures } from '../motion/index.js';

// The tones of a drawn app window. They belong to the screen being shown, so they stay the same in every style.
export const UI = { dots: ['#ff5f57', '#febc2e', '#28c840'], light: { bg: '#f7f7f5', bar: '#efefec', field: '#ffffff', ink: '#17181b', mute: '#6d6f76', line: '#e2e2de' }, dark: { bg: '#17181b', bar: '#222328', field: '#26272c', ink: '#f1f1ee', mute: '#9a9ca4', line: '#3a3b42' } };
// Entrances. Styles choose one by name; a scene can force another.
export const ENTER = {
  blur: (c, el, t, d) => c.tl.to(el, { o: [0, 1], blur: [16, 0], y: [22, 0] }, t, d, 'out'),
  rise: (c, el, t, d, e) => c.tl.to(el, { o: [0, 1] }, t, d * 0.6).to(el, { y: [70, 0], s: [0.96, 1] }, t, d, e),
  pop: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.08).to(el, { s: [0.25, 1], r: [-7, 0] }, t, d, 'spring'),
  drop: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.1).to(el, { y: [-260, 0], r: [hash(t * 9) * 16 - 8, 0] }, t, d, 'spring'),
  draw: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.12).to(el, { clipX: [0, 1] }, t, d, 'inOut'),
  sketch: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.1).to(el, { clipY: [0, 1], y: [16, 0] }, t, d, 'inOut'),
  focus: (c, el, t, d) => c.tl.to(el, { o: [0, 1], blur: [22, 0], s: [1.09, 1] }, t, d, 'outQuart'),
  grow: (c, el, t, d) => { el.style.transformOrigin = '50% 100%'; c.tl.to(el, { o: [0, 1] }, t, 0.06).to(el, { sx: [0.75, 1], sy: [0, 1] }, t, d, 'back'); },
  swipe: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.1).to(el, { x: [-110, 0], clipX: [0, 1] }, t, d, 'outQuart'),
  develop: (c, el, t, d) => c.tl.to(el, { o: [0, 1], blur: [30, 0], s: [1.12, 1] }, t, d, 'out'),
  slam: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.05).to(el, { s: [1.9, 1] }, t, d, 'outExpo'),
  fly: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.14).to(el, { y: [420, 0], z: [-500, 0], rx: [-38, 0], ry: [30, 0], r: [9, 0] }, t, d, 'outQuart'),
  depth: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.25).to(el, { z: [-3200, 0], r: [-14, 0] }, t, d, 'outQuart'),
  clip: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.02).to(el, { clipX: [0, 1] }, t, d, 'inOutQuint'),
  type: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.03).to(el, { clipX: [0, 1] }, t, d, 'steps'),
  puff: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.08).to(el, { sx: [0.4, 1], sy: [0.1, 1], y: [120, 0] }, t, d, 'wobble'),
  cutout: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, 0.02).to(el, { y: [-340, 0], r: [24 * (hash(t * 7) - 0.5) + 14, 0], s: [1.2, 1] }, t, d, 'back'),
  fade: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, d),
  settle: (c, el, t, d) => c.tl.to(el, { o: [0, 1] }, t, Math.min(0.12, d * 0.25)).to(el, { y: [26, 0], s: [0.94, 1] }, t, d, 'outQuart'),
};

export function makeCtx({ root, W, H, P, S, palettes, scene, start, dur, words, index, total, media, reel, project, sfxBus, format }) {
  const tl = new Timeline(), ups = [], m = S.motion, local = words.map((w) => ({ ...w, s: w.s - start, e: w.e - start }));
  const ctx = {
    root, W, H, P, S, palettes, scene, dur, words: local, index, total, reel, project, format, tl, h, path, icon, hasIcon, fmt, alpha, mix, fitText, clamp, lerp, seg, hash, noise, ease, apply,
    on: (f) => ups.push(f),
    src: (s) => (!s ? null : /^art:[a-z]+\//.test(s) ? artUrl(s, P) : /^(https?:|data:|\/)/.test(s) ? s : media[s] || `${media._base}${s}`),
    // time of a cue inside this scene: "word or phrase", "40%", "1.2s", number of seconds, or fallback
    at(cue, fallback = 0) {
      if (cue == null || cue === '') return fallback;
      if (typeof cue === 'number') return cue;
      if (/^[\d.]+%$/.test(cue)) return (parseFloat(cue) / 100) * dur;
      if (/^[\d.]+s$/.test(cue)) return parseFloat(cue);
      const t = findCue(local, cue); return t == null ? fallback : Math.max(0, t - 0.06);
    },
    // times for a list: explicit "on", else the moment its label is spoken, else spread evenly. Always in order.
    spread(items, get = (x) => x.on ?? x.label ?? x.text ?? x.title ?? x, from = 0.12, to = 0.72) {
      const n = items.length, ts = [], first = Math.min(from, dur * 0.2); let last = -1;
      items.forEach((x, i) => {
        const said = x?.on != null, c = said ? x.on : get(x), even = Math.max(first + ((to * dur - first) * i) / Math.max(1, n - 0.4), last + 0.12); let t = null;
        if (c != null) { if (typeof c === 'string' && !/^[\d.]+(%|s)$/.test(c)) t = findCue(local, c, Math.max(0, last)); else t = ctx.at(c, even); }
        // a word heard far too late would leave the picture empty, so a guessed match may only wait a little
        if (t != null && !said && t > even + Math.max(0.7, dur * 0.22)) t = null;
        t = Math.min(t ?? even, Math.max(0, dur - 0.75 - (n - 1 - i) * 0.12)); if (t <= last) t = last + 0.12; ts.push(t); last = t;
      }); return ts;
    },
    sfx: (name, t = 0, gain = 1) => sfxBus.push({ name, t: +(start + t).toFixed(3), gain }),
    enter(el, t = 0, o = {}) {
      (ENTER[o.type || m.enter] || ENTER.rise)(ctx, el, t, o.dur || m.dur, o.ease || m.ease);
      if (!o.silent) ctx.sfx(o.sfx || S.sfx.enter, t, o.gain ?? 0.7);
      return el;
    },
    exit(el, t, d = 0.3) { tl.to(el, { o: [1, 0], blur: [0, 12] }, t, d, 'in'); return el; },
    pulse(el, t, amt = 0.1) { tl.to(el, { s: [1, 1 + amt] }, t, 0.12, 'out').to(el, { s: [1 + amt, 1] }, t + 0.12, 0.35, 'spring'); return el; },
    float(el, amp = m.float, seed = 1) { if (amp) ups.push((t) => { el.style.translate = `${noise(t * 0.55, seed) * amp * 0.6}px ${noise(t * 0.6, seed + 7) * amp}px`; el.style.rotate = `${noise(t * 0.4, seed + 3) * amp * 0.09}deg`; }); return el; },
    tilt(el, ry = -14, rx = 8, r = -3) { if (S.tilt) { el.style.transformStyle = 'preserve-3d'; ups.push((t) => { el.style.transform = `rotateX(${rx + noise(t * 0.5, 4) * 3}deg) rotateY(${ry + Math.sin(t * 0.8) * 6}deg) rotate(${r}deg)`; }); } return el; },
    // --- blocks ---
    card: (style = {}, ...kids) => h('div.card', { style: { padding: 34, ...style } }, ...kids),
    label: (t, style) => h('div.label', { style }, t),
    big: (t, size = 160, style) => h('div.big', { style: { fontSize: size, ...style } }, typeof t === 'string' ? starred(t, P.accent) : t), starred: (t, color = P.accent) => starred(t, color),
    pill: (t, style) => h('div.pill', { style }, t),
    badge(name, size = 110, o = {}) { if (picOf(name)) return h('div.center', { style: { width: size, height: size, flex: 'none' } }, icon(name, size * 0.94)); return h('div.center', { style: { width: size, height: size, borderRadius: S.id === 'swiss' || S.id === 'kinetic' ? 0 : ['glass', 'clay', 'launch3d', 'minimal', 'storybook'].includes(S.id) ? size * 0.3 : size / 2, background: o.bg || P.accent, color: o.color || P.accentInk, flex: 'none', border: ['storybook', 'popbold'].includes(S.id) ? `6px solid ${P.line}` : 'none', boxShadow: S.id === 'clay' ? `inset 0 -10px 16px -6px rgba(0,0,0,.25),inset 0 10px 14px -6px rgba(255,255,255,.6)` : 'none' } }, icon(name, size * 0.54, 'currentColor', 2.2)); },
    // rolling digits
    odometer(value, { from = 0, size = 220, dec = 0, prefix = '', suffix = '', color, at = 0.1, dur: d = 1.1, locale } = {}) {
      const fin = fmt(value, dec, locale), el = h('div.big.row', { 'data-v': value, style: { fontSize: size, color, alignItems: 'baseline', whiteSpace: 'nowrap' } });
      const cols = [], wd = h('span', { style: { visibility: 'hidden', position: 'absolute' } }, '0'); el.append(wd);
      if (prefix) el.append(h('span', { style: { marginRight: '.04em' } }, prefix));
      const digits = [...fin].filter((c) => /\d/.test(c)).length; let k = 0;
      for (const ch of fin) {
        if (!/\d/.test(ch)) { el.append(h('span', {}, ch)); continue; }
        const strip = h('div', { style: { position: 'absolute', left: 0, right: 0, top: 0 } }, Array.from({ length: 11 }, (_, i) => h('div', { style: { height: '1em', lineHeight: '1em', textAlign: 'center' } }, String(i % 10))));
        const box = h('span', { style: { display: 'inline-block', position: 'relative', height: '1em', overflow: 'hidden', width: '.62em', alignSelf: 'baseline', verticalAlign: 'baseline' } }, h('span', { style: { visibility: 'hidden', lineHeight: '1em' } }, '0'), strip);
        cols.push({ strip, pow: digits - 1 - k, box }); k++; el.append(box);
      }
      if (suffix) el.append(h('span', { style: { marginLeft: '.04em', fontSize: suffix.length > 1 ? '.42em' : '1em' } }, suffix));
      el._fit = () => { let w = 0; for (const c of '0123456789') { wd.textContent = c; w = Math.max(w, wd.getBoundingClientRect().width / (ctx.scale || 1)); } wd.textContent = '0'; cols.forEach((c) => { c.box.style.width = `${w}px`; }); };
      const M = 10 ** dec;
      const set = (v) => { const n = v * M; cols.forEach((c) => { const q = n / 10 ** c.pow, whole = Math.floor(q + 1e-9), below = c.pow === 0 ? q - whole : clamp((n / 10 ** (c.pow - 1)) % 10 - 9); const y = (whole % 10) + (c.pow === 0 && v >= value ? 0 : below); c.strip.style.transform = `translateY(${-y}em)`; c.box.style.opacity = whole === 0 && c.pow > 0 && n < 10 ** c.pow ? 0.22 : 1; }); };
      ups.push((t) => set(t >= at + d ? value : lerp(from, value, ease.outQuart(clamp((t - at) / d)))));
      for (let i = 0; i < 7; i++) ctx.sfx('tick', at + d * (i / 7) ** 1.6, 0.35);
      ctx.fits.push(el); return el;
    },
    // a piece from the motion library, as an element of w by h: c.motion('orb', {}, 600). Pictures it draws are read first: await c.pictures(['logo.png'])
    motion: (name, opts, w, hh, more) => piece(ctx, name, opts, w, hh, more), pictures: (list) => readPictures(list, ctx.src),
    fits: [], late: [], clips: [],
    phone(kids, { w = 420, time = '9:41', dark = false } = {}) {
      const hgt = w * 2.05, k = w / 420, bg = dark ? '#0d0f14' : '#ffffff', fg = dark ? '#fff' : '#111';
      const screen = h('div.abs', { style: { inset: 13 * k, borderRadius: 50 * k, overflow: 'hidden', background: bg, color: fg } }, h('div.row.abs', { style: { left: 34 * k, right: 34 * k, top: 14 * k, justifyContent: 'space-between', fontSize: 19 * k, fontWeight: 650, zIndex: 5, fontFamily: "'Inter Variable'" } }, time, h('div.row', { style: { gap: 6 * k } }, icon('signal', 20 * k), icon('wifi', 20 * k), icon('battery-full', 24 * k))), h('div.abs', { style: { left: '50%', top: 12 * k, width: 112 * k, height: 32 * k, marginLeft: -56 * k, borderRadius: 40, background: '#000', zIndex: 6 } }), h('div.abs', { style: { inset: 0, paddingTop: 60 * k } }, kids));
      const el = h('div.phone', { style: { position: 'relative', width: w, height: hgt, borderRadius: 62 * k, background: 'linear-gradient(145deg,#3a3d45,#0c0d10 30%,#0c0d10 70%,#4a4e58)', boxShadow: `0 ${50 * k}px ${90 * k}px ${-40 * k}px rgba(0,0,0,.55),inset 0 0 0 ${3 * k}px rgba(255,255,255,.14)`, fontFamily: "'Inter Variable'" } }, screen, h('div.abs', { style: { inset: 13 * k, borderRadius: 50 * k, background: 'linear-gradient(115deg,rgba(255,255,255,.16),transparent 28%)', pointerEvents: 'none', zIndex: 8 } }));
      el.screen = screen; el.k = k; el.hgt = hgt; return el;
    },
    window(kids, { title = '', url, w = W, hgt = 560, dark = false } = {}) {
      const T = S.ui ? UI[dark ? 'dark' : 'light'] : dark ? { bg: '#0d1016', bar: '#1b1f28', field: '#0d1016', ink: '#e8edf4', mute: '#9aa4b4' } : { bg: '#ffffff', bar: '#eceef2', field: '#ffffff', ink: '#14161a', mute: '#5b6270' };
      const el = h('div.card', { style: { width: w, height: hgt, overflow: 'hidden', padding: 0, background: dark || !S.ui ? T.bg : T.field, color: T.ink, ...(S.ui ? { boxShadow: '0 44px 80px -40px rgba(0,0,0,.62),0 10px 26px -14px rgba(0,0,0,.4)' } : S.id === 'minimal' ? { boxShadow: `0 0 0 3px ${alpha(P.ink, 0.1)},0 40px 70px -40px rgba(20,40,90,.4)` } : {}) } }, h('div.row', { style: { position: 'relative', height: 70, padding: '0 26px', gap: 12, background: T.bar } }, UI.dots.map((c) => h('div', { style: { width: 20, height: 20, borderRadius: 20, background: c } })), h('div', { style: { ...(url ? { flex: 1, marginLeft: 16, background: T.field } : { position: 'absolute', left: 130, right: 130, top: 13 }), height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: url ? 'flex-start' : 'center', padding: '0 20px', fontSize: 25, fontWeight: url ? 450 : 600, color: T.mute, fontFamily: "'Inter Variable'", whiteSpace: 'nowrap', overflow: 'hidden' } }, url || title)), h('div', { style: { position: 'relative', height: hgt - 70 } }, kids));
      return el;
    },
    cursor(t0, from, to, clickAt, leave = S.ui) {
      const el = h('svg.abs', { viewBox: '0 0 32 32', width: 76, style: { left: 0, top: 0, zIndex: 40, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.35))' } }, path('M6 3l19 13-9 1.6L11.5 26z', { fill: '#fff', stroke: '#111', 'stroke-width': 1.8 }));
      const ring = h('div.abs', { style: { width: 120, height: 120, borderRadius: 120, border: `8px solid ${P.accent}`, left: -46, top: -50, zIndex: 39 } });
      root.append(el, h('div.abs', { style: { left: to[0], top: to[1], zIndex: 39 } }, ring));
      ups.push((t) => { const k = ease.inOut(clamp((t - t0) / Math.max(0.2, clickAt - t0))), c = clamp(1 - Math.abs(t - clickAt - 0.05) / 0.1); apply(el, { x: lerp(from[0], to[0], k), y: lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 40, s: 1 - 0.2 * c, o: clamp((t - t0 + 0.1) / 0.15) * (leave ? 1 - clamp((t - clickAt - 0.45) / 0.2) : 1) }); const q = clamp((t - clickAt) / 0.5); apply(ring, { s: 0.2 + 1.3 * ease.out(q), o: q > 0 && q < 1 ? 1 - q : 0 }); });
      ctx.sfx('click', clickAt, 1); return el;
    },
    stamp(text, t, { size = 96, r = -8, color = P.accent, fill = true } = {}) {
      const el = h('div.big', { style: { fontSize: size, padding: `${size * 0.2}px ${size * 0.42}px`, border: `${Math.max(6, size * 0.08)}px solid ${color}`, background: fill ? color : alpha(P.bg, 0.85), color: fill ? (color === P.accent ? P.accentInk : contrast(rgb(color) || [0, 0, 0], [255, 255, 255]) >= 2.6 ? '#fff' : '#111') : color, borderRadius: S.id === 'swiss' || S.id === 'kinetic' ? 0 : size * 0.16, textTransform: 'uppercase', whiteSpace: 'nowrap' } }, text), wrap = h('div', { style: { transform: `rotate(${r}deg)` } }, el);
      const from = Math.max(1.25, Math.min(2.6, (W * 0.94) / (String(text).length * size * 0.65))); // comes in big, but never wider than the picture
      tl.to(el, { o: [0, 1] }, t, 0.05).to(el, { s: [from, 0.94] }, t, 0.16, 'in').to(el, { s: [0.94, 1] }, t + 0.16, 0.3, 'spring'); ctx.sfx('stamp', t + 0.1, 1); ctx.shake(t + 0.15); return wrap;
    },
    shakes: [], shake: (t, a = 14) => ctx.shakes.push([t, a]),
    seek(t) { tl.seek(t); for (const f of ups) f(t); let x = 0, y = 0; for (const [a, amp] of ctx.shakes) { const k = (t - a) / 0.35; if (k > 0 && k < 1) { x += Math.sin(k * 40) * amp * (1 - k); y += Math.cos(k * 33) * amp * (1 - k); } } return [x, y]; },
  };
  void norm; return ctx;
}
